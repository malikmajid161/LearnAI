"""Run on the server by the LearnAI owner to onboard schools and teachers.

  python -m app.admin add-school "GHS Wah Cantt" "Sir Ahmed"
  python -m app.admin add-teacher <school-id> "Ma'am Sana"
  python -m app.admin list
"""

import argparse

from . import db as store


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    school = commands.add_parser("add-school")
    school.add_argument("school")
    school.add_argument("teacher")
    teacher = commands.add_parser("add-teacher")
    teacher.add_argument("school_id")
    teacher.add_argument("teacher")
    commands.add_parser("list")
    args = parser.parse_args(argv)

    store.initialise()
    with store.connect() as db:
        if args.command == "list":
            for row in db.execute("SELECT id, name FROM schools ORDER BY name"):
                print(f"{row['id']}  {row['name']}")
            return
        if args.command == "add-school":
            school_id = store.create_school(db, args.school)
        else:
            school_id = args.school_id
            if not db.execute("SELECT 1 FROM schools WHERE id = ?", (school_id,)).fetchone():
                raise SystemExit(f"No school with id {school_id}. Run: python -m app.admin list")
        user = store.create_user(db, school_id, "teacher", args.teacher)
    print(f"School id:     {school_id}")
    print(f"Teacher:       {user['name']}")
    print(f"Teacher code:  {user['code']}")
    print(f"Teacher PIN:   {user['pin']}")
    print("Write these down now. They are stored hashed and cannot be shown again.")


if __name__ == "__main__":
    main()
