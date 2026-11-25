# Scene content plan — all 27 lessons

Status: working content plan, authorized for drafting by Majid on 26 November 2026. This is not a finalized lesson or an approved shared widget contract.
Owner: Majid, scene and quiz only. Implementation proceeds one lesson at a time on build/cleanup-01, PR #18.
Baseline: docs/requirements/LearnAI-SRDS.pdf. Order: docs/chapter-plan.md. Concept names below are existing IDs from contracts/concepts.json.

## Delivery rules shared by every lesson

The audience is Class 9–10 beginners, including a class of 100 students working at different speeds. Instructions address one student; progress must not depend on classroom-wide simultaneous actions. Each lesson opens with a concrete problem, introduces the simple idea, reveals one technical step at a time and ends with an activity handoff. Each segment has replayable narration, concise captions and a clear next action. The stage does not mirror with Urdu controls.

The English and Urdu sentences below are original anchor narration, not the complete recording script. Each lesson SPEC must expand them into the complete segment-by-segment script before implementation. Terms are defined before their first use. Roman Urdu may support captions/help; Urdu interface text uses Urdu script. English chapter assessment wording follows the locked baseline. Do not generate a new voice or overwrite existing approved recordings without recording its source and review status.

Every scene contains a state-driven illustration and character actions (teacher explains, Robo inspects or tests). Guided changes and student changes use the same calculation/action entry point. Calculated values use runtime placeholders in narration; the script never supplies a prediction, accuracy or loss. A schematic illustration is labelled as such and is not presented as photographic recognition or a trained model.

All lessons require an English and Urdu transcript, keyed strings, scene JSON, a lesson practice bank, assets and voice provenance. Practice uses scenario interpretation, ordering, matching/classification with keyboard equivalents and reasoned questions, arranged from easy to harder. Each wrong response has a specific explanation. Chapter banks cover all chapter concepts and the locked attempt/replacement rules. Practice never changes unlock state.

### Activity interface boundary

Every lesson passes `{lang, initialState, config}` and receives `onChange(state)` / `onComplete({score, attempts, details, outcomeId?})`, validated against the existing schemas. The handoff descriptions below are requested capabilities, **not registered widget names or approved outcome IDs**. Exact provider names, config schemas and outcome IDs remain pending shared confirmation on PR #18. Scene completion must not fabricate an activity result. When unavailable, show a keyed unavailable-provider message and retain the scene state; do not implement a replacement Khuzaima activity. Stub-dependent whole lessons remain non-finalized.

## Chapter 1 — What is AI?

### 1.1 What is AI?
- Idea: a recogniser can use labelled examples; a different appearance need not mean a different object. Some AI systems learn patterns for a limited task. Avoid claiming that every AI system learns in the same way as a person.
- Introduces: `ai`, `learned_program`, `narrow_ai`. Builds on: none. Explain examples and names informally; formal `label`/`dataset` definitions come in Chapter 2.
- Example → simple → technical → handoff: Ali meets an unfamiliar USB drive; sees different USB designs; Robo compares supplied measurements; the student predicts what a changed example will do.
- EN anchor: “These objects look different, but both store files. Robo needs useful examples to recognise a new design.”
- UR anchor: “یہ چیزیں الگ دکھائی دیتی ہیں، لیکن دونوں میں فائلیں محفوظ ہوتی ہیں۔ نئی شکل پہچاننے کے لیے روبو کو مناسب مثالیں چاہییں۔”
- Actions/assets: teacher points to the connector; Ali examines plastic and metal drives; Robo highlights compared measurements. Use the supplied brand, clean classroom, distinct objects and unobstructed faces.
- Computation: existing nearest-example comparison, explicit unknown case, real pixel/word/book/calculation extensions clearly distinguished from the main classifier. Explain each extension before changing the scene; avoid a rapid unexplained list.
- Practice: distinguish appearance from purpose; predict effects of missing examples and wrong names; choose evidence to improve recognition. Handoff: object-example recogniser state and supplied measurements; pending provider IDs.
- Internet: none. Existing Urdu voice provenance must be preserved; natural voice quality remains a review item.

