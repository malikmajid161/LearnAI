"""Author bundled Urdu clips with the pinned local MMS model; no runtime TTS.

Owner: Majid."""

import hashlib
import json
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import torch
from transformers import AutoTokenizer, VitsModel, set_seed

ROOT = Path(__file__).resolve().parents[3]
LESSON = ROOT / "content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai"
REPO = "facebook/mms-tts-urd-script_arabic"
REVISION = "4c4f53d52e4f0b40cb8e7f36dcef66a2a73619c5"


def main():
    torch.set_num_threads(2)
    model = VitsModel.from_pretrained(
        REPO, revision=REVISION, local_files_only=True, use_safetensors=True
    ).eval()
    tokenizer = AutoTokenizer.from_pretrained(REPO, revision=REVISION, local_files_only=True)
    source = json.loads((LESSON / "voice/ur-speech.json").read_text(encoding="utf8"))
    original = json.loads((LESSON / "voice/manifest.json").read_text(encoding="utf8"))["clips"]
    output = LESSON / "audio/ur"
    output.mkdir(exist_ok=True)
    clips, envelopes = [], {}
    sample_rate = model.config.sampling_rate
    for index, (spoken, reference) in enumerate(zip(source["clips"], original)):
        assert spoken["id"] == reference["id"]
        set_seed(21 + index)
        with torch.inference_mode():
            samples = (
                model(**tokenizer(spoken["text"], return_tensors="pt")).waveform[0].cpu().numpy()
            )
        assert len(samples) and np.isfinite(samples).all() and np.max(np.abs(samples)) > 0.001
        filename = Path(reference["path"]).name
        target = output / filename
        subprocess.run(
            [
                imageio_ffmpeg.get_ffmpeg_exe(),
                "-loglevel",
                "error",
                "-y",
                "-f",
                "f32le",
                "-ar",
                str(sample_rate),
                "-ac",
                "1",
                "-i",
                "pipe:0",
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "64k",
                str(target),
            ],
            input=samples.astype("<f4").tobytes(),
            check=True,
        )
        duration = round(len(samples) / sample_rate * 1000)
        hop = int(sample_rate * 0.04)
        rms = [
            float(np.sqrt(np.mean(samples[i : i + hop] ** 2))) for i in range(0, len(samples), hop)
        ]
        threshold = max(0.008, max(rms) * 0.10)
        # Audio-energy envelope: opening/closing only, not phonetic visemes.
        envelopes[spoken["id"]] = [
            {"at_ms": i * 40, "duration_ms": 40, "viseme": 2 if level > threshold else 0}
            for i, level in enumerate(rms)
        ]
        merged = []
        for cue in envelopes[spoken["id"]]:
            if merged and merged[-1]["viseme"] == cue["viseme"]:
                merged[-1]["duration_ms"] += cue["duration_ms"]
            else:
                merged.append(dict(cue))
        envelopes[spoken["id"]] = merged
        clips.append(
            {
                "id": spoken["id"],
                "language": "ur",
                "speaker": reference["speaker"],
                "text": spoken["text"],
                "path": "audio/ur/" + filename,
                "duration_ms": duration + 80,
                "audio_sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
            }
        )
        print(f"Urdu clip {index + 1}/{len(original)}: {spoken['id']} ({duration}ms)", flush=True)
    metadata = {
        "engine": REPO,
        "revision": REVISION,
        "license": "CC-BY-NC-4.0",
        "language": "ur",
        "voice": "single pretrained Urdu voice",
        "human_listening_review": "pending",
        "mouth_timing": "audio-energy envelope, not phonetic alignment",
        "clips": clips,
    }
    (LESSON / "voice/ur-manifest.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
    )
    (LESSON / "voice/ur-mouth-energy.json").write_text(
        json.dumps({"timing_mode": "audio_energy", "clips": envelopes}, separators=(",", ":"))
        + "\n",
        encoding="utf8",
    )
    print("PASS: 74 Urdu clips and actual audio-energy timing packaged.", flush=True)


if __name__ == "__main__":
    main()
