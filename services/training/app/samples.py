"""Python training on prepared Dataset Builder samples.

The browser prepares the examples (pictures or table rows turned into numbers, with the
train / validation / test split already saved). This module fits a scikit-learn classifier or a PyTorch neural network
on those numbers and reports measured results in the same shape the in-browser trainer uses.
Nothing here is scripted: accuracy, confusion matrix and loss all come from the fitted model.

Owner: Majid.
"""

from __future__ import annotations

import time
import warnings
from collections import OrderedDict
from threading import Lock
from uuid import uuid4
from typing import Literal

import numpy as np
import sklearn
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

MAX_SAMPLES = 5000
MAX_DIMENSIONS = 20000
router = APIRouter()
_models: OrderedDict[str, tuple[object, int, int]] = OrderedDict()
_models_lock = Lock()
MAX_STORED_MODELS = 8


class Sample(BaseModel):
    id: str
    label: int = Field(ge=0)
    x: list[float]


class SampleRequest(BaseModel):
    model: Literal[
        "logistic_regression", "knn", "neural_network", "decision_tree",
        "random_forest", "svm", "naive_bayes",
    ]
    engine: Literal["sklearn", "pytorch"] = "sklearn"
    classes: int = Field(ge=2, le=20)
    epochs: int = Field(30, ge=1, le=400)
    hidden_units: int = Field(32, ge=2, le=256)
    neighbours: int = Field(3, ge=1, le=25)
    seed: int = Field(42, ge=0, le=1_000_000)
    train: list[Sample]
    validation: list[Sample] = []
    test: list[Sample]


class NetworkDiagram(BaseModel):
    inputs: int
    hidden: int
    outputs: int
    inputWeights: list[list[float]]
    outputWeights: list[list[float]]


class SampleResponse(BaseModel):
    model_id: str
    network: NetworkDiagram | None = None
    graph: dict | None = None
    library: str
    accuracy: dict[str, float | None]
    confusion: list[list[int]]
    mistakes: list[dict]
    loss: list[float]
    seconds: float


class PredictRequest(BaseModel):
    model_id: str | None = None
    x: list[float]


def _matrix(samples: list[Sample], dimensions: int) -> tuple[np.ndarray, np.ndarray]:
    for s in samples:
        if len(s.x) != dimensions:
            raise HTTPException(422, "samples have different lengths")
    x = np.asarray([s.x for s in samples], dtype=np.float64).reshape(len(samples), dimensions)
    if not np.isfinite(x).all():
        raise HTTPException(422, "numerical")
    return x, np.asarray([s.label for s in samples], dtype=np.int64)


def _build(req: SampleRequest):
    seed = req.seed
    if req.model == "logistic_regression":
        return LogisticRegression(max_iter=max(req.epochs * 10, 200), random_state=seed)
    if req.model == "knn":
        return KNeighborsClassifier(n_neighbors=req.neighbours)
    if req.model == "neural_network":
        return MLPClassifier(
            hidden_layer_sizes=(req.hidden_units,), max_iter=req.epochs,
            random_state=seed, tol=0.0, n_iter_no_change=req.epochs + 1,
            batch_size=16, learning_rate_init=0.01,
        )
    if req.model == "decision_tree":
        return DecisionTreeClassifier(max_depth=8, random_state=seed)
    if req.model == "random_forest":
        return RandomForestClassifier(n_estimators=60, max_depth=8, random_state=seed, n_jobs=1)
    if req.model == "svm":
        return SVC(probability=True, random_state=seed)
    return GaussianNB()


def _network(first: np.ndarray, second: np.ndarray) -> NetworkDiagram:
    return NetworkDiagram(
        inputs=first.shape[0], hidden=first.shape[1], outputs=second.shape[1],
        inputWeights=first[:5, :8].tolist(), outputWeights=second[:8, :6].tolist(),
    )


