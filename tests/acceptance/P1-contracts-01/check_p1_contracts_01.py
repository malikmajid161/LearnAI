"""Acceptance checks for task P1-contracts-01 (JSON Schemas and the concept map).
Written by the Planner. The Builder must not edit this file.
Run from the repository root: python tests/acceptance/P1-contracts-01/check_p1_contracts_01.py

Needs only the standard library plus `jsonschema` (installed with the training service dev extras).
Every example document below is valid. Every "must fail" case is one valid document with ONE defect,
so a failure always points at the rule that is meant to catch it."""
import argparse
import copy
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
CDIR = ROOT / "contracts"

SCHEMAS = ["common", "strings", "scene", "quiz-bank", "progress-event", "widget-manifest", "widget-props",
           "widget-result", "lesson-context", "concepts", "constants"]
VERSIONED = ["strings", "scene", "quiz-bank", "progress-event", "widget-manifest", "lesson-context", "concepts", "constants"]

EXPECTED_CONCEPTS = {
    1: "ai rule_based_program learned_program narrow_ai",
    2: "data data_type feature label dataset data_quality sampling_bias",
    3: "model training prediction supervised_learning train_test_split generalization unsupervised_learning clustering",
    4: "accuracy error_types confusion_matrix overfitting underfitting",
    5: "neuron layer weight neural_network loss epoch",
    6: "pixel image_as_numbers filter feature_detection model_attention",
    7: "image_classification dataset_preparation training_from_scratch transfer_learning fine_tuning evaluation_on_new_data",
    8: "token text_as_numbers next_word_prediction intent retrieval hallucination",
    9: "generative_model prompt context prompt_iteration image_generation",
    10: "fairness ai_bias privacy personal_data misinformation deepfake verification",
}

results = []


def check(name, fn):
    try:
        problem = fn()
    except Exception as e:  # a crash is a failure, not an error in the harness
        problem = f"{type(e).__name__}: {e}"
    results.append((name, problem))
    print(("PASS " if not problem else "FAIL ") + name + ("" if not problem else f"  -> {problem}"))


def run(*args, timeout=300):
    return subprocess.run(list(args), cwd=ROOT, capture_output=True, text=True, timeout=timeout)


# ---------------------------------------------------------------- valid example documents
SCENE = {
    "schema_version": 1, "id": "1.1", "chapter": 1, "lesson": 1,
    "introduces": ["ai", "learned_program"], "builds_on": [],
    "beats": [
        {"id": "1.1.1", "type": "example",
         "narration": {"string": "1.1.1.n", "audio": {"en": "1.1.1.mp3", "ur": "1.1.1.mp3"}},
         "animation": {
             "start": {"background": "lab",
                       "characters": [{"id": "teacher", "rig": "teacher_a", "at": {"x": 20, "y": 70}}],
                       "objects": [{"id": "usb", "asset": "usb_drive", "at": {"x": 60, "y": 70}}]},
             "actions": [
                 {"at": 0, "do": "move", "target": "teacher", "name": "walk", "args": {"to": {"x": 55, "y": 70}}},
                 {"at": 1200, "do": "move", "target": "teacher", "name": "pick_up", "args": {"object": "usb"}},
                 {"at": 2500, "do": "act", "target": "usb", "name": "highlight"}]},
         "advance": {"on": "timer", "ms": 500}},
        {"id": "1.1.2", "type": "simple", "narration": {"string": "1.1.2.n"}, "animation": {"actions": []},
         "widget": {"name": "sort-board", "initialState": {"seed": 7}, "config": {"cards": 5}, "outputs": ["accuracy"]},
         "reactions": {"all_correct": "1.1.2.r_all_correct", "some_wrong": "1.1.2.r_some_wrong"},
         "advance": {"on": "studentAction"}},
        {"id": "1.1.3", "type": "activity", "narration": {"string": "1.1.3.n"}, "animation": {"actions": []},
         "advance": {"on": "timer", "ms": 0}},
    ],
}
SCENE_MIN = {"schema_version": 1, "id": "1.1", "chapter": 1, "lesson": 1, "introduces": ["ai"], "builds_on": [],
             "beats": [{"id": "1.1.1", "type": "example", "narration": {"string": "1.1.1.n"},
                        "animation": {"actions": []}, "advance": {"on": "timer", "ms": 0}}]}
