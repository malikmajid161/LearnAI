import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient  # noqa: E402

from app import admin, db as store  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("LEARNAI_DB", str(tmp_path / "test.sqlite3"))
    with TestClient(app) as value:
        yield value


def teacher(school="School A"):
    with store.connect() as db:
        return store.create_user(db, store.create_school(db, school), "teacher", "T")


def login(client, user):
    response = client.post("/login", json={"code": user["code"], "pin": user["pin"]})
    assert response.status_code == 200, response.text
    return {"Authorization": "Bearer " + response.json()["token"]}


def classroom(client, school="School A"):
    auth = login(client, teacher(school))
    group = client.post("/teacher/classes", json={"name": "Class 9"}, headers=auth).json()
    students = client.post(f"/teacher/classes/{group['id']}/students",
                           json={"names": ["Ali", "Sara"]}, headers=auth).json()
    return auth, group, students


def test_teacher_creates_class_and_student_logs_in(client):
    _, group, students = classroom(client)
    body = client.post("/login", json={"code": students[0]["code"], "pin": students[0]["pin"]}).json()
    assert (body["role"], body["name"], body["classId"]) == ("student", "Ali", group["id"])


def test_code_is_case_and_dash_insensitive(client):
    user = teacher()
    typed = user["code"].lower().replace("-", "")
    assert client.post("/login", json={"code": typed, "pin": user["pin"]}).status_code == 200


def test_wrong_pin_is_refused_and_locks_after_five(client):
    user = teacher()
    for _ in range(5):
        assert client.post("/login", json={"code": user["code"], "pin": "bad"}).status_code == 401
    assert client.post("/login", json={"code": user["code"], "pin": user["pin"]}).status_code == 429


def test_codes_and_pins_are_not_stored_in_plain_text(client):
    user = teacher()
    with store.connect() as db:
        stored = "|".join(str(v) for v in db.execute("SELECT * FROM users").fetchone())
    assert user["code"] not in stored
    assert store.normalise_code(user["code"]) not in stored


def test_progress_follows_the_student_to_a_second_device(client):
    _, _, students = classroom(client)
    lab = login(client, students[0])
    saved = client.put("/me/progress", headers=lab,
                       json={"version": 0, "data": {"ch1": "done"}, "summary": {}})
    assert saved.json() == {"version": 1}
    home = login(client, students[0])
    assert client.get("/me/progress", headers=home).json() == {"version": 1, "data": {"ch1": "done"}}


def test_stale_write_is_rejected(client):
    _, _, students = classroom(client)
    auth = login(client, students[0])
    body = {"version": 0, "data": {}, "summary": {}}
    assert client.put("/me/progress", headers=auth, json=body).status_code == 200
    assert client.put("/me/progress", headers=auth, json=body).status_code == 409


def test_students_cannot_see_each_other(client):
    _, _, students = classroom(client)
    client.put("/me/progress", headers=login(client, students[0]),
               json={"version": 0, "data": {"secret": "1"}, "summary": {}})
    assert client.get("/me/progress", headers=login(client, students[1])).json()["data"] == {}


def test_student_cannot_call_teacher_endpoints(client):
    _, _, students = classroom(client)
    assert client.get("/teacher/classes", headers=login(client, students[0])).status_code == 403


def test_no_token_no_access(client):
    assert client.get("/teacher/classes").status_code == 401
    assert client.get("/me/progress").status_code == 401


def test_another_school_cannot_see_or_touch_the_class(client):
    _, group, students = classroom(client, "School A")
    other = login(client, teacher("School B"))
    assert client.get("/teacher/classes", headers=other).json() == []
    assert client.post(f"/teacher/classes/{group['id']}/students",
                       json={"names": ["x"]}, headers=other).status_code == 404
    assert client.post(f"/teacher/students/{students[0]['id']}/reset", headers=other).status_code == 404


def test_teacher_sees_student_summary(client):
    auth, _, students = classroom(client)
    client.put("/me/progress", headers=login(client, students[0]),
               json={"version": 0, "data": {}, "summary": {"lessons": 3, "help": [2]}})
    roster = client.get("/teacher/classes", headers=auth).json()[0]["students"]
    assert [s["summary"] for s in roster] == [{"lessons": 3, "lessonCount": 0, "activities": 0, "quiz": None, "help": [2], "time": {}, "lastActive": 0}, None]


