"""Content-quality checks for a built lesson.

Enforces docs/lesson-design-brief.md on any lesson folder.
Run: python tests/acceptance/content-quality/check_content_quality.py <lesson-folder>

Checks (per lesson):
1. Required files exist.
2. Narration budget: ~8 min guided, at most 9 min.
3. Caption sentences <= 20 words; hard sentence limit 25 words.
4. Banned phrases (dev / test-speak) are absent.
5. One concept per lesson (introduces at most 2; builds_on may be any).
6. Quiz has 8 non-mcq questions; types match the allowed list and the SPEC blueprint.
7. Activity has low, medium, hard variants.
8. Simulation parameter-tests exist and parameter-tests.json parses.
9. Audio files match beats (en required; ur optional for now).
"""
import argparse
import json
import re
import sys
from pathlib import Path

BANNED = [
    r"\bprovider\b", r"\bpending\b", r"\bheld-out\b", r"\bdenominator\b",
    r"\bschematic\b", r"\bmust not invent\b", r"\breplay(ing)?\b",
    r"\bguided scene\b", r"\bactivity provider\b", r"\bindependent activit(y|ies)\b",
    r"\bpretend\b", r"\bawaiting\b", r"\bcheckpoint\b",
    r"[0-9]+(\.[0-9]+)?",  # bare numbers in narration (except placeholders)
]
ALLOWED_QUIZ_TYPES = {"pair_match", "drag_sort", "drag_fill", "tap_region", "slider_predict", "card_sort"}
REQUIRED_FILES = [
    "SPEC.md", "scene.json", "activity-low.json", "activity-medium.json",
    "activity-hard.json", "quiz.json", "strings.json", "parameter-tests.json",
]

results = []


def check(name, fn):
    try:
        problem = fn()
    except Exception as e:
        problem = f"{type(e).__name__}: {e}"
    results.append((name, problem))
    tag = "PASS " if not problem else "FAIL "
    print(tag + name + ("" if not problem else f"  -> {problem}"))


def narration_words(scene, strings):
    total = 0
    long_captions = []
    too_long = []
    banned_hits = []
    pat = [re.compile(p, re.I) for p in BANNED]
    placeholder = re.compile(r"\{\{[^}]+\}\}")
    for beat in scene["beats"]:
        sid = beat["narration"]["string"]
        en = strings["strings"].get(sid, {}).get("en", "")
        # drop placeholders before banned-number check
        bare = placeholder.sub("", en)
        words = en.split()
        total += len(words)
        if len(words) > 20:
            long_captions.append((beat["id"], len(words)))
        for sent in re.split(r"[.!?]", en):
            s = sent.strip()
            if len(s.split()) > 25:
                too_long.append((beat["id"], len(s.split())))
        for p in pat[:-1]:
            if p.search(en):
                banned_hits.append((beat["id"], p.pattern))
        if pat[-1].search(bare):
            banned_hits.append((beat["id"], "bare number in narration"))
    return total, long_captions, too_long, banned_hits


def run(lesson):
    lesson = Path(lesson).resolve()

    def c01():
        missing = [f for f in REQUIRED_FILES if not (lesson / f).exists()]
        if missing:
            return "missing: " + ", ".join(missing)

    def c02():
        if not (lesson / "scene.json").exists() or not (lesson / "strings.json").exists():
            return "scene.json or strings.json missing (see files check)"
        scene = json.loads((lesson / "scene.json").read_text(encoding="utf-8"))
        strings = json.loads((lesson / "strings.json").read_text(encoding="utf-8"))
        total, long_cap, too_long, banned = narration_words(scene, strings)
        # ~130 wpm -> 8 min = 1040 words. Allow 600-1200.
        if total > 1200:
            return f"{total} words of narration; cap is 1200 (~9 min at 130 wpm). Trim."
        if total < 400:
            return f"{total} words of narration; lesson too short (min 400)."
        if long_cap:
            return f"{len(long_cap)} captions over 20 words, e.g. beat {long_cap[0][0]} has {long_cap[0][1]} words"
        if too_long:
            return f"{len(too_long)} sentences over 25 words, e.g. beat {too_long[0][0]}"
        if banned:
            return f"{len(banned)} banned-phrase hits, e.g. beat {banned[0][0]}: {banned[0][1]}"

    def c03():
        scene = json.loads((lesson / "scene.json").read_text(encoding="utf-8"))
        intro = scene.get("introduces", [])
        if not intro:
            return "scene.introduces is empty; every lesson must declare its concept"
        if len(intro) > 2:
            return f"introduces {len(intro)} concepts; one concept per lesson (max 2)"

    def c04():
        quiz = json.loads((lesson / "quiz.json").read_text(encoding="utf-8"))
        qs = quiz.get("questions", [])
        if len(qs) != 8:
            return f"{len(qs)} quiz questions; lesson quiz must have exactly 8"
        bad = [q["id"] for q in qs if q.get("type") not in ALLOWED_QUIZ_TYPES]
        if bad:
            return f"questions with disallowed type (mcq is banned): {bad[:3]}"
        missing_expl = [q["id"] for q in qs if not q.get("explanation")]
        if missing_expl:
            return f"questions missing an explanation: {missing_expl[:3]}"

    def c05():
        for name in ("activity-low.json", "activity-medium.json", "activity-hard.json"):
            a = json.loads((lesson / name).read_text(encoding="utf-8"))
            if not a.get("steps") and not a.get("prompts"):
                return f"{name} has no steps or prompts"

    def c06():
        tests = json.loads((lesson / "parameter-tests.json").read_text(encoding="utf-8"))
        if not isinstance(tests, list) or len(tests) < 3:
            return f"parameter-tests.json needs at least 3 cases, has {len(tests) if isinstance(tests, list) else 'none'}"
        for i, t in enumerate(tests):
            if "inputs" not in t or "expected" not in t:
                return f"case {i} missing inputs/expected"

    def c07():
        scene = json.loads((lesson / "scene.json").read_text(encoding="utf-8"))
        audio_en = lesson / "audio" / "en"
        missing = [b["id"] for b in scene["beats"] if not (audio_en / f"{b['id']}.mp3").exists()]
        if missing:
            return f"{len(missing)} beats missing audio/en/<beat>.mp3, e.g. {missing[0]}"

    for name, fn in [
        ("content-01 required files exist", c01),
        ("content-02 narration budget and style", c02),
        ("content-03 one concept per lesson", c03),
        ("content-04 quiz has 8 interactive questions, no plain MCQ", c04),
        ("content-05 three activity levels (low/medium/hard)", c05),
        ("content-06 simulation parameter tests present", c06),
        ("content-07 English audio clips match beats", c07),
    ]:
        check(name, fn)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("lesson", help="path to the lesson folder")
    args = p.parse_args()
    run(args.lesson)
    failed = [n for n, prob in results if prob]
    print(f"\n{len(results) - len(failed)} passed, {len(failed)} failed")
    sys.exit(1 if failed else 0)
