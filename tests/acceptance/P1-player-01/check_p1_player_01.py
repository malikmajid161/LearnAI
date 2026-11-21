"""Acceptance checks for task P1-player-01 (the Live Scene player, its view and its preview page).
Written by the Planner. The Builder must not edit this file or anything else in tests/acceptance/P1-player-01.
Run from the repository root: python tests/acceptance/P1-player-01/check_p1_player_01.py

It needs Node (npm ci already run), Python 3.11+ and `jsonschema`. It runs the three Vitest acceptance files in
this folder, then checks what Vitest cannot: that the player's events validate against the real contracts, that
the engine is free of real time and the browser, that the player has no hard-coded text, no forbidden imports,
and that the preview builds offline."""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT202012

parser = argparse.ArgumentParser()
parser.add_argument("--root", default=str(Path(__file__).resolve().parents[3]), help="repository root to check")
ROOT = Path(parser.parse_args().root).resolve()
HERE = Path(__file__).resolve().parent
PLAYER = ROOT / "packages" / "player"
CDIR = ROOT / "contracts"
FIXTURES = HERE / "fixtures" / "demo-lesson"

results = []


def check(name, fn):
    try:
        problem = fn()
    except Exception as e:  # a crash is a failure, not an error in the harness
        problem = f"{type(e).__name__}: {e}"
    results.append((name, problem))
    print(("PASS " if not problem else "FAIL ") + name + ("" if not problem else f"  -> {problem}"))


def run(*args, timeout=600):
    # npm and npx are npm.cmd and npx.cmd on Windows: resolve the real executable, never use a shell
    executable = shutil.which(args[0])
    if executable is None:
        return subprocess.CompletedProcess(list(args), 127, "", f"executable not found: {args[0]}")
    return subprocess.run([executable, *args[1:]], cwd=ROOT, capture_output=True, text=True, timeout=timeout)


def strip_comments(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"(^|[^:\"'`])//[^\n]*", r"\1", text)


def source_files(folder, suffixes=(".ts", ".tsx")):
    return [p for p in sorted(folder.rglob("*")) if p.is_file() and p.suffix in suffixes] if folder.exists() else []


def registry():
    resources, schemas = [], {}
    for path in sorted((CDIR / "schemas").glob("*.schema.json")):
        schema = json.loads(path.read_text(encoding="utf-8"))
        schemas[path.name] = schema
        resources.append((schema["$id"], Resource.from_contents(schema, DRAFT202012)))
    return schemas, Registry().with_resources(resources)


def at01():
    need = ["src/index.ts", "src/view/PlayerView.tsx", "preview/index.html", "preview/main.tsx", "preview/preview.tsx",
            "preview/labels.ts", "vite.config.ts", "fixtures/demo-lesson/scene.json", "fixtures/demo-lesson/strings.json",
            "README.md", "package.json", "tsconfig.json"]
    missing = [n for n in need if not (PLAYER / n).exists()]
    if missing:
        return "missing in packages/player: " + ", ".join(missing)
    if not source_files(PLAYER / "src" / "engine"):
        return "packages/player/src/engine must hold the engine (no .ts files found)"
    readme = (PLAYER / "README.md").read_text(encoding="utf-8")
    if re.search(r"Status:\*{0,2}\s*empty", readme, re.I):
        return "packages/player/README.md still says the package is empty"
    if "python tools/dev.py preview" not in readme:
        return "packages/player/README.md must say how to open the preview: python tools/dev.py preview"
    for owner in ("**Owner:**",):
        if owner not in readme:
            return "packages/player/README.md must keep its **Owner:** line"


def at02():
    for name in ("scene.json", "strings.json"):
        a = (FIXTURES / name).read_bytes().replace(b"\r\n", b"\n")
        b = (PLAYER / "fixtures" / "demo-lesson" / name).read_bytes().replace(b"\r\n", b"\n")
        if a != b:
            return f"packages/player/fixtures/demo-lesson/{name} must be a byte-for-byte copy of the acceptance fixture"
    schemas, reg = registry()
    scene = json.loads((FIXTURES / "scene.json").read_text(encoding="utf-8"))
    strings = json.loads((FIXTURES / "strings.json").read_text(encoding="utf-8"))
    for doc, schema in ((scene, "scene.schema.json"), (strings, "strings.schema.json")):
        error = next(Draft202012Validator(schemas[schema], registry=reg).iter_errors(doc), None)
        if error:
            return f"fixture is not valid against {schema}: {error.message}"
    ids = {b["narration"]["string"] for b in scene["beats"]}
    for b in scene["beats"]:
        ids.update(b.get("reactions", {}).values())
    absent = sorted(i for i in ids if i not in strings["strings"])
    if absent:
        return "string ids used by the demo scene but missing from strings.json: " + ", ".join(absent)


DUMP = {}


