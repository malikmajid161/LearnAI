"""Build offline ElevenLabs v3 tracks for the authored lessons in Chapters 2–4."""

import argparse
import hashlib
import json
from pathlib import Path
import wave

from generate_intro_elevenlabs import MODEL, SAMPLE_RATE, required_env, synthesize


CHAPTERS = Path(__file__).resolve().parents[3] / "content/chapters"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def lesson_dialogue(folder, chapter):
    lesson = read(folder / "learning.json")
    if chapter == 2:
        return [(f"{lesson['id']}.{index}", section["text"])
                for index, section in enumerate(lesson["sections"], 1)]
    strings = read(folder / "strings.json")["strings"]
    return [(section["id"], strings[section["narration"]]) for section in lesson["sections"]]


def generate(folder, lines, api_key, voice):
    output = folder / "audio/elevenlabs"
    manifest = output / "manifest.json"
    saved = read(manifest) if manifest.exists() else {"model": MODEL, "clips": {}}
    for section, translations in lines:
        for language in ("en", "ur"):
            dialogue = translations[language]
            signature = hashlib.sha256(f"{MODEL}\0{voice}\0{language}\0{dialogue}".encode()).hexdigest()
            key = f"{language}/{section}"
            path = output / f"{key}.wav"
            if path.is_file() and saved["clips"].get(key, {}).get("signature") == signature:
                continue
            pcm = synthesize(api_key, voice, language, dialogue)
            path.parent.mkdir(parents=True, exist_ok=True)
            temporary = path.with_suffix(".tmp")
            with wave.open(str(temporary), "wb") as audio:
                audio.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
                audio.writeframes(pcm)
            temporary.replace(path)
            saved["clips"][key] = {
                "duration_ms": round(len(pcm) * 1000 / (2 * SAMPLE_RATE)),
                "signature": signature,
            }
            temporary_manifest = manifest.with_suffix(".tmp")
            temporary_manifest.write_text(json.dumps(saved, indent=2) + "\n", encoding="utf-8")
            temporary_manifest.replace(manifest)
            print(f"Generated {key}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chapter", type=int, choices=(2, 3, 4), action="append")
    parser.add_argument("--plan", action="store_true", help="List scripts without calling ElevenLabs.")
    args = parser.parse_args()
    if not args.plan:
        api_key = required_env("ELEVENLABS_API_KEY")
        voice = required_env("ELEVENLABS_TEACHER_VOICE_ID")
    for chapter in args.chapter or (2, 3, 4):
        for lesson in sorted(CHAPTERS.glob(f"ch{chapter:02d}_*/lesson*/learning.json")):
            lines = lesson_dialogue(lesson.parent, chapter)
            if args.plan:
                print(f"{lesson.parent.name}: {len(lines)} English + {len(lines)} Urdu lines")
            else:
                generate(lesson.parent, lines, api_key, voice)


if __name__ == "__main__":
    main()
