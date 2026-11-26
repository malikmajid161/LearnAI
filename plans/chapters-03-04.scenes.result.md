# Chapter 3–4 construction checkpoint

Status: building; not finalized. Owner: Majid. PR #18.

Six lessons now have eight original bilingual narrated sections each, canonical scenes and concept dependencies, 48 measured English narration clips, calculated visuals, seek/play/pause/speed/mute controls, and live What-if inputs. Lesson practice mixes ordering, four-card classification and decision questions. Both chapter assessment routes combine these tasks, progress from easy to hard, time whole attempts and distinguish actual marks from fourth-attempt completion credit.

No independent activity provider, chatbot engine or Progress storage was implemented. Shared practical-task schemas and richer tracking events remain pending approval. Current attempt history is in memory; durable attempt/deadline restoration and real permissions require Progress integration. The finite bank reshuffles exhausted items; wider alternate-item coverage remains unfinished. Approved Urdu recordings remain pending; no rejected voice was substituted.

Typecheck, targeted lint, production build and the six calculation checks passed. Production build still reports its existing large-chunk warning. Native execution and complete lesson-by-lesson English/Urdu verification have not been run for this checkpoint.

## Exact check output

```text
> @learnai/desktop@0.1.0 typecheck
> tsc --noEmit
```

```text
> @learnai/desktop@0.1.0 test
> vitest run --root . tests/guided-calculations.test.ts


 RUN  v5.1.1 C:/Users/Admin/Desktop/fyp/LearnAI-L2.1/apps/desktop


 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  09:31:40
   Duration  1.29s (transform 84%, import 10%, tests 4%, worker 2%)
```

```text
22 authored content files validated; 48 English narration clips present
```
