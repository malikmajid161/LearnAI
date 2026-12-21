"""Validate Chapter 2 narration assets and update measured durations.

Owner: Majid."""
import json
import wave
from pathlib import Path

chapter = Path(__file__).resolve().parents[3] / "content/chapters/ch02_data_the_fuel_of_ai"
manifest = {}
for folder in sorted(chapter.glob("lesson*")):
    lesson = json.loads((folder / "learning.json").read_text(encoding="utf-8"))
    source = []
    for index, section in enumerate(lesson["sections"], 1):
        clip_id = f"{lesson['id']}.{index}"
        clip = folder / "audio/en" / f"{clip_id}.wav"
        with wave.open(str(clip), "rb") as audio:
            duration = round(audio.getnframes() * 1000 / audio.getframerate())
            if duration <= 0:
                raise ValueError(f"Empty clip: {clip_id}")
            manifest[clip_id] = duration
        source.append({"id": clip_id, "speaker": "teacher", "scene": index, "text": section["text"]["en"]})
    (folder / "voice/en-segments.json").write_text(json.dumps(source, indent=2) + "\n", encoding="utf-8")
if len(manifest) != 24:
    raise ValueError(f"Expected 24 narration clips, found {len(manifest)}")
(chapter / "voice-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"Validated {len(manifest)} Chapter 2 narration clips; measured durations saved")
