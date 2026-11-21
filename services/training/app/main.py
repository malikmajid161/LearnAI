"""Training service bootstrap. Model endpoints are added by later specs."""

from fastapi import FastAPI

app = FastAPI(title="LearnAI Training")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