class TorchClassifier:
    """CPU ANN with the same predict_proba contract as the scikit-learn classifiers."""

    def __init__(self, req: SampleRequest, x: np.ndarray, y: np.ndarray):
        import torch
        from torch import nn

        self.classes_ = np.arange(req.classes)
        self.loss_curve_: list[float] = []
        self.library = f"PyTorch {torch.__version__.split('+')[0]}"
        inputs = torch.as_tensor(x, dtype=torch.float32)
        self.mean = inputs.mean(dim=0)
        self.scale = inputs.std(dim=0, unbiased=False).clamp_min(1e-6)
        inputs = (inputs - self.mean) / self.scale
        targets = torch.as_tensor(y, dtype=torch.long)
        model = nn.Sequential(nn.Linear(x.shape[1], req.hidden_units), nn.ReLU(),
                              nn.Linear(req.hidden_units, req.classes))
        generator = torch.Generator().manual_seed(req.seed)
        with torch.no_grad():
            for layer in (model[0], model[2]):
                nn.init.kaiming_uniform_(layer.weight, generator=generator)
                layer.bias.zero_()
        optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
        criterion = nn.CrossEntropyLoss()
        for _ in range(req.epochs):
            order = torch.randperm(len(inputs), generator=generator)
            total = 0.0
            for indices in order.split(128):
                optimizer.zero_grad(set_to_none=True)
                loss = criterion(model(inputs[indices]), targets[indices])
                if not bool(torch.isfinite(loss)):
                    raise ValueError("non-finite loss")
                loss.backward()
                optimizer.step()
                total += loss.detach().item() * len(indices)
            self.loss_curve_.append(total / len(inputs))
        self.model = model.eval()
        self.network = _network(model[0].weight.detach().numpy().T, model[2].weight.detach().numpy().T)

    def predict_proba(self, x: np.ndarray) -> np.ndarray:
        import torch

        with torch.inference_mode():
            inputs = (torch.as_tensor(x, dtype=torch.float32) - self.mean) / self.scale
            return self.model(inputs).softmax(dim=1).numpy()


def _probabilities(model, x: np.ndarray, classes: int) -> np.ndarray:
    raw = model.predict_proba(x)
    if not np.isfinite(raw).all():
        raise HTTPException(422, "numerical")
    out = np.zeros((len(x), classes))
    out[:, np.asarray(model.classes_, dtype=int)] = raw
    return out


def _graph(model, req, x, y, test):
    """Small, serializable view of the fitted classifier in encoded feature space."""
    kind = req.model
    if kind == "neural_network":
        return None
    if kind in ("decision_tree", "random_forest"):
        def nodes(estimator):
            tree = estimator.tree_
            return [
                [int(tree.feature[i]), float(tree.threshold[i]),
                 int(tree.children_left[i]), int(tree.children_right[i]),
                 int(model.classes_[tree.value[i, 0].argmax()])]
                for i in range(tree.node_count)
            ]
        forest = [model] if kind == "decision_tree" else model.estimators_
        return {"kind": kind, "trees": [nodes(t) for t in forest]}
    if kind == "knn":
        distances, indices = model.kneighbors(test[:1])
        return {"kind": kind, "near": [
            [float(dist), int(y[j])] for dist, j in zip(distances[0], indices[0])
        ]}
    if kind == "naive_bayes":
        j = int(np.ptp(model.theta_, axis=0).argmax())
        return {"kind": kind, "feature": j, "stats": [
            [int(c), float(mu), float(np.sqrt(var))]
            for c, mu, var in zip(model.classes_, model.theta_[:, j], model.var_[:, j])
        ]}
    end = int(np.flatnonzero(y != y[0])[0])
    line = np.linspace(x[0], x[end], 51)
    return {"kind": kind, "ends": [int(y[0]), int(y[end])],
            "scores": _probabilities(model, line, req.classes).tolist(),
            "rbf": kind == "svm"}


