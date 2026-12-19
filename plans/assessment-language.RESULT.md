# Chapter assessment language follow-up

Active builder: Khuzaima. Owner requested English chapter questions with an optional Urdu wording control for comprehension. This is an explicitly requested extension to the earlier English-only display behavior; it is not a claim of full requirements compliance. Requirements-baseline documents were not changed.

English remains the main question/answer language. The optional Urdu control contains question wording only, never the answer key or explanation. It starts closed and resets on each question. Chapter 1 uses the selected interface language for controls; Chapter 2 preserves its Urdu interface while rendering assessed content in English. The shared help also appears in Chapter 3/4 chapter tasks. Lesson checks remain bilingual.

Validation: npx tsc --noEmit -p app/tsconfig.json passed; production build passed; python tools/dev.py test passed (137 frontend tests, 13 training tests, 40 access tests). make itself is unavailable on this Windows environment; the Python command is the Makefile test target. New interaction test covers the closed/RTL Urdu control and reset on question change.

Final integrated 360px English/Urdu browser checks passed, including Chapters 1–4 English questions and optional Urdu wording; see school-desktop-delivery.RESULT.md for scope and limitations. This PR does not implement the remaining practice-scoring or guide-lockout requirements.
