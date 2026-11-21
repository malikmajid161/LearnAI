"""Portable project jobs. Run from any directory with Python 3.11+."""

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODULES = (
    "desktop", "player", "stage", "quiz", "tools-guide", "progress",
    "final-project", "widgets-sim", "widgets-dataset-builder",
)
JOBS = ("help", "lint", "typecheck", "test", "test-contracts", "slice", "test-training") + tuple(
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
    from jsonschema.validators import validator_for

    count = 0
    try:
        for path in sorted((ROOT / "contracts/schemas").rglob("*.json")):
            schema = json.loads(path.read_text(encoding="utf-8"))
            validator_for(schema).check_schema(schema)
            count += 1
    except Exception as error:
        print(f"{count} schemas checked; validation failed: {error}", file=sys.stderr)
        return 1
    print(f"{count} schemas checked")
    return 0


def job(name: str) -> int:
    if name == "help":
        print("Available jobs:\n" + "\n".join(JOBS))
        return 0
    if name == "slice":
        print("the vertical slice is not built yet (Phase 1)")
        return 1
    if name == "test-contracts":
        return contracts()
    if name == "test-training":
        return run(sys.executable, "-m", "pytest", "services/training/tests", "-q")
    if name.startswith("test-"):
        return run("npm", "run", "test", "--workspace", f"@learnai/{name[5:]}")
    if name == "test":
        for module in (*MODULES, "training"):
            result = job(f"test-{module}")
            if result:
                return result
        return job("test-contracts")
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
