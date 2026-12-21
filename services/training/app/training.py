"""Real model training for the LearnAI Training Lab.

Every number returned here is computed by scikit-learn or PyTorch on the request's
data. Nothing is scripted. Sizes are bounded so a run stays short on a lab PC (CPU only).

Owner: Majid.
"""

from __future__ import annotations

import time
from typing import Literal

import numpy as np
import torch
from pydantic import BaseModel, Field
from sklearn.datasets import make_blobs, make_circles, make_moons
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
from torch import nn


class TrainRequest(BaseModel):
    dataset: Literal["moons", "circles", "blobs"] = "moons"
    algorithm: Literal["logistic_regression", "decision_tree", "neural_network"] = (
        "logistic_regression"
    )
    samples: int = Field(300, ge=60, le=1000)
    noise: float = Field(0.2, ge=0.0, le=0.6)
    test_fraction: float = Field(0.25, ge=0.1, le=0.5)
    seed: int = Field(42, ge=0, le=1_000_000)
    max_depth: int = Field(4, ge=1, le=15)
    hidden_units: int = Field(16, ge=2, le=64)
    epochs: int = Field(120, ge=1, le=400)
    learning_rate: float = Field(0.03, gt=0.0, le=0.5)


class Point(BaseModel):
    x: float
    y: float
    label: int
    predicted: int


class TrainResponse(BaseModel):
    library: str
    train_size: int
    test_size: int
    train_accuracy: float
    test_accuracy: float
    confusion: list[list[int]]
    loss_history: list[float]
    test_points: list[Point]
    seconds: float


def make_data(req: TrainRequest) -> tuple[np.ndarray, np.ndarray]:
    if req.dataset == "moons":
        return make_moons(req.samples, noise=req.noise, random_state=req.seed)
    if req.dataset == "circles":
        return make_circles(req.samples, noise=req.noise, factor=0.5, random_state=req.seed)
    return make_blobs(
        req.samples, centers=2, cluster_std=0.8 + 4 * req.noise, random_state=req.seed
    )


def _fit_torch(req, x_train, y_train, x_train_eval, x_test):
    with torch.random.fork_rng(devices=[]):
        torch.manual_seed(req.seed)
        model = nn.Sequential(
            nn.Linear(2, req.hidden_units),
            nn.ReLU(),
            nn.Linear(req.hidden_units, req.hidden_units),
            nn.ReLU(),
            nn.Linear(req.hidden_units, 2),
        )
        inputs = torch.tensor(x_train, dtype=torch.float32)
        targets = torch.tensor(y_train, dtype=torch.long)
        optimizer = torch.optim.Adam(model.parameters(), lr=req.learning_rate)
        loss_fn = nn.CrossEntropyLoss()
        history = []
        for _ in range(req.epochs):
            optimizer.zero_grad()
            loss = loss_fn(model(inputs), targets)
            loss.backward()
            optimizer.step()
            history.append(float(loss.detach()))

        def predict(values):
            with torch.no_grad():
                return model(torch.tensor(values, dtype=torch.float32)).argmax(1).numpy()

        return predict(x_train_eval), predict(x_test), history


def train(req: TrainRequest) -> TrainResponse:
    started = time.perf_counter()
    x, y = make_data(req)
    raw_train, raw_test, y_train, y_test = train_test_split(
        x, y, test_size=req.test_fraction, random_state=req.seed, stratify=y
    )
    # Fitted on training rows only, so no information leaks from the test set.
    scaler = StandardScaler().fit(raw_train)
    x_train, x_test = scaler.transform(raw_train), scaler.transform(raw_test)

    history: list[float] = []
    if req.algorithm == "neural_network":
        library = f"PyTorch {torch.__version__.split('+')[0]}"
        train_pred, test_pred, history = _fit_torch(req, x_train, y_train, x_train, x_test)
    else:
        import sklearn

        library = f"scikit-learn {sklearn.__version__}"
        model = (
            LogisticRegression(random_state=req.seed)
            if req.algorithm == "logistic_regression"
            else DecisionTreeClassifier(max_depth=req.max_depth, random_state=req.seed)
        ).fit(x_train, y_train)
        train_pred, test_pred = model.predict(x_train), model.predict(x_test)

    return TrainResponse(
        library=library,
        train_size=len(y_train),
        test_size=len(y_test),
        train_accuracy=float((train_pred == y_train).mean()),
        test_accuracy=float((test_pred == y_test).mean()),
        confusion=confusion_matrix(y_test, test_pred, labels=[0, 1]).tolist(),
        loss_history=history,
        test_points=[
            Point(x=float(p[0]), y=float(p[1]), label=int(t), predicted=int(q))
            for p, t, q in zip(raw_test, y_test, test_pred)
        ],
        seconds=round(time.perf_counter() - started, 3),
    )