### 1.2 AI vs ordinary software
- Introduces: `rule_based_program`. Builds on: `ai`, `learned_program`, `narrow_ai`.
- Scenario: school-junction controller. A fixed timer follows written instructions. A learned camera classifier estimates queue category from labelled simplified thumbnails; a controller still applies explicit safety rules. No spam or repeated human-learning story.
- Sequence: watch a quiet junction; write a timer instruction; change arrivals; inspect labelled thumbnails; compute class means; compare a new thumbnail; inspect a wrong label; discuss limits and other applications; handoff.
- EN: “A written rule tells a program what to do. A learned pattern comes from examples. One application can use both.”
- UR: “لکھا ہوا اصول پروگرام کو کام کرنے کی ہدایت دیتا ہے۔ سیکھا ہوا انداز مثالوں سے بنتا ہے۔ ایک ہی ایپ دونوں استعمال کر سکتی ہے۔”
- Actions/assets: teacher reveals rule cards, Robo scans schematic queue tiles, vehicles move on the narration clock; compare identical arrivals side by side.
- Computation: current nearest-mean classifier and deterministic vehicle simulation. Queue/exit counts are computed. Do not imply a classroom controller is suitable for real road safety.
- Practice: trace a timer, sort rule/learned components, order training/prediction steps, explain a changed-label result. Handoff: identical arrival seed, rule settings and training thumbnails; provider IDs pending.
- Internet: none. English recording exists; missing reviewed Urdu narration remains explicit.

## Chapter 2 — Data, the fuel of AI

### 2.1 Types of data
- Introduces: `data`, `data_type`. Builds on: `ai`, `learned_program`.
- Scenario/sequence: school science fair; read its invitation; inspect poster pixels; inspect a recorded announcement; count visitors in a table; choose evidence for a question; handoff.
- EN: “Data is information we can record. A message, picture, recording and list can describe the same event in different ways.”
- UR: “ڈیٹا ایسی معلومات ہے جسے ہم محفوظ کر سکتے ہیں۔ پیغام، تصویر، آواز اور فہرست ایک ہی تقریب کے بارے میں الگ طرح کی معلومات دے سکتے ہیں۔”
- Actions/assets: teacher opens one source card at a time; Robo highlights a word, a pixel, an audio sample and a table cell. No photographic sound-recognition claim.
- Computation: characters, pixel-grid size, sample count and table totals from actual input. Explain units before multiplication. Practice: source/task matching, units, mixed table columns and changed-input reasoning.
- Handoff: text, grid dimensions, audio duration/rate, attendance rows; data-format explorer pending. Internet: none.

### 2.2 Labels and datasets
- Introduces: `feature`, `label`, `dataset`. Builds on: `data`, `data_type`, `learned_program`.
- Scenario/sequence: school recycling station; measure bottle/can properties; add the correct name; assemble records; compare a new item; inspect an incorrect name; handoff.
- EN: “A feature describes an example. A label gives its known answer. A dataset collects examples in an organised form.”
- UR: “خصوصیت کسی مثال کے بارے میں معلومات دیتی ہے۔ لیبل اس کا معلوم جواب بتاتا ہے۔ ڈیٹا سیٹ مثالوں کا منظم مجموعہ ہوتا ہے۔”
- Actions/assets: separate feature columns from the answer column; Robo measures first and reveals the reference name later. Use a labelled schematic, not an unsupported image model.
- Computation: nearest-example distances from numeric feature values; demonstrate scale with defined units. Practice: assign roles, spot label leakage, order data preparation and explain a wrong label.
- Handoff: stable record IDs, feature units, example rows and labels; table/label editor pending. Internet: none.

### 2.3 Data quality and bias
- Introduces: `data_quality`, `sampling_bias`. Builds on: `dataset`, `feature`, `label`.
- Scenario/sequence: decide where the school garden needs shade; inspect missing readings, duplicates and wrong entries separately; compare sampling across garden areas; test on reserved observations; handoff.
- EN: “Many readings from one corner do not describe the whole garden. Check which places your examples leave out.”
- UR: “باغ کے ایک کونے کی بہت سی پیمائشیں پورے باغ کی نمائندگی نہیں کرتیں۔ دیکھیں کہ آپ کی مثالوں میں کون سی جگہیں شامل نہیں ہیں۔”
- Actions/assets: highlight sampled map cells and missing table entries; Robo compares areas without hiding the sample counts.
- Computation: clean-row counts, means and group errors from the same actual records. Practice: identify missing/duplicate/wrong records, choose broader sampling and distinguish more data from better coverage.
- Handoff: editable observations and group IDs; quality/bias explorer pending. Internet: none.