def test_reset_invalidates_old_code_and_sessions_but_keeps_progress(client):
    auth, _, students = classroom(client)
    old = login(client, students[0])
    client.put("/me/progress", headers=old, json={"version": 0, "data": {"k": "1"}, "summary": {}})
    fresh = client.post(f"/teacher/students/{students[0]['id']}/reset", headers=auth).json()
    assert client.get("/me/progress", headers=old).status_code == 401
    assert client.post("/login", json={"code": students[0]["code"], "pin": students[0]["pin"]}).status_code == 401
    assert client.get("/me/progress", headers=login(client, fresh)).json()["data"] == {"k": "1"}


def test_teacher_clears_one_students_results(client):
    auth, _, students = classroom(client)
    ali = login(client, students[0])
    client.put("/me/progress", headers=ali, json={"version": 0, "data": {"k": "1"},
                                                  "summary": {"lessons": 3, "lessonCount": 13}})
    assert client.post(f"/teacher/students/{students[0]['id']}/clear-progress", headers=auth).status_code == 200
    data = client.get("/me/progress", headers=ali).json()["data"]
    assert list(data) == ["__cleared"]
    row = client.get("/teacher/classes", headers=auth).json()[0]["students"][0]
    assert row["summary"]["lessons"] == 0
    # A student cannot clear anyone's results, and a teacher cannot clear another school's student.
    assert client.post(f"/teacher/students/{students[1]['id']}/clear-progress", headers=ali).status_code == 403
    other, _, theirs = classroom(client, "School B")
    assert client.post(f"/teacher/students/{theirs[0]['id']}/clear-progress", headers=auth).status_code == 404


def test_teacher_removes_a_student_completely(client):
    auth, _, students = classroom(client)
    ali = login(client, students[0])
    client.put("/me/progress", headers=ali, json={"version": 0, "data": {"k": "1"}, "summary": {}})
    assert client.delete(f"/teacher/students/{students[0]['id']}", headers=auth).status_code == 200
    assert client.get("/me/progress", headers=ali).status_code == 401
    assert client.post("/login", json={"code": students[0]["code"], "pin": students[0]["pin"]}).status_code == 401
    names = [x["name"] for x in client.get("/teacher/classes", headers=auth).json()[0]["students"]]
    assert names == ["Sara"]
    assert client.delete(f"/teacher/students/{students[0]['id']}", headers=auth).status_code == 404
    _, _, theirs = classroom(client, "School B")
    assert client.delete(f"/teacher/students/{theirs[0]['id']}", headers=auth).status_code == 404


def test_expired_token_is_refused(client):
    auth = login(client, teacher())
    with store.connect() as db:
        db.execute("UPDATE tokens SET expires = 0")
    assert client.get("/teacher/classes", headers=auth).status_code == 401


def test_admin_command_creates_a_working_teacher(client, capsys):
    admin.main(["add-school", "GHS Wah", "Sir Ahmed"])
    out = dict(line.split(":", 1) for line in capsys.readouterr().out.splitlines() if ":" in line)
    user = {"code": out["Teacher code"].strip(), "pin": out["Teacher PIN"].strip()}
    login(client, user)


def test_parallel_guesses_cannot_get_past_the_lock(client):
    from concurrent.futures import ThreadPoolExecutor

    user = teacher()
    wrong = "999999" if user["pin"] != "999999" else "888888"
    with ThreadPoolExecutor(max_workers=40) as pool:
        codes = list(pool.map(
            lambda _: client.post("/login", json={"code": user["code"], "pin": wrong}).status_code,
            range(120),
        ))
    assert codes.count(401) == 5
    assert codes.count(429) == 115


@pytest.mark.parametrize("summary", [
    {"lessons": {"x": 1}}, {"activities": []}, {"quiz": "100"}, {"quiz": 7},
    {"lessons": -1}, {"surprise": 1},
    {"time": {"1.1": [1, 2, 3]}}, {"time": {"x": [1, 2, 3, 4, 5]}},
    {"time": {"1.1": [1, 2, 3, 4, -5]}}, {"time": {"1.1": [1, 2, 3, 4, 9999999]}},
    {"lastActive": -1},
])
def test_malformed_summary_is_rejected(client, summary):
    _, _, students = classroom(client)
    response = client.put("/me/progress", headers=login(client, students[0]),
                          json={"version": 0, "data": {}, "summary": summary})
    assert response.status_code == 422