STRINGS = {"schema_version": 1, "strings": {
    "1.1.1.n": {"en": "Welcome to the lab.", "ur": "Lab mein khush amdeed."},
    "1.1.2.r_some_wrong": {"en": "You got {{accuracy:percent}} right.", "ur": "Aap ne {{accuracy:percent}} sahi kiye."},
    "1.Q.1.stem": {"en": "What is AI?"}}}
QUIZ_CH = {"schema_version": 1, "scope": "chapter", "chapter": 1, "questions": [
    {"id": "1.Q.1", "lesson": "1.1", "type": "mcq", "level": "chapter", "concepts": ["ai"], "stem": "1.Q.1.stem",
     "options": [{"id": "a", "text": "1.Q.1.opt_a"}, {"id": "b", "text": "1.Q.1.opt_b"}],
     "correctOptionId": "a", "explanation": "1.Q.1.exp"}]}
QUIZ_LS = {"schema_version": 1, "scope": "lesson", "chapter": 1, "lesson": "1.1", "questions": [
    {"id": "1.1.Q.1", "lesson": "1.1", "type": "mcq", "level": "topic", "concepts": ["ai"], "stem": "1.1.Q.1.stem",
     "options": [{"id": "a", "text": "1.1.Q.1.opt_a"}, {"id": "b", "text": "1.1.Q.1.opt_b"}, {"id": "c", "text": "1.1.Q.1.opt_c"}],
     "correctOptionId": "b", "explanation": "1.1.Q.1.exp"}]}
EV_BASE = {"schema_version": 1, "id": "3f2b8c1e-5a4d-4e8b-9c1a-7d6e5f4a3b2c", "at": "2026-11-21T10:15:00Z",
           "pcId": "pc-lab-01", "studentId": "s-001"}


def ev(type_, data, student=True):
    d = {**EV_BASE, "type": type_, "data": data}
    if not student:
        del d["studentId"]
    return d


EVENTS = {
    "lesson_started": ev("lesson_started", {"lesson": "1.1"}),
    "beat_completed": ev("beat_completed", {"lesson": "1.1", "beat": "1.1.2"}),
    "activity_completed": ev("activity_completed", {"lesson": "1.1", "beat": "1.1.3", "score": 0.8, "attempts": 2}),
    "quiz_submitted (chapter)": ev("quiz_submitted", {"chapter": 1, "scope": "chapter", "score": 0.75, "attempts": 1}),
    "quiz_submitted (lesson)": ev("quiz_submitted", {"chapter": 1, "scope": "lesson", "lesson": "1.1", "score": 1, "attempts": 1}),
    "chapter_passed": ev("chapter_passed", {"chapter": 1}),
    "chapter_unlocked (sequence)": ev("chapter_unlocked", {"chapter": 2, "via": "sequence", "scope": "student"}),
    "chapter_unlocked (teacher, one student)": ev("chapter_unlocked", {"chapter": 3, "via": "teacher", "scope": "student", "teacherId": "t-001"}),
    "chapter_unlocked (teacher, whole class)": ev("chapter_unlocked", {"chapter": 3, "via": "teacher", "scope": "class", "teacherId": "t-001", "classId": "c-9a"}, student=False),
    "concept_mastered": ev("concept_mastered", {"concept": "ai"}),
    "final_project_started": ev("final_project_started", {}),
    "final_project_submitted": ev("final_project_submitted", {"result": {"score": 0.9}}),
}
MANIFEST = {"schema_version": 1, "name": "sort-board",
            "outcomes": [{"id": "all_correct", "meaning": "Every card was placed correctly"},
                         {"id": "some_wrong", "meaning": "At least one card was wrong"}],
            "details": [{"key": "accuracy", "type": "number"}]}
PROPS = {"lang": "en", "initialState": {}, "config": {}}
RESULT = {"score": 0.8, "attempts": 1, "outcomeId": "some_wrong", "details": {"accuracy": 0.8}}
CONTEXT = {"schema_version": 1, "chapter": 1, "lesson": "1.1", "beat": "1.1.2", "widgetState": {"placed": 3}}
CONCEPTS = {"schema_version": 1, "concepts": [{"id": "ai", "chapter": 1, "label": {"en": "AI"}},
                                              {"id": "learned_program", "chapter": 1, "lesson": "1.1", "label": {"en": "Learned program"}}]}