## Chapter 3 — How machines learn

### 3.1 Learning from examples
- Introduces: `model`, `training`, `prediction`, `supervised_learning`. Builds on: `dataset`, `feature`, `label`, `learned_program`.
- Scenario/sequence: a school sports store sorts practice balls by measured diameter and mass. First inspect known examples, then fit a simple decision boundary, then predict an unseen measurement, then inspect an error.
- EN: “Training uses examples with known answers to adjust a model. Prediction uses the trained model on a new example.”
- UR: “تربیت میں معلوم جواب والی مثالوں سے ماڈل کو بہتر کیا جاتا ہے۔ پیش گوئی میں یہی ماڈل نئی مثال کا جواب دیتا ہے۔”
- Actions/assets: Robo receives measurement cards; teacher separates training and new-example trays; a line moves only when the calculation changes its weights.
- Computation: deterministic small perceptron with normalized inputs, explicit label mapping, bounded epochs and reference comparison. Never use drawn ball colour as an undeclared feature.
- Practice: distinguish training/prediction, identify inputs/answers, trace one update, interpret a mistaken prediction. Handoff: labelled points, normalization, seed and fitted parameters; scatter provider pending. Internet: none.

### 3.2 Training vs testing data
- Introduces: `train_test_split`, `generalization`. Builds on: `model`, `training`, `prediction`, `supervised_learning`, `dataset`.
- Scenario/sequence: continue the sports-store dataset; reserve sealed cards before fitting; train on the visible tray; open the test tray once; compare familiar and new cases; handoff.
- EN: “A fair test uses examples the model did not train on. Reusing the answers during training would spoil that test.”
- UR: “منصفانہ جانچ میں وہ مثالیں آتی ہیں جن پر ماڈل کی تربیت نہیں ہوئی۔ تربیت کے دوران ان کے جواب استعمال کرنے سے جانچ معتبر نہیں رہتی۔”
- Actions/assets: sealed test tray, disjoint record IDs and reproducible split illustration. Introduce held-out before using the word generalization.
- Computation: seeded disjoint split, classifier fitted only on training rows, predictions computed separately. Do not label a split change a model improvement without measuring it.
- Practice: detect leakage, order reserve/train/test steps, identify overlap and reason about unseen designs. Handoff: seed, split membership and frozen labels; split explorer pending. Internet: none.

### 3.3 Learning without labels
- Introduces: `unsupervised_learning`, `clustering`. Builds on: `feature`, `dataset`, `model`, `training`.
- Scenario/sequence: group library books by page count and illustration proportion without category names. Measure distances, assign groups, move their centres, repeat, and explain that a group number is not a true subject label.
- EN: “Clustering puts similar examples into groups without known answer labels. Someone must still interpret what each group means.”
- UR: “کلسٹرنگ میں معلوم جواب کے لیبل کے بغیر ملتی جلتی مثالیں گروپوں میں رکھی جاتی ہیں۔ ہر گروپ کا مطلب پھر بھی سمجھنا پڑتا ہے۔”
- Actions/assets: book cards, normalized scatter plot, centres and assignment trails; no invented book-subject accuracy.
- Computation: seeded k-means, deterministic tie handling, empty-cluster handling and reference comparison. Practice: distinguish clustering from classification, trace reassignment, explain a changed group count.
- Handoff: unlabeled features, k, seed and computed assignments; clustering provider pending. Internet: none.

## Chapter 4 — Training and evaluating models

