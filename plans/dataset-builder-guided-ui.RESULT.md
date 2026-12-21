# Guided multimodal Dataset Builder

Active builder: Khuzaima. Owner requested the existing application template with a clearer guided builder, obvious drag/drop, real image/text/audio/table datasets, CSV download/import up to 100,000 rows and 20 MB, real training/prediction, and teaching the whole workflow. Owner authorized main publication and updated executable delivery. Requirements-baseline documents remain unchanged.

Scope: four-step collection, account-scoped persistent storage with existing image-dataset compatibility, actual feature extraction and model training, explicit file/compute limits, and English/Urdu guidance. Practice samples must be identified as generated examples. No fabricated training results or silent row sampling.

Implemented: four-step preparation and training handoff, prominent data-type cards and keyboard-accessible drop/file-picking zones, category counts and quality checks, CSV mapping/preview/export, real background parsing/training/cancellation, new-example inference and the bilingual learning guide in Tutorial and both workspaces. The existing header, sidebar and theme remain.

Existing image records are read without losing IDs, labels, stored pictures or splits. New collections remain account-scoped. Known generated picture variations stay with their originals during splitting; conflicting family labels block splitting. Unrecognised near-duplicates still need learner review.

Supported task: supervised category classification (2–20 categories), not arbitrary regression or speech transcription. CSV: up to 100,000 rows, 20,000,000 bytes, 24 columns and 1–12 selected inputs. All valid rows are used in their saved partitions. Logistic regression supports the full CSV limit; neighbours is capped at 1,500 examples and neural networks at 5,000 to bound computation. Images/text/audio have a 600-example limit. Sound files are limited to 8 MB and 0.1–10 seconds, checked before full decoding; compact mono WAV and measured acoustic features are used. Text uses up to 256 training-vocabulary words. Numeric ranges and categorical/text encodings are fitted only on the training partition.

Validation completed before publication:

- `python tools/dev.py test`: 186 frontend, 13 training-service and 45 access-service tests passed. `make` is unavailable on this Windows host; the Python command is its Makefile test target. Subsequent frontend changes passed all 186 frontend tests again.
- `npx tsc --noEmit -p app/tsconfig.json` and production build passed. Existing large-chunk build warnings remain.
- Tests cover legacy records, malformed/quoted/Unicode CSV, formula-safe export, exact 100,000-row disjoint splitting, over-limit rejection, train-only encoders, real sound-model prediction, family grouping and English/Urdu wizard progression/storage failure.
- Headless Chrome exercised actual download/import, 100,000-row training and two different new-row predictions, pasted text, picture drag/drop and sound files. Actual results were computed for all four data types without renderer/console errors.
- An unpacked desktop build exercised native CSV download, file-origin workers, the same 100,000-row workflow and real image/text/audio inference. This was an isolated test profile. The latest run measured about 7.3 seconds from CSV file selection through the second new-row prediction on this development machine; download and application startup were excluded. This is not a target-hardware benchmark.
- Exactly 20,000,000 bytes / 100,000 rows imported, exported, re-imported and trained on all rows. A larger file was rejected, and a malformed import preserved the saved collection. No rows were silently sampled.
- 38 checks at 360px in English/Urdu covered all four data types, preparation/review/readiness, training results and the Tutorial guide, with no horizontal overflow or unexpected console errors.
- Training cancellation was exercised before retraining; no completed prediction screen was shown for the cancelled attempt. No real student data was used in testing.

Limitations: physical OS drag/drop, a clean school laptop, concurrent classroom load and the i3/4 GB target hardware were not verified. WAV recordings were tested end to end; MP3/OGG decoding uses browser codec support and has not yet been checked with separate fixtures. The executable remains unsigned. Older executable versions have not been tested against new multimodal records. No full requirements compliance is claimed.
