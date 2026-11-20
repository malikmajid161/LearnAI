import json
from pathlib import Path

from backend.ml.perceptron import Perceptron
from tools.check_chapter import check

ROOT = Path(__file__).resolve().parents[2]


def test_content_integrity():
    assert (
        check(
            ROOT
            / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting"
        )
        == []
    )


def test_python_update_rule():
    model = Perceptron(0.0, 0.0, -1.0)
    assert model.train_step(0.8, 0.7, 1) == 1
    assert abs(model.w1 - 0.144) < 1e-12
    assert abs(model.w2 - 0.126) < 1e-12
    assert abs(model.b + 0.82) < 1e-12


def test_reference_learns_actual_chapter_data():
    data = json.loads(
        (
            ROOT
            / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/scenes.json"
        ).read_text()
    )["dataset"]
    model = Perceptron(-0.2, 0.1, 0.1)
    for _ in range(100):
        errors = sum(abs(model.train_step(m["color"], m["size"], m["label"])) for m in data)
        if not errors:
            break
    assert all(model.predict(m["color"], m["size"]) == m["label"] for m in data)
