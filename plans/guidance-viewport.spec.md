# Guidance conversation viewport correction

Status: owner-authorized UI correction, 30 November 2026. Owner: Majid. PR #18.

Screenshots show nested suggestion scrolling consuming the response viewport and auto-scroll landing at the bottom of the reply instead of its beginning. Change desktop guidance presentation only: one scrollable conversation area containing suggestions, fixed header/composer, readable 16px replies, panel within the native viewport and outside the account rail. Collapse suggestions after asking, smoothly position the newest response at its beginning, prevent input focus from scrolling the page and respect reduced motion. Keep the existing retrieval engine/data and assessment rules unchanged. No Khuzaima module features or contract changes.

Paths: desktop features/guidance CSS/component, new presentation tests and result. Existing tests untouched. Verify existing guidance tests, new scroll/container tests, typecheck/lint/build. Build a new unsigned preview and update Downloads/LearnAI.exe after integrity checks; do not claim signed or native-verified merely from a build.
