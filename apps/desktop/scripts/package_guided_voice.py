"""Package original English recordings and save measured scene timing. Owner: Majid."""
import json
import subprocess
import wave
from pathlib import Path

import imageio_ffmpeg

root = Path(__file__).resolve().parents[3] / "content/chapters"
count = 0
for pattern in ("ch03_*/lesson*", "ch04_*/lesson*"):
    for folder in sorted(root.glob(pattern)):
        scene_path = folder / "scene.json"
        scene = json.loads(scene_path.read_text(encoding="utf-8"))
        manifest = {}
        for section in scene["beats"]:
            clip_id = section["id"]
            source = folder / "audio/en" / f"{clip_id}.wav"
            with wave.open(str(source), "rb") as audio:
                duration = round(audio.getnframes() * 1000 / audio.getframerate())
            if duration <= 0:
                raise ValueError(f"Empty recording: {clip_id}")
            target = source.with_suffix(".mp3")
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error",
                            "-i", str(source), "-codec:a", "libmp3lame", "-b:a", "64k", str(target)], check=True)
            section["advance"]["ms"] = duration
            manifest[clip_id] = {"duration_ms": duration, "voice": "Microsoft David Desktop", "language": "en"}
            source.unlink()
            count += 1
        scene_path.write_text(json.dumps(scene, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        (folder / "audio/manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
print(f"Packaged {count} narration clips with measured durations")
