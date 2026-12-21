"""Validate all authored beats have decodable, audible offline narration in both languages."""
import json
from pathlib import Path
import soundfile as sf
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FOLDERS = sorted(path.parent for path in (ROOT / "chapters").glob("ch*/lesson*/story.json"))


def main():
    checked = 0
    for folder in FOLDERS:
        story = json.loads((folder / "story.json").read_text(encoding="utf-8"))
        records = []
        for path in (folder / "voice").glob("*manifest.json"):
            manifest = json.loads(path.read_text(encoding="utf-8"))
            records.extend({**clip, "language": clip.get("language", manifest.get("language", "en"))} for clip in manifest["clips"])
        for language in ("en", "ur"):
            duration = 0
            decoded = {}
            for beat in story["scenes"]:
                matches = [clip for clip in records if clip["id"] == beat["id"] and clip["language"] == language and clip.get("profile") == "uniform-v1"]
                assert len(matches) == 1, (story["id"], language, beat["id"], "missing or duplicate recording", len(matches))
                clip = matches[0]
                assert clip["voice"] == ("en-US-GuyNeural" if language == "en" else "ur-IN-SalmanNeural"), (story["id"], "inconsistent voice")
                assert clip["pitch"] == ("+12Hz" if clip["speaker"] == "sana" else "+0Hz"), (story["id"], "inconsistent character pitch")
                assert clip["text"] == beat["text"][language], (beat["id"], "script mismatch")
                assert 0 <= clip["start"] < clip["end"]
                path = folder / "voice" / clip["path"]
                assert path.is_file() and path.stat().st_size > 1000, str(path)
                info = sf.info(str(path))
                assert clip["end"] <= info.duration + .6, (str(path), "audio shorter than timing", info.duration, clip["end"])
                # Decode from the beginning: MP3 random seeks can start without a bit reservoir.
                if path not in decoded:
                    decoded[path], _ = sf.read(str(path), dtype="float32")
                samples = decoded[path][int(clip["start"] * info.samplerate):min(info.frames, int(clip["end"] * info.samplerate))]
                assert samples.size and float(np.sqrt(np.mean(samples ** 2))) > .001, (str(path), "silent segment")
                assert clip.get("words"), (beat["id"], "missing caption timing")
                previous = clip["start"] - .1
                for word in clip["words"]:
                    assert previous - .01 <= word["start"] <= word["end"] <= clip["end"] + .05, (beat["id"], word)
                    previous = word["start"]
                duration += clip["end"] - clip["start"]
                checked += 1
            print(f"PASS {story['id']} {language}: {len(story['scenes'])} spoken beats, {duration:.1f}s, exact script metadata, decoded non-silent audio and ordered caption timing")
    print(f"PASS: {checked} bilingual narration segments are complete and locally available.")


if __name__ == "__main__":
    main()
