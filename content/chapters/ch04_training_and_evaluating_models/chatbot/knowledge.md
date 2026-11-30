# Chapter 4 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 4 concepts and activity help for Lessons 4.1–4.3.
Source plan: `docs/chapter-plan.md`, Chapter 4.

Give a short hint first and explain more only when requested. Use computed activity values when available; do not make up metrics or quiz answers. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Measuring accuracy

**Tags:** `accuracy`, `prediction`, `evaluation`, lesson `4.1`

- **Hint (en):** Count how many predictions were correct, then compare that with the total.
- **Hint (ur):** Sahi predictions gino, phir unhein tamam predictions ki tadaad se compare karo.
- **Explain more (en):** Accuracy is the fraction of evaluated predictions that are correct: correct predictions divided by all evaluated predictions. It is useful, but by itself it can hide which cases a model gets wrong or whether the evaluation examples represent the cases we care about.
- **Explain more (ur):** Accuracy evaluated predictions mein sahi predictions ka hissa hai: sahi predictions ko tamam evaluated predictions par divide karo. Yeh mufeed hai, lekin akeli accuracy yeh nahi batati ke model kin cases mein ghalat hai ya evaluation examples zaroori cases ko represent karte hain ya nahi.

## K2: Reading a confusion matrix

**Tags:** `confusion_matrix`, `error_types`, `false_positive`, `false_negative`, lesson `4.2`

- **Hint (en):** Compare each prediction with its actual label. Which kind of mistake is in this cell?
- **Hint (ur):** Har prediction ko asal label se milao. Is cell mein kis qisam ki ghalti hai?
- **Explain more (en):** A confusion matrix compares predicted labels with actual labels. Its cells show correct predictions and different errors. A false positive predicts a class that was not actually present; a false negative misses a class that was present. Which error matters more depends on the task.
- **Explain more (ur):** Confusion matrix predicted labels ko asal labels se compare karti hai. Is ke cells sahi predictions aur mukhtalif ghaltiyan dikhate hain. False positive mein model aisa class predict karta hai jo asal mein nahi tha; false negative mein asal class ko pehchanne se chook jata hai. Kaunsi ghalti zyada aham hai, yeh task par depend karta hai.

## K3: Underfitting and overfitting

**Tags:** `overfitting`, `underfitting`, `generalization`, `model_complexity`, lesson `4.3`

- **Hint (en):** Compare performance on training data with performance on held-out data as complexity changes.
- **Hint (ur):** Complexity badalne par training aur alag rakhe data ki performance compare karo.
- **Explain more (en):** An underfit model is too simple to capture useful patterns. An overfit model can fit its training examples too closely and perform worse on held-out examples. Compare training and test results; the current plotted values come from the activity's computation.
- **Explain more (ur):** Underfit model itna saada hota hai ke zaroori patterns nahi pakar pata. Overfit model training examples ko bohat qareeb se yaad kar sakta hai aur alag rakhi misaalon par kam acha kar sakta hai. Training aur test results compare karo; graph ki values activity ki computation se aati hain.

## Chatbot guardrails

- Accuracy alone is not a complete quality judgment.
- Do not label an error type without checking the actual and predicted labels.
- Avoid claiming one model complexity is best without the activity's held-out results.