### 4.1 Measuring accuracy
- Introduces: `accuracy`. Builds on: `prediction`, `train_test_split`, `generalization`, `label`.
- Scenario/sequence: inspect a fruit-packing camera's predictions against held-out reference labels. Count matches, divide by tested items, then introduce a mostly-one-class test set that exposes the limits of the overall percentage.
- EN: “Accuracy is the share of tested examples answered correctly. A high overall score can hide mistakes in a smaller group.”
- UR: “درستگی جانچی گئی مثالوں میں صحیح جوابوں کا حصہ ہے۔ مجموعی شرح اچھی ہو تب بھی چھوٹے گروپ میں غلطیاں چھپی ہو سکتی ہیں۔”
- Actions/assets: predicted/reference card pairs and a count bar; explain fraction before percent. Compute all counts and percentages, including empty-set handling without NaN.
- Practice: calculate from a real response grid, compare differently sized sets and choose additional checks. Handoff: reference/prediction records; metrics provider pending. Internet: none.

### 4.2 Reading errors
- Introduces: `error_types`, `confusion_matrix`. Builds on: `accuracy`, `prediction`, `label`.
- Scenario/sequence: the same fruit station accepts or rejects fruit. Compare rejecting a good fruit with accepting a damaged one. Place records into a four-cell table with explicit row/column labels, then inspect practical consequences.
- EN: “Two systems can have the same accuracy but make different mistakes. This table shows which answers were confused.”
- UR: “دو نظاموں کی درستگی برابر ہو سکتی ہے، لیکن ان کی غلطیاں الگ ہو سکتی ہیں۔ یہ جدول بتاتا ہے کہ کون سے جواب آپس میں مل گئے۔”
- Actions/assets: teacher points to actual condition before Robo reveals its prediction; each item moves into its computed cell. State positive means damaged before naming false positive/negative.
- Computation: matrix from actual records, class-specific counts and a conservation check that cell totals equal tested items. Practice: place cases, find the costly error, compare equal-accuracy systems.
- Handoff: same records and positive-label definition; confusion-matrix provider pending. Internet: none.

### 4.3 Overfitting and underfitting
- Introduces: `overfitting`, `underfitting`. Builds on: `training`, `model`, `train_test_split`, `generalization`, `accuracy`.
- Scenario/sequence: predict school-garden watering from weather measurements. Compare a too-simple model, a useful middle choice and one that follows training noise. Select complexity on validation data; keep the final test sealed.
- EN: “A model can miss a useful pattern, or follow the training examples too closely. Check separate data before trusting it.”
- UR: “ماڈل مفید انداز کو نظر انداز بھی کر سکتا ہے اور تربیتی مثالوں کی معمولی تبدیلیوں کے پیچھے بھی چل سکتا ہے۔ بھروسا کرنے سے پہلے الگ ڈیٹا پر جانچیں۔”
- Actions/assets: distinct training, validation and test markers; teacher reveals predictions and errors together. No curve or claimed best setting is painted from a predetermined result.
- Computation: bounded complexity family fitted to fixed training data; measured validation errors for selection; reserved test evaluated separately. Reference tests establish the actual implementation before lesson claims.
- Practice: interpret paired training/validation results, identify leakage and choose a justified next step. Handoff: partitions, candidate complexity and fitted model; complexity explorer pending. Internet: none.

## Chapter 5 — Neural networks

### 5.1 Neurons, layers and weights
- Introduces: `neuron`, `layer`, `weight`, `neural_network`. Builds on: `model`, `prediction`, `feature`.
- Scenario/sequence: use temperature and soil dryness to explore a small watering network; show one weighted input, sum, activation, then a layer. EN: “A weight changes how much one input affects a unit.” UR: “وزن یہ بدلتا ہے کہ ایک معلومات کا یونٹ پر کتنا اثر ہو۔”
- Actions/assets/computation: teacher traces one connection; Robo evaluates a real forward pass. Numeric node displays come from computed values, not decorative animation. Practice: trace inputs, compare a changed weight and explain a layer. Handoff: network topology, normalized inputs and weights; network provider pending. Internet: none.

### 5.2 How a network learns
- Introduces: `loss`, `epoch`. Builds on: `neural_network`, `weight`, `training`, `accuracy`.
- Sequence: compare output with known answer; define error/loss; make a small update; repeat a complete pass; inspect a measured curve. EN: “An epoch is one pass through the training examples.” UR: “ایپک تربیتی مثالوں پر ایک مکمل بار کام کرنے کو کہتے ہیں۔”
- Teacher reveals the target after the prediction; Robo updates actual parameters. Assets: update cards and measured loss graph. Practice: order updates, interpret loss, distinguish training progress from test proof. Handoff: data, learning rate, seed and computed epoch records; training monitor pending. Internet: none.