CONSTANTS = {"schema_version": 1, "PASS_THRESHOLD": 0.7, "CHAPTER_COUNT": 10}

VALID = [("scene", "full scene", SCENE), ("scene", "minimal scene", SCENE_MIN), ("strings", "strings with a placeholder", STRINGS),
         ("quiz-bank", "chapter quiz", QUIZ_CH), ("quiz-bank", "lesson quiz", QUIZ_LS),
         ("widget-manifest", "manifest", MANIFEST), ("widget-props", "props", PROPS), ("widget-result", "result", RESULT),
         ("widget-result", "result without an outcome", {"score": 1, "attempts": 1, "details": {}}),
         ("lesson-context", "context", CONTEXT), ("lesson-context", "context without a widget", {**CONTEXT, "widgetState": None}),
         ("concepts", "small concept map", CONCEPTS), ("constants", "constants", CONSTANTS)]
VALID += [("progress-event", f"event {n}", d) for n, d in EVENTS.items()]

# ---------------------------------------------------------------- one defect each
S, E = "set", "del"
MUST_FAIL = [
    # scene
    ("scene", SCENE, "no schema_version", [(E, ["schema_version"])]),
    ("scene", SCENE, "schema_version 2", [(S, ["schema_version"], 2)]),
    ("scene", SCENE, "unknown top-level property", [(S, ["extra"], 1)]),
    ("scene", SCENE, "lesson id '11'", [(S, ["id"], "11")]),
    ("scene", SCENE, "chapter 11", [(S, ["chapter"], 11)]),
    ("scene", SCENE, "no beats", [(S, ["beats"], [])]),
    ("scene", SCENE, "no introduces", [(S, ["introduces"], [])]),
    ("scene", SCENE, "duplicate concept in introduces", [(S, ["introduces"], ["ai", "ai"])]),
    ("scene", SCENE, "concept id in capitals", [(S, ["introduces"], ["AI"])]),
    ("scene", SCENE, "builds_on missing", [(E, ["builds_on"])]),
    ("scene", SCENE, "beat type 'quiz'", [(S, ["beats", 0, "type"], "quiz")]),
    ("scene", SCENE, "beat id '1.1'", [(S, ["beats", 0, "id"], "1.1")]),
    ("scene", SCENE, "unknown property on a beat", [(S, ["beats", 0, "mood"], "happy")]),
    ("scene", SCENE, "narration without a string id", [(E, ["beats", 0, "narration", "string"])]),
    ("scene", SCENE, "narration string id with spaces", [(S, ["beats", 0, "narration", "string"], "hello world")]),
    ("scene", SCENE, "narration audio is not an mp3 named by beat", [(S, ["beats", 0, "narration", "audio", "en"], "1.1.1.wav")]),
    ("scene", SCENE, "narration audio with a non-ASCII name", [(S, ["beats", 0, "narration", "audio", "ur"], "تقریر.mp3")]),
    ("scene", SCENE, "unknown move 'dance'", [(S, ["beats", 0, "animation", "actions", 0, "name"], "dance")]),
    ("scene", SCENE, "move written with a space ('pick up')", [(S, ["beats", 0, "animation", "actions", 1, "name"], "pick up")]),
    ("scene", SCENE, "unknown action kind", [(S, ["beats", 0, "animation", "actions", 0, "do"], "dance")]),
    ("scene", SCENE, "negative action time", [(S, ["beats", 0, "animation", "actions", 0, "at"], -1)]),
    ("scene", SCENE, "stage position outside 0-100", [(S, ["beats", 0, "animation", "start", "characters", 0, "at", "x"], 150)]),
    ("scene", SCENE, "timer beat without ms", [(E, ["beats", 0, "advance", "ms"])]),
    ("scene", SCENE, "studentAction beat with ms", [(S, ["beats", 1, "advance", "ms"], 5)]),
    ("scene", SCENE, "studentAction beat without a widget", [(E, ["beats", 1, "widget"]), (E, ["beats", 1, "reactions"])]),
    ("scene", SCENE, "reactions on a beat without a widget", [(S, ["beats", 2, "reactions"], {"x": "1.1.3.r_x"})]),
    ("scene", SCENE, "reaction key with a space", [(S, ["beats", 1, "reactions"], {"Some Wrong": "1.1.2.r_x"})]),
    ("scene", SCENE, "reaction value not a string id", [(S, ["beats", 1, "reactions", "some_wrong"], "hello")]),
    ("scene", SCENE, "widget name in capitals", [(S, ["beats", 1, "widget", "name"], "SortBoard")]),
    ("scene", SCENE, "duplicate widget outputs", [(S, ["beats", 1, "widget", "outputs"], ["accuracy", "accuracy"])]),
    ("scene", SCENE, "unknown property on a widget", [(S, ["beats", 1, "widget", "props"], {})]),
    # strings
    ("strings", STRINGS, "no strings", [(E, ["strings"])]),
    ("strings", STRINGS, "entry without en", [(E, ["strings", "1.1.1.n", "en"])]),
    ("strings", STRINGS, "empty en", [(S, ["strings", "1.1.1.n", "en"], "")]),
    ("strings", STRINGS, "string id without dots", [(S, ["strings", "hello"], {"en": "Hi"})]),
    ("strings", STRINGS, "placeholder in capitals", [(S, ["strings", "1.1.1.n", "en"], "Got {{Accuracy}}")]),
    ("strings", STRINGS, "unknown placeholder format", [(S, ["strings", "1.1.1.n", "en"], "Got {{x:roman}}")]),
    ("strings", STRINGS, "unclosed placeholder", [(S, ["strings", "1.1.1.n", "en"], "Got {{x")]),
    ("strings", STRINGS, "language other than en and ur", [(S, ["strings", "1.1.1.n", "fr"], "Bonjour")]),
    # quiz bank
    ("quiz-bank", QUIZ_CH, "only one option", [(S, ["questions", 0, "options"], [{"id": "a", "text": "1.Q.1.opt_a"}])]),
    ("quiz-bank", QUIZ_CH, "chapter quiz that names a lesson", [(S, ["lesson"], "1.1")]),
    ("quiz-bank", QUIZ_LS, "lesson quiz without a lesson", [(E, ["lesson"])]),
    ("quiz-bank", QUIZ_CH, "chapter quiz question with level 'topic'", [(S, ["questions", 0, "level"], "topic")]),
    ("quiz-bank", QUIZ_LS, "lesson quiz question with level 'chapter'", [(S, ["questions", 0, "level"], "chapter")]),
    ("quiz-bank", QUIZ_CH, "old level tag 'medium'", [(S, ["questions", 0, "level"], "medium")]),
    ("quiz-bank", QUIZ_CH, "question without concepts", [(S, ["questions", 0, "concepts"], [])]),
    ("quiz-bank", QUIZ_CH, "question type 'tf'", [(S, ["questions", 0, "type"], "tf")]),
    ("quiz-bank", QUIZ_CH, "question id 'Q1'", [(S, ["questions", 0, "id"], "Q1")]),
    ("quiz-bank", QUIZ_CH, "question without an explanation", [(E, ["questions", 0, "explanation"])]),
    ("quiz-bank", QUIZ_CH, "correct option id 'z'", [(S, ["questions", 0, "correctOptionId"], "z")]),
    ("quiz-bank", QUIZ_CH, "unknown property on a question", [(S, ["questions", 0, "hint"], "x")]),
    # progress events
    ("progress-event", EVENTS["lesson_started"], "unknown event type", [(S, ["type"], "lesson_paused")]),
    ("progress-event", EVENTS["lesson_started"], "no event id", [(E, ["id"])]),
    ("progress-event", EVENTS["lesson_started"], "event id not a uuid", [(S, ["id"], "abc")]),
    ("progress-event", EVENTS["lesson_started"], "time is not ISO 8601", [(S, ["at"], "yesterday")]),
    ("progress-event", EVENTS["lesson_started"], "no pcId", [(E, ["pcId"])]),
    ("progress-event", EVENTS["lesson_started"], "no studentId", [(E, ["studentId"])]),
    ("progress-event", EVENTS["lesson_started"], "unknown top-level property", [(S, ["email"], "a@b.c")]),
    ("progress-event", EVENTS["lesson_started"], "unknown data property", [(S, ["data", "name"], "x")]),
    ("progress-event", EVENTS["chapter_passed"], "chapter 11", [(S, ["data", "chapter"], 11)]),
    ("progress-event", EVENTS["activity_completed"], "0 attempts", [(S, ["data", "attempts"], 0)]),
    ("progress-event", EVENTS["quiz_submitted (chapter)"], "score above 1", [(S, ["data", "score"], 1.5)]),
    ("progress-event", EVENTS["quiz_submitted (lesson)"], "lesson-scope quiz without a lesson", [(E, ["data", "lesson"])]),
    ("progress-event", EVENTS["chapter_unlocked (teacher, one student)"], "teacher unlock without teacherId", [(E, ["data", "teacherId"])]),
    ("progress-event", EVENTS["chapter_unlocked (sequence)"], "sequence unlock with a teacherId", [(S, ["data", "teacherId"], "t-001")]),
    ("progress-event", EVENTS["chapter_unlocked (teacher, whole class)"], "class unlock without classId", [(E, ["data", "classId"])]),
    ("progress-event", EVENTS["chapter_unlocked (teacher, whole class)"], "class unlock that names a student", [(S, ["studentId"], "s-001")]),
    ("progress-event", EVENTS["chapter_unlocked (sequence)"], "student unlock without studentId", [(E, ["studentId"])]),
    # widget contract
    ("widget-manifest", MANIFEST, "manifest without a name", [(E, ["name"])]),
    ("widget-manifest", MANIFEST, "outcome id in capitals", [(S, ["outcomes", 0, "id"], "All Correct")]),
    ("widget-manifest", MANIFEST, "unknown detail type 'date'", [(S, ["details", 0, "type"], "date")]),
    ("widget-props", PROPS, "language 'fr'", [(S, ["lang"], "fr")]),
    ("widget-props", PROPS, "no config", [(E, ["config"])]),
    ("widget-result", RESULT, "score below 0", [(S, ["score"], -0.1)]),
    ("widget-result", RESULT, "0 attempts", [(S, ["attempts"], 0)]),
    ("widget-result", RESULT, "no details", [(E, ["details"])]),
    ("widget-result", RESULT, "outcome id with a space", [(S, ["outcomeId"], "Bad Id")]),
    ("widget-result", RESULT, "unknown property", [(S, ["mood"], "happy")]),
    ("lesson-context", CONTEXT, "beat id '1.1'", [(S, ["beat"], "1.1")]),
    ("lesson-context", CONTEXT, "no widgetState", [(E, ["widgetState"])]),
    # concepts and constants
    ("concepts", CONCEPTS, "chapter 0", [(S, ["concepts", 0, "chapter"], 0)]),
    ("concepts", CONCEPTS, "label without en", [(S, ["concepts", 0, "label"], {})]),
    ("concepts", CONCEPTS, "concept id in capitals", [(S, ["concepts", 0, "id"], "AI")]),
    ("concepts", CONCEPTS, "empty concept list", [(S, ["concepts"], [])]),
    ("constants", CONSTANTS, "PASS_THRESHOLD 70", [(S, ["PASS_THRESHOLD"], 70)]),
    ("constants", CONSTANTS, "CHAPTER_COUNT 9", [(S, ["CHAPTER_COUNT"], 9)]),
]


