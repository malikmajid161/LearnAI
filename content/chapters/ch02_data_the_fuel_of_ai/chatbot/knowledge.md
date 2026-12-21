# Chapter 2 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 2 concepts and activity help for Lessons 2.1–2.3.
Source plan: `docs/chapter-plan.md`, Chapter 2; concept ids are proposed there.

Give a short hint first and explain more only when requested. Use the student's current lesson and activity state when available. Never invent a result or reveal/confirm an active quiz answer. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Kinds of data

**Tags:** `data`, `data_type`, `numbers`, `text`, `images`, `sound`, `tables`, lesson `2.1`

- **Hint (en):** What form is the information in: numbers, words, pictures, sound, or a table?
- **Hint (ur):** Maloomat kis shakal mein hai: numbers, alfaaz, tasveer, awaaz, ya table?
- **Explain more (en):** Data is information a program can use. It may be numbers, text, images, sound, or a table. The format tells us how the information is represented; the same topic can appear in different formats.
- **Explain more (ur):** Data woh maloomat hai jise program istemal kar sakta hai. Yeh numbers, text, tasveer, awaaz, ya table ki shakal mein ho sakti hai. Format batata hai ke maloomat kis tarah dikhayi gayi hai; ek hi topic mukhtalif formats mein ho sakta hai.

## K2: Features, labels, and datasets

**Tags:** `feature`, `label`, `dataset`, `examples`, lesson `2.2`

- **Hint (en):** In one row, which values describe the example, and which value is the answer it is labelled with?
- **Hint (ur):** Ek row mein kaun si values misaal ko describe karti hain, aur kaun si value us ka label hai?
- **Explain more (en):** A dataset is a collection of examples. A feature is information describing an example; a label is the answer attached to it when one is provided. Keep the feature columns and label clear so a model can learn the intended relationship.
- **Explain more (ur):** Dataset misaalon ka majmua hota hai. Feature woh maloomat hai jo misaal ko describe karti hai; label us ke sath diya gaya jawab hota hai. Feature columns aur label ko saaf rakho taake model durust talluq seekh sake.

## K3: Data quality and sampling bias

**Tags:** `data_quality`, `sampling_bias`, `missing_data`, `unbalanced_data`, lesson `2.3`

- **Hint (en):** What is missing, incorrect, or represented much more often in these examples?
- **Hint (ur):** In misaalon mein kya missing ya ghalat hai, ya kis qisam ki misaal bohat zyada hai?
- **Explain more (en):** Missing or incorrect values can make a dataset less useful. If the examples over-represent some cases and leave others out, the sample is unbalanced and can bias what a model learns. Inspect the examples before trusting a result.
- **Explain more (ur):** Missing ya ghalat values dataset ko kam mufeed bana sakti hain. Agar kuch cases ki misaalein bohat hon aur doosre cases kam ya bilkul na hon, to sample unbalanced ho sakta hai aur model ki learning par bias aa sakta hai. Result par bharosa karne se pehle misaalein dekho.

## Chatbot guardrails

- Ask the learner to point to a specific row, feature, label, or missing case before explaining the activity result.
- Do not claim that balanced data alone guarantees a fair or correct model.
- Do not make up statistics; read counts from the activity state when available.
- During a quiz, hint at the concept without identifying or confirming an option.
