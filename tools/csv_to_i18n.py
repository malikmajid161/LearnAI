"""Build bilingual chapter dictionaries from the single dialogue CSV source."""

import argparse
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def convert(chapter: Path) -> None:
    with (chapter / "dialogues.csv").open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    for language in ("en", "ur"):
        values = {row["step_id"]: row[language] for row in rows}
        if len(values) != len(rows):
            raise ValueError("Duplicate dialogue keys")
        (chapter / "i18n").mkdir(exist_ok=True)
        (chapter / "i18n" / f"{language}.json").write_text(
            json.dumps(values, ensure_ascii=False, indent=2), encoding="utf-8"
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "chapter",
        nargs="?",
        type=Path,
        default=ROOT
        / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting",
    )
    convert(parser.parse_args().chapter)
    print("Bilingual dialogue dictionaries generated.")
