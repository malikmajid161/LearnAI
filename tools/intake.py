"""Inspect a handoff inbox without silently approving visual style or overwriting masters.

Month 1 handles identification and technical validation. Final style approval and
sheet crop coordinates are deliberately explicit before integrating production art.
"""

import argparse
import json
import re
import zipfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def inspect(path):
    match = re.match(r"(H-\d{3})_", path.name)
    report = {"file": path.name, "handoff": match.group(1) if match else None, "problems": []}
    if not match:
        report["problems"].append("Filename must start with its H-000 handoff ID.")
    if path.suffix.lower() == ".png":
        with Image.open(path) as image:
            report["size"] = list(image.size)
            if image.width < 4096:
                report["problems"].append("Master sheet must be at least 4096 pixels wide.")
            if "A" not in image.getbands() or image.getextrema()[-1][0] == 255:
                report["problems"].append("Master sheet needs true transparency.")
    elif path.suffix.lower() == ".zip":
        with zipfile.ZipFile(path) as archive:
            required = {"mandi_sky.png", "mandi_middle.png", "mandi_front.png"}
            names = {Path(name).name for name in archive.namelist()}
            if not required.issubset(names):
                report["problems"].append("Background pack is missing one or more named layers.")
            # Inspect in memory; never extract arbitrary archive paths.
            for name in archive.namelist():
                if Path(name).name in required:
                    with archive.open(name) as file, Image.open(file) as image:
                        if image.size != (1920, 1080):
                            report["problems"].append(f"{name}: expected 1920x1080.")
    else:
        report["problems"].append("Expected a PNG master sheet or ZIP layer pack.")
    report["status"] = "redo" if report["problems"] else "technical-check-passed-awaiting-style-review"
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    items = [inspect(path) for path in (ROOT / "content/_inbox").iterdir() if path.is_file()]
    output = {
        "inbox": items,
        "pending": ["H-001", "H-002", "H-003", "H-004"],
        "note": "No files are moved or marked done until style and crop layout are reviewed.",
    }
    if args.report:
        args.report.write_text(json.dumps(output, indent=2), encoding="utf-8")
    print(json.dumps(output, indent=2))
