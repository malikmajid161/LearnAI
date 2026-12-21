"""Measure original narration energy for clock-synchronised mouth activity. Owner: Majid."""
import array
import json
import math
import subprocess
from pathlib import Path

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[3]
count = 0
for pattern in ("ch03_*/lesson*", "ch04_*/lesson*"):
    for folder in sorted((ROOT / "content/chapters").glob(pattern)):
        clips = {}
        for clip in sorted((folder / "audio/en").glob("*.mp3")):
            decoded = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error",
                                      "-i", str(clip), "-f", "s16le", "-ac", "1", "-ar", "12000", "-"],
                                     check=True, capture_output=True).stdout
            samples = array.array("h", decoded)
            energy = []
            for offset in range(0, len(samples), 960):
                window = samples[offset:offset + 960]
                energy.append(math.sqrt(sum(value * value for value in window) / max(1, len(window))))
            maximum = max(energy, default=1) or 1
            clips[clip.stem] = [round(value / maximum, 3) for value in energy]
            count += 1
        (folder / "audio/en/mouth-energy.json").write_text(
            json.dumps({"step_ms": 80, "clips": clips}, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"Measured speech energy for {count} English recordings; no voice files changed")
