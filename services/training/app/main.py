"""Local training service for the LearnAI Training Lab. Binds to the lab PC only.

Run from services/training:  python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

Owner: Majid."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .training import TrainRequest, TrainResponse, train

app = FastAPI(title="LearnAI Training")
app.add_middleware(
    CORSMiddleware,
    # The dev server, and the packaged app, which loads from file:// (Origin "null").
    allow_origins=["null", "file://", "http://127.0.0.1:4330", "http://localhost:4330"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/train", response_model=TrainResponse)
def run_training(request: TrainRequest) -> TrainResponse:
    return train(request)
