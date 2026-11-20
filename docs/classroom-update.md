# Live classroom update - 20 November 2026

## Current renderer - latest user correction

The user rejected visible cut-and-paste arm joints and requested the entire teacher image remain intact. The current teacher is ONE uncropped Phaser image with whole-image sway and small breathing movement. There are no separately rendered head, body or arm pieces in the current classroom teacher. The live model and board continue to work. Mangoes animate from the table to computed graph coordinates, but a natural hand pickup is NOT implemented in this whole-image version. The earlier pickup rig described below is superseded and retained only as development history; it must not be presented as current behavior. The browser regression checks that the teacher has exactly one rendered layer.

The user's new references replace the flat cartoon style for this classroom view. The existing mandi dataset and real perceptron remain the teaching experiment. The user's original photos and MP4 files are retained under `content/reference/classroom/`; the MP4s are reference material, not the lesson or a substitute for computation.

## Implemented

- Latest user direction: one full-body teacher based on the original female reference, staged on the floor behind the foreground workbench. Head, body and a separately rendered reaching arm animate using the scene clock; pause freezes motion and model progression. The earlier student artwork is retained as source material but is no longer displayed in the scene.
- The teacher approaches each mango, reaches its current position, attaches it to a tracked hand position, carries it to the actual feature coordinates and releases it as a data point. The mango and hand use the same world coordinates during carrying. After placing the examples, the teacher returns beside the board before training begins. This is 2D puppet kinematics, not realistic articulated 3D anatomy or finger grasping.
- A realistic classroom backdrop with subtle continuous camera drift. The graph is drawn on top by Phaser, with actual weights and data, not baked into the backdrop.
- Explain, watch and laboratory stages; a prediction before the experiment; local optional spoken explanation; an actual mistake-history plot; and a recorded baseline for comparison after student edits.
- Projector full screen, bilingual instructions and direct display of the actual training example, prediction, error and updated weights.
- Student edits made while paused redraw the boundary immediately. Automatic learning and student experiments share the same worker API.

## Limits and pending work

This is an animated 2D photographic puppet. It does not provide fully rigged 3D movement, natural video-level facial performance or lip-sync. The head retains its source facial appearance. Recorded synchronized Urdu/English narration and richer facial rigs remain pending; optional narration currently requires an installed local system voice. Missing voices display a clear message and the complete written explanation. No runtime network service is required. The user selected an Instagram voice reference, but the remote fetch was throttled and its audio has not been inspected or integrated.

The original torso reference was extended into a full-body teacher cutout, with the original appearance used as the identity reference. It is a generated derivative, not an unchanged full-body photograph. Her feet are placed on the floor plane and the table occludes the lower body. The backdrop is an engine-moved image, not simulated physical geometry. These limits must not be described as completed cinematic animation.

## Asset production

Built-in image generation produced `puppet-atlas.png` and `lab-room.png`. The atlas was divided into equal cells, trimmed to alpha bounds and loaded as individual parts. Original alpha was preserved. Original reference photographs remain unchanged; small portrait derivatives reduce interface loading cost.

Puppet prompt: Create a production game puppet atlas based on the supplied teacher and student identities, photorealistic cutouts, transparent background, two rows by four equal columns. Teacher on top, student below; isolated head, torso, left arm and pointing right arm in each row. Keep matching glasses, hair, white lab coat and teal top for teacher, blue hoodie and pale blue polo for student. No text or background.

Room prompt: Photorealistic empty Pakistani secondary school AI computer lab, warm daylight, wide front-facing composition, large blank dark teal board in the center, computers and shelves at the edges, wooden lab workbench foreground, no people, no writing or diagrams. The software draws the live graph on the board.

## Verification

ESLint, 22 unit tests and a production build passed during development. Three production browser tests passed on installed Chrome: animated parts and paused poses; teacher-to-lab transition with actual changed prediction; retraining, Urdu and mobile layout; bundled assets with no external HTTP requests. A sampled 600-frame run measured approximately 60.02 fps and 16.9 ms p95 frame time on this development machine. Final small label and projector changes are checked again before delivery. Target lab hardware and remote CI remain unverified.
