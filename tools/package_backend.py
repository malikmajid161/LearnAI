"""Build the Windows CPU-only sidecar from the local backend source."""

import platform
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

if __name__ == "__main__":
    if platform.system() != "Windows":
        raise SystemExit("Package the Windows sidecar on a Windows runner.")
    output = ROOT / "desktop/binaries"
    output.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            sys.executable,
            "-m",
            "PyInstaller",
            "--onefile",
            "--noconsole",
            "--clean",
            "--name",
            "learnai-backend-x86_64-pc-windows-msvc",
            "--paths",
            str(ROOT),
            "--distpath",
            str(output),
            "--workpath",
            str(ROOT / "desktop/target/pyinstaller"),
            "--specpath",
            str(ROOT / "desktop/target"),
            str(ROOT / "backend/run.py"),
        ],
        check=True,
        cwd=ROOT,
    )
    print("Windows sidecar packaged.")
