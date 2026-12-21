"""Optional authoring job: encode paired WAV/viseme output into local lesson assets.

Owner: Majid."""
import argparse
import hashlib
import json
import shutil
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LESSON = ROOT / "content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--ffmpeg", default=shutil.which("ffmpeg"))
    args = parser.parse_args()
    if not args.ffmpeg:
        parser.error("Provide --ffmpeg pointing to an installed FFmpeg executable")
    records = {r["id"]: r for r in read(args.input / "mouth-events.json")}
    segments = read(LESSON / "voice/en-segments.json")
    manifest = read(LESSON / "voice/manifest.json")
    paths = {c["id"]: c["path"] for c in manifest["clips"]}
    clips, hashes = [], {}
    for segment in segments:
        key = segment["id"]
        record = records[key]
        assert record["cues"], f"Missing actual speech events for {key}"
        source = args.input / f"{key}.wav"
        with wave.open(str(source)) as audio:
            duration = round(audio.getnframes() / audio.getframerate() * 1000) + 80
        path = paths.get(key, f"audio/en/{key}.mp3")
        output = LESSON / path
        subprocess.run([args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(source), "-codec:a", "libmp3lame", "-b:a", "96k", str(output)], check=True)
        hashes[key] = hashlib.sha256(output.read_bytes()).hexdigest()
        clips.append({**segment, "path": path, "duration_ms": duration, "voice": record["voice"], "audio_sha256": hashes[key]})
    manifest["clips"] = clips
    mouth = {
        "engine": "System.Speech.Synthesis.VisemeReached", "language": "en-US",
        "source": "https://learn.microsoft.com/en-us/dotnet/api/system.speech.synthesis.speechsynthesizer.visemereached",
        "audio_sha256": hashes, "clips": {key: r["cues"] for key, r in records.items()},
    }
    for name, data in (("manifest", manifest), ("mouth-cues", mouth)):
        (LESSON / f"voice/{name}.json").write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Packaged {len(clips)} local MP3s with matching mouth events and audio hashes.")


if __name__ == "__main__":
    main()
