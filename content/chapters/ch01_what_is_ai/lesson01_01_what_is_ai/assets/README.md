# Classroom asset

classroom-natural.png is an original authored environment background. It is
bundled for offline rendering. No people, lesson objects, AI results or text
are baked into it. Blank board, natural light, courtyard, furniture and material
depth provide the environment; the reusable stage draws live actors, table,
props, covers and computed board content above it.

The stage receives the image URL through its optional backgroundUrl prop; it
never imports lesson content. Existing vector environment remains the fallback.
The image does not make the live cast photorealistic; they remain rigged SVG.
