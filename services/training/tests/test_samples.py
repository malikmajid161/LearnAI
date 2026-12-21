"""Tests for the scikit-learn sample trainer (the Dataset Builder engine)."""
import sys
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app  # noqa: E402

client = TestClient(app)


def _blobs(n, seed):
    rng = np.random.default_rng(seed)
    out = []
    for i in range(n):
        label = i % 2
        centre = 0.2 if label == 0 else 0.8
        out.append({"id": f"s{seed}-{i}", "label": label, "x": (centre + rng.normal(0, 0.05, 6)).clip(0, 1).tolist()})
    return out


def _body(model, **extra):
    return {"model": model, "classes": 2, "train": _blobs(40, 1), "validation": _blobs(10, 2), "test": _blobs(20, 3), **extra}


def test_every_model_trains_and_reports_measured_numbers():
    for model in ["logistic_regression", "knn", "neural_network", "decision_tree", "random_forest", "svm", "naive_bayes"]:
        r = client.post("/train-samples", json=_body(model, epochs=30))
        assert r.status_code == 200, (model, r.text)
        d = r.json()
        if model == "neural_network":
            assert d["network"] and d["graph"] is None
        else:
            graph = d["graph"]
            assert graph["kind"] == model
            if "trees" in graph:
                assert len(graph["trees"]) == (60 if model == "random_forest" else 1)
                assert all(tree[0][2] > 0 for tree in graph["trees"])
            if "scores" in graph:
                assert len(graph["scores"]) == 51
                assert np.allclose(np.sum(graph["scores"], axis=1), 1)
            if "near" in graph:
                assert all(label == 0 for _, label in graph["near"])
            if "stats" in graph:
                assert all(sd > 0 for _, _, sd in graph["stats"])
        assert d["library"].startswith("scikit-learn")
        assert d["accuracy"]["test"] >= 0.9, model
        assert sum(sum(row) for row in d["confusion"]) == 20


def test_neural_network_reports_loss_curve_and_predicts():
    r = client.post("/train-samples", json=_body("neural_network", epochs=20))
    assert len(r.json()["loss"]) == 20
    p = client.post("/predict-samples", json={"x": [0.8] * 6})
    assert p.status_code == 200
    scores = p.json()["scores"]
    assert len(scores) == 2 and scores[1] > scores[0]


def test_bad_requests_are_refused_not_crashed():
    one_class = _body("knn")
    for s in one_class["train"]:
        s["label"] = 0
    assert client.post("/train-samples", json=one_class).status_code == 422
    ragged = _body("knn")
    ragged["train"][0]["x"] = [0.1]
    assert client.post("/train-samples", json=ragged).status_code == 422
    nan = _body("knn")
    raw = __import__("json").dumps(nan, allow_nan=True).replace("[0.", "[NaN, 0.", 1)
    r = client.post("/train-samples", content=raw, headers={"Content-Type": "application/json"})
    assert r.status_code == 422
    assert client.post("/predict-samples", json={"x": [0.5]}).status_code == 409


def test_cors_allows_the_local_app():
    r = client.options("/train-samples", headers={"Origin": "http://127.0.0.1:4330", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"})
    assert r.status_code == 200


def test_pytorch_ann_keeps_its_own_model_after_another_training_run():
    response = client.post("/train-samples", json=_body(
        "neural_network", engine="pytorch", epochs=30, hidden_units=12,
    ))
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["library"].startswith("PyTorch ")
    assert result["accuracy"]["test"] >= 0.9
    assert result["loss"][-1] < result["loss"][0]
    assert result["network"]["inputs"] == 6
    assert result["network"]["hidden"] == 12
    query = {"model_id": result["model_id"], "x": [0.8] * 6}
    before = client.post("/predict-samples", json=query).json()["scores"]
    assert client.post("/train-samples", json=_body("random_forest")).status_code == 200
    assert client.post("/predict-samples", json=query).json()["scores"] == before
    assert before[1] > before[0]


def test_pytorch_rejects_non_neural_models():
    response = client.post("/train-samples", json=_body("knn", engine="pytorch"))
    assert response.status_code == 422
    assert response.json()["detail"] == "unsupported-engine-model"
