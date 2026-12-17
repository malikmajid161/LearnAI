"""Portable project jobs. Run from any directory with Python 3.11+."""

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODULES = (
    "desktop", "player", "stage", "quiz", "tools-guide", "progress",
    "final-project", "widgets-sim", "widgets-dataset-builder",
)
JOBS = ("help", "lint", "typecheck", "test", "test-contracts", "slice", "test-training", "test-access", "preview", "preview-build", "lesson", "lesson-build", "run-desktop", "build-desktop") + tuple(
    f"test-{name}" for name in MODULES
)


def run(*args: str) -> int:
    """Resolve npm.cmd on Windows without invoking a shell."""
    executable = shutil.which(args[0])
    if executable is None:
        print(f"Required executable not found: {args[0]}", file=sys.stderr)
        return 1
    print("+ " + " ".join(args), flush=True)
    return subprocess.run([executable, *args[1:]], cwd=ROOT, check=False).returncode


def contracts() -> int:
    if not (ROOT / "tools" / "contracts.py").exists():
        print("Contract validation is not implemented yet (tools/contracts.py is missing).")
        return 1
    return run(sys.executable, "tools/contracts.py")


def job(name: str) -> int:
    if name == "help":
        print("Available jobs:\n" + "\n".join(JOBS))
        return 0
    if name == "slice":
        print("the vertical slice is not built yet (Phase 1)")
        return 1
    if name == "test-contracts":
        return contracts()
    if name in ("preview", "preview-build"):
        script = "preview" if name == "preview" else "preview:build"
        return run("npm", "run", script, "--workspace", "@learnai/player")
    if name in ("lesson", "lesson-build"):
        script = "dev" if name == "lesson" else "build"
        return run("npm", "run", script, "--workspace", "@learnai/desktop")
    if name in ("run-desktop", "build-desktop"):
        script = "desktop:dev" if name == "run-desktop" else "desktop:build"
        return run("npm", "run", script, "--workspace", "@learnai/desktop")
    if name == "test-training":
        return run(sys.executable, "-m", "pytest", "services/training/tests", "-q")
    if name == "test-access":
        return run(sys.executable, "-m", "pytest", "services/access/tests", "-q")
    if name.startswith("test-"):
        module = name[5:]
        if module == "desktop":
            return run("npm", "run", "typecheck", "--workspace", "@learnai/desktop") or run(
                "npm", "run", "build", "--workspace", "@learnai/desktop"
            )
        return run("npm", "run", "test", "--workspace", f"@learnai/{module}")
    if name == "test":
        # All TypeScript package suites in one run, then the Python training service.
        return run("npm", "test") or job("test-training") or job("test-access")
    if name == "typecheck":
        return run("npm", "run", "typecheck")
    commands = (
        (sys.executable, "tools/check_layout.py"),
        ("npm", "run", "lint"),
        ("npm", "run", "format:check"),
        (sys.executable, "-m", "ruff", "check", "tools", "services/training"),
    )
    for command in commands:
        result = run(*command)
        if result:
            return result
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("job", choices=JOBS, nargs="?", default="help")
    return job(parser.parse_args().job)


if __name__ == "__main__":
    sys.exit(main())
