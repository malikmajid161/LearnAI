"""Records the voice for every line of a story-theatre lesson (English and Urdu).

Usage: python tools/record_theatre_voices.py chapters/<chapter>/<lesson>/theatre
Existing recordings are kept; delete a file to record it again. Owner: Majid.
"""
import asyncio, json, pathlib, sys

import edge_tts

VOICES = {
    "sana": {"en": ("en-US-AriaNeural", "+12Hz", "+0%"), "ur": ("ur-PK-UzmaNeural", "+0Hz", "+0%")},
    "robo": {"en": ("en-US-GuyNeural", "+0Hz", "-4%"), "ur": ("ur-IN-SalmanNeural", "+0Hz", "-4%")},
    "ali": {"en": ("en-US-AnaNeural", "+10Hz", "+4%"), "ur": ("ur-PK-AsadNeural", "+25Hz", "+0%")},
    "rabia": {"en": ("en-GB-SoniaNeural", "+0Hz", "-3%"), "ur": ("ur-IN-GulNeural", "+0Hz", "-3%")},
}


async def record(folder: pathlib.Path) -> None:
    lines = json.loads((folder / "lines.json").read_text(encoding="utf-8"))
    out = folder / "voice"
    out.mkdir(exist_ok=True)
    gate = asyncio.Semaphore(4)

    async def one(line: dict, lang: str) -> None:
        target = out / f"{line['id']}.{lang}.mp3"
        if target.exists() and target.stat().st_size > 1500:
            return
        voice, pitch, rate = VOICES[line["who"]][lang]
        async with gate:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(line[lang], voice, pitch=pitch, rate=rate).save(str(target))
                    if target.stat().st_size > 1500:
                        return
                except Exception as error:  # network hiccup: try again
                    print("retry", target.name, error)
                await asyncio.sleep(1.5 * (attempt + 1))
            raise SystemExit(f"could not record {target.name}")

    await asyncio.gather(*(one(line, lang) for line in lines for lang in ("en", "ur")))
    print("recorded", len(list(out.glob("*.mp3"))), "files")


if __name__ == "__main__":
    asyncio.run(record(pathlib.Path(sys.argv[1])))
