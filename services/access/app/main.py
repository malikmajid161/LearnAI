"""LearnAI school server: class code, Student ID and password login, class rosters and cross-device progress."""

import json
import re
import secrets
import math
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
LOCK_SECONDS = 30  # FR-ACC-009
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


@app.get("/public/teachers")
def public_teachers():
    """Teacher display names for the explicitly requested classroom picker; no credentials or student data."""
    with store.connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT u.id, u.name, s.name AS school FROM users u JOIN schools s ON s.id = u.school_id "
            "WHERE u.role = 'teacher' ORDER BY u.name LIMIT 100"
        )]


MIN_PASSWORD = 6  # FR-ACC-009


class Login(BaseModel):
    """A teacher signs in with a login ID; a student with a class code and a Student ID."""

    code: str = Field(default="", max_length=40)
    classCode: str = Field(default="", max_length=20)
    studentId: str = Field(default="", max_length=40)
    pin: str = Field(max_length=64)
    awaitApproval: bool = False


class Register(BaseModel):
    classCode: str = Field(max_length=20)
    studentId: str = Field(max_length=40)
    password: str = Field(max_length=64)
    name: str = Field(default="", max_length=80)
    teacherId: str = Field(default="", max_length=64)


class ApprovalDecision(BaseModel):
    accept: bool


class TeacherAccountChange(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    teacherId: str = Field(default="", max_length=30)
    currentPassword: str = Field(max_length=64)
    newPassword: str = Field(default="", max_length=64)


class NewPassword(BaseModel):
    password: str = Field(max_length=64)


class RegistrationChange(BaseModel):
    open: bool | None = None
    regenerate: bool = False


def clean_name(value: str) -> str:
    value = " ".join(value.split())
    if not 1 <= len(value) <= 80:
        raise ValueError("name must be 1-80 characters")
    return value


class NewClass(BaseModel):
    grade: str = Field(default="", max_length=40)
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


def current_user(authorization: str, role: str | None = None):
    token = authorization.removeprefix("Bearer ").strip()
    with store.connect() as db:
        row = db.execute(
            "SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id"
            " WHERE t.token_hash = ? AND t.expires > ?",
            (store.digest(token), time.time()),
        ).fetchone()
    if row is None:
        raise HTTPException(401, "sign-in-required")
    if role is not None and row["role"] != role:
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
    if body.studentId:
        # Unknown class gets the same answer as a wrong password, so codes cannot be probed.
        with store.connect() as db:
            group = db.execute(
                "SELECT 1 FROM classes WHERE reg_code = ?",
                (body.classCode.strip().upper(),),
            ).fetchone()
        if group is None:
            time.sleep(0.2)
            raise HTTPException(401, "wrong-code-or-pin")
        login_code = store.student_login_code(body.classCode, body.studentId)
    else:
        login_code = body.code
    code_hash = store.digest(store.normalise_code(login_code))
    teacher_hash = None
    if not body.studentId and re.fullmatch(r"[a-z][a-z0-9_]{2,29}", login_code.strip(), re.IGNORECASE):
        teacher_hash = store.digest(store.teacher_login_key(login_code))
    now = time.time()
    # Count the attempt under a write lock *before* checking the PIN. Counting
    # afterwards would let parallel requests all pass the limit check together.
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        user = db.execute("SELECT * FROM users WHERE code_hash = ?", (teacher_hash or code_hash,)).fetchone()
        if user is None and teacher_hash:
            user = db.execute("SELECT * FROM users WHERE code_hash = ?", (code_hash,)).fetchone()
        if user is None:
            raise HTTPException(401, "wrong-code-or-pin")
        if user["locked_until"] > now:
            wait = max(1, math.ceil(user["locked_until"] - now))
            raise HTTPException(429, "locked", headers={"Retry-After": str(wait)})
        attempts = user["failures"] + 1
        locked = attempts >= MAX_FAILURES
        db.execute(
            "UPDATE users SET failures = ?, locked_until = ? WHERE id = ?",
            (0 if locked else attempts, now + LOCK_SECONDS if locked else 0, user["id"]),
        )
    if not store.pin_matches(body.pin, user["pin_salt"], user["pin_hash"]):
        raise HTTPException(401, "wrong-code-or-pin")
    if body.awaitApproval and user["role"] == "student":
        with store.connect() as db:
            db.execute("UPDATE users SET failures = 0, locked_until = 0 WHERE id = ?", (user["id"],))
        return {"approvalState": user["approval_state"]}
    if user["role"] == "student" and user["approval_state"] != "approved":
        with store.connect() as db:
            db.execute("UPDATE users SET failures = 0, locked_until = 0 WHERE id = ?", (user["id"],))
        raise HTTPException(403, "approval-pending" if user["approval_state"] == "pending" else "join-declined")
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
        "mustChange": bool(user["must_change"]),
    }


