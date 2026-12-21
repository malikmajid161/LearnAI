import io
import json
import sys
from pathlib import Path
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from desktop_server import run


def test_desktop_setup_is_private_idempotent_and_survives_restart(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("LEARNAI_DB", str(tmp_path / "learnai.sqlite3"))
    args = ["--data-dir", str(tmp_path)]
    assert run(args + ["--command", "status"]) == 0
    assert json.loads(capsys.readouterr().out) == {"configured": False, "teacherAccountNeeded": False, "teacherId": None}
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps({"school": "Test School", "teacher": "Test Teacher"})))
    assert run(args + ["--command", "setup"]) == 0
    credentials = json.loads(capsys.readouterr().out)
    assert credentials["teacherCode"].startswith("T-")
    assert len(credentials["teacherPin"]) == 6
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps({"school": "Duplicate", "teacher": "Duplicate"})))
    assert run(args + ["--command", "setup"]) == 0
    assert json.loads(capsys.readouterr().out) == {"configured": True}
    assert run(args + ["--command", "status"]) == 0
    assert json.loads(capsys.readouterr().out) == {"configured": True, "teacherAccountNeeded": True, "teacherId": None}
    from app import db as store
    with store.connect() as db:
        assert db.execute("SELECT count(*) FROM schools").fetchone()[0] == 1
        user = db.execute("SELECT * FROM users").fetchone()
        assert store.pin_matches(credentials["teacherPin"], user["pin_salt"], user["pin_hash"])
        assert credentials["teacherPin"] not in user["pin_hash"]


def test_bad_setup_does_not_create_a_school(tmp_path, monkeypatch):
    monkeypatch.setenv("LEARNAI_DB", str(tmp_path / "learnai.sqlite3"))
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps({"school": "", "teacher": "Teacher"})))
    with pytest.raises(ValueError):
        run(["--data-dir", str(tmp_path), "--command", "setup"])
    from app import db as store
    with store.connect() as db:
        assert db.execute("SELECT count(*) FROM schools").fetchone()[0] == 0
