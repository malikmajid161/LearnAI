"""Validate schema, bilingual references, declared assets, quiz links and SVG style."""

import argparse
import csv
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

from jsonschema import Draft7Validator

ROOT = Path(__file__).resolve().parents[1]


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def commands(items):
    for item in items:
        yield item
        if item["type"] == "branch":
            yield from commands(item["then"])
            yield from commands(item["otherwise"])


def check(chapter):
    failures = []
    scene = read_json(chapter / "scenes.json")
    failures.extend(
        f"Schema: {e.json_path}: {e.message}"
        for e in Draft7Validator(read_json(ROOT / "content/scenes.schema.json")).iter_errors(scene)
    )
    dictionaries = {lang: read_json(chapter / "i18n" / f"{lang}.json") for lang in ("en", "ur")}
    if set(dictionaries["en"]) != set(dictionaries["ur"]):
        failures.append("English/Urdu keys do not match")
    keys = [s["titleKey"] for s in scene["scenes"]]
    ids = {m["id"] for m in scene["dataset"]}
    if len(ids) != len(scene["dataset"]):
        failures.append("Duplicate mango IDs")
    scene_ids = {s["id"] for s in scene["scenes"]}
    if len(scene_ids) != len(scene["scenes"]):
        failures.append("Duplicate scene IDs")
    for item in commands([c for s in scene["scenes"] for c in s["commands"]]):
        if "key" in item:
            keys.append(item["key"])
        if item["type"] == "toGraph" and not set(item["ids"]).issubset(ids):
            failures.append("toGraph references unknown mango IDs")
        for path in item.get("audio", {}).values():
            if not (chapter / path).is_file():
                failures.append(f"Missing declared audio: {path}")
    with (chapter / "dialogues.csv").open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    for row in rows:
        for language in ("en", "ur"):
            if not row[language].strip():
                failures.append(f"Empty {language} dialogue: {row['step_id']}")
            if dictionaries[language].get(row["step_id"]) != row[language]:
                failures.append(f"Stale {language} dictionary: {row['step_id']}")
            audio = row[f"audio_{language}"]
            if audio and not (chapter / "audio" / audio).is_file():
                failures.append(f"Missing audio: {audio}")
    for key in keys:
        for lang, dictionary in dictionaries.items():
            if not dictionary.get(key):
                failures.append(f"Missing {lang} key: {key}")
    palette = set(re.findall(r"#[0-9A-Fa-f]{6}", (ROOT / "docs/style-guide.md").read_text()))
    palette = {color.lower() for color in palette}
    for name, relative in scene["assets"].items():
        path = chapter / relative
        if not path.is_file():
            failures.append(f"Missing image: {relative}")
            continue
        if path.suffix != ".svg":
            continue
        source = path.read_text(encoding="utf-8")
        svg = ET.fromstring(source)
        colors = {color.lower() for color in re.findall(r"#[0-9A-Fa-f]{6}", source)}
        if not colors.issubset(palette):
            failures.append(f"Palette mismatch: {relative}")
        if (
            svg.get("stroke-width") != "6"
            or svg.get("stroke-linecap") != "round"
            or svg.get("stroke-linejoin") != "round"
        ):
            failures.append(f"Outline style mismatch: {relative}")
        if any(node.get("stroke-width", "6") != "6" for node in svg.iter()):
            failures.append(f"Child outline width mismatch: {relative}")
        if any(node.tag.endswith(("text", "script", "foreignObject")) for node in svg.iter()):
            failures.append(f"Text or executable content in artwork: {relative}")
        if name in ("robo", "ali", "abbu"):
            parts = {node.get("id") for node in svg.iter()}
            if not {"head", "body", "armL", "armR", "face"}.issubset(parts):
                failures.append(f"Missing puppet parts: {relative}")
            if (svg.get("width"), svg.get("height")) != ("1024", "1024"):
                failures.append(f"Character size mismatch: {relative}")
        if name in ("sky", "middle", "front") and (svg.get("width"), svg.get("height")) != ("1920", "1080"):
            failures.append(f"Background size mismatch: {relative}")
    quiz = read_json(chapter / "quiz.json")
    if len(quiz["questions"]) < 5 or quiz["passingScore"] != 70:
        failures.append("Quiz needs at least 5 questions and a 70% gate")
    for question in quiz["questions"]:
        if question["scene"] not in scene_ids:
            failures.append("Quiz links to an unknown scene")
        if not question.get("en") or not question.get("ur"):
            failures.append("Quiz question is not bilingual")
    return failures


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "chapter",
        nargs="?",
        type=Path,
        default=ROOT
        / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting",
    )
    problems = check(parser.parse_args().chapter)
    if problems:
        print("\n".join(problems))
        raise SystemExit(1)
    print("PASS: schema, references, SVG style, bilingual content and quiz links.")