def at03():
    with tempfile.TemporaryDirectory() as tmp:
        dump = Path(tmp) / "dump.json"
        report = Path(tmp) / "report.json"
        env_args = ["npx", "vitest", "run", "tests/acceptance/P1-player-01", "--reporter=json", f"--outputFile={report}"]
        import os
        old = os.environ.get("P1_PLAYER_DUMP")
        os.environ["P1_PLAYER_DUMP"] = str(dump)
        try:
            r = run(*env_args)
        finally:
            if old is None:
                os.environ.pop("P1_PLAYER_DUMP", None)
            else:
                os.environ["P1_PLAYER_DUMP"] = old
        if not report.exists():
            return "vitest produced no report: " + (r.stdout + r.stderr)[-400:]
        j = json.loads(report.read_text(encoding="utf-8"))
        if j["numFailedTests"] or j["numFailedTestSuites"]:
            names = [t["fullName"][:90] for f in j["testResults"] for t in f["assertionResults"] if t["status"] == "failed"]
            return f"{j['numFailedTests']} test(s) failed, {j['numFailedTestSuites']} suite(s) failed: " + "; ".join(names[:4])
        if len(j["testResults"]) != 3 or j["numTotalTests"] < 60:
            return f"expected 3 test files and at least 60 tests, got {len(j['testResults'])} files and {j['numTotalTests']} tests"
        if dump.exists():
            DUMP.update(json.loads(dump.read_text(encoding="utf-8")))


def at04():
    if not DUMP:
        return "no events were captured (AT-P1P-03 must pass first)"
    schemas, reg = registry()
    event_validator = Draft202012Validator(schemas["progress-event.schema.json"], registry=reg)
    context_validator = Draft202012Validator(schemas["lesson-context.schema.json"], registry=reg)
    kinds = set()
    for e in DUMP["events"]:
        error = next(event_validator.iter_errors(e), None)
        if error:
            return f"event {e.get('type')} is not valid against progress-event.schema.json: {error.message}"
        kinds.add(e["type"])
    if not {"lesson_started", "beat_completed", "activity_completed"} <= kinds:
        return "the tests did not produce lesson_started, beat_completed and activity_completed events"
    for c in DUMP["contexts"]:
        error = next(context_validator.iter_errors(c), None)
        if error:
            return f"a lesson context is not valid against lesson-context.schema.json: {error.message}"


FORBIDDEN_IN_ENGINE = [
    (r"\b(?:from|import)\s*\(?\s*[\"']react", "imports React"), (r"\bdocument\b", "uses document"), (r"\bwindow\b", "uses window"),
    (r"\bsetTimeout\b", "uses setTimeout"), (r"\bsetInterval\b", "uses setInterval"),
    (r"\brequestAnimationFrame\b", "uses requestAnimationFrame"), (r"\bDate\.now\b", "uses Date.now"),
    (r"\bnew\s+Date\b", "uses new Date"), (r"\bMath\.random\b", "uses Math.random"),
    (r"\bperformance\.now\b", "uses performance.now"), (r"\blocalStorage\b", "uses localStorage"),
    (r"\bfetch\s*\(", "calls fetch"), (r"\bXMLHttpRequest\b", "uses XMLHttpRequest"), (r"\bnavigator\b", "uses navigator"),
    (r"\bimport\.meta\b", "uses import.meta"), (r"\bprocess\.", "uses process"),
]


def at05():
    files = source_files(PLAYER / "src" / "engine")
    if not files:
        return "no engine files"
    problems = []
    for f in files:
        text = strip_comments(f.read_text(encoding="utf-8"))
        for pattern, why in FORBIDDEN_IN_ENGINE:
            if re.search(pattern, text):
                problems.append(f"{f.relative_to(PLAYER).as_posix()} {why}")
    if problems:
        return "the engine must be plain TypeScript with no browser, real time or randomness: " + "; ".join(problems)


def at06():
    problems = []
    for folder in (PLAYER / "src", PLAYER / "preview"):
        for f in source_files(folder):
            for m in re.finditer(r"""(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']""", strip_comments(f.read_text(encoding="utf-8"))):
                spec = m.group(1)
                rel = f.relative_to(PLAYER).as_posix()
                if spec.startswith("@learnai/"):
                    problems.append(f"{rel} imports {spec}")
                elif spec.startswith("."):
                    target = (f.parent / spec).resolve()
                    if PLAYER not in target.parents and target != PLAYER:
                        problems.append(f"{rel} imports {spec}, outside packages/player")
                elif spec.startswith("node:") and folder.name == "src":
                    problems.append(f"{rel} imports {spec} (src is for the browser)")
    if problems:
        return "; ".join(problems)


def at07():
    problems = []
    for folder in (PLAYER / "src" / "view", PLAYER / "preview"):
        for f in source_files(folder, (".tsx",)):
            text = strip_comments(f.read_text(encoding="utf-8"))
            for m in re.finditer(r">\s*([A-Za-z][^<>{}=;()]*?)\s*</", text):
                problems.append(f"{f.relative_to(PLAYER).as_posix()}: text '{m.group(1)[:30]}' in markup")
            for m in re.finditer(r"""\b(aria-label|title|alt|placeholder)\s*=\s*["']([^"']*[A-Za-z][^"']*)["']""", text):
                problems.append(f"{f.relative_to(PLAYER).as_posix()}: {m.group(1)}=\"{m.group(2)[:30]}\"")
    if problems:
        return "visible text must come from labels or strings, never be written in the code: " + "; ".join(problems[:5])


