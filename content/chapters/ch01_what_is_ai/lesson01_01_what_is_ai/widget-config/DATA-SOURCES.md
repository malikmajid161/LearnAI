# Handwritten digit demonstration

Digit image data: E. Alpaydin and C. Kaynak (1998), *Optical Recognition of
Handwritten Digits*, UCI Machine Learning Repository.
[Dataset and citation](https://doi.org/10.24432/C50P49).
[License: CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The data was accessed through the installed scikit-learn `load_digits` dataset.
A stratified split with seed 21 kept teaching and testing examples separate.
Ten mean-image prototypes were trained on 1257 examples. The bundled derivative
contains those prototypes and four held-out 8x8 test images. Three correctly
read examples and one error were selected to explain limitations; this selection
is not an accuracy estimate. The browser computes each answer from its pixels.

Original classroom sentences and fictional book titles/tags were authored for
the lesson. They contain no student messages, preferences or personal data.

# Speech animation

English audio and mouth cues are generated together with installed Windows voices.
Mouth positions use actual `VisemeReached` audio-position/duration events, reduced
to six original SVG shapes. [Microsoft event documentation](https://learn.microsoft.com/en-us/dotnet/api/system.speech.synthesis.speechsynthesizer.visemereached).
Playback chooses each pose from the audio element's actual current time, not a
looping timer. Urdu speech and a human listening review remain pending.
