import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app  # noqa: E402

client = TestClient(app)
ALGORITHMS = ["logistic_regression", "decision_tree", "neural_network"]


def run(**body):
    response = client.post("/train", json=body)
    assert response.status_code == 200, response.text
    return response.json()


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("algorithm", ALGORITHMS)
def test_metrics_are_consistent_with_predictions(algorithm):
    result = run(algorithm=algorithm)
    points = result["test_points"]
    correct = sum(p["label"] == p["predicted"] for p in points)
    assert len(points) == result["test_size"] == 75
    assert result["test_accuracy"] == pytest.approx(correct / len(points))
    assert sum(map(sum, result["confusion"])) == len(points)
    assert result["confusion"][0][0] + result["confusion"][1][1] == correct


@pytest.mark.parametrize("algorithm", ALGORITHMS)
def test_same_seed_same_result(algorithm):
    a, b = run(algorithm=algorithm, seed=7), run(algorithm=algorithm, seed=7)
    a.pop("seconds"), b.pop("seconds")
    assert a == b


def test_neural_network_really_learns():
    history = run(algorithm="neural_network")["loss_history"]
    assert len(history) == 120
    assert history[-1] < history[0] / 2


def test_network_solves_what_a_straight_line_cannot():
    linear = run(dataset="circles", noise=0.05, algorithm="logistic_regression")
    network = run(dataset="circles", noise=0.05, algorithm="neural_network")
    assert linear["test_accuracy"] < 0.7
    assert network["test_accuracy"] > 0.9


@pytest.mark.parametrize(
    "body",
    [{"samples": 10}, {"epochs": 100000}, {"algorithm": "magic"}, {"dataset": "../x"}],
)
def test_invalid_requests_are_rejected(body):
    assert client.post("/train", json=body).status_code == 422
