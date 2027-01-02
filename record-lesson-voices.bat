@echo off
cd /d "%~dp0"
echo Recording the new lesson voices. Keep the internet on. This takes a few minutes.
if not exist .venv-voice python -m venv .venv-voice || goto fail
.venv-voice\Scripts\python -m pip install -q -r tools\story-voice-requirements.txt || goto fail
set PYTHONUTF8=1
.venv-voice\Scripts\python tools\refresh_story_voices.py || goto fail
.venv-voice\Scripts\python tools\refresh_natural_narration.py || goto fail
git add chapters || goto fail
git commit -m "Record narration for the rewritten lesson lines" || goto fail
git push || goto fail
echo.
echo DONE. Voices are recorded and pushed.
pause
exit /b 0
:fail
echo.
echo STOPPED. Take a screenshot of this window and send it.
pause
exit /b 1