def test_sign_out_revokes_the_token(client):
    auth = login(client, teacher())
    assert client.post("/logout", headers=auth).status_code == 200
    assert client.get("/teacher/classes", headers=auth).status_code == 401


def test_teacher_sees_time_spent(client):
    auth, _, students = classroom(client)
    summary = {"lessons": 1, "time": {"1.1": [60, 20, 5, 10, 7]}, "lastActive": 1_800_000_000}
    assert client.put("/me/progress", headers=login(client, students[0]),
                      json={"version": 0, "data": {}, "summary": summary}).status_code == 200
    roster = client.get("/teacher/classes", headers=auth).json()[0]["students"]
    assert roster[0]["summary"]["time"] == {"1.1": [60, 20, 5, 10, 7]}


def test_health_answers_without_login(client):
    body = client.get("/health").json()
    # The app checks "service" before it trusts an address; the one-click link checks "ok".
    assert body["ok"] is True and body["service"] == "learnai-access"


def test_web_app_is_served_from_the_same_address(tmp_path, monkeypatch):
    (tmp_path / "index.html").write_text("<title>LearnAI</title>")
    monkeypatch.setenv("LEARNAI_WEB_DIR", str(tmp_path))
    import importlib
    from app import main
    importlib.reload(main)
    from fastapi.testclient import TestClient
    with TestClient(main.app) as c:
        assert "LearnAI" in c.get("/").text
        assert c.get("/health").json()["service"] == "learnai-access"
        assert c.post("/login", json={"code": "S-AAAA-AAAA", "pin": "000000"}).status_code == 401


def join(client, code, student_id="Ali-9", password="secret1"):
    return client.post(
        "/register", json={"classCode": code, "studentId": student_id, "password": password}
    )


def student_login(client, code, student_id="Ali-9", password="secret1"):
    return client.post(
        "/login", json={"classCode": code, "studentId": student_id, "pin": password}
    )


def approve_registration(client, auth, name="Ali-9"):
    student = next(s for g in client.get("/teacher/classes", headers=auth).json()
                   for s in g["students"] if s["name"] == name)
    assert client.post(f"/teacher/students/{student['id']}/approval", json={"accept": True}, headers=auth).status_code == 200


def test_student_login_reports_first_failed_field(client):
    auth, group, _ = classroom(client)
    code = group["registrationCode"]
    assert join(client, code).status_code == 201
    approve_registration(client, auth)
    for response, reason in [
        (student_login(client, "INVALID", "Unknown", "wrong-pw"), "invalid-class-code"),
        (student_login(client, code, "Unknown", "wrong-pw"), "unknown-student-id"),
        (student_login(client, code, password="wrong-pw"), "incorrect-password"),
    ]:
        assert response.status_code == 401
        assert response.json()["detail"] == reason


def test_student_registers_with_class_code_and_logs_in(client):
    auth, group, _ = classroom(client)
    assert join(client, group["registrationCode"]).status_code == 201
    assert student_login(client, group["registrationCode"]).json()["detail"] == "approval-pending"
    approve_registration(client, auth)
    body = student_login(client, group["registrationCode"].lower()).json()
    assert (body["role"], body["classId"], body["mustChange"]) == ("student", group["id"], False)


def test_registration_refuses_bad_code_short_password_duplicate_and_closed(client):
    auth, group, _ = classroom(client)
    code = group["registrationCode"]
    assert join(client, "ZZZZ-ZZZZ").json()["detail"] == "invalid-class-code"
    assert join(client, code, password="12345").json()["detail"] == "password-too-short"
    assert join(client, code).status_code == 201
    assert join(client, code, "ali-9").json()["detail"] == "student-id-taken"
    shut = client.post(f"/teacher/classes/{group['id']}/registration", json={"open": False}, headers=auth)
    assert shut.json()["registrationOpen"] is False
    assert join(client, code, "Sara-1").json()["detail"] == "registration-closed"


