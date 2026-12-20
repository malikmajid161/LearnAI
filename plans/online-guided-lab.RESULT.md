# Guided online lab — implementation result

Implemented the approved guided dataset/model workspace, numeric algorithms, result charts, optional online lab, manual teacher key setup, teacher course-preview isolation, clearer navigation and bilingual interface adjustments. Integrated main through 08b7661, including the AI chat learning guide and Dataset Builder updates. Official authored tool links now open through the Electron link policy.

## Verification

Fresh npm ci in the canonical source succeeded. Checks were rerun after relocation:

```text
Test Files  43 passed (43)
     Tests  225 passed (225)
64 passed in 11.86s
Desktop helper tests: 7 passed, 0 failed
Desktop typecheck: exit 0
Production build: exit 0
```

The production build retains its large-chunk warning. Local log files are under Desktop/fyp/.app-backups/canonical-*.log.

Live Groq generation returned 40 unique fictional practice rows, 21/19 category counts and no missing cells. Saved all rows, then trained logistic regression: 28 training / 6 validation / 6 test examples; measured accuracies 57% / 67% / 33%. These weak synthetic-data results are displayed honestly and do not establish physical accuracy or reliable generated labels.

Real UCI boat regression used 215 training / 93 unseen test examples. Measured MAE 7.8399, MSE 110.3291 and R² 0.6259. Inspected actual/predicted and residual charts in the dark theme. Chart tests cover constant targets, finite coordinates and DBSCAN noise. Earlier live checks covered Iris classification and seed clustering.

The delivered portable EXE launches from Desktop/fyp/LearnAI.exe and renders the current English and Urdu school-entry screens. Its SHA-256 matches the generated artifact: 7B14E4ACBEBBD995F9FF6C7D671C2C2EB6D3F29B6044CCFF1D78BF99B17E5B5A. This local build uses store compression (557,969,967 bytes). The old executable was backed up before replacement. The root run.bat opens the canonical EXE.

## Source preservation and cleanup

Desktop/fyp/LearnAI is the canonical registered Git worktree and has its own freshly installed node_modules. The previous dirty worktree was moved into .app-backups/source-cleanup-20261220/LearnAI-older-worktree; its Git status matches the pre-move manifest. Both worktree registrations were repaired. The separate historical root .git and obsolete review build are archived there too. No student records were deleted or migrated. Disposable QA HTML/session fixtures are outside the checkout and are excluded from the shipped app. Presentation media and design assets remain available in the delivery folder.

## Practical limits

The physical two-PC school Wi-Fi scenario and performance on the stated 4 GB target computer remain unmeasured. The optional vision explanation path is covered by validation/consent tests but has not received a live object-image response check. Optional provider availability and account limits remain external dependencies.

## Review questions

- Are chart values invented? No. Charts consume the local algorithm outputs; regression charts use unseen test predictions.
- Does synthetic-data accuracy prove real accuracy? No. The UI labels synthetic examples and explains their limitations.
- Can a teacher preview change student marks? Preview writes are suppressed and normal student progress remains account-scoped.
