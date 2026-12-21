# services/access

LearnAI school server: schools, teachers, classes, students, code + PIN login and cross-device progress. FastAPI with SQLite.

Without a server configured, the app works exactly as before (single computer, local progress).

## Run it

```sh
cd services/access
pip install -r requirements.txt
python -m app.admin add-school "GHS Wah Cantt" "Sir Ahmed"   # prints the teacher's code and PIN
python -m uvicorn app.main:app --host 0.0.0.0 --port 8100
```

Then on each device open LearnAI, choose **Connect to a school server** and enter `http://<server-ip>:8100`.
To ship a build that is locked to one server, build the app with `VITE_LEARNAI_SERVER=https://your-server`.

## A temporary public address (demo day)

Start the server, then run `start-public-link.bat` (needs the free `cloudflared`, `winget install --id Cloudflare.cloudflared`).
It prints an `https://….trycloudflare.com` address that works from any network until the window is closed.
Everything stays on your laptop; the tunnel only passes traffic through. The address changes each run, so type the new one into LearnAI each time.

## How it is used

1. The owner runs `add-school` once per school (`add-teacher <school-id> "<name>"` for more teachers, `list` for school ids).
2. The teacher signs in, creates a class, pastes student names and gets a code + PIN per student.
3. A student signs in with that code + PIN on any connected device. Progress syncs every few seconds and resumes after an offline spell.
4. A forgotten code or PIN is replaced by the teacher with **New code**. Progress is kept.

## Operating notes

- Data is in `data/learnai.sqlite3` (override with `LEARNAI_DB`). Back this file up.
- Codes and PINs are stored hashed. Five wrong PINs lock a code for 15 minutes. Sessions last 12 hours.
- On the public internet, put the server behind HTTPS. Plain HTTP is for a trusted school LAN only.
- Quiz scoring and chapter locks run in the app; the server stores what the app reports.

Tests: `python -m pytest tests -q`