## Chapter 6 — How computers see

### 6.1 Images as numbers
- Introduces: `pixel`, `image_as_numbers`. Builds on: `data_type`, `feature`.
- Sequence: enlarge a school-badge image, reveal its grid, change brightness, then explain colour channels. EN: “A pixel stores a small part of an image as numbers.” UR: “پکسل تصویر کے ایک چھوٹے حصے کو اعداد کی شکل میں محفوظ کرتا ہے۔”
- Robo magnifies an actual image grid; calculate brightness/channel changes from edited cells. Practice: match cells and values, compute grid size and predict one edit. Handoff: image dimensions/channel data; pixel provider pending. Internet: none.

### 6.2 What a model sees
- Introduces: `filter`, `feature_detection`, `model_attention`. Builds on: `pixel`, `image_as_numbers`, `neural_network`, `weight`.
- Sequence: inspect a badge edge, apply a small numeric filter, compare regions; introduce a focus map as an explanation aid, not a human understanding claim. EN: “A filter combines nearby pixel values to reveal a pattern.” UR: “فلٹر پاس پاس کے پکسلز کی قدریں ملا کر کوئی انداز نمایاں کرتا ہے۔”
- Assets: numeric kernel and side-by-side outputs. Compute convolution; focus map requires an actual model and documented explanation method before release. Practice: trace a kernel and interpret limits. Handoff: pixels, kernel and model provenance; filter viewer pending. Internet: none.

## Chapter 7 — Build an image classifier (joint gate)

Planning below stays in plans/. Do not touch Chapter 7 content paths or start integration until the required joint test passes.

### 7.1 Prepare your dataset
- Introduces: `image_classification`, `dataset_preparation`. Builds on: `dataset`, `label`, `data_quality`, `sampling_bias`, `train_test_split`, `image_as_numbers`.
- Sequence: choose school-recycling image classes, use prepared samples or consent-appropriate imports, review labels/counts, reserve partitions. EN: “Each image needs a clear class and a place in the split.” UR: “ہر تصویر کی واضح قسم اور ڈیٹا کی تقسیم میں مقرر جگہ ہونی چاہیے۔”
- Assets: licensed sample images; no student faces. Counts/splits must derive from distinct real files. Practice: duplicates, coverage and partition leakage. Handoff: Dataset Builder manifest and image references pending joint contract. Internet: none.

### 7.2 Train from scratch
- Introduces: `training_from_scratch`. Builds on: `image_classification`, `dataset_preparation`, `neural_network`, `epoch`, `loss`.
- Sequence: inspect initial weights, start CPU training, plot actual epoch messages, save a run. EN: “This model starts without previously learned image weights.” UR: “یہ ماڈل تصویر سے متعلق پہلے سے سیکھے ہوئے وزن کے بغیر شروع ہوتا ہے۔”
- Teacher sets a bounded job; Robo displays actual service progress/errors. Practice: interpret curves and training settings. Handoff: agreed dataset reference/training job and saved model; service/provider contract pending. Internet: none.

### 7.3 Fine-tune a pre-trained model
- Introduces: `transfer_learning`, `fine_tuning`. Builds on: `training_from_scratch`, `neural_network`, `dataset_preparation`.
- Sequence: explain prior training, load bundled licensed weights, adapt selected parameters, compare on the same reserved records. EN: “We reuse earlier learning, then adapt it for this task.” UR: “ہم پہلے کی تربیت سے فائدہ لے کر ماڈل کو اس کام کے مطابق بناتے ہیں۔”
- Assets: model licence/provenance and architecture illustration. No speed/accuracy advantage claimed before measurement. Practice: choose what is reused and compare fair evidence. Handoff: model ID, permitted parameters and dataset reference pending. Internet: none; weights bundled.