def test_same_student_id_is_allowed_in_another_class(client):
    _, one, _ = classroom(client, "School A")
    _, two, _ = classroom(client, "School B")
    assert join(client, one["registrationCode"]).status_code == 201
    assert join(client, two["registrationCode"]).status_code == 201


def test_five_wrong_passwords_lock_for_thirty_seconds(client):
    _, group, _ = classroom(client)
    code = group["registrationCode"]
    join(client, code)
    for _ in range(5):
        assert student_login(client, code, password="wrong-pw").status_code == 401
    locked = student_login(client, code)
    assert locked.status_code == 429
    assert 1 <= int(locked.headers["retry-after"]) <= 30


def test_class_code_is_replaced_and_old_code_stops_working(client):
    auth, group, _ = classroom(client)
    old = group["registrationCode"]
    new = client.post(f"/teacher/classes/{group['id']}/registration",
                      json={"regenerate": True}, headers=auth).json()["registrationCode"]
    assert new != old
    assert join(client, old).json()["detail"] == "invalid-class-code"
    assert join(client, new).status_code == 201


def test_reset_forces_a_new_password_and_is_recorded(client):
    auth, group, _ = classroom(client)
    code = group["registrationCode"]
    join(client, code)
    approve_registration(client, auth)
    listing = client.get("/teacher/classes", headers=auth).json()
    student = next(s for g in listing for s in g["students"] if s["name"] == "Ali-9")
    temp = client.post(f"/teacher/students/{student['id']}/reset", headers=auth).json()
    assert student_login(client, code).status_code == 401
    session = student_login(client, code, password=temp["pin"]).json()
    assert session["mustChange"] is True
    mine = {"Authorization": "Bearer " + session["token"]}
    assert client.post("/me/password", json={"password": "abc"}, headers=mine).status_code == 422
    assert client.post("/me/password", json={"password": "brand-new-1"}, headers=mine).status_code == 200
    assert student_login(client, code, password="brand-new-1").json()["mustChange"] is False
    actions = [a["action"] for a in client.get("/teacher/audit", headers=auth).json()]
    assert "password-reset" in actions


def test_removal_is_recorded_and_the_id_can_register_again(client):
    auth, group, _ = classroom(client)
    code = group["registrationCode"]
    join(client, code)
    student = next(s for g in client.get("/teacher/classes", headers=auth).json()
                   for s in g["students"] if s["name"] == "Ali-9")
    assert client.delete(f"/teacher/students/{student['id']}", headers=auth).status_code == 200
    assert student_login(client, code).status_code == 401
    assert "student-removed" in [a["action"] for a in client.get("/teacher/audit", headers=auth).json()]
    assert join(client, code).status_code == 201


def test_passwords_of_registered_students_are_hashed(client):
    _, group, _ = classroom(client)
    join(client, group["registrationCode"])
    with store.connect() as db:
        stored = "|".join(str(v) for r in db.execute("SELECT * FROM users") for v in r)
    assert "secret1" not in stored


def test_lockout_remaining_seconds_and_exact_expiry(client, monkeypatch):
    import app.main as main
    auth, group, _ = classroom(client)
    code = group["registrationCode"]
    join(client, code)
    approve_registration(client, auth)
    clock = [2000000000.0]
    monkeypatch.setattr(main.time, "time", lambda: clock[0])
    for _ in range(5):
        assert student_login(client, code, password="wrong-pw").status_code == 401
    assert student_login(client, code).headers["retry-after"] == "30"
    clock[0] += 29.2
    assert student_login(client, code).headers["retry-after"] == "1"
    clock[0] += .8
    assert student_login(client, code).status_code == 200
    # A success resets consecutive failures.
    for _ in range(4):
        assert student_login(client, code, password="wrong-pw").status_code == 401
    assert student_login(client, code).status_code == 200


def test_teacher_selects_grade_and_it_is_saved_on_dashboard(client):
    auth, _, _ = classroom(client)
    for grade, name in [("9", "9-A"), ("10", "10-B"), ("Foundation", "Foundation A")]:
        response = client.post("/teacher/classes", json={"name": name, "grade": grade}, headers=auth)
        assert response.status_code == 201
        assert response.json()["grade"] == grade
        saved = next(c for c in client.get("/teacher/classes", headers=auth).json() if c["id"] == response.json()["id"])
        assert saved["grade"] == grade
    assert client.post("/teacher/classes", json={"name": "Bad", "grade": "x" * 41}, headers=auth).status_code == 422


