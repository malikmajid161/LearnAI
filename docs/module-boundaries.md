# Module boundaries

Owner direction: keep visual learning, activity, quiz and chatbot separate so
Majid and Khuzaima can develop their own parts. Existing public schemas and
canonical lesson paths remain unchanged.

| Chapter area | Owner | Content / implementation |
|---|---|---|
| visual-learning/ | Majid | Chapter index; each lesson holds scene.json, strings.json, audio/, voice/ and assets/ |
| activity/ | Khuzaima | Chapter activity material; lesson widget-config/ contains activity settings and its own strings.json |
| quiz/ | Majid | Chapter quiz bank; lesson quiz.json holds lesson practice questions |
| chatbot/ | Khuzaima | Chapter knowledge; engine remains in packages/progress |

Desktop feature adapters are separated under apps/desktop/src/features/chapter-01/:
visual-learning contains the live boards and guided state; activity contains the
hands-on UI and practice reducer. Shared example data is in shared/, so activity
does not import visual-learning implementation. Reusable engines remain in
packages/player, packages/stage, packages/widgets/sim, packages/quiz and
packages/progress. Content directories contain data, not executable code.

The app shell composes modules. Player owns scene-to-activity handoff; widgets
receive settings and emit changes/completion. Quiz computes scores and emits
results; only Progress stores unlocks. Chatbot reads lesson_context, not private
player state. Existing schema shapes in contracts/ remain authoritative.

Activity text is owned in widget-config/strings.json, visual text in the lesson
strings.json. The language runtime combines these at composition time. Keys
must not collide. Shared data/interface edits need coordination; do not edit
another member's module to wire a feature locally.

Folders marked reserved are boundaries, not completed quiz/chatbot features.
They do not unlock content or claim working integration before implementation.
Each change must run module tests, schema checks and a production build; full
lesson flow and practice tests guard the existing connection during refactors.
