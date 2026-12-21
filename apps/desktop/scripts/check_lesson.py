"""Check the authored lesson and its local assets without remote retrieval.

Owner: Majid."""
import hashlib
import json
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = Path(__file__).resolve().parents[3]
LESSON = ROOT / "content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai"


def read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    schemas = [read(p) for p in (ROOT / "contracts/schemas").glob("*.json")]
    registry = Registry().with_resources(
        (s["$id"], Resource.from_contents(s)) for s in schemas
    )
    for name in ("scene", "strings"):
        schema = next(s for s in schemas if s["$id"].endswith(f"/{name}.schema.json"))
        Draft202012Validator(schema, registry=registry).validate(read(LESSON / f"{name}.json"))
    scene = read(LESSON / "scene.json")
    strings = read(LESSON / "strings.json")["strings"]
    clips = read(LESSON / "voice/manifest.json")["clips"]
    mouth = read(LESSON / "voice/mouth-cues.json")
    voice = {clip["id"]: clip for clip in clips}
    sequence = []
    for beat in scene["beats"]:
        phase = beat["widget"]["config"]["scene"]
        if not sequence or sequence[-1] != phase:
            sequence.append(phase)
        assert beat["narration"]["string"] in strings
        assert beat["id"] in voice
        assert voice[beat["id"]]["text"] == strings[beat["narration"]["string"]]["en"]
        assert voice[beat["id"]]["path"].endswith(beat["narration"]["audio"]["en"])
        for key in beat.get("reactions", {}).values():
            assert key in strings and key in voice
    assert sequence == list(range(1, 13)), "Human scenes must precede robot scenes"
    for clip in clips:
        assert (LESSON / clip["path"]).is_file(), clip["path"]
        assert clip["duration_ms"] > 0
        assert mouth["clips"][clip["id"]]
        digest = hashlib.sha256((LESSON / clip["path"]).read_bytes()).hexdigest()
        assert digest == clip["audio_sha256"] == mouth["audio_sha256"][clip["id"]]
    for entry in strings.values():
        assert entry.get("en") and entry.get("ur")
    urdu = read(LESSON / "voice/ur-manifest.json")
    speech = {c["id"]: c["text"] for c in read(LESSON / "voice/ur-speech.json")["clips"]}
    energy = read(LESSON / "voice/ur-mouth-energy.json")
    assert energy["timing_mode"] == "audio_energy"
    assert len(urdu["clips"]) == len(clips) == 74
    assert {c["id"] for c in urdu["clips"]} == set(voice)
    for clip in urdu["clips"]:
        assert clip["language"] == "ur" and clip["text"] == speech[clip["id"]]
        assert clip["duration_ms"] > 0
        assert hashlib.sha256((LESSON / clip["path"]).read_bytes()).hexdigest() == clip["audio_sha256"]
        cues = energy["clips"][clip["id"]]
        assert cues and any(c["viseme"] != 0 for c in cues)
        assert all(c["at_ms"] >= 0 and c["duration_ms"] > 0 for c in cues)
    assert all(b["narration"]["audio"].get("ur") for b in scene["beats"])
    assert len({b["id"] for b in scene["beats"]}) == len(scene["beats"])
    print(f"PASS: local schemas, 12 ordered scenes, {len(scene['beats'])} beats, {len(clips)} English + {len(urdu['clips'])} Urdu audio clips")


if __name__ == "__main__":
    main()
