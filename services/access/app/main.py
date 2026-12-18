"""LearnAI school server: code + PIN login, class rosters and cross-device progress."""

import json
import re
import secrets
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, field_validator

from . import db as store

TOKEN_SECONDS = 12 * 60 * 60
MAX_FAILURES = 5
LOCK_SECONDS = 15 * 60
MAX_PROGRESS_BYTES = 1_000_000


@asynccontextmanager
async def lifespan(_app: FastAPI):
    store.initialise()
    yield


app = FastAPI(title="LearnAI school server", lifespan=lifespan)
# Auth is a bearer header, never a cookie, so any origin (including Electron's file://) may call.
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)


@app.get("/health")
def health():
    """Lets a host or a tunnel check that the server is up. Reveals nothing about the data."""
    return {"ok": True, "status": "ok", "service": "learnai-access"}


class Login(BaseModel):
    code: str = Field(max_length=40)
    pin: str = Field(max_length=12)


def clean_name(value: str) -> str:
    value = " ".join(value.split())
    if not 1 <= len(value) <= 80:
        raise ValueError("name must be 1-80 characters")
    return value


class NewClass(BaseModel):
    name: str
    _clean = field_validator("name")(clean_name)


class NewStudents(BaseModel):
    names: list[str] = Field(min_length=1, max_length=200)

    @field_validator("names")
    @classmethod
    def clean(cls, values):
        return [clean_name(v) for v in values]


class Summary(BaseModel):
    """What a teacher's dashboard renders. Validated, because students send it."""

    model_config = ConfigDict(extra="forbid", strict=True)
    lessons: int = Field(default=0, ge=0, le=10_000)
    lessonCount: int = Field(default=0, ge=0, le=10_000)
    activities: int = Field(default=0, ge=0, le=100_000)
    quiz: float | None = Field(default=None, ge=0, le=1)
    help: list[Annotated[int, Field(ge=1, le=100)]] = Field(default=[], max_length=20)
    # lesson id -> seconds [watched, active, idle, away] and a touch count
    time: dict[str, Annotated[list[Annotated[int, Field(ge=0, le=1_000_000)]], Field(min_length=5, max_length=5)]] = Field(
        default={}, max_length=60
    )
    lastActive: int = Field(default=0, ge=0, le=4_102_444_800)

    @field_validator("time")
    @classmethod
    def lesson_ids(cls, value):
        for key in value:
            if not re.fullmatch(r"\d{1,2}\.\d{1,2}", key):
                raise ValueError("bad lesson id")
        return value


class ProgressUpdate(BaseModel):
    version: int = Field(ge=0)
    data: dict[str, str]
    summary: Summary


def current_user(authorization: str, role: str):
    token = authorization.removeprefix("Bearer ").strip()
    with store.connect() as db:
        row = db.execute(
            "SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id"
            " WHERE t.token_hash = ? AND t.expires > ?",
            (store.digest(token), time.time()),
        ).fetchone()
    if row is None:
        raise HTTPException(401, "sign-in-required")
    if row["role"] != role:
        raise HTTPException(403, "wrong-role")
    return row


def owned_class(db, teacher, class_id: str):
    row = db.execute(
        "SELECT * FROM classes WHERE id = ? AND teacher_id = ?", (class_id, teacher["id"])
    ).fetchone()
    if row is None:
        raise HTTPException(404, "not-found")
    return row


@app.post("/login")
def login(body: Login):
    code_hash = store.digest(store.normalise_code(body.code))
    now = time.time()
    # Count the attempt under a write lock *before* checking the PIN. Counting
    # afterwards would let parallel requests all pass the limit check together.
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        user = db.execute("SELECT * FROM users WHERE code_hash = ?", (code_hash,)).fetchone()
        if user is None:
            raise HTTPException(401, "wrong-code-or-pin")
        if user["locked_until"] > now:
            raise HTTPException(429, "locked")
        attempts = user["failures"] + 1
        locked = attempts >= MAX_FAILURES
        db.execute(
            "UPDATE users SET failures = ?, locked_until = ? WHERE id = ?",
            (0 if locked else attempts, now + LOCK_SECONDS if locked else 0, user["id"]),
        )
    if not store.pin_matches(body.pin, user["pin_salt"], user["pin_hash"]):
        raise HTTPException(401, "wrong-code-or-pin")
    token = secrets.token_urlsafe(32)
    with store.connect() as db:
        db.execute("UPDATE users SET failures = 0, locked_until = 0 WHERE id = ?", (user["id"],))
        db.execute("DELETE FROM tokens WHERE expires <= ?", (now,))
        db.execute(
            "INSERT INTO tokens VALUES (?, ?, ?)",
            (store.digest(token), user["id"], now + TOKEN_SECONDS),
        )
        school = db.execute(
            "SELECT name FROM schools WHERE id = ?", (user["school_id"],)
        ).fetchone()
    return {
        "token": token,
        "role": user["role"],
        "id": user["id"],
        "name": user["name"],
        "classId": user["class_id"] or user["school_id"],
        "school": school["name"],
    }


