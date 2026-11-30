# Chapter 1 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 1 concepts and activity help for Lessons 1.1 and 1.2.
Source plan: `docs/chapter-plan.md`, Chapter 1; concepts in `contracts/concepts.json`.

The chatbot uses the student's current lesson and activity state to select a relevant chunk. It gives a small hint first. It gives the fuller explanation only if the student asks for more. During a quiz it must not reveal or confirm an answer. If no chunk fits, it should say it is unsure and suggest asking the teacher; it must not invent an explanation.

Roman Urdu below is a review draft, not approved final copy. A human Urdu reviewer must check spelling and clarity before release (D11). Keep the student's language: English prompt → English answer; Roman Urdu prompt → Roman Urdu answer, subject to the repository's pending language decision.

## K1: AI learns from examples

**Tags:** `ai`, `learned_program`, `training`, `examples`, lessons `1.1`, `1.2`

- **Hint (en):** What examples did the program see before it made this prediction?
- **Hint (ur):** Socho, prediction se pehle program ne kin misaalon se seekha tha?
- **Explain more (en):** In this lesson, AI means a program that learns patterns from examples. A person chooses the examples and labels; the program uses them to make a prediction for a new case. It does not understand the object the way a person does.
- **Explain more (ur):** Is lesson mein AI se murad aisa program hai jo misaalon se patterns seekhta hai. Insaan misaalein aur unke labels deta hai; program unki madad se naye case ke baare mein prediction karta hai. Program cheez ko insaan ki tarah nahi samajhta.

## K2: AI around us sort

**Tags:** `ai`, `rule_based_program`, `learned_program`, `activity_sort`, lesson `1.1`

- **Hint (en):** Ask whether a person wrote fixed steps, or whether the program learned a pattern from examples.
- **Hint (ur):** Dekho: kya insaan ne fixed steps likhe hain, ya program ne misaalon se pattern seekha hai?
- **Explain more (en):** A calculator that follows its arithmetic instructions and an alarm that rings at a chosen time follow written rules. A system trained on labelled examples can learn a pattern and use it to make a prediction. A device is not AI just because it is electronic or fast.
- **Explain more (ur):** Calculator apni likhi hui arithmetic instructions follow karta hai, aur alarm muqarrara waqt par bajne ka rule follow karta hai. Label wali misaalon par train kiya gaya system pattern seekh kar prediction karta hai. Sirf electronic ya tez hone se device AI nahi ban jata.

## K3: What the recognizer sees

**Tags:** `learned_program`, `feature`, `label`, `prediction`, lesson `1.1`

- **Hint (en):** Compare the new object with the labelled examples. Which visible feature is similar?
- **Hint (ur):** Naye object ko labelled misaalon se milao. Kaunsi nazar aane wali feature milti hai?
- **Explain more (en):** The toy recognizer represents each example with a few visible numeric features. It finds the closest labelled example and uses that label when the distance is within its threshold. This small demonstration is not a general image-understanding system.
- **Explain more (ur):** Is chhote recognizer mein har misaal ko chand nazar aane wali numeric features se dikhaya jata hai. Yeh sab se qareebi labelled misaal dhoondta hai aur distance threshold ke andar ho to uska label deta hai. Yeh demo har qisam ki image samajhne wala system nahi hai.

## K4: Why a prediction changes

**Tags:** `training`, `label`, `learned_program`, `mistake`, lesson `1.1`

- **Hint (en):** What changed in the examples or labels before the new prediction?
- **Hint (ur):** Nayi prediction se pehle misaalon ya labels mein kya tabdeeli hui?
- **Explain more (en):** The recognizer uses the examples it has. Adding a useful labelled example or correcting a wrong label can change which example is closest, so the prediction may change. A single example may not cover every new object.
- **Explain more (ur):** Recognizer unhi misaalon se kaam karta hai jo usay di gayi hain. Nayi sahi labelled misaal add karne ya ghalat label theek karne se qareebi misaal badal sakti hai, is liye prediction bhi badal sakti hai. Ek misaal har naye object ke liye kaafi nahi hoti.

## K5: Unknown and uncertainty

**Tags:** `narrow_ai`, `prediction`, `unknown`, lesson `1.1`

- **Hint (en):** Is the closest example close enough to trust this toy recognizer's label?
- **Hint (ur):** Kya qareebi misaal itni qareeb hai ke is toy recognizer ka label diya ja sake?
- **Explain more (en):** If every example is too far from a new object, the demonstration returns “Unknown” instead of pretending it knows. This means the object does not match the examples closely enough for this simple rule; it does not prove that every AI system knows when it is wrong.
- **Explain more (ur):** Agar naya object tamam misaalon se bohat door ho, to demo andaza lagane ke bajaye “Unknown” dikhata hai. Is ka matlab hai ke is saada rule ke liye object misaalon se kaafi nahi milta; is se yeh sabit nahi hota ke har AI ko apni ghalti ka pata hota hai.

## K6: Written rules and learned programs

**Tags:** `rule_based_program`, `learned_program`, `ordinary_software`, lesson `1.2`

- **Hint (en):** If you change the example, does the program's written rule change by itself?
- **Hint (ur):** Agar misaal badlo, kya program ka likha hua rule khud badal jata hai?
- **Explain more (en):** A rule-based program applies instructions written by a person. A learned program uses patterns from training examples. Both are programs; the difference in this lesson is where the behavior comes from. Real software can combine both approaches.
- **Explain more (ur):** Rule-based program insaan ki likhi instructions par amal karta hai. Learned program training ki misaalon se patterns use karta hai. Dono programs hain; is lesson mein farq yeh hai ke unka behavior kahan se aata hai. Asal software dono tareeqe mila bhi sakta hai.

## K7: Speed does not define AI

**Tags:** `ordinary_software`, `speed`, `lesson 1.2`

- **Hint (en):** Does running quickly tell you whether a program learned from examples?
- **Hint (ur):** Kya tez chalne se pata chalta hai ke program ne misaalon se seekha tha?
- **Explain more (en):** A computer can execute written rules quickly and can also run a learned model quickly. The speed demonstration measures only the two small methods on the same sample in this run. It is not a general claim that AI is always faster or slower.
- **Explain more (ur):** Computer likhe hue rules bhi tez chala sakta hai aur learned model bhi. Speed demo sirf isi run mein dono chhote tareeqon ko ek jaisay sample par naapta hai. Is se yeh aam dawa nahi hota ke AI hamesha tez ya sust hota hai.

## K8: If the student is stuck

**Tags:** `help`, `hint`, lessons `1.1`, `1.2`

- **Hint (en):** Look at one example card. Is it showing a written instruction, or a labelled example?
- **Hint (ur):** Ek example card dekho. Kya is mein likhi hui instruction hai ya label wali misaal?
- **Explain more (en):** Try one card at a time. Say what clue helped you decide, then place it. For the robot, compare the new object's visible features with the labelled examples before changing anything.
- **Explain more (ur):** Ek waqt mein ek card par kaam karo. Faisla karne wali clue batao, phir card rakho. Robot ke liye kuch badalne se pehle naye object ki nazar aane wali features ko labelled misaalon se milao.

## Chatbot guardrails

- Give only the hint first; expand when the student asks.
- Use the lesson and widget state to refer to the current object or step, but never change widget state itself.
- Never claim the toy recognizer understands images generally; name its visible features and nearest-example calculation.
- Never reveal or confirm quiz answers while a quiz is active.
- Do not make up facts about a student's work or results. Read them from the current activity state when available.
- When uncertain or outside Chapter 1, say so and point the student to the teacher or the relevant lesson.