def edited(doc, ops):
    d = copy.deepcopy(doc)
    for op in ops:
        node = d
        for key in op[1][:-1]:
            node = node[key]
        if op[0] == S:
            node[op[1][-1]] = op[2]
        else:
            del node[op[1][-1]]
    return d


# ---------------------------------------------------------------- loading the Builder's schemas
def load(cdir):
    schemas = {p.name[: -len(".schema.json")]: json.loads(p.read_text(encoding="utf-8")) for p in sorted((cdir / "schemas").glob("*.schema.json"))}
    registry = Registry().with_resources([(s["$id"], Resource.from_contents(s, default_specification=DRAFT202012)) for s in schemas.values()])
    return schemas, registry


def errors_of(schemas, registry, name, doc):
    if name not in schemas:
        raise AssertionError(f"contracts/schemas/{name}.schema.json is missing")
    return list(Draft202012Validator(schemas[name], registry=registry).iter_errors(doc))


# ---------------------------------------------------------------- checks
def at01():
    missing = [f"contracts/schemas/{n}.schema.json" for n in SCHEMAS if not (CDIR / "schemas" / f"{n}.schema.json").exists()]
    missing += [f"contracts/{f}" for f in ("concepts.json", "constants.json") if not (CDIR / f).exists()]
    return "missing: " + ", ".join(missing) if missing else None