# Wrong class codes are counted together, so the code itself cannot be guessed at speed.
_bad_codes: list[float] = []


@app.post("/register", status_code=201)
def register(body: Register):
    """FR-ACC-002/004: a student joins a class with its code, a Student ID and a password."""
    now = time.time()
    _bad_codes[:] = [t for t in _bad_codes if t > now - 60]
    if len(_bad_codes) >= 20:
        raise HTTPException(429, "locked", headers={"Retry-After": "30"})
    student_id = " ".join(body.studentId.split())
    if not re.fullmatch(r"[A-Za-z0-9_. -]{2,30}", student_id):
        raise HTTPException(422, "student-id")
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        group = db.execute(
            "SELECT * FROM classes WHERE reg_code = ?", (body.classCode.strip().upper(),)
        ).fetchone()
        if group is None:
            _bad_codes.append(now)
            raise HTTPException(404, "invalid-class-code")
        if body.teacherId and body.teacherId != group["teacher_id"]:
            raise HTTPException(404, "class-belongs-to-another-teacher")
        if not group["reg_open"]:
            raise HTTPException(403, "registration-closed")
        if len(body.password) < MIN_PASSWORD:
            raise HTTPException(422, "password-too-short")
        code = store.student_login_code(group["reg_code"], student_id)
        if db.execute(
            "SELECT 1 FROM users WHERE code_hash = ?", (store.digest(code),)
        ).fetchone():
            raise HTTPException(409, "student-id-taken")
        salt = secrets.token_hex(16)
        name = " ".join(body.name.split())[:80] or student_id
        db.execute(
            "INSERT INTO users (id, school_id, role, name, class_id, code_hash, pin_salt,"
            " pin_hash, student_id, approval_state) VALUES (?, ?, 'student', ?, ?, ?, ?, ?, ?, 'pending')",
            (store.new_id(), group["school_id"], name, group["id"], store.digest(code),
             salt, store.hash_pin(body.password, salt), student_id),
        )
        teacher = db.execute("SELECT name FROM users WHERE id = ?", (group["teacher_id"],)).fetchone()
    return {"ok": True, "approvalPending": True, "teacherName": teacher["name"]}


