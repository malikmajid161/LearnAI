# Chapter plan

Status `[PROPOSED]`. It plans the ten chapters at chapter level: goal, concepts, what each lesson is about, how it is made interactive, and what real computation sits behind it. **It contains no lesson content.** Each lesson's actual content is decided with its owner, then written into that lesson's `SPEC.md` (see `workflow.md`). The first one decided is Lesson 1.1.

In every chapter, Majid builds the scene part and Khuzaima the activity part of each lesson (`ownership.md`). Concept ids are proposed names; the real list is `contracts/concepts.json`, written in Phase 1.

## 1. The thread through the course

```
what AI is -> data -> how machines learn -> how we know it works -> neural networks
   (1)         (2)          (3)                   (4)                    (5)
-> how computers see -> build an image classifier -> language AI -> generative AI -> responsible AI -> final project
        (6)                      (7)                     (8)            (9)              (10)
```

Each chapter reuses what the one before introduced. Chapter 10 returns to bias (first met in 2.3) with a trained model, and the final project reuses Chapter 7.

| Ch | Introduces (proposed ids) | Builds on |
|---|---|---|
| 1 | `ai`, `rule_based_program`, `learned_program`, `narrow_ai` | nothing |
| 2 | `data`, `data_type`, `feature`, `label`, `dataset`, `data_quality`, `sampling_bias` | `ai`, `learned_program` |
| 3 | `model`, `training`, `prediction`, `supervised_learning`, `train_test_split`, `generalization`, `unsupervised_learning`, `clustering` | `dataset`, `label`, `feature`, `learned_program` |
| 4 | `accuracy`, `error_types`, `confusion_matrix`, `overfitting`, `underfitting` | `model`, `training`, `prediction`, `train_test_split`, `generalization` |
| 5 | `neuron`, `layer`, `weight`, `neural_network`, `loss`, `epoch` | `model`, `training`, `accuracy`, `error_types` |
| 6 | `pixel`, `image_as_numbers`, `filter`, `feature_detection`, `model_attention` | `data_type`, `neural_network`, `weight` |
| 7 | `image_classification`, `dataset_preparation`, `training_from_scratch`, `transfer_learning`, `fine_tuning`, `evaluation_on_new_data` | `dataset`, `label`, `train_test_split`, `accuracy`, `confusion_matrix`, `overfitting`, `neural_network`, `image_as_numbers` |
| 8 | `token`, `text_as_numbers`, `next_word_prediction`, `intent`, `retrieval`, `hallucination` | `data_type`, `neural_network`, `prediction` |
| 9 | `generative_model`, `prompt`, `context`, `prompt_iteration`, `image_generation` | `next_word_prediction`, `hallucination`, `model`, `training` |
| 10 | `fairness`, `ai_bias`, `privacy`, `personal_data`, `misinformation`, `deepfake`, `verification` | `sampling_bias`, `data_quality`, `hallucination`, `generative_model`, `prompt` |

A check script (Phase 1) fails if a lesson builds on a concept that no earlier lesson introduces.

## 2. Chapters

Every chapter has: a lesson quiz at the end of each lesson and a chapter quiz at the end (rules: D7). Every chapter is "done" when all its lessons are finalized, its chapter quiz is built and passes its acceptance tests, and the concept-link check passes.

### Chapter 1: What is AI?

- **Goal:** the student can say what AI is (a program that learns from examples), spot it in daily life, and tell it from ordinary software.
- **1.1 What is AI?:** a short opener on AI around us, then how a learner (a person, then a robot) learns to recognise things from labelled examples, what wrong examples do, and why it only knows what it was shown.
- **1.2 AI versus ordinary software:** a program that follows rules a person wrote versus one that learned from examples; a computer is fast at steps, and that is not what makes it AI.
- **Interactive approach:** an "AI or not" sort in the opener; a recogniser lab where the student predicts, changes labels and examples, and teaches the robot a new object; in 1.2 the same small task done once with hand-written rules and once with a learned model, side by side.
- **Real computation:** a tiny nearest-example classifier with a real "Unknown" (1.1); a hand-written rule program next to it, real arithmetic and a real timer for the speed demo (1.2).
- **Widgets:** AI-or-not sort board, recogniser lab, rule-versus-learned panel, speed demo.
- **Internet:** none.

### Chapter 2: Data, the fuel of AI

