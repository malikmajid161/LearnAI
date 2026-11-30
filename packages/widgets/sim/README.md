# packages/widgets/sim

- **Owner:** Khuzaima
- **What:** Activity and Simulation Engine: widget host and reusable widgets
- **Inside:** reusable simulation widgets in `src/`, unit tests in `tests/`, and local development previews.
- **Current prototypes:** Chapter 2.1 data-type explorer, Chapter 2.2 editable labelled-dataset lab, and a separate Chapter 2.3 data-quality scenario with missing and uneven examples. The Lesson 1.1 sorter and recognizer are on `build/L1.1-activity` until that PR is merged.
- **Task status:** review prototype only; P1-widgets-01 still needs its approved spec and acceptance suite.

## Chapter 2 preview

Run `npm run preview:data-types --workspace @learnai/widgets-sim` to serve the Chapter 2.1–2.3 prototype activities at `http://127.0.0.1:5182`.

## Checks

- `npm run typecheck --workspace @learnai/widgets-sim`
- `npm run test --workspace @learnai/widgets-sim`
- `npm run lint`
