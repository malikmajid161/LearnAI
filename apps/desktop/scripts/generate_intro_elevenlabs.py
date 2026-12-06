"""Build offline Lesson 1.1 narration from its bilingual dialogue using ElevenLabs v3."""

import hashlib
import json
import os
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen
import wave

LESSON = (
    Path(__file__).resolve().parents[3]
    / "content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai"
)
OUTPUT = LESSON / "voice/introduction"
MANIFEST = OUTPUT / "manifest.json"
MODEL = "eleven_v3"
SAMPLE_RATE = 24000


def required_env(name):
    value = os.environ.get(name)
    if not value:
        raise SystemExit(f"Set {name} in the local environment before generating audio.")
    return value


def synthesize(api_key, voice, language, text):
    url = (
        "https://api.elevenlabs.io/v1/text-to-speech/"
        f"{quote(voice, safe='')}?output_format=pcm_{SAMPLE_RATE}"
    )
    payload = {"text": text, "model_id": MODEL, "language_code": language}
    request = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"xi-api-key": api_key, "Content-Type": "application/json"},
    )
    try:
        with urlopen(request, timeout=60) as response:
            pcm = response.read()
    except HTTPError as error:
        raise SystemExit(f"ElevenLabs returned HTTP {error.code}. Check voice access and plan.") from error
    except (URLError, TimeoutError) as error:
        raise SystemExit("Could not reach ElevenLabs. Rerun to resume.") from error
    if len(pcm) < SAMPLE_RATE // 2 or len(pcm) % 2:
        raise SystemExit("ElevenLabs did not return usable 16-bit PCM audio.")
    return pcm


def save_manifest(clips):
    temporary = MANIFEST.with_suffix(".tmp")
    temporary.write_text(
        json.dumps({"model": MODEL, "clips": list(clips.values())}, indent=2) + "\n",
        encoding="utf-8",
    )
    temporary.replace(MANIFEST)


def main():
    api_key = required_env("ELEVENLABS_API_KEY")
    voices = {
        speaker: required_env(f"ELEVENLABS_{speaker.upper()}_VOICE_ID")
        for speaker in ("teacher", "student")
    }
    if voices["teacher"] == voices["student"]:
        raise SystemExit("Choose distinct teacher and student voice IDs.")

    story = json.loads((LESSON / "introduction.json").read_text(encoding="utf-8"))
    clips = {}
    if MANIFEST.exists():
        saved = json.loads(MANIFEST.read_text(encoding="utf-8"))
        clips = {(clip["language"], clip["id"]): clip for clip in saved["clips"]}
    active = {}
    for section in story["sections"]:
        for index, line in enumerate(section["lines"]):
            beat = f"intro.{section['id']}.{index}"
            speaker = line["speaker"]
            for language in ("en", "ur"):
                key = (language, beat)
                dialogue = line["text"][language]
                signature = hashlib.sha256(
                    f"{MODEL}\0{voices[speaker]}\0{language}\0{dialogue}".encode()
                ).hexdigest()
                path = OUTPUT / language / f"{beat}.wav"
                old = clips.get(key)
                if old and old["signature"] == signature and path.is_file():
                    active[key] = old
                    continue
                pcm = synthesize(api_key, voices[speaker], language, dialogue)
                path.parent.mkdir(parents=True, exist_ok=True)
                temporary = path.with_suffix(".tmp")
                with wave.open(str(temporary), "wb") as audio:
                    audio.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
                    audio.writeframes(pcm)
                temporary.replace(path)
                active[key] = clips[key] = {
                    "id": beat,
                    "language": language,
                    "path": path.relative_to(OUTPUT).as_posix(),
                    "duration_ms": round(len(pcm) * 1000 / (2 * SAMPLE_RATE)),
                    "speaker": speaker,
                    "signature": signature,
                }
                save_manifest(clips)
                print(f"Generated {language} {beat}", flush=True)
    save_manifest(active)
    print(f"Ready: {len(active)} narration clips.", file=sys.stdout)


if __name__ == "__main__":
    main()