### 7.4 Test and improve
- Introduces: `evaluation_on_new_data`. Builds on: `image_classification`, `accuracy`, `confusion_matrix`, `overfitting`, `fine_tuning`.
- Sequence: test held-out images, inspect wrong cases, improve training data, create a new run and reserve a fresh final evaluation where necessary. EN: “An improvement needs evidence from examples kept out of training.” UR: “بہتری کے لیے ایسی مثالوں پر ثبوت چاہیے جو تربیت میں شامل نہ تھیں۔”
- Compute all predictions and confidence from the saved model; explain confidence is not certainty. Practice: interpret errors and choose justified repairs. Handoff: model/run IDs and evaluation records pending. Internet: none.

## Chapter 8 — Language AI and chatbots

### 8.1 How text models work
- Introduces: `token`, `text_as_numbers`, `next_word_prediction`. Builds on: `data_type`, `prediction`, `model`.
- Sequence: split a library announcement into pieces, map pieces to IDs, compute next-piece probabilities in a small trained example model. EN: “A token is a piece of text the model works with.” UR: “ٹوکن متن کا وہ حصہ ہے جس پر ماڈل کام کرتا ہے۔”
- Teacher separates IDs from meanings; Robo shows computed counts/probabilities. Practice: tokenize, compare context and explain that plausible continuation is not truth. Handoff: text, token map and model state; text explorer pending. Internet: none by default.

### 8.2 How a chatbot responds
- Introduces: `intent`, `retrieval`, `hallucination`. Builds on: `token`, `next_word_prediction`, `prediction`.
- Sequence: ask a library-hours question, retrieve a matching source, compare a supported answer with an unsupported one, ask for clarification. EN: “A fluent answer can still be wrong. Check what supports it.” UR: “روانی سے دیا گیا جواب بھی غلط ہو سکتا ہے۔ دیکھیں کہ اس کی بنیاد کیا ہے۔”
- Computation: actual retrieval ranking over supplied material; distinguish retrieval from generation. Practice: source matching, ambiguity and unsupported claims. Handoff: curated documents/query/source references; chatbot provider pending, no engine implementation by Majid. Internet: optional demonstration only with explicit approval and no student data.

## Chapter 9 — Generative AI and prompt engineering

### 9.1 How generative AI works
- Introduces: `generative_model`. Builds on: `next_word_prediction`, `model`, `training`, `hallucination`.
- Sequence: sample alternative school-event lines from a small learned text model; show seeded variation and factual checking. EN: “A generator creates an output from learned patterns; it does not guarantee facts.” UR: “جنریٹر سیکھے ہوئے انداز سے نیا جواب بناتا ہے؛ اس سے حقائق کی ضمانت نہیں ملتی۔”
- Assets: output alternatives and source-check cards. Practice: compare generation/classification and variation/truth. Handoff: model, prompt and seed pending. Internet: none for the core example.

### 9.2 Prompt engineering
- Introduces: `prompt`, `context`, `prompt_iteration`. Builds on: `generative_model`, `hallucination`.
- Sequence: improve a school-exhibition poster request by adding audience, purpose, format and constraints; compare one change at a time. EN: “A prompt tells the tool the task and useful context.” UR: “پرامپٹ ٹول کو کام اور ضروری پس منظر بتاتا ہے۔”
- Clearly distinguish a rubric check from generated output. Practice: order revisions, remove private details and assess whether a result meets the brief. Handoff: prompt revisions and explicit evaluation rubric; workshop provider pending. Internet: optional approved tool use.

### 9.3 Text and image generation
- Introduces: `image_generation`. Builds on: `prompt`, `context`, `prompt_iteration`, `generative_model`.
- Sequence: develop an exhibition invitation and illustration, inspect defects, revise and record provenance. EN: “Check the result against the task before using or sharing it.” UR: “استعمال یا شیئر کرنے سے پہلے نتیجے کو کام کی ضرورت کے مطابق جانچیں۔”
- External generation must be an explicitly labelled online tool path; a local saved example is not represented as a fresh generation. Practice: choose revisions, identify unsupported claims and document sources. Handoff: prompt/output/provenance records pending. Internet: required for specified online generation, with clear unavailable message and offline analysis path.

## Chapter 10 — Responsible AI