@app.post("/logout")
def logout(authorization: str = Header(default="")):
    token = authorization.removeprefix("Bearer ").strip()
    with store.connect() as db:
        db.execute("DELETE FROM tokens WHERE token_hash = ?", (store.digest(token),))
    return {"status": "signed-out"}


@app.get("/me/progress")
def read_progress(authorization: str = Header(default="")):
    user = current_user(authorization, "student")
    with store.connect() as db:
        row = db.execute("SELECT * FROM progress WHERE user_id = ?", (user["id"],)).fetchone()
    if row is None:
        return {"version": 0, "data": {}}
    return {"version": row["version"], "data": store.read_json(row["data"])}


@app.put("/me/progress")
def write_progress(body: ProgressUpdate, authorization: str = Header(default="")):
    user = current_user(authorization, "student")
    data, summary = json.dumps(body.data), body.summary.model_dump_json()
    if len(data) + len(summary) > MAX_PROGRESS_BYTES:
        raise HTTPException(413, "too-large")
    with store.connect() as db:
        if body.version == 0:
            changed = db.execute(
                "INSERT OR IGNORE INTO progress VALUES (?, 1, ?, ?, ?)",
                (user["id"], data, summary, time.time()),
            ).rowcount
        else:
            changed = db.execute(
                "UPDATE progress SET version = version + 1, data = ?, summary = ?, updated = ?"
                " WHERE user_id = ? AND version = ?",
                (data, summary, time.time(), user["id"], body.version),
            ).rowcount
    if not changed:
        raise HTTPException(409, "stale")
    return {"version": body.version + 1}


@app.get("/teacher/classes")
def list_classes(authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        classes = db.execute(
            "SELECT id, name FROM classes WHERE teacher_id = ? ORDER BY name", (teacher["id"],)
        ).fetchall()
        result = []
        for group in classes:
            students = db.execute(
                "SELECT u.id, u.name, p.summary FROM users u"
                " LEFT JOIN progress p ON p.user_id = u.id"
                " WHERE u.class_id = ? AND u.role = 'student' ORDER BY u.name",
                (group["id"],),
            ).fetchall()
            result.append({
                "id": group["id"],
                "name": group["name"],
                "students": [
                    {"id": s["id"], "name": s["name"],
                     "summary": store.read_json(s["summary"]) if s["summary"] else None}
                    for s in students
                ],
            })
    return result


@app.post("/teacher/classes", status_code=201)
def add_class(body: NewClass, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    class_id = store.new_id()
    with store.connect() as db:
        db.execute(
            "INSERT INTO classes VALUES (?, ?, ?, ?)",
            (class_id, teacher["school_id"], teacher["id"], body.name),
        )
    return {"id": class_id, "name": body.name, "students": []}


@app.post("/teacher/classes/{class_id}/students", status_code=201)
def add_students(class_id: str, body: NewStudents, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_class(db, teacher, class_id)
        return [
            store.create_user(db, teacher["school_id"], "student", name, class_id)
            for name in body.names
        ]


@app.post("/teacher/students/{student_id}/reset")
def reset_student(student_id: str, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        row = db.execute(
            "SELECT u.name FROM users u JOIN classes c ON c.id = u.class_id"
            " WHERE u.id = ? AND u.role = 'student' AND c.teacher_id = ?",
            (student_id, teacher["id"]),
        ).fetchone()
        if row is None:
            raise HTTPException(404, "not-found")
        return {**store.reissue(db, student_id, "student"), "name": row["name"]}


def owned_student(db, teacher, student_id: str):
    row = db.execute(
        "SELECT u.id, u.name FROM users u JOIN classes c ON c.id = u.class_id"
        " WHERE u.id = ? AND u.role = 'student' AND c.teacher_id = ?",
        (student_id, teacher["id"]),
    ).fetchone()
    if row is None:
        raise HTTPException(404, "not-found")
    return row


@app.post("/teacher/students/{student_id}/clear-progress")
def clear_progress(student_id: str, authorization: str = Header(default="")):
    """Wipe one student's saved results. The marker tells every device they used to drop its copy."""
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_student(db, teacher, student_id)
        marker = json.dumps({"__cleared": str(int(time.time() * 1000))})
        summary = Summary().model_dump_json()
        changed = db.execute(
            "UPDATE progress SET version = version + 1, data = ?, summary = ?, updated = ? WHERE user_id = ?",
            (marker, summary, time.time(), student_id),
        ).rowcount
        if not changed:
            db.execute(
                "INSERT INTO progress VALUES (?, 1, ?, ?, ?)",
                (student_id, marker, summary, time.time()),
            )
    return {"ok": True}


@app.delete("/teacher/students/{student_id}")
def remove_student(student_id: str, authorization: str = Header(default="")):
    """Remove a student and everything saved for them."""
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_student(db, teacher, student_id)
        db.execute("DELETE FROM tokens WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM progress WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM users WHERE id = ?", (student_id,))
    return {"ok": True}


# Serve the built LearnAI web app from the same address, so a browser opens one link and the app
# finds its server by itself. Mounted last so every API route above wins.
_web = Path(os.environ.get("LEARNAI_WEB_DIR", Path(__file__).resolve().parents[3] / "app" / "dist"))
if _web.is_dir():
    app.mount("/", StaticFiles(directory=_web, html=True), name="web")
