"""scikit-learn training on prepared Dataset Builder samples.

The browser prepares the examples (pictures or table rows turned into numbers, with the
train / validation / test split already saved). This module only fits a scikit-learn model
on those numbers and reports measured results in the same shape the in-browser trainer uses.
Nothing here is scripted: accuracy, confusion matrix and loss all come from the fitted model.

Owner: Majid.
"""

from __future__ import annotations

import time
import warnings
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
_last: dict[str, object] = {}


class Sample(BaseModel):
    id: str
    label: int = Field(ge=0)
    x: list[float]


class SampleRequest(BaseModel):
    model: Literal[
        "logistic_regression", "knn", "neural_network", "decision_tree",
        "random_forest", "svm", "naive_bayes",
    ]
    classes: int = Field(ge=2, le=20)
    epochs: int = Field(30, ge=1, le=400)
    hidden_units: int = Field(32, ge=2, le=256)
    neighbours: int = Field(3, ge=1, le=25)
    seed: int = Field(42, ge=0, le=1_000_000)
    train: list[Sample]
    validation: list[Sample] = []
    test: list[Sample]


class SampleResponse(BaseModel):
    library: str
    accuracy: dict[str, float | None]
    confusion: list[list[int]]
    mistakes: list[dict]
    loss: list[float]
    seconds: float


class PredictRequest(BaseModel):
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


def _probabilities(model, x: np.ndarray, classes: int) -> np.ndarray:
    raw = model.predict_proba(x)
    out = np.zeros((len(x), classes))
    out[:, np.asarray(model.classes_, dtype=int)] = raw
    return out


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
    model = _build(req)
    try:
        with warnings.catch_warnings():
            # Few epochs on purpose (lessons show learning step by step), so "did not converge" is expected.
            warnings.simplefilter("ignore")
            model.fit(x_train, y_train)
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
    _last.update(model=model, classes=req.classes, dimensions=dimensions)
    return SampleResponse(
        library=f"scikit-learn {sklearn.__version__}",
        accuracy={"train": train_acc, "validation": val_acc, "test": test_acc},
        confusion=confusion, mistakes=mistakes, loss=loss,
        seconds=time.perf_counter() - started,
    )


@router.post("/predict-samples")
def predict_samples(req: PredictRequest) -> dict[str, list[float]]:
    model = _last.get("model")
    if model is None or len(req.x) != _last["dimensions"]:
        raise HTTPException(409, "not-trained")
    p = _probabilities(model, np.asarray([req.x], dtype=np.float64), int(_last["classes"]))
    return {"scores": [float(v) for v in p[0]]}
