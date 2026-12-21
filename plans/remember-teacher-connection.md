# Remember the selected teacher

Active builder: Majid. Owner request: on later days, reconnect to the previously chosen teacher automatically and show student sign-in; load the existing progress after authentication.

Persist only the public teacher identity and server address on each lab computer. Validate the saved address against the teacher ID, rediscover that same ID after an address change, retry when the teacher starts later, and retain explicit teacher switching. Never silently select another teacher or save student passwords. Existing server-side sign-in and progress merge remain authoritative.

Validation: 203 frontend tests passed, including remembered selection across sessions, address changes with another teacher at the old IP, late server startup/retry, explicit switching, cancelled discovery, and progress restore on a fresh computer. TypeScript and production build passed; portable 0.3.4 built. A disposable real FastAPI server and two browser sessions verified initial selection, automatic reconnect in a new session and saved-lesson restoration after sign-in. No physical two-PC Wi-Fi test performed.

Owner follow-up: student password recovery must be visible. Add bilingual Forgot PIN/password guidance on student entry and connected sign-in; rename the teacher's ambiguous New code action to Reset PIN/password, also expose it in student details, and reveal the temporary slip after reset. Password changes remain teacher-authorized through the existing server endpoint.

Recovery validation: bilingual student help expands from the visible summary; the teacher reset action calls the existing student endpoint and displays its returned temporary login slip.

Owner follow-ups: teacher Open course is a preview with no personal marks/progress writes; improve dark-theme text, numbered lesson tiles and dataset warnings; add a real drag/drop data→dataset→training flow with clear synthetic data generation and CSV previews/names. Expand common supervised and unsupervised algorithms and teach each through the course with real computed examples (owner explicitly approved expanded set).


20 December continuation: completed the optional drag/drop data → dataset → training panel, generated-data labelling, CSV previews and target selection. CSV parsing runs in a worker; numeric answer columns with many unique values remain available for regression rather than being forced into classification. All imported rows remain saved. Imported and generated collections use existing account-scoped storage.

Added Decision Tree, Random Forest (11 trees), linear SVM and Gaussian Naive Bayes to the existing Logistic Regression, KNN and small Neural Network classifiers. Added worker-based Linear Regression, K-means, DBSCAN and PCA with actual measured outputs, appropriate metrics and explicit data limits. Regression excludes the answer column and fits scaling on its training partition. Numeric labs are limited to 600 rows/12 inputs; extra classifiers to 600 examples.

Added bilingual algorithm explanations, worked live examples and caveats in course lessons 3.1 (supervised), 3.3 (unsupervised) and 4.1 (evaluation), and in the training workspace. These are supplementary interactive reading/examples; no new narration recording was generated. Existing lesson recordings are preserved.

Verification: 222 tests passed, including import-specific checks; full-workspace TypeScript and production build passed. Browser verified generated CSV → saved preview → training, four extra classifiers' measured confusion matrices, new-example prediction, regression test answers/metrics, K-means and DBSCAN groups/silhouette, PCA coordinates/variance, and all eleven guide demos. English/light and Urdu/dark were viewed; mobile 390 CSS px had no page overflow. Responsive size overrides reported 390, approximately 769 and wider desktop widths because browser zoom scales the requested viewport. No claim of a complete keyboard/assistive-technology, physical school-network or target-i3 audit.
