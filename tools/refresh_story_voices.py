"""Re-record narration for every lesson line whose wording changed, then verify all recordings. Needs internet."""
import asyncio
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_story_audio  # noqa: E402
from complete_story_masters import complete  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]


async def main():
    for folder in sorted(p.parent for p in (ROOT / "chapters").glob("ch*/lesson*/story.json")):
        story = json.loads((folder / "story.json").read_text(encoding="utf-8"))
        for language in ("en", "ur"):
            path = folder / "voice" / f"uniform-{language}-manifest.json"
            manifest = json.loads(path.read_text(encoding="utf-8"))
            good = {(c["id"], c["text"]) for c in manifest["clips"]}
            # A character's lines share one master file, so one changed line means re-recording all of them.
            stale = {s["speaker"] for s in story["scenes"] if (s["id"], s["text"][language]) not in good}
            if not stale:
                continue
            manifest["clips"] = [c for c in manifest["clips"] if c["speaker"] not in stale]
            path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            await complete(folder, language, uniform=True)
    check_story_audio.main()


if __name__ == "__main__":
    asyncio.run(main())
