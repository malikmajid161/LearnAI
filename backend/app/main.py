"""Loopback-only backend scaffold. M4 image training is a later roadmap task."""

from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field

from backend.ml.perceptron import Perceptron

app = FastAPI(title="LearnAI local backend", version="0.1.0")


class PredictionRequest(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False, extra="forbid")
    color: float = Field(ge=0, le=1)
    size: float = Field(ge=0, le=1)
    w1: float
    w2: float
    b: float


@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0", "scope": "month1-perceptron", "offline": True}


@app.post("/predict")
def predict(request: PredictionRequest):
    model = Perceptron(request.w1, request.w2, request.b)
    return {
        "label": model.predict(request.color, request.size),
        "margin": model.margin(request.color, request.size),
    }


@app.get("/capabilities")
def capabilities():
    return {
        "perceptron": True,
        "image_training": False,
        "notes": "The browser worker owns the live Month 1 lesson. M4 follows in Month 4.",
    }
