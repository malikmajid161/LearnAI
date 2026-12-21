# Conversational lesson help result

Status: built; owner and independent review pending. Branch: build/L1.1.

- Removed chatbot language picker; replies follow each question's English or
  Roman Urdu language through a local heuristic. Mixed/ambiguous text can be
  misidentified; this is not a general language model.
- Added in-memory transcript, bottom textarea, Enter/Shift+Enter handling,
  source references, per-reply explanations and clearer button states.
- Retrieval searches every available chapter chatbot knowledge file. Currently
  only Chapter 1 has authored knowledge. Missing subjects return an honest
  fallback; no quiz answer banks are indexed. Assessment lock remains enforced.
- Chapter quiz is English-only. Learning tab hover/pressed contrast corrected.
- Title uses AI vs ordinary software. Home/chapter shell uses actual Urdu script
  and RTL when selected. Lesson/activity interface translation remains pending;
  Roman Urdu captions and explanations are retained.

Validation:
- Desktop: 36 tests passed across 19 files with maxWorkers=2.
- Progress: 4 tests passed across 2 files.
- Desktop TypeScript and ESLint passed; contracts: 11 schemas, 2 data files.
- Production build passed, retaining the existing >500 kB chunk warning.
- Initial run exposed outdated quiz-language/title expectations and two parallel
  worker timeouts. Updated affected unit expectations to new requested behavior;
  reduced worker concurrency, with no product timeout or acceptance edits.
- No visual browser verification, hardware profile test or remote CI claim.
- Existing unfinished voice authoring files were excluded from this change.

Review questions:
- Does it answer any possible question? No; it retrieves authored lesson notes.
- Are messages uploaded or saved? No; they stay in memory and clear on navigation.
- Can quiz answers leak? Quiz routes block both the panel and retrieval engine.

## Retrieval correction after owner screenshot
- Reproduced "waht is ai" selecting 1.rules because AI/ai aliases counted twice.
- Deduplicate normalized aliases, normalize common spelling mistakes, match
  definition subjects and abstain on ambiguous equal scores. Require contiguous
  phrase matches. Keep calculator questions routed to 1.rules.
- Added real-content typo/definition/calculator and transcript regression tests.
- Desktop 37 passed; progress 5 passed; typechecks, lint, contracts and build pass.
- Existing production chunk-size warning remains; no browser verification claim.
