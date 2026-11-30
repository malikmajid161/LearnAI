# Chapter 8 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 8 concepts and activity help for Lessons 8.1–8.2.
Source plan: `docs/chapter-plan.md`, Chapter 8; lesson internet use remains subject to D22 and each lesson spec.

Give a short hint first and explain more only when requested. Answer only within the current lesson context, and never reveal or confirm an active quiz answer. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Text tokens and numbers

**Tags:** `token`, `text_as_numbers`, `data_type`, lesson `8.1`

- **Hint (en):** Look at how the sentence was split. Is each token always a whole word?
- **Hint (ur):** Sentence kis tarah split hui? Kya har token hamesha poora lafz hota hai?
- **Explain more (en):** A text model represents text as smaller pieces called tokens and maps those pieces to numbers. A token may be a whole word or a smaller piece; token boundaries depend on the tokenizer used.
- **Explain more (ur):** Text model text ko chhote hisson mein represent karta hai jinhein tokens kehte hain, aur un hisson ko numbers deta hai. Token poora lafz bhi ho sakta hai ya us ka chhota hissa; boundaries istemal hone wale tokenizer par depend karti hain.

## K2: Predicting the next piece

**Tags:** `next_word_prediction`, `prediction`, `neural_network`, lesson `8.1`

- **Hint (en):** Given the current context, which next piece has the strongest score in this run?
- **Hint (ur):** Mojooda context ke baad is run mein kis aglay hissay ka score sab se zyada hai?
- **Explain more (en):** A next-word model uses the text so far as context to assign scores to possible next tokens. The activity shows a prediction from its small model; a likely continuation is not necessarily true or a complete answer.
- **Explain more (ur):** Next-word model ab tak ke text ko context bana kar mumkin aglay tokens ko scores deta hai. Activity apne chhote model ki prediction dikhati hai; mumkin continuation zaroori nahi ke sach ya mukammal jawab ho.

## K3: Retrieval and hallucination

**Tags:** `retrieval`, `hallucination`, lesson `8.2`

- **Hint (en):** Can you point to the lesson note that supports this answer?
- **Hint (ur):** Kya tum lesson ka woh note dikha sakte ho jo is jawab ko support karta hai?
- **Explain more (en):** A retrieval chatbot searches a supplied knowledge collection for relevant material and uses it to answer. A generated answer can still be wrong or unsupported; that is why the activity shows what information the reply came from and when it cannot find a useful match.
- **Explain more (ur):** Retrieval chatbot di hui knowledge collection mein relevant material dhoond kar jawab dene mein use karta hai. Generated jawab phir bhi ghalat ya be-sahara ho sakta hai; isi liye activity jawab ka source dikhati hai aur useful match na milne par batati hai.

## K4: Identifying what the learner is asking

**Tags:** `intent`, `retrieval`, lesson `8.2`

- **Hint (en):** What is the learner trying to do: ask for a definition, find a source, or get a step explained?
- **Hint (ur):** Learner kya karna chahta hai: definition poochna, source dhoondna, ya koi step samajhna?
- **Explain more (en):** A chatbot can classify a message by its likely intent, or purpose, to choose a response path such as searching lesson notes. Intent classification is an estimate: a short or unclear message may fit more than one purpose, so the chatbot should ask a clarifying question or say when it is unsure.
- **Explain more (ur):** Chatbot message ke mumkin intent, yani maqsad, ko pehchan kar jawab ka tareeqa chun sakta hai, jaise lesson notes mein talash. Intent ki pehchan aik andaza hoti hai: chhota ya ghair-wazeh message aik se zyada maqsad rakh sakta hai, is liye chatbot ko wazahat maangni chahiye ya apni ghair-yaqeeni batani chahiye.

## Chatbot guardrails

- Never claim a token is always a full word.
- Never present a next-token prediction as a fact about the world.
- Only answer from the current lesson's approved knowledge; say when the source does not support an answer.
- Treat intent as an estimate; ask a clarifying question when the request is ambiguous.
- Follow the lesson's offline/online setting; do not send student text to an external service unless an approved spec explicitly allows it.
