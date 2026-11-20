# Pending handoffs — first batch

```text
HANDOFF H-006 | Chapter 3 narration | Priority: high
Tool: HeyGen voice generation or matching narration recording workflow
What: Complete Roman Urdu topic narration using the supplied voice reference
Attach: content/reference/voice/teacher-reference.aac
Prompt (copy exactly):
  Use the supplied recording as the requested voice reference. Read the seven
  sections in docs/roman-urdu-narration.txt clearly, warmly and at classroom
  pace. Preserve Roman Urdu meaning and mathematical terms. Generate one
  recording per section. Do not read placeholder variables as fixed answers.
  Live training narration must be generated from the real runtime event:
  prediction, target label, error, old/new weights and current mistakes.
  Never invent or hardcode these values in a prerecorded lesson.
Output: Seven section MP3s plus a confirmed method for dynamic spoken updates
File name: H-006_roman_urdu_voice_pack.zip
Put in: content/_inbox/
Check before sending: same requested voice, clear Urdu pronunciation,
  exact section text, correct filenames in roman-urdu-manifest.json
```

H-006 status: HeyGen connected. After the user delegated natural voice selection,
Priti - Composed & Direct was selected from the ACTIVE public catalog. One
143.3-second synthesis and 30 aligned clips are prepared under the mango
activity narration folder. The uploaded reference was not cloned or sent to
HeyGen. Section narration and event-selected correct/wrong speech are now integrated.
Exact arbitrary numeric speech is still unfinished under `experiments/audio/`.
The original AAC is retained, with M4A and browser-compatible MP3 derivatives.
Generated pronunciation has not been independently auditioned.

Classroom update (20 November 2026): the user supplied realistic teacher/student references, overriding the cartoon style for the classroom view, then requested only one teacher standing on the floor behind the table. The latest scene uses one reference-derived full-body teacher, animated head/body and a foreground workbench mask. The student and earlier separate-arm layout are retained as source assets but are not displayed in this scene. Original H-001 through H-004 remain relevant to the earlier mandi art direction. Recorded narration, natural gestures and facial performance remain pending.

Voice reference supplied by user: https://www.instagram.com/p/DbstrjTM8pj/
The web fetch was throttled; the clip has not been heard or integrated. Request the user-supplied audio/video file to inspect the voice before preparing matching lesson narration. A voice reference is not a recording of the lesson script.

```text
HANDOFF H-005 | Classroom | Priority: high
Tool: Character rigging / animation editor and local voice recording
What: Realistic teacher and student facial rigs plus English/Urdu narration
Attach: content/reference/classroom/teacher.jpg, student.jpg, puppet-atlas.png
Prompt (copy exactly):
  Preserve the supplied teacher and student identity and realistic classroom
  appearance. Provide separable animation states for idle, explaining,
  pointing, thinking and listening; include blinking and named mouth shapes.
  Do not bake model outcomes, graphs or experiment answers into animation.
Output: Runtime-ready sprite atlas with frame/pivot JSON and separate narration
File name: H-005_classroom_rigs.zip
Put in: content/_inbox/
Check before sending: smooth animation, consistent faces, transparency,
  exact frame dimensions and pivots, narration text matching lesson dialogue
```

These requests are pending. Temporary local SVGs allow development to continue. Include the handoff ID in an accompanying note when dropping an asset in `content/_inbox/`. Native Urdu review and lab-PC verification are also pending.

```text
HANDOFF H-001 | Chapter 3 | Priority: high
Tool: ChatGPT (GPT Image), Gemini, or Leonardo — Majid's account
What: Robo master character and six expressions on one sheet
Attach: content/reference/robo_master.svg
Prompt (copy exactly):
  STYLE LOCK - LearnAI
  flat 2D vector cartoon, soft pastel colors, clean thick dark outlines,
  rounded friendly shapes, children's educational game style,
  Pakistani setting and people, warm lighting, no text, no watermark
  Same small friendly robot as the attached reference. Teal body, cream face,
  rounded dark eyes, mango-yellow antenna tip. One full-body front-view master
  and six equal face expressions: normal, happy, confused, thinking, surprised,
  embarrassed. Clearly separated regions on one transparent sheet. No labels.
Output: 1 transparent PNG, at least 4096 px wide
File name: H-001_robo_master_sheet.png
Put in: content/_inbox/
Check before sending: same colors as reference, thick dark outline, no text,
  true transparency, no clipped parts, consistent character across expressions
```

