import base64
import io
import sys
import time
from pathlib import Path

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import app  # noqa: E402

client = TestClient(app)


def picture(colour, seed):
    rng = np.random.default_rng(seed)
    pixels = np.clip(np.array(colour) + rng.normal(0, 25, (24, 24, 3)), 0, 255).astype("uint8")
    out = io.BytesIO()
    Image.fromarray(pixels).save(out, "PNG")
    return "data:image/png;base64," + base64.b64encode(out.getvalue()).decode()


def dataset(per=14):
    items = []
    for label, colour in (("red", (200, 40, 40)), ("blue", (40, 40, 200))):
        for n in range(per):
            split = "test" if n < 3 else "validation" if n < 5 else "train"
            items.append({"id": f"{label}{n}", "label": label, "split": split,
                          "data": picture(colour, hash((label, n)) % 10_000)})
    return items


def finish(job_id):
    for _ in range(100):
        body = client.get(f"/image-train/{job_id}").json()
        if body["state"] != "running":
            return body
        time.sleep(0.1)
    raise AssertionError("training did not finish")


@pytest.mark.parametrize("model", ["logistic_regression", "neural_network", "knn"])
def test_trains_on_the_images_it_is_given(model):
    started = client.post("/image-train", json={"settings": {"model": model, "epochs": 10}, "items": dataset()})
    assert started.status_code == 202, started.text
    body = finish(started.json()["id"])
    assert body["state"] == "done", body
    result = body["result"]
    assert result["sizes"] == {"train": 18, "validation": 4, "test": 6}
    assert result["accuracy"]["test"] >= 0.9  # red and blue are easy to tell apart
    assert sum(map(sum, result["confusion"])) == 6
    assert len(result["mistakes"]) == round((1 - result["accuracy"]["test"]) * 6)


def test_neural_network_reports_measured_progress():
    job = client.post("/image-train", json={"settings": {"model": "neural_network", "epochs": 12}, "items": dataset()}).json()
    body = finish(job["id"])
    assert body["epoch"] == body["total"] == 12
    assert len(body["result"]["loss"]) == 12


def test_wrong_labels_give_poor_test_accuracy():
    items = dataset(per=20)
    for item in items:
        if item["split"] == "test":  # swapped labels on the reserved test images
            item["label"] = "blue" if item["label"] == "red" else "red"
    body = finish(client.post("/image-train", json={"items": items}).json()["id"])
    assert body["result"]["accuracy"]["test"] <= 0.2
    assert body["result"]["accuracy"]["train"] >= 0.9


def test_predicts_a_new_image():
    job = client.post("/image-train", json={"items": dataset()}).json()
    finish(job["id"])
    reply = client.post(f"/image-train/{job['id']}/predict", json={"images": [picture((210, 30, 30), 7), picture((30, 30, 210), 8)]})
    assert [p["label"] for p in reply.json()] == ["red", "blue"]


def test_explains_what_to_fix_before_training():
    items = dataset()
    one_class = [i for i in items if i["label"] == "red"]
    assert client.post("/image-train", json={"items": one_class}).json()["detail"] == "need-two-categories"
    few = [i for i in items if not (i["label"] == "blue" and i["split"] == "train")]
    assert client.post("/image-train", json={"items": few}).json()["detail"] == "too-few-training:blue"
    little = [i for i in items if i["label"] == "red" or i["split"] != "train"] + [
        i for i in items if i["label"] == "blue" and i["split"] == "train"][:2]
    assert client.post("/image-train", json={"items": little}).json()["detail"] == "too-few-training:blue"


def test_refuses_files_that_are_not_images():
    items = dataset()
    items[0]["data"] = "data:text/plain;base64," + base64.b64encode(b"hello").decode()
    assert client.post("/image-train", json={"items": items}).json()["detail"] == "unsupported-image"
    items[0]["data"] = "not base64 !!"
    assert client.post("/image-train", json={"items": items}).json()["detail"] == "unreadable-image"


def test_unknown_run_is_a_404():
    assert client.get("/image-train/nope").status_code == 404