def at08():
    r = run(sys.executable, "tools/dev.py", "help")
    for job in ("preview", "preview-build"):
        if not re.search(rf"^{re.escape(job)}$", r.stdout, re.M):
            return f"`python tools/dev.py help` must list the job '{job}'"
    dist = PLAYER / "dist" / "preview"
    if dist.exists():
        shutil.rmtree(dist)
    r = run(sys.executable, "tools/dev.py", "preview-build")
    if r.returncode != 0:
        return "`python tools/dev.py preview-build` failed: " + (r.stdout + r.stderr)[-400:]
    if not (dist / "index.html").exists():
        return "preview-build must write packages/player/dist/preview/index.html"
    js = [p for p in dist.rglob("*.js")]
    if not js:
        return "the built preview has no JavaScript file"
    bundle = "\n".join(p.read_text(encoding="utf-8", errors="ignore") for p in js)
    if "Demo lesson. The teacher walks" not in bundle:
        return "the built preview does not contain the demo lesson strings"
    total = sum(p.stat().st_size for p in dist.rglob("*") if p.is_file())
    if total > 1_000_000:
        return f"the built preview is {total // 1000} kB; the limit is 1000 kB (lab PCs, offline)"
    allowed = ("www.w3.org", "react.dev")
    outside = set()
    for p in [dist / "index.html", *js, *dist.rglob("*.css")]:
        if p.exists():
            for m in re.finditer(r"https?://([A-Za-z0-9.-]+)", p.read_text(encoding="utf-8", errors="ignore")):
                if m.group(1) not in allowed:
                    outside.add(m.group(1))
    if outside:
        return "the built preview refers to outside hosts (it must work offline): " + ", ".join(sorted(outside))
    html = (dist / "index.html").read_text(encoding="utf-8")
    if re.search(r"""(src|href)\s*=\s*["']https?://""", html):
        return "index.html loads something from the internet"


def at09():
    pkg = json.loads((PLAYER / "package.json").read_text(encoding="utf-8"))
    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    for name in ("react", "react-dom", "vite", "@vitejs/plugin-react", "jsdom", "@types/react", "@types/react-dom"):
        if name not in deps:
            return f"packages/player/package.json must list {name}"
    loose = [f"{n} {v}" for n, v in deps.items() if not re.fullmatch(r"\d+\.\d+\.\d+", v)]
    if loose:
        return "versions must be exact (no ^ or ~): " + ", ".join(loose)
    if deps["react"] != deps["react-dom"]:
        return "react and react-dom must be the same version"
    for script in ("preview", "preview:build", "test", "typecheck"):
        if script not in pkg.get("scripts", {}):
            return f"packages/player/package.json needs the script '{script}'"
    ts = json.loads((PLAYER / "tsconfig.json").read_text(encoding="utf-8"))
    opts = ts.get("compilerOptions", {})
    if opts.get("jsx") != "react-jsx":
        return "packages/player/tsconfig.json needs compilerOptions.jsx = react-jsx"
    if not any(i.endswith(".tsx") for i in ts.get("include", [])):
        return "packages/player/tsconfig.json must include .tsx files"
    lock = (ROOT / "package-lock.json").read_text(encoding="utf-8")
    if '"node_modules/react"' not in lock:
        return "package-lock.json does not contain react (run npm install and commit the lockfile)"


def at10():
    ci = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    if "check_p1_player_01.py" not in ci:
        return "ci.yml must run tests/acceptance/P1-player-01/check_p1_player_01.py"
    if ci.count("check_p1_player_01.py") != 1:
        return "ci.yml must run this check exactly once"
    result = ROOT / "plans" / "P1-player-01.result.md"
    if not result.exists():
        return "plans/P1-player-01.result.md is missing"
    lines = result.read_text(encoding="utf-8").splitlines()
    if len(lines) > 100:
        return f"the result file has {len(lines)} lines; the limit is 100"


for name, fn in [("AT-P1P-01 the player package has its engine, view, preview, fixtures and README", at01),
                 ("AT-P1P-02 the demo lesson is a byte-for-byte copy and valid against the contracts", at02),
                 ("AT-P1P-03 the engine, view and preview acceptance tests pass (Vitest)", at03),
                 ("AT-P1P-04 every progress event and lesson context the player emitted is valid against the contracts", at04),
                 ("AT-P1P-05 the engine uses no browser, real time or randomness", at05),
                 ("AT-P1P-06 the player imports no other module and nothing outside its package", at06),
                 ("AT-P1P-07 no visible text is written in the view or preview code", at07),
                 ("AT-P1P-08 the preview builds offline, small, with the demo lesson inside", at08),
                 ("AT-P1P-09 dependencies are pinned, TypeScript knows JSX, the lockfile is updated", at09),
                 ("AT-P1P-10 CI runs this check once; the result file exists and is short", at10)]:
    check(name, fn)

failed = [n for n, p in results if p]
print(f"\n{len(results) - len(failed)} passed, {len(failed)} failed")
sys.exit(1 if failed else 0)
