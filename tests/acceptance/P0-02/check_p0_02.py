"""Acceptance checks for task P0-02 (tooling). Written by the Planner. The Builder must not edit this file.
Run from the repository root: python tests/acceptance/P0-02/check_p0_02.py"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
TS_MODULES = {
    "desktop": "apps/desktop", "player": "packages/player", "stage": "packages/stage",
    "quiz": "packages/quiz", "tools-guide": "packages/tools-guide", "progress": "packages/progress",
    "final-project": "packages/final-project", "widgets-sim": "packages/widgets/sim",
    "widgets-dataset-builder": "packages/widgets/dataset-builder",
}
JOBS = ["help", "lint", "typecheck", "test", "test-contracts", "slice", "test-training"] + [f"test-{m}" for m in TS_MODULES]
results = []


def check(name, fn):
    try:
        problem = fn()
    except Exception as e:  # a crash is a failure, not an error in the harness
        problem = f"{type(e).__name__}: {e}"
    results.append((name, problem))
    print(("PASS " if not problem else "FAIL ") + name + ("" if not problem else f"  -> {problem}"))


def run(*args, timeout=900):
    return subprocess.run(list(args), cwd=ROOT, capture_output=True, text=True, timeout=timeout)


def at01():
    p = ROOT / "package.json"
    if not p.exists():
        return "package.json missing"
    d = json.loads(p.read_text(encoding="utf-8"))
    ws = d.get("workspaces", [])
    need = {"apps/*", "packages/*", "packages/widgets/*"}
    if not d.get("private") or not need <= set(ws):
        return f"needs private:true and workspaces {sorted(need)}, found {ws}"


def at02():
    if not (ROOT / "package-lock.json").exists() and not (ROOT / "pnpm-lock.yaml").exists():
        return "no lockfile committed"


def at03():
    p = ROOT / "tsconfig.base.json"
    if not p.exists():
        return "tsconfig.base.json missing"
    if '"strict": true' not in p.read_text(encoding="utf-8").replace('"strict":true', '"strict": true'):
        return "strict is not true"


def at04():
    bad = []
    for name, path in TS_MODULES.items():
        m = ROOT / path
        pj = m / "package.json"
        if not pj.exists():
            bad.append(f"{path}: package.json"); continue
        d = json.loads(pj.read_text(encoding="utf-8"))
        if not str(d.get("name", "")).startswith("@learnai/"):
            bad.append(f"{path}: name must start with @learnai/")
        for s in ("test", "typecheck"):
            if s not in d.get("scripts", {}):
                bad.append(f"{path}: script {s}")
        for f in ("tsconfig.json", "src/index.ts"):
            if not (m / f).exists():
                bad.append(f"{path}: {f}")
        if not list((m / "tests").glob("*.test.ts")):
            bad.append(f"{path}: no tests/*.test.ts")
    return "; ".join(bad) if bad else None


def at05():
    s = ROOT / "services/training"
    bad = [f for f in ("pyproject.toml", "app/main.py") if not (s / f).exists()]
    if not list((s / "tests").glob("test_*.py")):
        bad.append("tests/test_*.py")
    if (s / "app/main.py").exists() and "/health" not in (s / "app/main.py").read_text(encoding="utf-8"):
        bad.append("no /health route")
    return "missing: " + ", ".join(bad) if bad else None


def at06():
    r = run("python", "tools/dev.py", "help")
    if r.returncode != 0:
        return "dev.py help failed"
    missing = [j for j in JOBS if j not in r.stdout]
    return "help does not list: " + ", ".join(missing) if missing else None


def at07():
    r = run("python", "tools/dev.py", "lint")
    return None if r.returncode == 0 else "lint failed:\n" + (r.stdout + r.stderr)[-800:]


def at08():
    r = run("python", "tools/dev.py", "test")
    if r.returncode != 0:
        return "test failed:\n" + (r.stdout + r.stderr)[-800:]


def at09():
    mk = (ROOT / "Makefile").read_text(encoding="utf-8")
    for line in mk.splitlines():
        if line.startswith("\t") and "tools/dev.py" not in line and not line.strip().startswith("@echo"):
            return f"Makefile has logic of its own: {line.strip()}"


def at10():
    r = run("python", "tools/dev.py", "slice")
    if r.returncode == 0:
        return "slice must fail until Phase 1"
    if "not built" not in (r.stdout + r.stderr).lower():
        return "slice must say it is not built"


def at11():
    r = run("python", "tools/dev.py", "test-contracts")
    if r.returncode != 0:
        return "test-contracts failed"
    if not re.search(r"\d+\s+schemas?\s+checked", r.stdout, re.I):
        return "must print how many schemas it checked, for example '0 schemas checked'"


def at12():
    p = ROOT / ".github/workflows/ci.yml"
    t = p.read_text(encoding="utf-8")
    for needle in ("ubuntu-latest", "windows-latest", "tools/dev.py lint", "tools/dev.py typecheck", "tools/dev.py test"):
        if needle not in t:
            return f"ci.yml lacks '{needle}'"


def at13():
    files = run("git", "ls-files").stdout.splitlines()
    bad = []
    for f in files:
        if f.startswith(("docs/", "decisions/", "plans/", "tests/acceptance/")) or f.endswith((".lock", ".png", ".mp3")) or "package-lock" in f:
            continue
        try:
            t = (ROOT / f).read_text(encoding="utf-8")
        except Exception:
            continue
        if re.search(r"C:\\Users\\|/home/[a-z]+/|/Users/[A-Za-z]+/", t):
            bad.append(f)
    return "machine-specific path in: " + ", ".join(bad) if bad else None


for n, f in [("AT-P0-02-01 root workspace", at01), ("AT-P0-02-02 lockfile", at02), ("AT-P0-02-03 strict tsconfig", at03),
             ("AT-P0-02-04 module skeletons", at04), ("AT-P0-02-05 python service", at05), ("AT-P0-02-06 dev.py job list", at06),
             ("AT-P0-02-07 lint passes", at07), ("AT-P0-02-08 test passes", at08), ("AT-P0-02-09 Makefile only delegates", at09),
             ("AT-P0-02-10 slice fails on purpose", at10), ("AT-P0-02-11 test-contracts prints a count", at11),
             ("AT-P0-02-12 CI runs on Linux and Windows", at12), ("AT-P0-02-13 no machine paths", at13)]:
    check(n, f)

failed = [n for n, p in results if p]
print(f"\n{len(results) - len(failed)} passed, {len(failed)} failed")
sys.exit(1 if failed else 0)
