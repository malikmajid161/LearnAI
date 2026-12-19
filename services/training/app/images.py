"""Image-dataset training for the LearnAI Training Lab (FR-TRN-001..008).

Every accuracy, confusion count and prediction returned here is computed by scikit-learn on the
images in the request. Images arrive already shrunk by the app; they are checked here before use
(NFR-SEC-003). Owner: Majid.
"""

from __future__ import annotations

import base64
import binascii
import io
import threading
import time
import uuid
from typing import Literal

import numpy as np
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel, Field
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
from sklearn.neighbors import KNeighborsClassifier
from sklearn.neural_network import MLPClassifier

SIZE = 24
MAX_IMAGES = 600
MAX_BYTES = 200_000
MAX_JOBS = 30


class Item(BaseModel):
    id: str = Field(max_length=60)
    label: str = Field(max_length=40)
    split: Literal["train", "validation", "test"]
    data: str = Field(max_length=MAX_BYTES * 2)  # a data URL or base64


class Settings(BaseModel):
    model: Literal["logistic_regression", "neural_network", "knn"] = "logistic_regression"
    epochs: int = Field(30, ge=1, le=200)
    hidden_units: int = Field(32, ge=2, le=128)
    neighbours: int = Field(3, ge=1, le=15)
    seed: int = Field(42, ge=0, le=1_000_000)


class TrainImages(BaseModel):
    settings: Settings = Settings()
    items: list[Item] = Field(min_length=1, max_length=MAX_IMAGES)


class Rejected(ValueError):
    """The dataset or settings cannot be trained yet. The message says what to correct."""


def decode(data: str) -> np.ndarray:
    """One image as a flat vector of SIZE*SIZE*3 numbers in 0..1. Anything unreadable is refused."""
    raw = data.split(",", 1)[1] if data.startswith("data:") else data
    try:
        blob = base64.b64decode(raw, validate=True)
    except (binascii.Error, ValueError) as error:
        raise Rejected("unreadable-image") from error
    if len(blob) > MAX_BYTES:
        raise Rejected("image-too-large")
    try:
        with Image.open(io.BytesIO(blob)) as image:
            if image.format not in {"PNG", "JPEG", "WEBP"}:
                raise Rejected("unsupported-image")
            image = image.convert("RGB").resize((SIZE, SIZE))
    except (UnidentifiedImageError, OSError) as error:
        raise Rejected("unsupported-image") from error
    return np.asarray(image, dtype=np.float32).ravel() / 255.0


def check(items: list[Item]) -> None:
    """FR-TRN-003: say what needs correcting before any training starts."""
    labels = sorted({i.label for i in items})
    if len(labels) < 2:
        raise Rejected("need-two-categories")
    for label in labels:
        mine = [i for i in items if i.label == label]
        if sum(1 for i in mine if i.split == "train") < 3:
            raise Rejected(f"too-few-training:{label}")
        if not any(i.split == "test" for i in mine):
            raise Rejected(f"no-test-images:{label}")
    if len({i.id for i in items}) != len(items):
        raise Rejected("duplicate-image")


def build_model(settings: Settings):
    if settings.model == "logistic_regression":
        return LogisticRegression(max_iter=300)
    if settings.model == "knn":
        return KNeighborsClassifier(n_neighbors=settings.neighbours)
    return MLPClassifier(
        hidden_layer_sizes=(settings.hidden_units,), max_iter=1, warm_start=True,
        random_state=settings.seed, learning_rate_init=0.01,
    )


def accuracy(model, x, y) -> float | None:
    return float(model.score(x, y)) if len(y) else None


class Job:
    def __init__(self, request: TrainImages):
        self.id = uuid.uuid4().hex[:12]
        self.request = request
        self.state = "running"
        self.epoch = 0
        self.total = request.settings.epochs if request.settings.model == "neural_network" else 1
        self.loss: list[float] = []
        self.result: dict | None = None
        self.error = ""
        self.model = None
        self.labels: list[str] = []
        self.started = time.time()


JOBS: dict[str, Job] = {}


def start(request: TrainImages) -> Job:
    """Validate now (so the caller gets the reason), then train in the background."""
    check(request.items)
    for item in request.items:
        decode(item.data)
    while len(JOBS) >= MAX_JOBS:
        JOBS.pop(next(iter(JOBS)))
    job = Job(request)
    JOBS[job.id] = job
    threading.Thread(target=run, args=(job,), daemon=True).start()
    return job


def run(job: Job) -> None:
    try:
        items, settings = job.request.items, job.request.settings
        job.labels = sorted({i.label for i in items})
        index = {label: n for n, label in enumerate(job.labels)}
        vectors = {i.id: decode(i.data) for i in items}

        def part(name):
            chosen = [i for i in items if i.split == name]
            x = np.array([vectors[i.id] for i in chosen]) if chosen else np.empty((0, SIZE * SIZE * 3))
            return chosen, x, np.array([index[i.label] for i in chosen])

        _, x_train, y_train = part("train")
        _, x_val, y_val = part("validation")
        test_items, x_test, y_test = part("test")
        model = build_model(settings)
        if settings.model == "neural_network":
            for epoch in range(settings.epochs):
                model.fit(x_train, y_train)  # one pass each time: warm_start keeps the weights
                job.loss.append(float(model.loss_))
                job.epoch = epoch + 1
        else:
            model.fit(x_train, y_train)
            job.epoch = 1
        predicted = model.predict(x_test)
        proba = model.predict_proba(x_test)
        mistakes = [
            {"id": it.id, "label": it.label, "predicted": job.labels[int(p)],
             "confidence": float(proba[n].max())}
            for n, (it, p) in enumerate(zip(test_items, predicted))
            if job.labels[int(p)] != it.label
        ]
        job.model = model
        job.result = {
            "labels": job.labels,
            "model": settings.model,
            "sizes": {"train": len(y_train), "validation": len(y_val), "test": len(y_test)},
            "accuracy": {
                "train": accuracy(model, x_train, y_train),
                "validation": accuracy(model, x_val, y_val),
                "test": accuracy(model, x_test, y_test),
            },
            "confusion": confusion_matrix(y_test, predicted, labels=list(range(len(job.labels)))).tolist(),
            "mistakes": mistakes,
            "loss": job.loss,
            "seconds": round(time.time() - job.started, 2),
        }
        job.state = "done"
    except Exception as error:  # reported to the student with a way to retry
        job.state = "failed"
        job.error = str(error)[:200]


def status(job: Job) -> dict:
    return {
        "id": job.id, "state": job.state, "epoch": job.epoch, "total": job.total,
        "seconds": round(time.time() - job.started, 2), "result": job.result, "error": job.error,
    }


def predict(job: Job, images: list[str]) -> list[dict]:
    if job.state != "done" or job.model is None:
        raise Rejected("model-not-ready")
    x = np.array([decode(data) for data in images])
    proba = job.model.predict_proba(x)
    out = []
    for row in proba:
        order = np.argsort(row)[::-1]
        out.append({
            "label": job.labels[int(order[0])],
            "scores": {job.labels[int(k)]: float(row[k]) for k in order},
        })
    return out