def at02():
    schemas, _ = load(CDIR)
    bad = []
    bases = set()
    for n in SCHEMAS:
        s = schemas.get(n)
        if s is None:
            bad.append(f"{n}: schema file is missing")
            continue
        Draft202012Validator.check_schema(s)
        if s.get("$schema") != "https://json-schema.org/draft/2020-12/schema":
            bad.append(f"{n}: $schema must be draft 2020-12")
        sid = s.get("$id", "")
        if not sid.endswith(f"/{n}.schema.json"):
            bad.append(f"{n}: $id must end with /{n}.schema.json")
        bases.add(sid.rsplit("/", 1)[0])
        if not s.get("title") or not s.get("description"):
            bad.append(f"{n}: needs a title and a description")
        if n in VERSIONED and "schema_version" not in json.dumps(s):
            bad.append(f"{n}: must define schema_version")
    if len(bases) > 1:
        bad.append("all $id values must share one base URL")
    return "; ".join(bad) if bad else None


def at03():
    schemas, reg = load(CDIR)
    bad = []
    for name, label, doc in VALID:
        errs = errors_of(schemas, reg, name, doc)
        if errs:
            bad.append(f"[{name}] {label}: {errs[0].message[:90]} at /{'/'.join(str(p) for p in errs[0].absolute_path)}")
    return f"{len(bad)} valid example(s) rejected: " + " | ".join(bad) if bad else None