@app.post("/me/password")
def change_password(body: NewPassword, authorization: str = Header(default="")):
    token = authorization.removeprefix("Bearer ").strip()
    with store.connect() as db:
        row = db.execute(
            "SELECT t.user_id FROM tokens t WHERE t.token_hash = ? AND t.expires > ?",
            (store.digest(token), time.time()),
        ).fetchone()
        if row is None:
            raise HTTPException(401, "sign-in-required")
        if len(body.password) < MIN_PASSWORD:
            raise HTTPException(422, "password-too-short")
        salt = secrets.token_hex(16)
        db.execute(
            "UPDATE users SET pin_salt = ?, pin_hash = ?, must_change = 0, failures = 0,"
            " locked_until = 0 WHERE id = ?",
            (salt, store.hash_pin(body.password, salt), row["user_id"]),
        )
        db.execute(
            "DELETE FROM tokens WHERE user_id = ? AND token_hash != ?",
            (row["user_id"], store.digest(token)),
        )
    return {"ok": True}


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
            "SELECT id, name, grade FROM classes WHERE teacher_id = ? ORDER BY name", (teacher["id"],)
        ).fetchall()
        result = []
        for group in classes:
            students = db.execute(
                "SELECT u.id, u.name, u.approval_state, p.summary FROM users u"
                " LEFT JOIN progress p ON p.user_id = u.id"
                " WHERE u.class_id = ? AND u.role = 'student' ORDER BY u.name",
                (group["id"],),
            ).fetchall()
            info = db.execute(
                "SELECT reg_open FROM classes WHERE id = ?", (group["id"],)
            ).fetchone()
            result.append({
                "id": group["id"],
                "name": group["name"],
                "grade": group["grade"],
                "registrationCode": store.ensure_class_code(db, group["id"]),
                "registrationOpen": bool(info["reg_open"]),
                "students": [
                    {"id": s["id"], "name": s["name"], "approvalState": s["approval_state"],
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
            "INSERT INTO classes (id, school_id, teacher_id, name, grade) VALUES (?, ?, ?, ?, ?)",
            (class_id, teacher["school_id"], teacher["id"], body.name, body.grade.strip()),
        )
        code = store.new_class_code(db, class_id)
    return {"id": class_id, "name": body.name, "grade": body.grade.strip(), "students": [],
            "registrationCode": code, "registrationOpen": True}


@app.post("/teacher/classes/{class_id}/registration")
def change_registration(
    class_id: str, body: RegistrationChange, authorization: str = Header(default="")
):
    """FR-ACC-001: open or close registration, or replace the single active class code."""
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        group = owned_class(db, teacher, class_id)
        if body.open is not None:
            db.execute("UPDATE classes SET reg_open = ? WHERE id = ?", (int(body.open), class_id))
            store.audit(db, teacher["id"], "registration-open" if body.open else "registration-closed", group["name"])
        if body.regenerate:
            store.new_class_code(db, class_id)
            store.audit(db, teacher["id"], "class-code-replaced", group["name"])
        row = db.execute("SELECT reg_code, reg_open FROM classes WHERE id = ?", (class_id,)).fetchone()
    return {"registrationCode": row["reg_code"], "registrationOpen": bool(row["reg_open"])}


@app.get("/teacher/audit")
def read_audit(authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        rows = db.execute(
            "SELECT at, action, target FROM audit WHERE teacher_id = ? ORDER BY id DESC LIMIT 200",
            (teacher["id"],),
        ).fetchall()
    return [{"at": r["at"], "action": r["action"], "target": r["target"]} for r in rows]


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
            "SELECT u.name, u.student_id FROM users u JOIN classes c ON c.id = u.class_id"
            " WHERE u.id = ? AND u.role = 'student' AND c.teacher_id = ?",
            (student_id, teacher["id"]),
        ).fetchone()
        if row is None:
            raise HTTPException(404, "not-found")
        store.audit(db, teacher["id"], "password-reset", row["name"])
        if row["student_id"]:
            # FR-ACC-007 / Algorithm 5.6.2: same Student ID, a temporary password, and a new one
            # must be chosen at the next login.
            temp = f"{secrets.randbelow(10**6):06d}"
            salt = secrets.token_hex(16)
            db.execute(
                "UPDATE users SET pin_salt = ?, pin_hash = ?, must_change = 1, failures = 0,"
                " locked_until = 0 WHERE id = ?",
                (salt, store.hash_pin(temp, salt), student_id),
            )
            db.execute("DELETE FROM tokens WHERE user_id = ?", (student_id,))
            return {"id": student_id, "name": row["name"], "code": row["student_id"], "pin": temp}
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


@app.post("/teacher/students/{student_id}/approval")
def approve_student(student_id: str, body: ApprovalDecision, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        owned_student(db, teacher, student_id)
        state = db.execute("SELECT approval_state FROM users WHERE id = ?", (student_id,)).fetchone()[0]
        if state != "pending" and not (state == "rejected" and body.accept):
            raise HTTPException(409, "request-already-reviewed")
        next_state = "approved" if body.accept else "rejected"
        db.execute("UPDATE users SET approval_state = ? WHERE id = ?", (next_state, student_id))
        store.audit(db, teacher["id"], "join-accepted" if body.accept else "join-rejected", student_id)
    return {"approvalState": next_state}


@app.get("/teacher/account")
def teacher_account(authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        school = db.execute("SELECT name FROM schools WHERE id = ?", (teacher["school_id"],)).fetchone()[0]
    return {"name": teacher["name"], "teacherId": teacher["login_name"] or "", "school": school}


@app.patch("/teacher/account")
def change_teacher_account(body: TeacherAccountChange, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    now = time.time()
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        account = db.execute("SELECT * FROM users WHERE id = ?", (teacher["id"],)).fetchone()
        if account["locked_until"] > now:
            raise HTTPException(429, "locked", headers={"Retry-After": str(max(1, math.ceil(account["locked_until"] - now)))})
        attempts = account["failures"] + 1
        db.execute("UPDATE users SET failures = ?, locked_until = ? WHERE id = ?",
                   (0 if attempts >= MAX_FAILURES else attempts, now + LOCK_SECONDS if attempts >= MAX_FAILURES else 0, teacher["id"]))
    if not store.pin_matches(body.currentPassword, account["pin_salt"], account["pin_hash"]):
        raise HTTPException(403, "current-password-incorrect")
    with store.connect() as db:
        db.execute("UPDATE users SET failures = 0, locked_until = 0 WHERE id = ?", (teacher["id"],))
    try:
        name = clean_name(body.name)
    except ValueError:
        raise HTTPException(422, "invalid-name")
    login_id = body.teacherId.strip().lower()
    if (login_id or account["login_name"]) and not re.fullmatch(r"[a-z][a-z0-9_]{2,29}", login_id):
        raise HTTPException(422, "invalid-teacher-id")
    if body.newPassword and len(body.newPassword) < MIN_PASSWORD:
        raise HTTPException(422, "password-too-short")
    changed_login = login_id != (account["login_name"] or "") or bool(body.newPassword)
    active_token = authorization.removeprefix("Bearer ").strip()
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        current = db.execute("SELECT * FROM users WHERE id = ?", (teacher["id"],)).fetchone()
        if not store.pin_matches(body.currentPassword, current["pin_salt"], current["pin_hash"]):
            raise HTTPException(403, "current-password-incorrect")
        if login_id and db.execute("SELECT 1 FROM users WHERE code_hash = ? AND id != ?", (store.digest(store.teacher_login_key(login_id)), teacher["id"])).fetchone():
            raise HTTPException(409, "teacher-id-taken")
        if changed_login:
            password = body.newPassword or body.currentPassword
            if login_id:
                store.set_teacher_login(db, teacher["id"], login_id, password)
            else:
                salt = secrets.token_hex(16)
                db.execute("UPDATE users SET pin_salt = ?, pin_hash = ? WHERE id = ?", (salt, store.hash_pin(password, salt), teacher["id"]))
                db.execute("DELETE FROM tokens WHERE user_id = ?", (teacher["id"],))
            active_token = secrets.token_urlsafe(32)
            db.execute("INSERT INTO tokens VALUES (?, ?, ?)", (store.digest(active_token), teacher["id"], now + TOKEN_SECONDS))
        db.execute("UPDATE users SET name = ?, failures = 0, locked_until = 0 WHERE id = ?", (name, teacher["id"]))
        store.audit(db, teacher["id"], "teacher-account-updated", teacher["id"])
    return {"name": name, "teacherId": login_id, "token": active_token}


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
        who = owned_student(db, teacher, student_id)
        store.audit(db, teacher["id"], "student-removed", who["name"])
        db.execute("DELETE FROM tokens WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM progress WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM users WHERE id = ?", (student_id,))
    return {"ok": True}




from .online import build_router
app.include_router(build_router(current_user))

# Serve the built LearnAI web app from the same address, so a browser opens one link and the app
# finds its server by itself. Mounted last so every API route above wins.
_web = Path(os.environ.get("LEARNAI_WEB_DIR", Path(__file__).resolve().parents[3] / "app" / "dist"))
if _web.is_dir():
    app.mount("/", StaticFiles(directory=_web, html=True), name="web")
