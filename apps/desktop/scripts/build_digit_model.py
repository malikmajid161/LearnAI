"""Optional authoring job. Requires scikit-learn; not needed to run/build the app.

Owner: Majid."""
import json
from pathlib import Path

from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestCentroid

ROOT = Path(__file__).resolve().parents[3]


def main():
    pixels, labels = load_digits(return_X_y=True)
    train, test = train_test_split(range(len(labels)), test_size=0.3, random_state=21, stratify=labels)
    model = NearestCentroid().fit(pixels[train], labels[train])
    chosen = []
    for digit in (3, 8, 6):
        chosen.append(next(i for i in test if labels[i] == digit and model.predict(pixels[i:i + 1])[0] == digit))
    chosen.append(next(i for i in test if model.predict(pixels[i:i + 1])[0] != labels[i]))
    data = {
        "source": "UCI Optical Recognition of Handwritten Digits via sklearn.load_digits",
        "license": "CC BY 4.0",
        "attribution": "E. Alpaydin and C. Kaynak (1998), UCI Machine Learning Repository, doi:10.24432/C50P49",
        "seed": 21, "training_count": len(train), "test_count": len(test),
        "model": "NearestCentroid, Euclidean distance",
        "selection": "Three correctly read held-out digits and one misclassified held-out example to demonstrate limitations. Not an accuracy estimate.",
        "centroids": model.centroids_.tolist(),
        "samples": [{"pixels": pixels[i].astype(int).tolist(), "truth": int(labels[i]), "reference": int(model.predict(pixels[i:i + 1])[0])} for i in chosen],
    }
    output = ROOT / "content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/digit-model.json"
    output.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Trained digit model using {len(train)} examples; four held-out references exported.")


if __name__ == "__main__":
    main()
