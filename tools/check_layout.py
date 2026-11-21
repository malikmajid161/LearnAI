"""Checks that the repository layout follows AGENTS.md section 4A. Run: make lint"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []
warnings = []

# ---- modules: README with an owner, and a CODEOWNERS line
modules = []
for parent in ["apps", "packages", "services"]:
    for d in sorted((ROOT / parent).iterdir()):
        if d.is_dir():
            if d.name == "widgets":
                modules += sorted(x for x in d.iterdir() if x.is_dir())
            else:
                modules.append(d)

codeowners = ROOT / ".github" / "CODEOWNERS"
owners_text = codeowners.read_text(encoding="utf-8") if codeowners.exists() else ""
if not codeowners.exists():
    errors.append(".github/CODEOWNERS is missing")
active = [line for line in owners_text.splitlines() if line.strip() and not line.lstrip().startswith("#")]
pending = [line.lstrip("# ").strip() for line in owners_text.splitlines() if re.match(r"#\s*/\S+/\s+@", line)]

for m in modules:
    rel = m.relative_to(ROOT).as_posix()
    readme = m / "README.md"
    if not readme.exists():
        errors.append(f"{rel}: README.md missing")
    elif "**Owner:**" not in readme.read_text(encoding="utf-8"):
        errors.append(f"{rel}: README.md has no '**Owner:**' line")
    if any(line.split()[0] == f"/{rel}/" for line in active):
        pass
    elif any(line.split()[0] == f"/{rel}/" for line in pending):
        warnings.append(f"{rel}: CODEOWNERS line is still commented out (owner handle unknown, D12)")
    else:
        errors.append(f"{rel}: no line for it in .github/CODEOWNERS")

# ---- chapters and lessons: planned names come from each CHAPTER.md
planned = {}
chapters = sorted((ROOT / "content" / "chapters").iterdir())
if len(chapters) != 10:
    errors.append(f"expected 10 chapters, found {len(chapters)}")
for ch in chapters:
    chapter_md = ch / "CHAPTER.md"
    if not chapter_md.exists():
        errors.append(f"{ch.name}: CHAPTER.md missing")
        continue
    for m in re.finditer(r"^\| (\d+\.\d+) \| .+? \| `(lesson[^`]+)/` \|", chapter_md.read_text(encoding="utf-8"), re.M):
        planned[m.group(1)] = (ch.name, m.group(2))
    for f in ch.glob("lesson*"):
        if not f.is_dir():
            continue
        if not re.fullmatch(r"lesson\d\d_\d\d_[a-z0-9_]+", f.name):
            errors.append(f"{ch.name}/{f.name}: bad lesson folder name")
        if f.name not in [v[1] for v in planned.values()]:
            errors.append(f"{ch.name}/{f.name}: not listed in {ch.name}/CHAPTER.md")
        for g in f.rglob("*"):
            if g.suffix in {".ts", ".tsx", ".js", ".py"}:
                errors.append(f"{g.relative_to(ROOT)}: code does not belong in content/")
if len(planned) != 27:
    errors.append(f"expected 27 planned lessons, found {len(planned)}")

# ---- lesson status file: three tables, 27 rows each
status = ROOT / "docs" / "lesson-status.md"
if not status.exists():
    errors.append("docs/lesson-status.md is missing")
else:
    text = status.read_text(encoding="utf-8")
    for title in ("## Scene part (Majid)", "## Activity part (Khuzaima)", "## Whole lesson"):
        i = text.find(title)
        if i < 0:
            errors.append(f"docs/lesson-status.md: section '{title}' missing")
            continue
        end = text.find("\n## ", i + 3)
        block = text[i:end if end > 0 else len(text)]
        rows = re.findall(r"^\| (\d+\.\d+) \|", block, re.M)
        if sorted(rows) != sorted(planned):
            errors.append(f"docs/lesson-status.md: '{title}' does not list exactly the 27 planned lessons")

for w in warnings:
    print("warning:", w)
if errors:
    print("Layout check FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"Layout check passed: {len(modules)} modules, {len(chapters)} chapters, {len(planned)} lessons.")
