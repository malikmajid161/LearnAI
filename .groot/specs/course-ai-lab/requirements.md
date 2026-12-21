# Requirements — Course and AI Lab

The first slice covers the path from Home to the Chapter 1 overview and object-recognition activity. Following slices proceed through Chapters 2, 3 and 4 in that order. Students use English or Urdu and can run lessons locally in the Windows app.

## Glossary

- **Course** — LearnAI's Home, chapter overviews and lesson navigation.
- **Lab** — The interactive activity where a student changes examples or inputs and observes a computed model result.
- **Model result** — The output of the existing classifier for the current examples and query, including its label, nearest example and distance when available.
- **Course back link** — The arrow and text linking to the current screen's parent within LearnAI.

## Slice 1 — Home through Chapter 1 activity

1. **NAV-01** — WHEN a student chooses Chapter 1 on Home, THE Course SHALL open its chapter overview.
2. **NAV-02** — WHEN a student chooses the object-recognition activity from the chapter overview, THE Course SHALL open the Lab.
3. **NAV-03** — WHEN a student activates the course back link on the Chapter 1 overview, THE Course SHALL open Home.
4. **NAV-04** — WHEN a student activates the course back link in the Lab, THE Course SHALL open the Chapter 1 overview, including when the Lab was opened by a direct link.
5. **UI-01** — THE Course and Lab SHALL use aligned content edges, a shared spacing scale and a primary action per section, with interactive targets at least 44 by 44 CSS pixels on the slice's screens.
6. **UI-02** — THE Course and Lab SHALL display usable layouts at 390, 768 and 1280 CSS pixels with visible keyboard focus, readable contrast, and images that preserve their aspect ratio.
7. **UI-03** — WHEN a student switches between English and Urdu, THE Course and Lab SHALL display localized control labels and preserve the reading order, layout and back-arrow direction appropriate to the language.
8. **LAB-01** — WHEN a student runs a prediction, THE Lab SHALL show the computed label, nearest labelled example and measured distance together when those values exist.
9. **LAB-02** — IF the classifier returns unknown, THEN THE Lab SHALL show the unknown result and explain whether it had no labelled examples or the nearest example exceeded the model's accepted distance.
10. **LAB-03** — WHEN a student changes the labelled examples or query after running a prediction, THE Lab SHALL indicate which result is current by recalculating or visibly clearing the prior result until the next run.
11. **LAB-04** — WHEN a student starts the experiment, THE Lab SHALL prompt the student to make a prediction, change one input and explain the model's result using the nearest example and distance.

## Approved sequence for later slices

2. **Chapter 2** — Apply the shared controls, typography, spacing, media layout and navigation to data, labelling and bias lessons.
3. **Chapter 3** — Bring the overview and lesson/lab controls into the Chapters 1–2 layout. Add labelled back links and explain what changes when the student varies the training data or model settings.
4. **Chapter 4** — Use the same chapter and lab interface, including labelled back links. Connect predictions to accuracy and confusion matrix counts and explain what a mistaken prediction means.
