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
    """A teacher signs in with a login ID; a student with a Student ID."""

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
    schoolLogin: bool = False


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
    now = time.time()
    # Resolve identity and count attempts under the same write lock.
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        if body.studentId:
            class_id = None
            if body.classCode:
                group = lookup_class(db, body.classCode, require_open=False)
                class_id = group["id"]
            matches = db.execute(
                "SELECT * FROM users WHERE role='student' AND student_key=?"
                " AND (? IS NULL OR class_id=?) LIMIT 2",
                (store.normalise_code(body.studentId), class_id, class_id),
            ).fetchall()
            if len(matches) > 1:
                raise HTTPException(409, "ambiguous-student-id")
            if not matches:
                raise HTTPException(401, "unknown-student-id")
            user = matches[0]
        else:
            code_hash = store.digest(store.normalise_code(body.code))
            teacher_hash = store.digest(store.teacher_login_key(body.code))
            user = db.execute("SELECT * FROM users WHERE code_hash=?", (teacher_hash,)).fetchone()
            if user is None:
                user = db.execute("SELECT * FROM users WHERE code_hash=? AND student_id IS NULL", (code_hash,)).fetchone()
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
        raise HTTPException(401, "incorrect-password" if body.studentId else "wrong-code-or-pin")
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
        home = db.execute("SELECT reg_code FROM classes WHERE id=?", (user["class_id"],)).fetchone()
        school = db.execute(
            "SELECT name FROM schools WHERE id = ?", (user["school_id"],)
        ).fetchone()
    return {
        "classCode": home["reg_code"] if home else "",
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


class ClassLookup(BaseModel):
    classCode: str = Field(max_length=20)


def lookup_class(db, code, require_open=True):
    now = time.time()
    _bad_codes[:] = [t for t in _bad_codes if t > now - 60]
    if len(_bad_codes) >= 20:
        raise HTTPException(429, "locked", headers={"Retry-After": "30"})
    group = db.execute("SELECT * FROM classes WHERE reg_code=?", (code.strip().upper(),)).fetchone()
    if group is None:
        _bad_codes.append(now)
        raise HTTPException(404 if require_open else 401, "invalid-class-code")
    if require_open and not group["reg_open"]:
        raise HTTPException(403, "registration-closed")
    return group


@app.post("/classes/preview")
def preview_class(body: ClassLookup):
    with store.connect() as db:
        group = lookup_class(db, body.classCode)
        teacher = db.execute("SELECT name FROM users WHERE id=?", (group["teacher_id"],)).fetchone()
        return {"name": group["name"], "grade": group["grade"], "teacher": teacher["name"], "teacherId": group["teacher_id"]}


@app.get("/me/classes")
def my_classes(authorization: str = Header(default="")):
    user = current_user(authorization, "student")
    with store.connect() as db:
        rows = db.execute(
            "SELECT c.name, t.name AS teacher, COALESCE(m.approval_state, 'approved') AS state"
            " FROM classes c JOIN users t ON t.id=c.teacher_id"
            " LEFT JOIN additional_memberships m ON m.class_id=c.id AND m.user_id=?"
            " WHERE c.id=? OR m.id IS NOT NULL ORDER BY c.name", (user["id"], user["class_id"])
        )
        return [dict(row) for row in rows]


@app.post("/me/classes", status_code=201)
def join_another(body: ClassLookup, authorization: str = Header(default="")):
    user = current_user(authorization, "student")
    if user["must_change"]:
        raise HTTPException(403, "change-password")
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        group = lookup_class(db, body.classCode)
        if group["school_id"] != user["school_id"]:
            raise HTTPException(403, "different-school")
        if group["id"] == user["class_id"] or db.execute(
            "SELECT 1 FROM additional_memberships WHERE user_id=? AND class_id=?", (user["id"], group["id"])
        ).fetchone():
            raise HTTPException(409, "already-joined")
        db.execute("INSERT INTO additional_memberships(id,user_id,class_id) VALUES(?,?,?)",
                   (store.new_id(), user["id"], group["id"]))
    return {"approvalState": "pending"}


@app.post("/register", status_code=201)
def register(body: Register):
    student_id = " ".join(body.studentId.split())
    if not re.fullmatch(r"[A-Za-z0-9_. -]{2,30}", student_id):
        raise HTTPException(422, "student-id")
    with store.connect() as db:
        db.execute("BEGIN IMMEDIATE")
        group = lookup_class(db, body.classCode)
        if body.teacherId and body.teacherId != group["teacher_id"]:
            raise HTTPException(404, "class-belongs-to-another-teacher")
        if len(body.password) < MIN_PASSWORD:
            raise HTTPException(422, "password-too-short")
        key = store.normalise_code(student_id)
        if not key:
            raise HTTPException(422, "student-id")
        # Legacy clients use class-scoped login across independent schools.
        if db.execute("SELECT 1 FROM users WHERE student_key=? AND (school_id=? OR ?)",
                      (key, group["school_id"], body.schoolLogin)).fetchone():
            raise HTTPException(409, "student-id-taken")
        code = store.student_login_code(group["reg_code"], student_id)
        if db.execute(
            "SELECT 1 FROM users WHERE code_hash = ?", (store.digest(code),)
        ).fetchone():
            raise HTTPException(409, "student-id-taken")
        salt = secrets.token_hex(16)
        name = " ".join(body.name.split())[:80] or student_id
        db.execute(
            "INSERT INTO users (id, school_id, role, name, class_id, code_hash, pin_salt,"
            " pin_hash, student_id, student_key, approval_state) VALUES (?, ?, 'student', ?, ?, ?, ?, ?, ?, ?, 'pending')",
            (store.new_id(), group["school_id"], name, group["id"], store.digest(code),
             salt, store.hash_pin(body.password, salt), student_id, key),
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
                "SELECT u.id, u.name, u.student_id, u.approval_state, p.summary, 0 AS linked FROM users u"
                " LEFT JOIN progress p ON p.user_id = u.id WHERE u.class_id = ? AND u.role = 'student'"
                " UNION ALL SELECT m.id, u.name, u.student_id, m.approval_state, p.summary, 1"
                " FROM additional_memberships m JOIN users u ON u.id=m.user_id"
                " LEFT JOIN progress p ON p.user_id=u.id AND m.approval_state='approved'"
                " WHERE m.class_id=? ORDER BY name",
                (group["id"], group["id"]),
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
                     "linked": bool(s["linked"]), "studentId": s["student_id"],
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


def owned_membership(db, teacher, membership_id):
    return db.execute(
        "SELECT m.* FROM additional_memberships m JOIN classes c ON c.id=m.class_id"
        " WHERE m.id=? AND c.teacher_id=?", (membership_id, teacher["id"])
    ).fetchone()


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
        membership = owned_membership(db, teacher, student_id)
        if membership:
            state = membership["approval_state"]
        else:
            owned_student(db, teacher, student_id)
            state = db.execute("SELECT approval_state FROM users WHERE id = ?", (student_id,)).fetchone()[0]
        if state != "pending" and not (state == "rejected" and body.accept):
            raise HTTPException(409, "request-already-reviewed")
        next_state = "approved" if body.accept else "rejected"
        if membership:
            db.execute("UPDATE additional_memberships SET approval_state=? WHERE id=?", (next_state, student_id))
        else:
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
        db.execute("BEGIN IMMEDIATE")
        if owned_membership(db, teacher, student_id):
            db.execute("DELETE FROM additional_memberships WHERE id=?", (student_id,))
            store.audit(db, teacher["id"], "membership-removed", student_id)
            return {"ok": True}
        who = owned_student(db, teacher, student_id)
        store.audit(db, teacher["id"], "student-removed", who["name"])
        db.execute("DELETE FROM tokens WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM progress WHERE user_id = ?", (student_id,))
        db.execute("DELETE FROM users WHERE id = ?", (student_id,))
    return {"ok": True}




from .online import build_router


class NewGrant(BaseModel):
    scope: str = Field(pattern="^(chapter|lesson)$")
    target: str = Field(pattern=r"^[1-9][0-9]?(\.[1-9][0-9]?)?$")
    student_id: str | None = None

    @field_validator("target")
    @classmethod
    def target_matches_scope(cls, value, info):
        if info.data.get("scope") == "chapter" and "." in value:
            raise ValueError("chapter-target")
        if info.data.get("scope") == "lesson" and "." not in value:
            raise ValueError("lesson-target")
        return value


@app.post("/teacher/classes/{class_id}/grants", status_code=201)
def grant_access(class_id: str, body: NewGrant, authorization: str = Header(default="")):
    """FR-ACC-007: a teacher opens a chapter or lesson out of order for one student or the whole class.

    Every grant records the teacher, the time and the scope, and only reaches the teacher's own classes."""
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_class(db, teacher, class_id)
        if body.student_id is not None:
            row = db.execute(
                "SELECT 1 FROM users WHERE id = ? AND role = 'student' AND class_id = ?",
                (body.student_id, class_id),
            ).fetchone()
            if row is None:
                raise HTTPException(404, "not-found")
        now = time.time()
        db.execute(
            "INSERT INTO grants (at, teacher_id, class_id, student_id, scope, target) VALUES (?,?,?,?,?,?)",
            (now, teacher["id"], class_id, body.student_id, body.scope, body.target),
        )
        store.audit(db, teacher["id"], f"grant-{body.scope}", f"{body.target}:{body.student_id or 'class'}")
    return {"scope": body.scope, "target": body.target, "studentId": body.student_id, "at": now}


@app.get("/teacher/classes/{class_id}/grants")
def list_grants(class_id: str, authorization: str = Header(default="")):
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_class(db, teacher, class_id)
        rows = db.execute(
            "SELECT id, at, student_id, scope, target FROM grants WHERE class_id = ? ORDER BY id DESC",
            (class_id,),
        ).fetchall()
    return [{"id": r["id"], "at": r["at"], "studentId": r["student_id"], "scope": r["scope"], "target": r["target"]} for r in rows]


@app.delete("/teacher/classes/{class_id}/grants/{grant_id}")
def remove_grant(class_id: str, grant_id: int, authorization: str = Header(default="")):
    """A teacher can take back a grant in their own class; the removal is audited like the grant was."""
    teacher = current_user(authorization, "teacher")
    with store.connect() as db:
        owned_class(db, teacher, class_id)
        row = db.execute(
            "SELECT scope, target, student_id FROM grants WHERE id = ? AND class_id = ?", (grant_id, class_id)
        ).fetchone()
        if row is None:
            raise HTTPException(404, "not-found")
        db.execute("DELETE FROM grants WHERE id = ?", (grant_id,))
        store.audit(db, teacher["id"], f"grant-removed-{row['scope']}", f"{row['target']}:{row['student_id'] or 'class'}")
    return {"ok": True}


@app.get("/me/grants")
def my_grants(authorization: str = Header(default="")):
    """What a student may open out of order: grants for the whole class and for themselves."""
    student = current_user(authorization, "student")
    with store.connect() as db:
        rows = db.execute(
            "SELECT scope, target FROM grants WHERE class_id = ? AND (student_id IS NULL OR student_id = ?)",
            (student["class_id"], student["id"]),
        ).fetchall()
    return sorted({(r["scope"], r["target"]) for r in rows})


app.include_router(build_router(current_user))

# Serve the built LearnAI web app from the same address, so a browser opens one link and the app
# finds its server by itself. Mounted last so every API route above wins.
_web = Path(os.environ.get("LEARNAI_WEB_DIR", Path(__file__).resolve().parents[3] / "app" / "dist"))
if _web.is_dir():
    app.mount("/", StaticFiles(directory=_web, html=True), name="web")
