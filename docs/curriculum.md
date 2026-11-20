# Curriculum plan

Status: agreed planning direction; not a list of completed lessons. Ten chapters contain **27 planned lessons**, including the subsequently added Lesson 3.3.

| Chapter | Title | Lessons |
|---|---|---|
| 1 | What is AI? | 1.1 AI around us; 1.2 AI versus ordinary software |
| 2 | Data: the fuel of AI | 2.1 Types of data; 2.2 Labels and datasets; 2.3 Data quality and bias |
| 3 | How machines learn | 3.1 Learning from examples; 3.2 Training versus testing data; 3.3 Learning without labels |
| 4 | Training and evaluating models | 4.1 Measuring accuracy; 4.2 Reading errors; 4.3 Overfitting and underfitting |
| 5 | Neural networks | 5.1 Neurons, layers and weights; 5.2 How a network learns |
| 6 | How computers see | 6.1 Images as numbers; 6.2 What a model sees |
| 7 | Build an image classifier | 7.1 Prepare your dataset; 7.2 Train from scratch; 7.3 Fine-tune a pre-trained model; 7.4 Test and improve |
| 8 | Language AI and chatbots | 8.1 How text models work; 8.2 How a chatbot responds |
| 9 | Generative AI and prompt engineering | 9.1 How generative AI works; 9.2 Prompt engineering; 9.3 Text and image generation |
| 10 | Responsible AI | 10.1 Bias and fairness; 10.2 Privacy and safety; 10.3 Misinformation and fake media |

## Current progress

- **3.1: partial prototype only.** Supervised learning means examples come with answers. Spam SMS is the intended main lesson. The implemented mango/perceptron activity is an exploratory prototype for the same principle; it is not a finished Spam SMS lesson.
- **3.2: planned.** A prediction button is not sufficient evidence that the full training-versus-testing-data lesson is implemented.
- **3.3: planned.** Unsupervised learning must find groups without labels. No unsupervised model is implemented yet.
- Other lessons: planned. The next development phase will build and validate lessons one by one after agreeing the teaching and visual approach.

## Teaching flow

Problem and question -> student prediction -> guided character demonstration -> actual model result -> explain what happened and why -> improve together -> student experiment -> independent activity -> quiz.

Characters should execute visible tasks smoothly. The current intact-image teacher is a prototype, not the final human-like task animation system. Explanations, predictions, errors and improvements must remain connected to real computation.

## Assessment

There will be a quiz at the end of **every topic, every lesson and every chapter**. These are three separate assessment levels. The existing activity quiz is draft content, not a completed implementation of this full assessment system. Quiz gating and scoring rules will be agreed before implementation; the current project rule specifies a 70% lesson gate.

## Final Project Workspace

This is the students' final exam project after Chapter 10. It is **not a chapter**, has **no lessons and no quiz**, and is assessed as a project.

## Repository convention

`content/chapters/chNN_chapter_name/lessonNN_MM_lesson_name/activities/activity_name/`

Each activity keeps its script, scene JSON, translations, art, audio and draft assessment together. Reusable engines, models and UI stay in `frontend/src`; Python services remain in `backend`. Planned lessons contain an explicit planning README, never a fake working implementation.
