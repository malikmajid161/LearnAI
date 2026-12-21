# Curriculum

Status: chapter names are confirmed. The split into 27 lessons is agreed in planning, and Lesson 3.3 was added to cover unsupervised learning. The accepted proposal gives no lesson count, so the split is ours to change; telling the supervisor is optional (decision D20).

Lesson content is authored sequentially. Lesson 1.1 has an implemented scene, and Lesson 1.2 scene work is under review in PR #16. Content for each lesson is decided one lesson at a time, starting with Lesson 1.1, and lives in that lesson's `SPEC.md`. The chapter-by-chapter plan is in `chapter-plan.md`.

| Ch | Chapter | Lessons |
|---|---|---|
| 1 | What is AI? | 1.1 What is AI? (opens with AI around us); 1.2 AI versus ordinary software; 1.3 AI in everyday life (owner-approved 16 December 2026) |
| 2 | Data: the fuel of AI | 2.1 Types of data; 2.2 Labels and datasets; 2.3 Data quality and bias |
| 3 | How machines learn | 3.1 Learning from examples; 3.2 Training versus testing data; 3.3 Learning without labels |
| 4 | Training and evaluating models | 4.1 Measuring accuracy; 4.2 Reading errors; 4.3 Overfitting and underfitting |
| 5 | Neural networks | 5.1 Neurons, layers and weights; 5.2 How a network learns |
| 6 | How computers see | 6.1 Images as numbers; 6.2 What a model sees |
| 7 | Build an image classifier | 7.1 Prepare your dataset; 7.2 Train from scratch; 7.3 Fine-tune a pre-trained model; 7.4 Test and improve |
| 8 | Language AI and chatbots | 8.1 How text models work; 8.2 How a chatbot responds |
| 9 | Generative AI and prompt engineering | 9.1 How generative AI works; 9.2 Prompt engineering; 9.3 Text and image generation |
| 10 | Responsible AI | 10.1 Bias and fairness; 10.2 Privacy and safety; 10.3 Misinformation and fake media |

Total: 10 chapters, 28 lessons, following the owner-authorized addition of Lesson 1.3. Chapter 7 has the most lessons because it is where the dataset-to-model chain runs end to end.

## Final Project Workspace

The students' **final exam project**, done after Chapter 10. It is **not** a chapter: no lessons and no chapter quiz. Students build a small AI project using dataset preparation, training or fine-tuning, testing and improvement. It is assessed as a project. Rubric and who grades it: decision D13.

## Why this order

Learning is sequential and every lesson builds on earlier ones. The order is: what AI is (1), the data it learns from (2), how it learns (3), how we know it works (4), how it learns internally (5), how it sees (6), build one yourself (7), then language, generative AI and responsibility (8-10).

Each lesson lists in its spec which concepts it **introduces** and which it **builds on**, using ids from the concept map. A script checks that no lesson builds on a concept that is introduced later. The concept map is written in Phase 1, together with Lesson 1.1.

## How the proposal's four lesson parts map to the teaching flow `[PROPOSED]`

The proposal fixes four parts per lesson. The richer teaching flow below keeps all four and adds the live, interactive steps. The mapping lets the committee see the proposal is respected.

| Proposal part | Id | Teaching-flow steps that deliver it |
|---|---|---|
| Real-world example | `x.y.1` | 1 Problem |
| Simple explanation | `x.y.2` | 2 Guided demonstration, 3 Live result |
| Technical explanation | `x.y.3` | 4 Mistake and improvement, 5 Try together (with the real numbers visible) |
| Hands-on activity | `x.y.4` | 6 Independent activity |
| Quiz | `x.Q` | 7 Quiz |

The seven steps, in order:

1. **Problem:** a relatable situation and a question.
2. **Guided demonstration:** characters do the task on the stage, narrated, and the student watches and predicts.
3. **Live result:** the real model's answer appears. It may be wrong.
4. **Mistake and improvement:** the lesson explains why, and improves it with the student.
5. **Try together:** the student does the same thing with guidance.
6. **Independent activity:** the student does it alone, with a changed input ("what if?").
7. **Quiz.**

The full design of the experience is in `interaction-design.md`.

## Assessment

There are three assessment levels: **topic** (a few questions inside a lesson), **lesson** (at the end of each lesson) and **chapter** (at the end of each chapter). The proposal fixes the chapter quiz and the 70% pass mark. How the three levels combine, what gates progress, the retry limit and the Medium/High/Final difficulty tags are decision D7. Decided by Majid on 2026-11-21: lesson quizzes are practice and tracked, only the chapter quiz gates the next chapter at 70%, retries are unlimited and the questions are reshuffled. The Medium/High/Final tags stay open.

## Continuity for authored lessons

Lesson 1.1 introduces learning from examples through a familiar classroom story and computed recognition. Lesson 1.2 refers back to that idea, then uses a different traffic-junction scenario to contrast explicit rules and learned patterns. Its final explanation prepares the question for Chapter 2: what data and labels does a model need? New lessons should state prerequisites, a concrete outcome and a bridge to the next available lesson. Upcoming content remains visibly unavailable until implemented.

Scene experiments are learning controls. Independent activities, lesson practice and chapter assessment remain distinct interfaces with explicit handoffs. Mixed assessments should progress from Easy through Medium to Hard and use rubrics appropriate to each task. Chapter retry and unlock policy is recorded in the current product rule update; older unlimited-retry wording above requires reconciliation during chapter-assessment integration.