def _score(model, x: np.ndarray, y: np.ndarray, classes: int):
    if not len(x):
        return None, [[0] * classes for _ in range(classes)], [], None
    p = _probabilities(model, x, classes)
    guess = p.argmax(axis=1)
    confusion = np.zeros((classes, classes), dtype=int)
    for truth, g in zip(y, guess):
        confusion[truth][g] += 1
    return float((guess == y).mean()), confusion.tolist(), guess.tolist(), p


@router.post("/train-samples", response_model=SampleResponse)
def train_samples(req: SampleRequest) -> SampleResponse:
    if not req.train or not req.test:
        raise HTTPException(422, "not-ready")
    if len(req.train) + len(req.validation) + len(req.test) > MAX_SAMPLES:
        raise HTTPException(422, "model-size")
    started = time.perf_counter()
    dimensions = len(req.train[0].x)
    if not 0 < dimensions <= MAX_DIMENSIONS:
        raise HTTPException(422, "not-ready")
    x_train, y_train = _matrix(req.train, dimensions)
    if any(s.label >= req.classes for s in req.train + req.validation + req.test):
        raise HTTPException(422, "not-ready")
    if len(set(y_train.tolist())) < 2:
        raise HTTPException(422, "not-ready")
    if req.engine == "pytorch" and req.model != "neural_network":
        raise HTTPException(422, "unsupported-engine-model")
    if req.engine == "pytorch" and req.epochs * len(x_train) * dimensions * req.hidden_units > 1_000_000_000:
        raise HTTPException(422, "model-size")
    try:
        with warnings.catch_warnings():
            # Few epochs on purpose (lessons show learning step by step), so "did not converge" is expected.
            warnings.simplefilter("ignore")
            model = TorchClassifier(req, x_train, y_train) if req.engine == "pytorch" else _build(req)
            if req.engine == "sklearn":
                model.fit(x_train, y_train)
    except ImportError as error:
        raise HTTPException(503, "pytorch-unavailable") from error
    except Exception as error:  # a bad setting must not crash the service
        raise HTTPException(422, "numerical") from error
    x_val, y_val = _matrix(req.validation, dimensions) if req.validation else (np.empty((0, dimensions)), np.empty(0, dtype=np.int64))
    x_test, y_test = _matrix(req.test, dimensions)
    train_acc, _, _, _ = _score(model, x_train, y_train, req.classes)
    val_acc, _, _, _ = _score(model, x_val, y_val, req.classes)
    test_acc, confusion, guess, p = _score(model, x_test, y_test, req.classes)
    mistakes = [
        {"id": s.id, "label": s.label, "predicted": g, "confidence": float(p[i][g])}
        for i, (s, g) in enumerate(zip(req.test, guess)) if g != s.label
    ]
    loss = [float(v) for v in getattr(model, "loss_curve_", [])]
    model_id = uuid4().hex
    with _models_lock:
        _models[model_id] = (model, req.classes, dimensions)
        while len(_models) > MAX_STORED_MODELS:
            _models.popitem(last=False)
    network = getattr(model, "network", None)
    if isinstance(model, MLPClassifier):
        network = _network(*model.coefs_)
    return SampleResponse(
        model_id=model_id, network=network,
        graph=_graph(model, req, x_train, y_train, x_test),
        library=getattr(model, "library", f"scikit-learn {sklearn.__version__}"),
        accuracy={"train": train_acc, "validation": val_acc, "test": test_acc},
        confusion=confusion, mistakes=mistakes, loss=loss,
        seconds=time.perf_counter() - started,
    )


@router.post("/predict-samples")
def predict_samples(req: PredictRequest) -> dict[str, list[float]]:
    with _models_lock:
        key = req.model_id or next(reversed(_models), "")
        entry = _models.get(key)
    if entry is None or len(req.x) != entry[2]:
        raise HTTPException(409, "not-trained")
    model, classes, _ = entry
    p = _probabilities(model, np.asarray([req.x], dtype=np.float64), classes)
    return {"scores": [float(v) for v in p[0]]}