- **Goal:** the student knows that AI learns from data, can name its kinds, and can see how bad data gives bad AI.
- **2.1 Types of data:** numbers, text, images, sound and tables.
- **2.2 Labels and datasets:** examples, features, labels, and what makes a dataset.
- **2.3 Data quality and bias:** missing, wrong and unbalanced data, and how a skewed sample changes a result.
- **Interactive approach:** build and label a small dataset by hand; then spoil it and watch the model's answers change.
- **Real computation:** dataset statistics and a small classifier retrained on the student's edited data.
- **Widgets:** data table editor, labelling tool, bias lab.
- **Internet:** none.

### Chapter 3: How machines learn

- **Goal:** the student understands learning from examples, why data is split for testing, and learning without answers.
- **3.1 Learning from examples:** supervised learning, examples that come with the right answer.
- **3.2 Training versus testing data:** why some data is held back, and what generalizing means.
- **3.3 Learning without labels:** unsupervised learning, finding groups with no answers given.
- **Interactive approach:** the student teaches a model and watches the decision line move; moves a split slider; groups unlabelled points.
- **Real computation:** a perceptron or k-nearest-neighbours in the browser; k-means for 3.3. Results compared with scikit-learn in tests.
- **Widgets:** scatter plot with a live decision boundary, train/test split slider, clustering playground.
- **Internet:** none.
- **Note:** an example for 3.1 (a candidate is spam messages) is chosen when that lesson is specced.

### Chapter 4: Training and evaluating models

- **Goal:** the student can measure whether a model is good and read how it fails.
- **4.1 Measuring accuracy:** what accuracy is and where it misleads.
- **4.2 Reading errors:** the two kinds of mistake and a confusion matrix.
- **4.3 Overfitting and underfitting:** a model that memorises, and one that is too simple.
- **Interactive approach:** the student changes how complex a model is and watches training accuracy and test accuracy part ways.
- **Real computation:** metrics computed from real predictions; a model of adjustable complexity.
- **Widgets:** metrics panel with confusion matrix, complexity slider with live curves.
- **Internet:** none.

### Chapter 5: Neural networks

- **Goal:** the student can describe how a small neural network is built and how it learns.
- **5.1 Neurons, layers and weights:** how inputs flow through weighted connections.
- **5.2 How a network learns:** error, small adjustments, repeat.
- **Interactive approach:** build and wire a tiny network, change weights by hand, then watch training lower the error step by step.
- **Real computation:** a small network trained in the browser; loss per epoch is real.
- **Widgets:** network playground, training monitor.
- **Internet:** none.

### Chapter 6: How computers see

- **Goal:** the student knows an image is numbers and has an idea of what a model looks at.
- **6.1 Images as numbers:** pixels, brightness and colour as values.
- **6.2 What a model sees:** simple features such as edges, and which parts of an image matter to a model.
- **Interactive approach:** edit pixels and watch the numbers change; apply a filter and see the edges appear; see what a model focused on.
- **Real computation:** real pixel arithmetic and a real filter; a real model's focus map.
- **Widgets:** pixel grid, filter viewer.
- **Internet:** none.

### Chapter 7: Build an image classifier (joint)

- **Goal:** the student builds, trains and tests a real image classifier of their own. This is the chain Dataset Builder, Training Workspace, predict.
- **7.1 Prepare your dataset:** collect, label, balance and split the student's own images.
- **7.2 Train from scratch:** train a small model from nothing and watch it learn.
- **7.3 Fine-tune a pre-trained model:** start from a model that already knows a lot and adapt it.
- **7.4 Test and improve:** try new images, read the errors, add data, retrain.
- **Interactive approach:** the student's own dataset drives everything; the same data is trained both ways and the two results are compared.
- **Real computation:** real training (PyTorch, scikit-learn) with per-epoch loss and accuracy, and predictions with confidence.
- **Widgets:** dataset builder, training monitor, prediction panel with confidence.
- **Internet:** none. Pre-trained weights ship with the app.
- **Joint rule:** changes to this chapter wait for the Chapter 7 integration test.

### Chapter 8: Language AI and chatbots

