"""Validate every TS step against the rule and scikit-learn's unshuffled online classifier.

scikit-learn's SGDClassifier(loss='perceptron') is the same linear perceptron loss.
The eta0, initial coefficients and update order are identical. Its documented <=0
tie rule differs from our >=0 binary decision only at exact zero; this dataset is
checked to contain no such training ties. We compare weights, not just accuracy.
"""

import argparse
import json
import subprocess
from pathlib import Path

import numpy as np
from sklearn.linear_model import SGDClassifier

ROOT = Path(__file__).resolve().parents[1]


def validate():
    result = subprocess.run(
        ["node", "--import", "tsx", "tools/model_trace.ts"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    trace = json.loads(result.stdout)
    initial = trace["initial"]
    data = trace["data"]
    classifier = SGDClassifier(
        loss="perceptron",
        penalty=None,
        fit_intercept=True,
        learning_rate="constant",
        eta0=0.18,
        shuffle=False,
        random_state=42,
        tol=None,
    )
    # Initialize sklearn's internal class/shape state, then set exactly the TS seed state.
    classifier.partial_fit(np.array([[0.0, 0.0]]), np.array([0]), classes=np.array([0, 1]))
    classifier.coef_[:] = [initial["w1"], initial["w2"]]
    classifier.intercept_[:] = initial["b"]
    maximum_delta = 0.0
    for update in trace["trace"]:
        mango = data[update["index"]]
        point = np.array([[mango["color"], mango["size"]]])
        score = float(classifier.decision_function(point)[0])
        if abs(score) < 1e-12:
            raise AssertionError("Training hit a tie; compare the explicit tie convention before proceeding.")
        classifier.partial_fit(point, np.array([mango["label"]]))
        actual = np.array([*classifier.coef_[0], classifier.intercept_[0]])
        expected = np.array([update["w1"], update["w2"], update["b"]])
        delta = float(np.max(np.abs(actual - expected)))
        maximum_delta = max(maximum_delta, delta)
        np.testing.assert_allclose(actual, expected, atol=1e-10, rtol=1e-10)
    points = np.array([[m["color"], m["size"]] for m in data])
    labels = np.array([m["label"] for m in data])
    accuracy = float(np.mean(classifier.predict(points) == labels))
    if abs(accuracy - trace["final"]["accuracy"]) > 1e-10:
        raise AssertionError("Training accuracy differs")
    unseen = np.array([[p["color"], p["size"]] for p in trace["holdout"]])
    predictions = classifier.predict(unseen)
    agreement = float(np.mean(predictions == [p["label"] for p in trace["holdout"]]))
    if agreement != 1.0:
        raise AssertionError("Unseen predictions differ")
    return {
        "passed": True,
        "seed": trace["seed"],
        "steps_compared": len(trace["trace"]),
        "max_weight_delta": maximum_delta,
        "training_accuracy": accuracy,
        "epochs": trace["final"]["epoch"],
        "unseen_points": len(unseen),
        "unseen_prediction_agreement": agreement,
        "reference": "sklearn SGDClassifier(loss=perceptron, penalty=None, eta0=0.18, shuffle=False)",
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    report = validate()
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