```text
HANDOFF H-002 | Chapter 3 | Priority: high
Tool: ChatGPT (GPT Image), Gemini, or Leonardo — Majid's account
What: Ali master character and six expressions on one sheet
Attach: content/reference/ali_master.svg
Prompt (copy exactly):
  STYLE LOCK - LearnAI
  flat 2D vector cartoon, soft pastel colors, clean thick dark outlines,
  rounded friendly shapes, children's educational game style,
  Pakistani setting and people, warm lighting, no text, no watermark
  Same Pakistani schoolboy Ali as attached: age 14, teal school shirt,
  dark trousers, short dark hair. Full-body front-view master and six equal
  expressions: normal, happy, confused, thinking, surprised, embarrassed.
  Clearly separated regions on one transparent sheet. No labels.
Output: 1 transparent PNG, at least 4096 px wide
File name: H-002_ali_master_sheet.png
Put in: content/_inbox/
Check before sending: same colors as master, thick dark outline, no text,
  true transparency, consistent clothes and face, no clipped parts
```

```text
HANDOFF H-003 | Chapter 3 | Priority: high
Tool: ChatGPT (GPT Image), Gemini, or Leonardo — Majid's account
What: Abbu master character and six expressions on one sheet
Attach: content/reference/abbu_master.svg
Prompt (copy exactly):
  STYLE LOCK - LearnAI
  flat 2D vector cartoon, soft pastel colors, clean thick dark outlines,
  rounded friendly shapes, children's educational game style,
  Pakistani setting and people, warm lighting, no text, no watermark
  Same kind Pakistani father and mango vendor as attached. Cream shalwar
  kameez, dark waistcoat, short beard. Full-body front-view master and six
  equal expressions: normal, happy, confused, thinking, surprised, embarrassed.
  Clearly separated regions on one transparent sheet. No labels.
Output: 1 transparent PNG, at least 4096 px wide
File name: H-003_abbu_master_sheet.png
Put in: content/_inbox/
Check before sending: same colors as master, thick dark outline, no text,
  true transparency, consistent clothes and face, no clipped parts
```

```text
HANDOFF H-004 | Chapter 3 | Priority: high
Tool: ChatGPT (GPT Image), Gemini, or Leonardo — Majid's account
What: Mandi background pack with 3 aligned parallax layers
Attach: content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/images/mandi_middle.svg
Prompt (copy exactly):
  STYLE LOCK - LearnAI
  flat 2D vector cartoon, soft pastel colors, clean thick dark outlines,
  rounded friendly shapes, children's educational game style,
  Pakistani setting and people, warm lighting, no text, no watermark
  Pakistani morning mango market, wide view, empty central teaching space.
  Deliver three registered 1920x1080 layers: sky with warm morning clouds;
  middle with mango stalls and pastel shop facades on transparent background;
  front with corner crates and mangoes on transparent background. All layers
  share exactly the same perspective and canvas alignment. No people or text.
Output: 3 PNG files, each 1920x1080, zipped together
File name: H-004_mandi_layers.zip (mandi_sky.png, mandi_middle.png, mandi_front.png)
Put in: content/_inbox/
Check before sending: 3 aligned layers, middle/front transparent, open center,
  consistent palette, thick outlines, no text or watermark
```

## Later production requirements

- Native Urdu reviewer: verify the Chapter 3 Urdu dialogue and UI translations.
- Recorded narration: pending Month 2–3 voice batch; Month 1 uses text dialogue and has no missing declared audio files.
- Majid: run the performance check on the target Intel i3, 4 GB RAM, Windows 10 lab PC.
