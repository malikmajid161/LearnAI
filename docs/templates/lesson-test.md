# Test record template

Copy to `TEST.md` next to the spec. The owner fills the manual section; a fresh AI session fills the independent section.

```
# Test record: <task id>

## Manual test (owner)
Date: 
Machine: (model, CPU, RAM, internet yes/no)
Languages tested: English [ ]  Urdu [ ]

| # | Check (from docs/testing.md section 3) | English | Urdu | Notes |
|---|---|---|---|---|
| 1 | Plays from start with only Start clicked | | | |
| 2 | Narration, captions and actions match | | | |
| 3 | Pause, resume, back, speed, language switch | | | |
| 4 | Predictions, experiments, activity work and change results | | | |
| 5 | Wrong action explains and allows retry | | | |
| 6 | Quiz scoring and 70% gate | | | |
| 7 | RTL, readable Urdu, stage not mirrored | | | |
| 8 | No hardcoded text, no console errors | | | |
| 9 | Works offline; internet-only parts show a clear message | | | |
| 10 | Smooth on the lab machine profile | | | |
| 11 | Progress shown on both dashboards | | | |
| 12 | Offline progress syncs without loss or duplicates | | | |

Bugs found and where they were fixed:

## Independent AI test
Session: fresh, not the builder
Inputs given: spec, diff, acceptance tests, checklist
Spec vs build (missing / extra):
Commands run and real output:
Strings and concept links reviewed:
Problems (severity, location):
Verdict: clean | fixes needed

## Peer play (other member)
Played by:
Notes:

## Finalized
Owner: 
Date:
```
