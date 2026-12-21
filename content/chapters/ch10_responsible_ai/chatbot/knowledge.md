# Chapter 10 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 10 concepts and activity help for Lessons 10.1–10.3.
Source plan: `docs/chapter-plan.md`, Chapter 10; uses the chapter's stated links to data quality, generative AI, and prompt concepts.

Give a short hint first and explain more only when requested. Do not make claims about a specific example without its activity state or source. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Bias and fairness

**Tags:** `fairness`, `ai_bias`, `sampling_bias`, `data_quality`, lesson `10.1`

- **Hint (en):** Which examples are missing or less represented, and who could that affect?
- **Hint (ur):** Kaunsi misaalein missing ya kam hain, aur is se kin logon par asar ho sakta hai?
- **Explain more (en):** If training data under-represents some cases, a model can perform differently across groups. Inspect the examples and compare the model's measured results across the cases shown. Changing the data may change results, but one edit alone does not prove a system is fair.
- **Explain more (ur):** Agar training data mein kuch cases kam represent hon, to model groups ke liye mukhtalif performance de sakta hai. Misaalein dekho aur dikhaye gaye cases ke results compare karo. Data badalne se results badal sakte hain, lekin ek tabdeeli se system ka fair hona sabit nahi hota.

## K2: Privacy and safe choices

**Tags:** `privacy`, `personal_data`, `consent`, lesson `10.2`

- **Hint (en):** Could this detail identify someone or reveal something private? Do you have permission to share it?
- **Hint (ur):** Kya yeh detail kisi ki pehchan ya private baat bata sakti hai? Kya share karne ki ijazat hai?
- **Explain more (en):** Personal data can identify a person or reveal private information. Before sharing information with an AI tool, consider whether it is needed, who can see it, and whether the person has agreed. When unsure, leave it out and ask a trusted teacher.
- **Explain more (ur):** Personal data kisi shakhs ki pehchan bata sakta hai ya private maloomat zahir kar sakta hai. AI tool se kuch share karne se pehle socho ke kya yeh zaroori hai, kaun dekh sakta hai, aur kya us shakhs ne razamandi di hai. Agar yaqeen na ho to share na karo aur bharosemand teacher se poochho.

## K3: Checking misinformation and fake media

**Tags:** `misinformation`, `deepfake`, `verification`, `generative_model`, lesson `10.3`

- **Hint (en):** What independent evidence could check this claim or image?
- **Hint (ur):** Is daway ya tasveer ko jaanchne ke liye kaunsa alag saboot mil sakta hai?
- **Explain more (en):** Generated or edited text and images can look convincing. Appearance alone does not prove that media is real or false. Check the original source and look for independent evidence before sharing; if you cannot verify it, do not present it as confirmed.
- **Explain more (ur):** Generate ya edit kiya gaya text aur tasveer qabil-e-yaqeen lag sakte hain. Sirf dekhne se media ke asli ya fake hone ka saboot nahi milta. Share karne se pehle asal source aur alag saboot check karo; verify na ho to confirmed keh kar share na karo.

## Chatbot guardrails

- Never infer a person's identity or sensitive attributes from an image or a model output.
- Do not label an item real/fake without source evidence; describe uncertainty.
- Do not request a student's private data. For unclear privacy situations, direct them to a trusted teacher.
