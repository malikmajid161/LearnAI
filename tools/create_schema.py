"""Reproducible JSON Schema for the Director's entire command vocabulary."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NUMBER = {"type": "number", "minimum": 0, "maximum": 1}
TEXT = {"type": "string", "minLength": 1}
DURATION = {"type": "number", "minimum": 0, "maximum": 60000}


def obj(properties, required=None):
    return {
        "type": "object",
        "properties": properties,
        "required": required or list(properties),
        "additionalProperties": False,
    }


def command(name, properties, optional=()):
    fields = {"type": {"const": name}, **properties}
    return obj(fields, [key for key in fields if key not in optional])


def schema():
    commands = [
        command(
            "say",
            {"character": TEXT, "key": TEXT, "durationMs": DURATION, "audio": obj({"en": TEXT, "ur": TEXT})},
            ("audio",),
        ),
        command(
            "walk", {"target": TEXT, "x": {"type": "number"}, "y": {"type": "number"}, "durationMs": DURATION}
        ),
        command("spawn", {"target": {"enum": ["mangoes", "characters"]}}),
        command(
            "toGraph",
            {
                "ids": {"type": "array", "items": TEXT, "minItems": 1, "uniqueItems": True},
                "durationMs": DURATION,
            },
        ),
        command("train", {"maxEpochs": {"type": "integer", "minimum": 1, "maximum": 1000}}),
        command("predict", {"sample": obj({"id": TEXT, "color": NUMBER, "size": NUMBER})}),
        command(
            "react", {"target": {"const": "robo"}, "source": {"enum": ["lastPrediction", "lastTrainingStep"]}}
        ),
        command("highlight", {"target": TEXT, "durationMs": DURATION}),
        command("showLabel", {"target": TEXT, "key": TEXT}),
        command("enableControls", {"enabled": {"type": "boolean"}}),
        command("waitFor", {"event": {"const": "answer"}}),
        command(
            "branch",
            {
                "when": {"const": "hasErrors"},
                "then": {"$ref": "#/$defs/commands"},
                "otherwise": {"$ref": "#/$defs/commands"},
            },
        ),
    ]
    root = obj(
        {
            "chapter": TEXT,
            "seed": {"type": "integer", "minimum": 0},
            "assets": {"type": "object", "minProperties": 1, "additionalProperties": TEXT},
            "dataset": {
                "type": "array",
                "minItems": 1,
                "maxItems": 1000,
                "items": obj({"id": TEXT, "color": NUMBER, "size": NUMBER, "label": {"enum": [0, 1]}}),
            },
            "scenes": {
                "type": "array",
                "minItems": 1,
                "items": obj({"id": TEXT, "titleKey": TEXT, "commands": {"$ref": "#/$defs/commands"}}),
            },
        }
    )
    return {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "$defs": {
            "command": {"oneOf": commands},
            "commands": {"type": "array", "items": {"$ref": "#/$defs/command"}},
        },
        **root,
    }


if __name__ == "__main__":
    destination = ROOT / "content/scenes.schema.json"
    destination.write_text(json.dumps(schema(), indent=2), encoding="utf-8")
    print("Director command schema generated.")
