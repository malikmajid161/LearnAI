"""Check staged Urdu narration without installing or generating it. Owner: Majid."""

import argparse
import hashlib
import json
from pathlib import Path

REFERENCES = {
    "teacher": "fd3dec7f557d8794589b1ce2152603a546bb6423805fcd6a2fa723bb8a496757",
    "student": "49c665c29ee7ca2538adfccbe3f6f192bc7b7ba52da69ef3bbb229ea364d83bb",
}


def read_json(path):
    """Read authoring metadata with an optional Windows UTF-8 BOM."""
    return json.loads(path.read_text(encoding="utf-8-sig"))


def inventory(lesson, staging):
    """Compare exact scripts, speaker roles and encoded hashes before replacement."""
    source = read_json(lesson / "voice/ur-speech.json")["clips"]
    roles = {
        clip["id"]: clip["speaker"]
        for clip in read_json(lesson / "voice/manifest.json")["clips"]
    }
    journal_path = staging / "progress.json"
    journal = read_json(journal_path) if journal_path.exists() else {}
    source_ids = {clip["id"] for clip in source}
    verified, missing, invalid = [], [], []
    for clip in source:
        clip_id = clip["id"]
        candidate = journal.get(clip_id)
        audio = staging / f"{clip_id}.mp3"
        if candidate is None or not audio.is_file():
            missing.append(clip_id)
            continue
        expected_role = roles.get(clip_id)
        voice_role = "student" if expected_role == "student" else "teacher"
        reference = REFERENCES[voice_role]
        checks = {
            "text": candidate.get("text") == clip["text"],
            "speaker": candidate.get("speaker") == expected_role,
            "language": candidate.get("language") == "ur",
            "model": candidate.get("model") == "k2-fsa/OmniVoice",
            "revision": candidate.get(
                "backend_revision", candidate.get("model_revision")
            ) == "3fc979d1cd72492cd679c5ac2611e0d7ac047ba1",
            "pace": candidate.get("pace") == 1.12,
            "reference": candidate.get("reference_sha256") == reference,
            "voice": candidate.get("voice")
            == f"omnivoice-{voice_role}-{reference[:12]}",
            "path": candidate.get("path") == f"audio/ur/{clip_id}.mp3",
            "hash": hashlib.sha256(audio.read_bytes()).hexdigest()
            == candidate.get("audio_sha256"),
        }
        failed = [name for name, passed in checks.items() if not passed]
        if failed:
            invalid.append({"id": clip_id, "checks": failed})
        else:
            verified.append(clip_id)
    unexpected = sorted(set(journal) - source_ids)
    return {
        "expected": len(source),
        "verified": verified,
        "missing": missing,
        "invalid": invalid,
        "unexpected": unexpected,
        "complete": not missing and not invalid and not unexpected,
        "runtime_audio_changed": False,
    }


def main():
    """Return a reviewable inventory; incomplete staging is an expected nonzero status."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lesson", type=Path, required=True)
    parser.add_argument("--staging", type=Path, required=True)
    args = parser.parse_args()
    result = inventory(args.lesson, args.staging)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["complete"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
