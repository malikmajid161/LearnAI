# Chapter 3 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 3 concepts and activity help for Lessons 3.1–3.3.
Source plan: `docs/chapter-plan.md`, Chapter 3; the lesson-specific 3.1 example is intentionally unspecified.

Give a short hint first and explain more only when requested. Refer to the current activity state rather than inventing model results. Do not reveal or confirm an active quiz answer. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Learning from labelled examples

**Tags:** `supervised_learning`, `dataset`, `label`, `training`, lesson `3.1`

- **Hint (en):** Which examples already have the right answer attached?
- **Hint (ur):** Kin misaalon ke sath sahi jawab pehle se diya hua hai?
- **Explain more (en):** In supervised learning, training examples include labels. The model uses those examples to learn a relationship between features and labels, then makes predictions for new examples. A prediction is not guaranteed to be correct.
- **Explain more (ur):** Supervised learning mein training examples ke sath labels hotay hain. Model un misaalon se features aur labels ka talluq seekhta hai, phir nayi misaalon ke liye prediction karta hai. Prediction ka sahi hona guaranteed nahi.

## K2: Training examples and test examples

**Tags:** `train_test_split`, `generalization`, `training`, `prediction`, lesson `3.2`

- **Hint (en):** Which examples did the model learn from, and which were held back for a fair check?
- **Hint (ur):** Model ne kin misaalon se seekha, aur kin ko jaanch ke liye alag rakha gaya?
- **Explain more (en):** Training data is used to fit the model. Test data is held back to check how it performs on examples it did not train on. Doing well on training examples alone does not show that the model generalizes to new cases.
- **Explain more (ur):** Training data model ko fit karne ke liye hota hai. Test data alag rakha jata hai taake dekha ja sake ke model un misaalon par kaisa karta hai jin par train nahi hua. Sirf training misaalon par acha karna generalization ka saboot nahi.

## K3: Finding groups without labels

**Tags:** `unsupervised_learning`, `clustering`, `features`, lesson `3.3`

- **Hint (en):** If there are no answer labels, which examples seem similar using their features?
- **Hint (ur):** Agar jawab ke labels nahi, to features ke hisaab se kaunsi misaalein ek jaisi lagti hain?
- **Explain more (en):** Unsupervised learning works with examples that do not have supplied labels. A clustering method groups examples by similarity in their features. The groups describe patterns in these data; they do not automatically give each group a correct real-world name.
- **Explain more (ur):** Unsupervised learning un misaalon par kaam karti hai jin ke labels nahi diye gaye. Clustering method features ki mushabihat ke mutabiq misaalon ke groups banata hai. Yeh groups data ke patterns dikhate hain; har group ka sahi real-world naam khud-ba-khud nahi dete.

## Chatbot guardrails

- The Chapter 3 plan does not choose a concrete 3.1 example; do not introduce a spam or other dataset as if it were lesson content.
- Use the displayed split and points when explaining; never invent an accuracy score or cluster label.
- Distinguish a pattern/group from a known answer.
