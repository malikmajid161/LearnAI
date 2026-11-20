"""Split an existing accepted synthesis using its returned character timings; never synthesize."""

import json
import subprocess
from pathlib import Path

import imageio_ffmpeg

root = Path(__file__).resolve().parents[1]
folder = (
    root
    / "content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/narration"
)
request = json.loads((folder / "heygen-request.json").read_text("utf-8"))
response = json.loads((folder / "heygen-response.json").read_text("utf-8"))
characters = response["original_characters"]
assert "".join(c["text"] for c in characters) == request["text"]
clips = folder / "clips"
clips.mkdir(exist_ok=True)
manifest = {
    "voice": request["voiceName"],
    "voiceId": request["voiceId"],
    "language": request["language"],
    "duration": response["duration"],
    "review": "decoded and aligned; pronunciation not independently auditioned",
    "clips": {},
}


def cut(name, text, start_at=0):
    offset = request["text"].index(text, start_at)
    start = max(0, characters[offset]["start_time"] - 0.025)
    end = min(response["duration"], characters[offset + len(text) - 1]["end_time"] + 0.025)
    subprocess.run(
        [
            imageio_ffmpeg.get_ffmpeg_exe(),
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-ss",
            str(start),
            "-i",
            str(folder / "heygen-master.mp3"),
            "-t",
            str(end - start),
            "-ac",
            "1",
            "-ar",
            "44100",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(clips / f"{name}.mp3"),
        ],
        check=True,
    )
    manifest["clips"][name] = {
        "file": f"clips/{name}.mp3",
        "text": text,
        "start": start,
        "end": end,
        "duration": end - start,
    }
    return offset


for segment in request["segments"]:
    cut(segment["id"], segment["text"])
offset = request["text"].index(request["segments"][-2]["text"])
for name, text in {
    "label_w1": "Rang ka weight.",
    "label_w2": "Size ka weight.",
    "label_bias": "Bias.",
    "before": "Pehle.",
    "after": "Ab.",
    "error_value": "Error.",
    "mistakes": "Mistakes.",
}.items():
    cut(name, text, offset)
offset = request["text"].index(request["segments"][-1]["text"])
for name, text in zip(
    [*map(str, range(10)), "minus", "point"],
    [
        "Zero.",
        "Aik.",
        "Do.",
        "Teen.",
        "Chaar.",
        "Paanch.",
        "Chhay.",
        "Saat.",
        "Aath.",
        "Nau.",
        "Minus.",
        "Point.",
    ],
):
    cut(f"number_{name}", text, offset)
(folder / "audio-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), "utf-8")
print(f"Prepared {len(manifest['clips'])} real audio clips from one synthesis.")
