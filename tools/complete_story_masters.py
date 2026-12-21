"""Generate missing dialogue as one natural take per character, preserving accepted clips."""
import argparse
import asyncio
import json
import unicodedata
from pathlib import Path
import edge_tts

VOICES = {"en": {"sana": "en-US-AriaNeural", "robo": "en-US-GuyNeural"}, "ur": {"sana": "ur-PK-UzmaNeural", "robo": "ur-IN-SalmanNeural"}}


def normalized(text):
    return "".join(c for c in unicodedata.normalize("NFKC", text).casefold() if c.isalnum())


async def complete(folder, language, uniform=False):
    story = json.loads((folder / "story.json").read_text(encoding="utf-8"))
    output = folder / "voice"
    (output / language).mkdir(parents=True, exist_ok=True)
    destination = output / (("uniform-ur-manifest.json" if language == "ur" else "uniform-en-manifest.json") if uniform else ("urdu-manifest.json" if language == "ur" else "microsoft-en-manifest.json"))
    saved = json.loads(destination.read_text(encoding="utf-8")) if destination.exists() else {"provider": "Microsoft Edge neural TTS", "language": language, "clips": []}
    voices = dict(VOICES[language])
    if uniform or story["id"].startswith("2."):
        voices["sana"] = "en-US-GuyNeural" if language == "en" else "ur-IN-SalmanNeural"
        saved["clips"] = [clip for clip in saved["clips"] if clip.get("speaker") != "sana" or (clip.get("voice") == voices["sana"] and clip.get("pitch") == "+12Hz")]
    all_clips = []
    for file in output.glob("*manifest.json"):
        if uniform and file != destination:
            continue
        manifest = json.loads(file.read_text(encoding="utf-8"))
        all_clips += [clip for clip in manifest["clips"] if clip.get("language", manifest.get("language", "en")) == language and (output / clip["path"]).is_file() and not (story["id"].startswith("2.") and clip.get("speaker") == "sana" and (clip.get("voice") != voices["sana"] or clip.get("pitch") != "+12Hz"))]
    for speaker in ("sana", "robo"):
        lines = [line for line in story["scenes"] if line["speaker"] == speaker and not any(clip["id"] == line["id"] and clip.get("text") == line["text"][language] for clip in all_clips)]
        if not lines:
            continue
        script = " ".join(line["text"][language] for line in lines)
        print(f"Generating {story['id']} {language} {speaker}: {len(lines)} missing lines in one take", flush=True)
        audio = bytearray()
        words = []
        pitch = "+12Hz" if (uniform or story["id"].startswith("2.")) and speaker == "sana" else "+0Hz"
        async for chunk in edge_tts.Communicate(script, voices[speaker], pitch=pitch, boundary="WordBoundary", max_retries=1, retry_delay=4).stream():
            if chunk["type"] == "audio":
                audio.extend(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"text": chunk["text"], "start": chunk["offset"] / 1e7, "end": (chunk["offset"] + chunk["duration"]) / 1e7})
        if not words or not audio:
            raise RuntimeError("No complete narration returned")
        full = "".join(normalized(word["text"]) for word in words)
        offsets = []
        for i, word in enumerate(words):
            offsets.extend([i] * len(normalized(word["text"])))
        generated = []
        cursor = 0
        for line in lines:
            needle = normalized(line["text"][language])
            start = full.find(needle, cursor)
            if start < 0:
                raise ValueError("Narration text alignment mismatch: " + line["id"])
            last = start + len(needle) - 1
            aligned = words[offsets[start]:offsets[last] + 1]
            generated.append({"id": line["id"], "speaker": speaker, "language": language, "profile": "uniform-v1" if uniform else "original", "path": f"{language}/{'uniform' if uniform else 'microsoft'}-{speaker}-master.mp3", "start": max(0, aligned[0]["start"] - .06), "end": aligned[-1]["end"] + .08, "text": line["text"][language], "words": aligned, "voice": voices[speaker], "pitch": pitch})
            cursor = last + 1
        path = output / language / f"{'uniform' if uniform else 'microsoft'}-{speaker}-master.mp3"
        path.write_bytes(audio)
        saved["clips"] += generated
        destination.write_text(json.dumps(saved, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        (output / language / f"{'uniform' if uniform else 'microsoft'}-{speaker}-master.json").write_text(json.dumps({"text":script,"voice":voices[speaker],"pitch":pitch,"words":words}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Saved {story['id']} {language} {speaker}: {len(generated)} aligned lines", flush=True)
        await asyncio.sleep(4)


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", type=Path, nargs="+")
    parser.add_argument("--uniform", action="store_true", help="Use the 2.1 narrator profile for every chapter")
    args = parser.parse_args()
    for folder in args.folders:
        for language in ("en", "ur"):
            await complete(folder, language, args.uniform)


if __name__ == "__main__":
    asyncio.run(main())
