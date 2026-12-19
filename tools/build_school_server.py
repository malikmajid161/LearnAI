"""Build the private server runtime included in the desktop distribution."""
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
subprocess.run([
    sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean", "--onedir",
    "--name", "school-server", "--distpath", str(root / "app" / "server-dist"),
    "--workpath", str(root / "app" / "server-build"), "--specpath", str(root / "app" / "server-build"),
    "--paths", str(root / "services" / "access"), "--paths", str(root),
    "--exclude-module", "torch", "--exclude-module", "matplotlib", "--exclude-module", "IPython",
    "--collect-submodules", "uvicorn", "--collect-submodules", "fastapi",
    str(root / "services" / "access" / "desktop_server.py"),
], cwd=root, check=True)
