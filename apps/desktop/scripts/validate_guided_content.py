"""Validate authored Chapter 3–4 content against unchanged contracts. Owner: Majid."""
import json
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[3]


def main():
    schemas = {p.name: json.loads(p.read_text(encoding="utf-8"))
               for p in (ROOT / "contracts/schemas").glob("*.json")}
    registry = Registry().with_resources((schema["$id"], Resource.from_contents(schema))
                                         for schema in schemas.values())
    checked = 0
    clips = 0
    for chapter_pattern in ("ch03_*", "ch04_*"):
        chapter = next((ROOT / "content/chapters").glob(chapter_pattern))
        for folder in sorted(chapter.glob("lesson*")):
            for filename, schema in (("scene.json", "scene.schema.json"),
                                     ("strings.json", "strings.schema.json"),
                                     ("quiz.json", "quiz-bank.schema.json")):
                data = json.loads((folder / filename).read_text(encoding="utf-8"))
                Draft202012Validator(schemas[schema], registry=registry).validate(data)
                checked += 1
            scene = json.loads((folder / "scene.json").read_text(encoding="utf-8"))
            strings = json.loads((folder / "strings.json").read_text(encoding="utf-8"))["strings"]
            for section in scene["beats"]:
                assert all(strings[section["narration"]["string"]][lang] for lang in ("en", "ur"))
                clip = folder / "audio/en" / section["narration"]["audio"]["en"]
                assert clip.is_file() and clip.stat().st_size > 1000, section["id"]
                clips += 1
        for filename, schema in (("bank.json", "quiz-bank.schema.json"),
                                 ("strings.json", "strings.schema.json")):
            data = json.loads((chapter / "quiz" / filename).read_text(encoding="utf-8"))
            Draft202012Validator(schemas[schema], registry=registry).validate(data)
            checked += 1
    print(f"{checked} authored content files validated; {clips} English narration clips present")


if __name__ == "__main__":
    main()
