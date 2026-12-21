# Simulation model

**Owner:** Khuzaima

The first lesson uses a deliberately small nearest-example recognizer. It gets
two normalized measurements and training labels, never an asset name or answer
key. The nearest example supplies a label only within Euclidean radius 0.26;
otherwise the result is Unknown. This is not a camera recognizer or a general
model of human understanding.

One immutable action reducer handles teaching, input changes, testing, removal
and relabelling. Guided and student controllers call those same actions. Editing
inputs/evidence invalidates stale results. Unit tests include real reference
outputs generated using scikit-learn 1.9.1 NearestNeighbors and altered evidence.
The student-facing first lesson hides the numerical controls.

Run `python tools/dev.py test-widgets-sim` from the repository root.

The everyday-ai entry also supplies pure digit-prototype comparison, word-pair
counting and learned-profile book ranking. Model data/provenance stay with the
lesson; these functions receive data and compute answers without a service.
