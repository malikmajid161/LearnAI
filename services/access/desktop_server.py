"""Bundled school server entry point; no Python installation is needed on the school PC."""
import argparse
import json
import os
import sys
from pathlib import Path


def run(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-dir", required=True)
    parser.add_argument("--web-dir")
    parser.add_argument("--command", choices=["status", "setup", "serve"], required=True)
    args = parser.parse_args(argv)
    data = Path(args.data_dir).resolve()
    data.mkdir(parents=True, exist_ok=True)
    os.environ["LEARNAI_DB"] = str(data / "learnai.sqlite3")
    if args.web_dir:
        os.environ["LEARNAI_WEB_DIR"] = str(Path(args.web_dir).resolve())
    from app import db as store
    store.initialise()
    if args.command in ("status", "setup"):
        with store.connect() as db:
            # Serialize first-time setup so a duplicate click cannot create a second school.
            db.execute("BEGIN IMMEDIATE")
            configured = db.execute("SELECT 1 FROM schools LIMIT 1").fetchone() is not None
            account = db.execute("SELECT id, name, login_name FROM users WHERE role = 'teacher' ORDER BY rowid LIMIT 1").fetchone()
            if args.command == "status":
                print(json.dumps({"configured": configured, "teacherAccountNeeded": bool(configured and account and not account["login_name"]), "teacherId": account["login_name"] if account else None}))
                return 0
            request = json.loads(sys.stdin.read(4097))
            if configured:
                # Local desktop-owner migration only, never exposed as an HTTP endpoint.
                if request.get("completeTeacherAccount") is True and account and not account["login_name"]:
                    store.set_teacher_login(db, account["id"], request["teacherId"], request["password"])
                    print(json.dumps({"configured": True, "teacherCode": request["teacherId"].strip().lower()}))
                else:
                    print(json.dumps({"configured": True}))
                return 0
            from app.main import clean_name
            school = clean_name(request["school"])
            teacher = clean_name(request["teacher"])
            school_id = store.create_school(db, school)
            user = store.create_user(db, school_id, "teacher", teacher)
            if request.get("teacherId") is not None:
                store.set_teacher_login(db, user["id"], request["teacherId"], request["password"])
                print(json.dumps({"configured": True, "teacherCode": request["teacherId"].strip().lower()}))
                return 0
        # These credentials are returned over the local child-process pipe once, never logged.
        print(json.dumps({"configured": True, "teacherCode": user["code"], "teacherPin": user["pin"]}))
        return 0
    import uvicorn
    from discovery import advertise
    with advertise():
        uvicorn.run("app.main:app", host="0.0.0.0", port=8100, loop="asyncio", http="h11", ws="none", lifespan="on", access_log=False)
    return 0


if __name__ == "__main__":
    import multiprocessing
    multiprocessing.freeze_support()
    try:
        raise SystemExit(run())
    except (ValueError, KeyError, TypeError):
        print(json.dumps({"error": "invalid-setup"}))
        raise SystemExit(2)