def at04():
    schemas, reg = load(CDIR)
    bad = [f"[{name}] {label}" for name, base, label, ops in MUST_FAIL if not errors_of(schemas, reg, name, edited(base, ops))]
    return f"{len(bad)} of {len(MUST_FAIL)} bad document(s) were accepted: " + " | ".join(bad) if bad else None


def at05():
    data = json.loads((CDIR / "concepts.json").read_text(encoding="utf-8"))
    schemas, reg = load(CDIR)
    errs = errors_of(schemas, reg, "concepts", data)
    if errs:
        return "concepts.json does not match concepts.schema.json: " + errs[0].message[:100]
    ids = [c["id"] for c in data["concepts"]]
    if len(ids) != len(set(ids)):
        return "duplicate concept ids: " + ", ".join(sorted({i for i in ids if ids.count(i) > 1}))
    got = {}
    for c in data["concepts"]:
        got.setdefault(c["chapter"], set()).add(c["id"])
    want = {ch: set(v.split()) for ch, v in EXPECTED_CONCEPTS.items()}
    if got != want:
        parts = []
        for ch in sorted(set(got) | set(want)):
            miss, extra = want.get(ch, set()) - got.get(ch, set()), got.get(ch, set()) - want.get(ch, set())
            if miss or extra:
                parts.append(f"chapter {ch}: missing {sorted(miss)} unexpected {sorted(extra)}")
        return "; ".join(parts)


def at06():
    c = json.loads((CDIR / "constants.json").read_text(encoding="utf-8"))
    schemas, reg = load(CDIR)
    errs = errors_of(schemas, reg, "constants", c)
    if errs:
        return "constants.json does not match its schema: " + errs[0].message[:100]
    if c["PASS_THRESHOLD"] != 0.7 or c["CHAPTER_COUNT"] != 10:
        return "PASS_THRESHOLD must be 0.7 and CHAPTER_COUNT 10"


