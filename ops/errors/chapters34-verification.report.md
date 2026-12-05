# Chapter 3–4 verification report

Status: two stale-test disputes awaiting test-owner review; independent checks continue.

Command: `python tools/dev.py test`. Expected: current behavior verified. Actual: 65 passed, 5 failed. Two assertions contradict the newly authorized four-chapter implementation:

```text
expected 'guided-course' to be 'home'
expect(readPage("#/lesson/3.1")).toBe("home");
expected [ 'Coming soon', 'Coming soon', …(4) ] to have a length of 8 but got 6
expect(home.match(/Coming soon/g)).toHaveLength(8);
```

The other three failures were timeouts under 29 workers. Rerun of activity-flow, chapter-quiz and lesson with `--maxWorkers=1`: three files, four tests passed. CI independently reports only the two outdated assertions. Existing tests and acceptance tests remain unchanged. Builder posted a Test dispute on PR #18; no change was made to hide available chapters.

New interface test authoring: TypeScript rejected iteration over NodeLists because this project does not enable DOM.Iterable. Replaced iteration syntax with Array.from, without changing behavior assertions or tsconfig. An initial What-if assertion incorrectly required a changed test-ball coordinate to alter partition counts; the new assertion checks changed visual or numerical evidence, preserving the intended user-visible recomputation requirement.

Canonical authored quiz IDs initially used internal numeric option names. Validation caught their mismatch with the unchanged shared schema. Corrected authored canonical data to Q identifiers and a–c option IDs; internal practical task JSON remains distinct. Subsequent validation: 22 authored content files and 48 English narration clips passed.

Raw command logs are retained in the local verification deliverables; transcript excerpts here omit machine-specific paths.