- **Goal:** the student understands how text becomes numbers and how a chatbot picks its answer.
- **8.1 How text models work:** words as pieces, text as numbers, predicting the next word.
- **8.2 How a chatbot responds:** understanding what was asked, finding or making an answer, and why it can be wrong.
- **Interactive approach:** type a sentence and watch it split and turn into numbers; steer a next-word predictor; chat with a small bot and see why it answered that way.
- **Real computation:** a real small next-word model and a small retrieval bot.
- **Widgets:** tokenizer and next-word view, chatbot panel.
- **Internet:** decided per lesson (D22). Default: none, with an optional online demo.

### Chapter 9: Generative AI and prompt engineering

- **Goal:** the student understands how AI creates text and images, and writes better prompts.
- **9.1 How generative AI works:** generating by learning patterns, and why results vary.
- **9.2 Prompt engineering:** clear prompts, context, examples and trying again.
- **9.3 Text and image generation:** hands-on creation.
- **Interactive approach:** a prompt workshop where the student improves a prompt step by step and sees each result.
- **Real computation:** a small offline text generator for the idea; online generation only where allowed (D8, D22).
- **Widgets:** prompt workshop.
- **Internet:** likely for parts of 9.3 (D22), with an offline fallback so the lesson never fails.

### Chapter 10: Responsible AI

- **Goal:** the student can judge AI use: fairness, privacy and what is real.
- **10.1 Bias and fairness:** how unfair results appear, shown with a model trained on skewed data.
- **10.2 Privacy and safety:** personal data, consent and safe use of AI tools.
- **10.3 Misinformation and fake media:** fake text and images, and how to check.
- **Interactive approach:** the student fixes an unfair model, decides what data is safe to share, and checks a set of items for fakes.
- **Real computation:** reuses the Chapter 2 and Chapter 7 models for the fairness lab.
- **Widgets:** fairness lab, privacy chooser, fake-check board.
- **Internet:** none by default (D22).

### Final Project Workspace (Khuzaima, after Chapter 10)

Not a chapter: no lessons, no quiz. The student chooses a small project and builds it with the Chapter 7 tools. Assessed as a project (D13).

## 3. Widget catalogue (reusable pieces to plan in Phase 1)

| Widget | First needed | Used by |
|---|---|---|
| Sort board | 1.1 | 1.1, 1.2, 10.3 |
| Rule-versus-learned panel | 1.2 | 1.2 |
| Data table editor | 2.1 | 2.1, 2.2, 2.3 |
| Labelling tool | 2.2 | 2.2, 7.1 |
| Bias lab | 2.3 | 2.3, 10.1 |
| Scatter plot with live decision boundary | 3.1 | 3.1, 3.2, 4.3 |
| Train/test split slider | 3.2 | 3.2, 4.1 |
| Clustering playground | 3.3 | 3.3 |
| Metrics panel with confusion matrix | 4.1 | 4.1, 4.2, 7.4 |
| Complexity slider with live curves | 4.3 | 4.3 |
| Network playground | 5.1 | 5.1, 5.2 |
| Pixel grid and filter viewer | 6.1 | 6.1, 6.2 |
| Dataset builder (images) | 7.1 | 7.1, 7.4, final project |
| Training monitor | 5.2 | 5.2, 7.2, 7.3 |
| Prediction panel with confidence | 7.4 | 7.4, final project |
| Tokenizer and next-word view | 8.1 | 8.1, 9.1 |
| Chatbot panel | 8.2 | 8.2 |
| Prompt workshop | 9.2 | 9.2, 9.3 |
| Fairness lab, privacy chooser, fake-check board | 10.1 | 10.1-10.3 |

A widget used by one lesson only lives in that lesson's folder. A widget used by two or more is promoted to `packages/widgets/sim` by Khuzaima through a spec (`ownership.md`).

## 4. Build order

1. **Pilot: Lesson 1.1.** It proves the player, stage, characters, one widget, the quiz and the local progress stub. Nothing else starts first.
2. **Chapters 1 and 2:** Lessons 1.2, 2.1, 2.2, 2.3. For every lesson Majid builds the scene part and Khuzaima the activity part, side by side.
3. **Chapters 3 and 4**, the same way.
4. **Chapters 5, 6 and 7**, the same way. Chapter 7 chains Khuzaima's Dataset Builder to Majid's Training Workspace, so its integration test must pass before either side merges.
5. **Chapters 8, 9 and 10**, the same way.
6. **Final Project Workspace** and the Tools Guide.

One lesson at a time: both parts are finished, tested together and locked before the next lesson starts. Phases and exit rules are in `roadmap.md`.
