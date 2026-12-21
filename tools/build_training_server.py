"""Build the optional Windows training runtime with CPU Python dependencies."""

import subprocess
import sys
from pathlib import Path


root = Path(__file__).resolve().parents[1]
subprocess.run(
    [
        sys.executable, "-m", "PyInstaller", "--noconfirm", "--onedir",
        "--name", "training-server", "--distpath", str(root / "app" / "server-dist"),
        "--workpath", str(root / "app" / "server-build" / "training"),
        "--specpath", str(root / "app" / "server-build"), "--paths", str(root / "services" / "training"),
        "--collect-submodules", "uvicorn",
        "--exclude-module", "IPython", "--exclude-module", "matplotlib",
        "--exclude-module", "pandas", "--exclude-module", "pytest",
        "--exclude-module", "tensorflow", "--exclude-module", "torchvision",
        str(root / "services" / "training" / "desktop_server.py"),
    ],
    cwd=root,
    check=True,
)