def at07():
    r = run(sys.executable, "tools/dev.py", "test-contracts")
    if r.returncode != 0:
        return "test-contracts failed:\n" + (r.stdout + r.stderr)[-400:]
    m = re.search(r"(\d+)\s+schemas?\s+checked", r.stdout, re.I)
    n = len(list((CDIR / "schemas").glob("*.schema.json")))
    if not m or int(m.group(1)) != n:
        return f"must print '{n} schemas checked' (one per schema file)"
    d = re.search(r"(\d+)\s+data\s+files?\s+checked", r.stdout, re.I)
    if not d or int(d.group(1)) < 2:
        return "must also print how many data files it checked (concepts.json and constants.json), for example '2 data files checked'"


def at08():
    tool = ROOT / "tools" / "contracts.py"
    if not tool.exists():
        return "tools/contracts.py is missing"
    cases = {
        "a schema that is not valid JSON": lambda d: (d / "schemas" / "scene.schema.json").write_text("{ not json", encoding="utf-8"),
        "a schema that is not a valid JSON Schema": lambda d: _patch(d / "schemas" / "scene.schema.json", lambda s: s.update({"type": "nonsense"})),
        "a schema without $id": lambda d: _patch(d / "schemas" / "strings.schema.json", lambda s: s.pop("$id")),
        "a duplicate concept id": lambda d: _patch(d / "concepts.json", lambda c: c["concepts"].append(dict(c["concepts"][0]))),
        "a concept in chapter 11": lambda d: _patch(d / "concepts.json", lambda c: c["concepts"][0].update({"chapter": 11})),
        "PASS_THRESHOLD 70": lambda d: _patch(d / "constants.json", lambda c: c.update({"PASS_THRESHOLD": 70})),
    }
    still_ok = []
    for label, damage in cases.items():
        with tempfile.TemporaryDirectory() as tmp:
            copy_dir = Path(tmp) / "contracts"
            shutil.copytree(CDIR, copy_dir)
            damage(copy_dir)
            r = run(sys.executable, "tools/contracts.py", "--contracts-dir", str(copy_dir))
            if r.returncode == 0:
                still_ok.append(label)
    with tempfile.TemporaryDirectory() as tmp:  # and the untouched copy must pass
        copy_dir = Path(tmp) / "contracts"
        shutil.copytree(CDIR, copy_dir)
        r = run(sys.executable, "tools/contracts.py", "--contracts-dir", str(copy_dir))
        if r.returncode != 0:
            return "tools/contracts.py rejects the real contracts: " + (r.stdout + r.stderr)[-300:]
    return "tools/contracts.py exited 0 for: " + "; ".join(still_ok) if still_ok else None


def _patch(path, fn):
    d = json.loads(path.read_text(encoding="utf-8"))
    fn(d)
    path.write_text(json.dumps(d), encoding="utf-8")


def at09():
    ci = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
    if "check_p1_contracts_01.py" not in ci:
        return "ci.yml must run tests/acceptance/P1-contracts-01/check_p1_contracts_01.py"
    readme = (CDIR / "README.md").read_text(encoding="utf-8")
    if re.search(r"Status:\*{0,2}\s*empty", readme, re.I):
        return "contracts/README.md still says the folder is empty"
    for n in ("concepts.json", "constants.json", "schemas"):
        if n not in readme:
            return f"contracts/README.md must mention {n}"


for name, fn in [("AT-P1C-01 the 11 schema files, concepts.json and constants.json exist", at01),
                 ("AT-P1C-02 every schema is valid draft 2020-12, has $id, title, description, schema_version", at02),
                 ("AT-P1C-03 every valid example document is accepted", at03),
                 ("AT-P1C-04 every one-defect document is rejected", at04),
                 ("AT-P1C-05 concepts.json is valid, unique and has exactly the planned ids per chapter", at05),
                 ("AT-P1C-06 constants.json: PASS_THRESHOLD 0.7, CHAPTER_COUNT 10", at06),
                 ("AT-P1C-07 `dev.py test-contracts` prints schema and data-file counts", at07),
                 ("AT-P1C-08 tools/contracts.py fails on six kinds of broken contracts", at08),
                 ("AT-P1C-09 CI runs this check; contracts/README.md is updated", at09)]:
    check(name, fn)

failed = [n for n, p in results if p]
print(f"\n{len(results) - len(failed)} passed, {len(failed)} failed")
sys.exit(1 if failed else 0)
