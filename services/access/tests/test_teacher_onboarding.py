import io
import json
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from desktop_server import run
from app import db as store
from app.main import app


def test_chosen_teacher_login_persists_and_is_not_returned_or_overwritten(tmp_path, monkeypatch, capsys):
    args = ["--data-dir", str(tmp_path)]
    def setup(body):
        monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps(body)))
        run(args + ["--command", "setup"])
        return json.loads(capsys.readouterr().out)
    result = setup({"school": "Demo School", "teacher": "Teacher Ali", "teacherId": "sir_ali", "password": "my-secret-123"})
    assert result == {"configured": True, "teacherCode": "sir_ali"}
    run(args + ["--command", "status"])
    assert json.loads(capsys.readouterr().out) == {"configured": True, "teacherAccountNeeded": False, "teacherId": "sir_ali"}
    assert setup({"completeTeacherAccount": True, "teacherId": "intruder", "password": "different-123"}) == {"configured": True}
    with TestClient(app) as client:
        assert client.post("/login", json={"code": "SIR_ALI", "pin": "my-secret-123"}).status_code == 200
        assert client.post("/login", json={"code": "intruder", "pin": "different-123"}).status_code == 401
    with store.connect() as db:
        assert db.execute("SELECT count(*) FROM users").fetchone()[0] == 1
        assert "my-secret-123" not in str(tuple(db.execute("SELECT * FROM users").fetchone()))


def test_existing_teacher_login_changes_only_after_explicit_local_setup(tmp_path, monkeypatch, capsys):
    args = ["--data-dir", str(tmp_path)]
    monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps({"school": "Existing", "teacher": "Existing Teacher"})))
    run(args + ["--command", "setup"])
    old = json.loads(capsys.readouterr().out)
    with TestClient(app) as client:
        answer = client.post("/login", json={"code": old["teacherCode"], "pin": old["teacherPin"]}).json()
        auth = {"Authorization": "Bearer " + answer["token"]}
        group = client.post("/teacher/classes", json={"name": "Class 10", "grade": "10"}, headers=auth).json()
        monkeypatch.setattr(sys, "stdin", io.StringIO(json.dumps({"teacherId": "existing_teacher", "password": "chosen-123", "completeTeacherAccount": True})))
        run(args + ["--command", "setup"])
        assert json.loads(capsys.readouterr().out)["teacherCode"] == "existing_teacher"
        assert client.post("/login", json={"code": old["teacherCode"], "pin": old["teacherPin"]}).status_code == 401
        new = client.post("/login", json={"code": "existing_teacher", "pin": "chosen-123"}).json()
        assert new["id"] == answer["id"]
        rows = client.get("/teacher/classes", headers={"Authorization": "Bearer " + new["token"]}).json()
        assert rows[0]["id"] == group["id"]
        assert rows[0]["registrationCode"] == group["registrationCode"]


def test_pending_students_require_the_selected_teacher_and_owner_acceptance(tmp_path, monkeypatch):
    monkeypatch.setenv("LEARNAI_DB", str(tmp_path / "approval.sqlite3"))
    with TestClient(app) as client:
        with store.connect() as db:
            school = store.create_school(db, "Demo School")
            first = store.create_user(db, school, "teacher", "Teacher Ali")
            second = store.create_user(db, school, "teacher", "Teacher Sara")
        def auth(user):
            return {"Authorization": "Bearer " + client.post("/login", json={"code": user["code"], "pin": user["pin"]}).json()["token"]}
        one, two = auth(first), auth(second)
        group = client.post("/teacher/classes", headers=one, json={"name": "Class 9"}).json()
        request = {"classCode": group["registrationCode"], "studentId": "student01", "password": "secret-123", "teacherId": second["id"]}
        assert client.post("/register", json=request).json()["detail"] == "class-belongs-to-another-teacher"
        request["teacherId"] = first["id"]
        assert client.post("/register", json=request).json()["approvalPending"] is True
        def student_login():
            return client.post("/login", json={"classCode": group["registrationCode"], "studentId": "student01", "pin": "secret-123"})
        for _ in range(7):
            pending = student_login()
            assert pending.status_code == 403 and "token" not in pending.json()
        student = client.get("/teacher/classes", headers=one).json()[0]["students"][0]
        assert student["approvalState"] == "pending"
        assert client.post(f"/teacher/students/{student['id']}/approval", headers=two, json={"accept": True}).status_code == 404
        assert client.post(f"/teacher/students/{student['id']}/approval", headers=one, json={"accept": True}).status_code == 200
        assert student_login().status_code == 200
        public = client.get("/public/teachers").json()
        assert {row["name"] for row in public} == {"Teacher Ali", "Teacher Sara"}
        assert all(set(row) == {"id", "name", "school"} for row in public)


def test_teacher_decline_does_not_grant_access(tmp_path, monkeypatch):
    monkeypatch.setenv("LEARNAI_DB", str(tmp_path / "decline.sqlite3"))
    with TestClient(app) as client:
        with store.connect() as db:
            teacher = store.create_user(db, store.create_school(db, "School"), "teacher", "Teacher")
        auth = {"Authorization": "Bearer " + client.post("/login", json={"code": teacher["code"], "pin": teacher["pin"]}).json()["token"]}
        group = client.post("/teacher/classes", headers=auth, json={"name": "Class 9"}).json()
        client.post("/register", json={"classCode": group["registrationCode"], "studentId": "student01", "password": "secret-123"})
        student = client.get("/teacher/classes", headers=auth).json()[0]["students"][0]
        assert client.post(f"/teacher/students/{student['id']}/approval", headers=auth, json={"accept": False}).status_code == 200
        assert client.post("/login", json={"classCode": group["registrationCode"], "studentId": "student01", "pin": "secret-123"}).json()["detail"] == "join-declined"
