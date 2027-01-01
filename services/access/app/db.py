"""SQLite storage for schools, teachers, classes, students and their progress."""

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, created REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  name TEXT NOT NULL,
  class_id TEXT REFERENCES classes(id),
  code_hash TEXT NOT NULL UNIQUE,
  pin_salt TEXT NOT NULL, pin_hash TEXT NOT NULL,
  failures INTEGER NOT NULL DEFAULT 0, locked_until REAL NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL REFERENCES schools(id),
  teacher_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  expires REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  version INTEGER NOT NULL,
  data TEXT NOT NULL, summary TEXT NOT NULL, updated REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at REAL NOT NULL, teacher_id TEXT NOT NULL,
  action TEXT NOT NULL, target TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS additional_memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  approval_state TEXT NOT NULL DEFAULT 'pending',
  UNIQUE(user_id, class_id)
);
CREATE TABLE IF NOT EXISTS grants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at REAL NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id),
  class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  scope TEXT NOT NULL CHECK (scope IN ('chapter', 'lesson')),
  target TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS grants_by_class ON grants(class_id);
CREATE INDEX IF NOT EXISTS memberships_by_class ON additional_memberships(class_id);
CREATE INDEX IF NOT EXISTS users_by_class ON users(class_id);
CREATE INDEX IF NOT EXISTS classes_by_teacher ON classes(teacher_id);
"""

# No 0/O, 1/I/L: children copy these from a printed slip.
ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def database_path() -> Path:
    default = Path(__file__).resolve().parents[1] / "data" / "learnai.sqlite3"
    return Path(os.environ.get("LEARNAI_DB", default))


@contextmanager
def connect():
    path = database_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path, timeout=15)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def initialise() -> None:
    with connect() as db:
        db.execute("PRAGMA journal_mode = WAL")
        db.executescript(SCHEMA)
        # Older databases are upgraded in place; each column is added once.
        for table, column, ddl in (
            ("classes", "grade", "TEXT NOT NULL DEFAULT ''"),
            ("classes", "reg_code", "TEXT"),
            ("classes", "reg_open", "INTEGER NOT NULL DEFAULT 1"),
            ("users", "must_change", "INTEGER NOT NULL DEFAULT 0"),
            ("users", "student_id", "TEXT"),
            ("users", "student_key", "TEXT"),
            ("users", "login_name", "TEXT"),
            ("users", "approval_state", "TEXT NOT NULL DEFAULT 'approved'"),
        ):
            have = {r["name"] for r in db.execute(f"PRAGMA table_info({table})")}
            if column not in have:
                db.execute(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}")


        # Keep legacy collisions separate. A class code disambiguates those accounts.
        for row in db.execute("SELECT id, student_id FROM users WHERE student_id IS NOT NULL AND student_key IS NULL"):
            db.execute("UPDATE users SET student_key=? WHERE id=?", (normalise_code(row["student_id"]), row["id"]))
        db.execute("CREATE INDEX IF NOT EXISTS student_login ON users(student_key)")


def new_id() -> str:
    return secrets.token_hex(12)


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def normalise_code(code: str) -> str:
    return "".join(c for c in code.upper() if c.isalnum())


def hash_pin(pin: str, salt: str) -> str:
    return hashlib.scrypt(pin.encode(), salt=bytes.fromhex(salt), n=2**12, r=8, p=1).hex()


def pin_matches(pin: str, salt: str, expected: str) -> bool:
    return hmac.compare_digest(hash_pin(pin, salt), expected)


def new_credentials(role: str) -> tuple[str, str]:
    body = "".join(secrets.choice(ALPHABET) for _ in range(8))
    prefix = "T" if role == "teacher" else "S"
    return f"{prefix}-{body[:4]}-{body[4:]}", f"{secrets.randbelow(10**6):06d}"


def create_school(db, name: str) -> str:
    school_id = new_id()
    db.execute("INSERT INTO schools VALUES (?, ?, ?)", (school_id, name, time.time()))
    return school_id


def create_user(db, school_id: str, role: str, name: str, class_id=None) -> dict:
    code, pin = new_credentials(role)
    salt = secrets.token_hex(16)
    user_id = new_id()
    db.execute(
        "INSERT INTO users (id, school_id, role, name, class_id, code_hash, pin_salt, pin_hash)"
        " VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (user_id, school_id, role, name, class_id,
         digest(normalise_code(code)), salt, hash_pin(pin, salt)),
    )
    return {"id": user_id, "name": name, "code": code, "pin": pin}


def reissue(db, user_id: str, role: str) -> dict:
    code, pin = new_credentials(role)
    salt = secrets.token_hex(16)
    db.execute(
        "UPDATE users SET code_hash = ?, pin_salt = ?, pin_hash = ?, failures = 0,"
        " locked_until = 0 WHERE id = ?",
        (digest(normalise_code(code)), salt, hash_pin(pin, salt), user_id),
    )
    db.execute("DELETE FROM tokens WHERE user_id = ?", (user_id,))
    return {"id": user_id, "code": code, "pin": pin}


def teacher_login_key(value: str) -> str:
    return "teacher-id:" + value.strip().lower()


def set_teacher_login(db, user_id: str, teacher_id: str, password: str) -> None:
    import re
    teacher_id = teacher_id.strip().lower()
    if not re.fullmatch(r"[a-z][a-z0-9_]{2,29}", teacher_id) or not 6 <= len(password) <= 64:
        raise ValueError("invalid-teacher-login")
    salt = secrets.token_hex(16)
    db.execute(
        "UPDATE users SET login_name = ?, code_hash = ?, pin_salt = ?, pin_hash = ?, "
        "failures = 0, locked_until = 0 WHERE id = ? AND role = 'teacher'",
        (teacher_id, digest(teacher_login_key(teacher_id)), salt, hash_pin(password, salt), user_id),
    )
    db.execute("DELETE FROM tokens WHERE user_id = ?", (user_id,))


def class_code() -> str:
    body = "".join(secrets.choice(ALPHABET) for _ in range(8))
    return f"{body[:4]}-{body[4:]}"


def ensure_class_code(db, class_id: str) -> str:
    """Every class holds exactly one active registration code; make one if it has none."""
    row = db.execute("SELECT reg_code FROM classes WHERE id = ?", (class_id,)).fetchone()
    if row and row["reg_code"]:
        return row["reg_code"]
    return new_class_code(db, class_id)


def new_class_code(db, class_id: str) -> str:
    while True:
        code = class_code()
        taken = db.execute("SELECT 1 FROM classes WHERE reg_code = ?", (code,)).fetchone()
        if not taken:
            db.execute("UPDATE classes SET reg_code = ? WHERE id = ?", (code, class_id))
            return code


def student_login_code(class_code_value: str, student_id: str) -> str:
    """Class codes are a fixed 8 characters, so this join cannot be read two ways."""
    return normalise_code(class_code_value) + normalise_code(student_id)


def audit(db, teacher_id: str, action: str, target: str) -> None:
    db.execute(
        "INSERT INTO audit (at, teacher_id, action, target) VALUES (?, ?, ?, ?)",
        (time.time(), teacher_id, action, target),
    )


def read_json(text: str):
    return json.loads(text)
