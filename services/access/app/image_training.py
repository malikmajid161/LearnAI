"""Authenticated image-training routes for students connected to the school server."""
from fastapi import APIRouter, Header, HTTPException
from services.training.app import images
from .main import current_user

router = APIRouter(prefix="/training")
owners: dict[str, str] = {}

class Predict(images.BaseModel):
    images: list[str] = images.Field(min_length=1, max_length=20)

def own_job(job_id, authorization):
    user = current_user(authorization)
    job = images.JOBS.get(job_id)
    if job is None or owners.get(job_id) != user["id"]:
        raise HTTPException(404, "unknown-run")
    return job

@router.post("/image-train", status_code=202)
def start(request: images.TrainImages, authorization: str = Header(default="")):
    user = current_user(authorization)
    try:
        job = images.start(request)
        owners[job.id] = user["id"]
        for key in list(owners):
            if key not in images.JOBS: owners.pop(key, None)
        return images.status(job)
    except images.Rejected as error:
        raise HTTPException(422, str(error)) from error

@router.get("/image-train/{job_id}")
def status(job_id: str, authorization: str = Header(default="")):
    return images.status(own_job(job_id, authorization))

@router.post("/image-train/{job_id}/predict")
def predict(job_id: str, request: Predict, authorization: str = Header(default="")):
    job = own_job(job_id, authorization)
    try:
        return images.predict(job, request.images)
    except images.Rejected as error:
        raise HTTPException(422, str(error)) from error
