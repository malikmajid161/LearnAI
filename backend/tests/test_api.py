from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


def test_offline_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["offline"] is True


def test_prediction_is_computed_from_weights():
    params = {"color": 0.8, "size": 0.8, "w1": 1, "w2": 1, "b": -1}
    assert client.post("/predict", json=params).json()["label"] == 1
    params["b"] = -2
    assert client.post("/predict", json=params).json()["label"] == 0


def test_invalid_feature_is_rejected():
    response = client.post("/predict", json={"color": 2, "size": 0.5, "w1": 1, "w2": 1, "b": 0})
    assert response.status_code == 422


def test_no_fake_image_training_capability():
    assert client.get("/capabilities").json()["image_training"] is False
