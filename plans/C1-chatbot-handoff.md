# Chapter 1 guidance handoff to Khuzaima

Status: proposal, not an approved implementation spec or lock transfer.
Owner: Khuzaima. Requested by Majid on 2026-11-24.

Implement retrieval-based English/Roman Urdu help for the Chapter 1 learning
and activity routes. Start with curated, reviewed knowledge; no external LLM,
student-data upload, credentials, or paid dependency is required. Do not present
keyword retrieval as a generative AI model.

## Required behaviour

- Offer suggested questions and free-text input. Cover human learning first,
  machine examples, labels, unseen tests, mistakes, rules versus learning,
  handwriting, word/book demonstrations and their limitations.
- Return a short hint first, then an optional worked explanation. Cite the
  local knowledge entry used. Unknown and unrelated questions get an honest
  fallback, not an invented answer.
- Accept read-only lesson/activity context through the existing agreed contract.
  Do not assume the current desktop preview event is the final Progress API.
- Disable chatbot input and retrieval during scored quiz questions and review;
  hide any previously displayed help when entering assessment. Enable conceptual
  help after submission without mutating the submitted answers or marks.
- Avoid storing chat messages or sending them to third parties. Include tests
  for bilingual retrieval, unknown queries, hint/explanation and assessment lock.

## Ownership and integration

Khuzaima owns packages/progress and chapter chatbot knowledge. Majid owns the
desktop chat panel, navigation and quiz boundary wiring. Agree a small typed
request/response adapter before implementation; reuse existing contracts where
applicable. Changes to contracts need both owners' approval, not silent edits.
No lock for Khuzaima is assigned by this proposal. Review it, record an approved
spec and builder:khuzaima lock, then open a separate draft PR.

The current reasoning lab is practice, not a live model or scored chapter gate.
The current chapter gate remains 20 MCQs with 70% required. A future mixed-format
scored bank needs an agreed versioned schema, scoring/partial-credit policy,
keyboard/touch accessibility and Progress compatibility tests. Do not relabel
practice completion as a chapter pass.
