"""Local training service for the LearnAI Training Lab. Binds to the lab PC only.

Run from services/training:  python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

Owner: Majid."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from fastapi import HTTPException

from . import images
from .training import TrainRequest, TrainResponse, train

app = FastAPI(title="LearnAI Training")
app.add_middleware(
    CORSMiddleware,
    # The dev server, and the packaged app, which loads from file:// (Origin "null").
    allow_origins=["null", "file://", "http://127.0.0.1:4330", "http://localhost:4330", "http://127.0.0.1:8100", "http://localhost:8100"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/train", response_model=TrainResponse)
def run_training(request: TrainRequest) -> TrainResponse:
    return train(request)


class Predict(images.BaseModel):
    images: list[str] = images.Field(min_length=1, max_length=20)


def refuse(error: images.Rejected):
    raise HTTPException(422, str(error))


@app.post("/image-train", status_code=202)
def start_image_training(request: images.TrainImages) -> dict:
    try:
        return images.status(images.start(request))
    except images.Rejected as error:
        refuse(error)


def find_job(job_id: str) -> images.Job:
    job = images.JOBS.get(job_id)
    if job is None:
        raise HTTPException(404, "unknown-run")
    return job


@app.get("/image-train/{job_id}")
def image_training_status(job_id: str) -> dict:
    return images.status(find_job(job_id))


@app.post("/image-train/{job_id}/predict")
def image_prediction(job_id: str, body: Predict) -> list[dict]:
    try:
        return images.predict(find_job(job_id), body.images)
    except images.Rejected as error:
        refuse(error)
