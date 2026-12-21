# Conversational lesson help

Status: spec-approved through Majid's direct request, 2026-11-24.
Lock: builder:majid. Branch: build/L1.1. Review pending.
Majid's existing delegation covers guidance; permanent ownership is unchanged.

Supersedes the chapter-only and language-picker requirements of C1-guidance-01.
English interface; infer English or Roman Urdu answer language from each question.
Keep an ephemeral conversation with independent reply languages and explanations.
Place the composer below a scrolling transcript. Support Enter to send and
Shift+Enter for a new line. Improve focus, contrast and button target sizes.
Search all available chapter chatbot knowledge files, never quiz answer banks.
Unknown content must be acknowledged; no claim of unrestricted generative AI.
Preserve assessment lockout, route clearing, offline operation and no persistence.
Chapter quiz questions and feedback use English with no language picker.

Paths: guidance engine/tests, desktop guidance UI/tests, ChapterQuiz.tsx,
chapter chatbot knowledge, this plan and result. No dependencies or contracts.
Verify language changes per message, cross-chapter retrieval, unknown queries,
conversation/composer behavior and assessment lock; run affected tests,
workspace typecheck, lint, contracts and desktop build before pushing PR #13.

## Owner follow-ups
Fix Learning tab hover/pressed contrast and use "AI vs ordinary software".
Use actual Urdu script and RTL for Home/chapter navigation when Urdu is selected.
Keep lesson Roman Urdu captions/explanations separate from interface translation.
Paths additionally include CourseHome, shell strings, chapter navigation CSS,
chapter quiz interface strings and corresponding tests. Full lesson/activity
interface conversion remains a separate follow-up; do not claim it complete.