### 10.1 Bias and fairness
- Introduces: `fairness`, `ai_bias`. Builds on: `sampling_bias`, `data_quality`, `accuracy`, `confusion_matrix`.
- Sequence: revisit garden sampling and compare group errors; improve coverage and retest without promising one metric proves fairness. EN: “Check who or what the examples leave out and where mistakes occur.” UR: “دیکھیں کہ مثالوں میں کون شامل نہیں اور غلطیاں کہاں ہوتی ہیں۔”
- Reuse an actual earlier model with matched evaluation conditions. Practice: group evidence, sampling changes and limits. Handoff: grouped predictions/reference records; fairness provider pending. Internet: none.

### 10.2 Privacy and safety
- Introduces: `privacy`, `personal_data`. Builds on: `data`, `dataset`, `prompt`.
- Sequence: prepare a school project request; identify names/faces/IDs; remove unnecessary details; choose consent-appropriate sample material. EN: “Share only the information needed for the task.” UR: “صرف وہ معلومات شیئر کریں جو کام کے لیے ضروری ہوں۔”
- Use fictional records; never submit actual student information to an external service. Practice: classify sensitive details and rewrite a safe request. Handoff: fictional choices and reason codes pending. Internet: none.

### 10.3 Misinformation and fake media
- Introduces: `misinformation`, `deepfake`, `verification`. Builds on: `hallucination`, `generative_model`, `image_generation`, `privacy`.
- Sequence: inspect a fictional announcement, find its source/date, seek independent confirmation and explain uncertainty. EN: “A convincing image is not enough evidence. Check its source and context.” UR: “قائل کرنے والی تصویر کافی ثبوت نہیں۔ اس کا ماخذ اور پس منظر بھی جانچیں۔”
- Clearly label constructed examples; do not pretend a visual clue proves a fake. Practice: evidence ordering, source comparison and responsible sharing. Handoff: evidence cards and stated confidence/reasons pending. Internet: none for bundled sources; optional live checking explicitly marked.

## Supplementary explanation and final project connection

Selected lessons may include short optional explanatory videos with captions, source/licence and playback controls; these supplement live scenes. No whole lesson is replaced by a prerecorded video. Candidate topics: imaging capture (6.1), preparing image folders (7.1), safe online-tool workflow (9.3), and GitHub/file submission in the tools guide. Assets must be reviewed before listing them as available.

After Chapter 10 the Final Project Workspace remains Khuzaima's module. Majid's tools guide supplies original instructions for text/image/video tools, checking outputs and GitHub submissions. Do not build project storage, milestones or the assessment workspace in this task.

## Reading-level research log

26 November 2026, before chapter-specific drafting: searched official Class IX/X computer-science sources. STBB's IX/X catalogues and Class X Computer Science 2025–26 book entry were accessible. NBF Grade 9 and NCERT IX PDF requests timed out through the browsing fetch; STBB X PDF exceeded that fetcher's size limit. Catalogue discovery alone is not a textbook reading-level review. Retrieve/read sample pages before claiming each chapter's calibration complete. Sources: https://portal.stbb.edu.pk/ebooks/class.php?id=10 ; https://portal.stbb.edu.pk/ebooks/book.php?id=204 ; https://www.nbf.org.pk/sites/default/files/Computer%20Grade%209-1.pdf . Do not copy narration or exercises from these books.

Subsequent local fetch of NBF Grade 9 succeeded (167 pages). Visually read physical page 10 / printed page 7: an introductory explanation uses hardware/software, information and arithmetic with concrete counting-device illustrations. For LearnAI, introduce technical terms with a visible example, shorten the longer textbook-style sentences and avoid assuming programming knowledge. This observation calibrates vocabulary; no textbook wording or image is included in the app. Grade 10 sample review remains pending.

STBB Grade 10 local fetch also succeeded. Visually read physical page 10 / printed page 6: step lists connect a familiar everyday task to the idea of an algorithm, and arithmetic examples include average and percentage. For Chapter 1's distinction, explain written instructions through visible actions rather than code; do not assume the student already understands a model, label or training. The sample is reading-level evidence only; no wording or images are copied. PDF rendering reported font/form metadata warnings, but the inspected sample rendered legibly.
