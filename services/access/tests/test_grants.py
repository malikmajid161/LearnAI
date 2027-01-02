# FR-ACC-007 / FR-PRG-011 evidence: teacher grants stay inside the teacher's classes and are recorded. Owner: Majid; review by Khuzaima.
from test_access import classroom, client, login, teacher  # noqa: F401


def test_class_wide_and_single_student_grants_reach_only_the_right_students(client):
    auth, group, students = classroom(client)
    ali, sara = students
    r = client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5"}, headers=auth)
    assert r.status_code == 201
    r = client.post(f"/teacher/classes/{group['id']}/grants",
                    json={"scope": "lesson", "target": "6.2", "student_id": ali["id"]}, headers=auth)
    assert r.status_code == 201
    ali_auth, sara_auth = login(client, ali), login(client, sara)
    assert client.get("/me/grants", headers=ali_auth).json() == [["chapter", "5"], ["lesson", "6.2"]]
    assert client.get("/me/grants", headers=sara_auth).json() == [["chapter", "5"]]


def test_each_grant_records_teacher_time_and_scope(client):
    auth, group, students = classroom(client)
    client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "lesson", "target": "3.1", "student_id": students[0]["id"]}, headers=auth)
    rows = client.get(f"/teacher/classes/{group['id']}/grants", headers=auth).json()
    assert len(rows) == 1 and rows[0]["scope"] == "lesson" and rows[0]["target"] == "3.1" and rows[0]["at"] > 0
    assert any(a["action"] == "grant-lesson" for a in client.get("/teacher/audit", headers=auth).json())


def test_another_teacher_cannot_grant_in_or_read_this_class(client):
    auth, group, students = classroom(client, "School A")
    other = login(client, teacher("School B"))
    assert client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5"}, headers=other).status_code == 404
    assert client.get(f"/teacher/classes/{group['id']}/grants", headers=other).status_code == 404


def test_a_student_cannot_grant_and_cannot_name_a_student_outside_the_class(client):
    auth, group, students = classroom(client)
    s_auth = login(client, students[0])
    assert client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5"}, headers=s_auth).status_code == 403
    assert client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5", "student_id": "nobody"}, headers=auth).status_code == 404


def test_scope_and_target_must_agree(client):
    auth, group, _ = classroom(client)
    for body in ({"scope": "chapter", "target": "5.1"}, {"scope": "lesson", "target": "5"}, {"scope": "unit", "target": "5"}, {"scope": "chapter", "target": "../x"}):
        assert client.post(f"/teacher/classes/{group['id']}/grants", json=body, headers=auth).status_code == 422


def test_teacher_can_remove_a_grant_and_it_is_audited(client):
    auth, group, students = classroom(client)
    client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5"}, headers=auth)
    gid = client.get(f"/teacher/classes/{group['id']}/grants", headers=auth).json()[0]["id"]
    assert client.get("/me/grants", headers=login(client, students[0])).json() == [["chapter", "5"]]
    assert client.delete(f"/teacher/classes/{group['id']}/grants/{gid}", headers=auth).status_code == 200
    assert client.get("/me/grants", headers=login(client, students[0])).json() == []
    assert any(a["action"] == "grant-removed-chapter" for a in client.get("/teacher/audit", headers=auth).json())
    assert client.delete(f"/teacher/classes/{group['id']}/grants/{gid}", headers=auth).status_code == 404


def test_another_teacher_cannot_remove_a_grant(client):
    auth, group, _ = classroom(client, "School A")
    client.post(f"/teacher/classes/{group['id']}/grants", json={"scope": "chapter", "target": "5"}, headers=auth)
    gid = client.get(f"/teacher/classes/{group['id']}/grants", headers=auth).json()[0]["id"]
    other = login(client, teacher("School B"))
    assert client.delete(f"/teacher/classes/{group['id']}/grants/{gid}", headers=other).status_code == 404
    assert len(client.get(f"/teacher/classes/{group['id']}/grants", headers=auth).json()) == 1
