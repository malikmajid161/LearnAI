"""Checks that the repository layout follows AGENTS.md section 4A. Run: make lint"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []

MODULE_PARENTS = ["apps", "packages", "services"]
modules = []
for parent in MODULE_PARENTS:
    for d in sorted((ROOT / parent).iterdir()):
        if d.is_dir():
            if d.name == "widgets":
                modules += sorted(x for x in d.iterdir() if x.is_dir())
            else:
                modules.append(d)

codeowners = (ROOT / ".github" / "CODEOWNERS")
owners_text = codeowners.read_text(encoding="utf-8") if codeowners.exists() else ""
if not codeowners.exists():
    errors.append(".github/CODEOWNERS is missing")

active = [l for l in owners_text.splitlines() if l.strip() and not l.lstrip().startswith("#")]
pending = [l.lstrip("# ").strip() for l in owners_text.splitlines() if re.match(r"#\s*/\S+/\s+@", l)]
warnings = []

for m in modules:
    rel = m.relative_to(ROOT).as_posix()
    readme = m / "README.md"
    if not readme.exists():
        errors.append(f"{rel}: README.md missing")
    elif "**Owner:**" not in readme.read_text(encoding="utf-8"):
        errors.append(f"{rel}: README.md has no '**Owner:**' line")
    if any(l.split()[0] == f"/{rel}/" for l in active):
        pass
    elif any(l.split()[0] == f"/{rel}/" for l in pending):
        warnings.append(f"{rel}: CODEOWNERS line is still commented out (owner handle unknown, D12)")
    else:
        errors.append(f"{rel}: no line for it in .github/CODEOWNERS")

chapters = sorted((ROOT / "content" / "chapters").iterdir())
if len(chapters) != 10:
    errors.append(f"expected 10 chapters, found {len(chapters)}")
lessons = 0
for ch in chapters:
    if not (ch / "CHAPTER.md").exists():
        errors.append(f"{ch.name}: CHAPTER.md missing")
    for sub in ("activity", "quiz", "chatbot"):
        if not (ch / sub / "README.md").exists():
            errors.append(f"{ch.name}/{sub}: README.md missing")
    for ls in sorted(ch.glob("lesson*")):
        lessons += 1
        if not re.fullmatch(r"lesson\d\d_\d\d_[a-z0-9_]+", ls.name):
            errors.append(f"{ls.name}: bad lesson folder name")
        for f in ("STATUS.md", "SPEC.md", "TEST.md", "RESULT.scene.md", "RESULT.activity.md"):
            if not (ls / f).exists():
                errors.append(f"{ch.name}/{ls.name}: {f} missing")
        for d in ("audio", "assets", "widget-config"):
            if not (ls / d).is_dir():
                errors.append(f"{ch.name}/{ls.name}: folder {d}/ missing")
        for d in ls.rglob("*"):
            if d.suffix in {".ts", ".tsx", ".js", ".py"}:
                errors.append(f"{d.relative_to(ROOT)}: code does not belong in content/")
if lessons != 27:
    errors.append(f"expected 27 lessons, found {lessons}")

for w in warnings:
    print("warning:", w)
if errors:
    print("Layout check FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"Layout check passed: {len(modules)} modules, {len(chapters)} chapters, {lessons} lessons.")
