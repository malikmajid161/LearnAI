# Guided online lab — approved scope, 20 December 2026

Active builder: Majid. Owner-authorized implementation of the expanded local algorithms, optional online datasets/Groq, computed results and guided bilingual interface. Continue through verified local delivery and updating draft PR #91.

## Product requirements

- Preserve existing learning engine, student records and account-scoped progress. Teacher course preview must not write student progress.
- Use real local algorithms for classification, regression, clustering and PCA. Show measured metrics, actual worker stages/loss and new-input predictions. Keep result explanations in English and Urdu.
- Draw actual/predicted and residual charts from unseen regression outputs; show cluster projections/noise and PCA explained variance. Explain the meaning and limitations of each view.
- Import fixed public mini-project datasets with attribution and all original rows. Export saved tables to CSV.
- Keep online features optional. Groq synthetic rows are labelled, validated and previewed before saving. Object-image explanations require explicit upload consent. Never send student records or personal pictures.
- Teachers paste a masked key and explicitly press Connect key. No clipboard reading, focus-triggered request or automatic paste connection. Keep failure messages actionable and retain the masked key for retry. Persist eligible desktop-host keys with established Electron safeStorage.
- Keep buttons readable, wrapped and spaced in both languages. Retain reduced-motion handling and the current app tokens.

## Integration and delivery

Include the merged Tools Guide PR #92 and Dataset Builder PR #90 from main. Preserve all older unmerged source and historical Git metadata outside the canonical checkout. Use Desktop/fyp/LearnAI for source, with independent dependencies; Desktop/fyp/LearnAI.exe and run.bat are the Windows delivery. No disposable QA session or API key belongs in Git or the shipped app.

Validate frontend tests, desktop typecheck/build, access-server tests and desktop helper tests. Verify the packaged EXE launches, document live checks honestly, and update/push the existing draft PR with the final scope. See online-guided-lab.RESULT.md for completion evidence and remaining hardware-test limits.
