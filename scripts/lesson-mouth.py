"""Build local 25 Hz speech envelopes from the bundled lessons."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

root = Path(__file__).resolve().parents[1]
levels = {}

def measure(key, path, start=0, end=None):
    with sf.SoundFile(path) as src:
        rate = src.samplerate

        audio = src.read(always_2d=True).mean(1)[round(rate*start):None if end is None else round(rate*end)]
    step = round(rate/25)
    frames = np.pad(audio, (0, -len(audio)%step)).reshape(-1,step)
    rms = np.sqrt(np.mean(frames**2,axis=1))
    ref = max(0.001,np.percentile(rms,92))
    jaw = np.clip((rms/ref-.055)/.945,0,1)**.65
    levels[key] = ''.join(format(round(float(x)*15),'x') for x in jaw)

for path in root.glob('chapters/*/*/theatre/voice/*.mp3'):
    measure(path.stem,path)
for manifest in root.glob('chapters/*/*/voice/uniform-*-manifest.json'):
    if any((manifest.parent.parent/'theatre/voice').glob('*.mp3')):
        continue
    for clip in json.loads(manifest.read_text(encoding='utf-8-sig'))['clips']:
        measure(clip['id']+'.'+clip['language'],manifest.parent/clip['path'],clip['start'],clip['end'])
print(len(levels),'envelopes')
(root/'app/src/features/narrated-learning/jaw.json').write_text(json.dumps(levels,sort_keys=True,indent=1)+'\n',encoding='utf8')
