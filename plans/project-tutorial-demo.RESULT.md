# Project overview, presentation and tutorial demo

Active builder: Khuzaima. Owner-authorized cross-module task: create a new ten-slide
FYP presentation, a 60–90-second demo with English captions and music, and include
the demo and practical app instructions in Tutorial. Preserve live lessons and
stored student data. Do not change the requirements baseline.

Sources: corrected SRDS cover for project/team/university; current app screens and
computed training outputs for implemented behaviour; ReDez progress PDF is a
visual reference only. Its project claims, results and people are not LearnAI facts.

Built a 75-second 1080p H.264/AAC overview using fresh current-app screenshots,
English captions, simple fades and original synthesized background music. Includes
the project purpose, lesson/activity workflow, language switch, four dataset types,
CSV import, splitting, training, new prediction and named team/supervisor. Planned
evaluation is marked “Coming next”. Practice measurements are explicitly synthetic;
the 1,000-row training run and prediction were computed by the real application.

Tutorial now includes this bundled offline video with native playback controls,
no autoplay, optional caption track and download, plus bilingual purpose, three
actionable steps with route links, teacher hosting and student connection guidance.
Existing dataset learning guide and classifier comparison remain available.

Created a ten-slide presentation with source attribution and approximately 9m15s
of speaker notes. Each slide was rendered and inspected. Available functionality,
synthetic demo results and remaining classroom/hardware evaluation are separate.
The presentation is saved in the owner's presentation viewer; no other project's
claims or percentages were reused. Final media and preview files are available in
`C:/Users/Admin/Desktop/fyp/LearnAI-presentation`.

Validation:
- `python tools/dev.py test` (the Makefile test target; make unavailable): 188
  frontend tests, 13 training-service tests and 45 access-server tests passed.
- `npx tsc --noEmit -p app/tsconfig.json`: passed.
- `npm run build --workspace app`: passed; existing large-chunk advisory remains.
- Actual Chrome playback at 360px in en/ur: 1920x1080, duration 75 seconds,
  playback advances, no horizontal overflow, correct RTL, route links work,
  zero page/console/HTTP errors. Main captions are in English by owner request.
- Fresh screen capture: actual 1,000-row sample training and a new prediction;
  zero browser page errors. No real student account or personal data used.
- MP4 metadata checked: 24 fps, 1920x1080, 75s, stereo AAC audio. Frame contact
  sheet inspected for spelling, caption overlap and screen aspect ratio.

Not verified: physical projector readability, target i3/4GB hardware, physical
classroom network/load, educational outcomes and separate MP3/OGG training inputs.
No full requirements-compliance or measured learning-improvement claim is made.

Committee questions:
1. Are the shown predictions recorded answers? No; the demo captures output of
   an actual classifier trained on the imported generated practice measurements.
2. Does the introduction replace interactive lessons? No; it explains app usage.
   Lesson scenes and activities continue through the existing engine.
3. Has classroom learning improved? Not established; student/teacher evaluation
   and target-hardware testing remain proposed next steps.
