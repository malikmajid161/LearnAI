"""Local training service for the LearnAI Training Lab. Binds to the lab PC only.

Run from services/training:  python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

Owner: Majid."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sklearn

from .samples import router as samples_router

try:  # the older synthetic lab needs PyTorch; the sample trainer below only needs scikit-learn
    from .training import TrainRequest, TrainResponse, torch, train
except ImportError:  # pragma: no cover
    train = None
    torch = None

app = FastAPI(title="LearnAI Training")
app.add_middleware(
    CORSMiddleware,
    # The dev server, and the packaged app, which loads from file:// (Origin "null").
    allow_origins=["null", "file://", "http://127.0.0.1:4330", "http://localhost:4330"],
    allow_origin_regex=r"^http://(127\.0\.0\.1|localhost)(:\d+)?$",
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/capabilities")
def capabilities():
    return {
        "service": "learnai-training",
        "sklearn": sklearn.__version__,
        "pytorch": str(torch.__version__) if torch is not None else None,
    }


app.include_router(samples_router)


if train is not None:

    @app.post("/train", response_model=TrainResponse)
    def run_training(request: TrainRequest) -> TrainResponse:
        return train(request)