def test_teacher_settings_change_name_and_login_preserves_class(client):
    user = teacher()
    auth = login(client, user)
    group = client.post('/teacher/classes', json={'name': 'Settings class'}, headers=auth).json()
    account = client.get('/teacher/account', headers=auth)
    assert account.status_code == 200
    assert account.json()['name'] == 'T'
    body = {'name': 'Teacher Updated', 'teacherId': 'teacher_updated', 'currentPassword': user['pin'], 'newPassword': 'new-password-123'}
    assert client.patch('/teacher/account', headers=auth, json={**body, 'currentPassword': 'incorrect'}).status_code == 403
    assert client.get('/teacher/account', headers=auth).json()['name'] == 'T'
    result = client.patch('/teacher/account', headers=auth, json=body)
    assert result.status_code == 200, result.text
    new_auth = {'Authorization': 'Bearer ' + result.json()['token']}
    assert client.get('/teacher/account', headers=new_auth).json()['teacherId'] == 'teacher_updated'
    assert client.get('/teacher/classes', headers=new_auth).json()[0]['id'] == group['id']
    assert client.get('/teacher/account', headers=auth).status_code == 401


def test_student_cannot_read_or_change_teacher_settings(client):
    _, _, students = classroom(client)
    auth = login(client, students[0])
    assert client.get('/teacher/account', headers=auth).status_code == 403
    assert client.patch('/teacher/account', headers=auth, json={'name':'Other', 'currentPassword':students[0]['pin']}).status_code == 403


def test_simple_login_preview_rotation_and_membership(client):
    auth, home, _ = classroom(client)
    second = client.post("/teacher/classes", json={"name": "Robotics"}, headers=auth).json()
    code = home["registrationCode"]
    target = {"classCode": second["registrationCode"]}
    assert client.post("/classes/preview", json=target).json()["name"] == "Robotics"
    assert join(client, code).status_code == 201
    assert join(client, target["classCode"]).status_code == 409
    assert student_login(client, "").json()["detail"] == "approval-pending"
    approve_registration(client, auth)
    account = student_login(client, "").json()
    assert account["classId"] == home["id"]
    rotated = client.post(f"/teacher/classes/{home['id']}/registration", json={"regenerate": True}, headers=auth).json()
    assert student_login(client, code).status_code == 401
    assert student_login(client, "").json()["classCode"] == rotated["registrationCode"]
    student = {"Authorization": "Bearer " + account["token"]}
    assert client.post("/me/classes", json=target, headers=student).status_code == 201
    assert client.post("/me/classes", json=target, headers=student).status_code == 409
    rows = client.get("/teacher/classes", headers=auth).json()
    linked = next(g for g in rows if g["id"] == second["id"])["students"][0]
    assert linked["linked"] and linked["summary"] is None
    path = "/teacher/students/" + linked["id"]
    other, other_group, _ = classroom(client, "Other")
    assert client.post(path + "/approval", json={"accept": True}, headers=other).status_code == 404
    assert client.post("/me/classes", json={"classCode": other_group["registrationCode"]}, headers=student).status_code == 403
    assert client.post(path + "/approval", json={"accept": True}, headers=auth).status_code == 200
    assert [m["state"] for m in client.get("/me/classes", headers=student).json()] == ["approved", "approved"]
    assert client.delete(path, headers=auth).status_code == 200
    assert len(client.get("/me/classes", headers=student).json()) == 1
    assert student_login(client, "").json()["id"] == account["id"]


def test_legacy_collision_requires_code_and_never_merges_records(client):
    groups = [classroom(client, school) for school in ("One", "Two")]
    for auth, group, _ in groups:
        assert join(client, group["registrationCode"]).status_code == 201
        approve_registration(client, auth)
    with store.connect() as db:
        db.execute("UPDATE users SET student_key=NULL")
    store.initialise()
    store.initialise()
    assert student_login(client, "").json()["detail"] == "ambiguous-student-id"
    assert len({student_login(client, group["registrationCode"]).json()["id"] for _, group, _ in groups}) == 2
