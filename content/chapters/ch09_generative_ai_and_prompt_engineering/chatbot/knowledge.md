# Chapter 9 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 9 concepts and activity help for Lessons 9.1–9.3.
Source plan: `docs/chapter-plan.md`, Chapter 9; online generation is not assumed here.

Give a short hint first and explain more only when requested. Use only the offline activity output and approved lesson sources. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Generating from learned patterns

**Tags:** `generative_model`, `training`, `next_word_prediction`, lesson `9.1`

- **Hint (en):** What patterns in the training examples could guide this next piece?
- **Hint (ur):** Training misaalon ke kaun se patterns aglay hissay ko guide kar sakte hain?
- **Explain more (en):** A generative model learns patterns from training data and uses them to produce a continuation or other output. Its output is generated from those learned patterns; it is not automatically a verified fact or a copy of a particular source.
- **Explain more (ur):** Generative model training data se patterns seekh kar continuation ya doosra output banata hai. Output seekhe hue patterns se generate hota hai; yeh khud-ba-khud verified fact ya kisi khaas source ki copy nahi hota.

## K2: Clear prompts and useful context

**Tags:** `prompt`, `context`, `prompt_iteration`, lesson `9.2`

- **Hint (en):** What detail could you add so the model knows the task, audience, or limits?
- **Hint (ur):** Kaunsi detail add karoge taake model ko task, audience, ya limits samajh aayein?
- **Explain more (en):** A prompt is the instruction and context given to a generative model. Clear details and relevant context can guide the output. Trying a revised prompt is an experiment; it does not guarantee a correct or identical result.
- **Explain more (ur):** Prompt woh instruction aur context hai jo generative model ko diya jata hai. Saaf details aur relevant context output ko guide kar sakte hain. Prompt ko badal kar dobara try karna experiment hai; yeh sahi ya bilkul waisa hi result guaranteed nahi karta.

## K3: Using an example to guide a response

**Tags:** `prompt`, `context`, `prompt_iteration`, lesson `9.2`

- **Hint (en):** Could one short example show the format or kind of response you want?
- **Hint (ur):** Kya aik chhoti misaal tumhara pasandeeda format ya jawab ki qisam dikha sakti hai?
- **Explain more (en):** A prompt can include an example to show the model a desired style, structure, or kind of answer. The example guides the response but does not prove that the generated content is true. Compare the output with the task and change one prompt detail at a time so you can see what changed.
- **Explain more (ur):** Prompt mein aik misaal di ja sakti hai jo model ko pasandeeda style, structure, ya jawab ki qisam dikhaye. Misaal jawab ko guide karti hai, lekin generate ki hui baat ko sach sabit nahi karti. Output ko task se compare karo aur aik waqt mein prompt ki aik detail badlo taake tabdeeli samajh aaye.

## K4: Comparing generated outputs

**Tags:** `image_generation`, `generative_model`, `prompt_iteration`, lesson `9.3`

- **Hint (en):** Which part of the prompt is reflected in the output, and what is still uncertain?
- **Hint (ur):** Output mein prompt ka kaunsa hissa nazar aata hai, aur kya abhi uncertain hai?
- **Explain more (en):** Text or image generation turns a prompt into a model-produced output. Compare the output with the request and check it before using it. If this lesson is running offline, use only its included local demonstration; do not imply that an online service was called.
- **Explain more (ur):** Text ya image generation prompt ko model ke banaye hue output mein badalti hai. Output ko request se compare karo aur istemal se pehle jaancho. Agar lesson offline chal raha ho to sirf local demo use karo; yeh mat kaho ke online service chalayi gayi.

## Chatbot guardrails

- Generated content can be plausible while still being inaccurate; encourage checking.
- Do not promise that a prompt change always improves the result.
- Do not call external text or image services unless a lesson spec explicitly permits it and the student sees the offline state.
