"""Verify exact-script metadata and decoded offline audio for the active theatre lessons."""
import hashlib, json
from pathlib import Path
import numpy as np
import soundfile as sf
from refresh_natural_narration import ROOT, PROFILE, RATE, VOICES

def main():
 total=0
 for script in sorted((ROOT/'chapters').glob('ch*/lesson*/theatre/lines.json')):
  lines=json.loads(script.read_text(encoding='utf-8'))
  for line in lines:
   for lang in ('en','ur'):
    target=script.parent/'voice'/f"{line['id']}.{lang}.mp3"
    meta=json.loads(target.with_suffix('.json').read_text(encoding='utf-8'))
    expected=hashlib.sha256(json.dumps([PROFILE,line[lang],VOICES[line['who']][lang],RATE],ensure_ascii=False).encode()).hexdigest()
    assert meta['fingerprint']==expected and meta['text']==line[lang], (target,'stale script/voice')
    audio, rate=sf.read(str(target),dtype='float32')
    assert audio.size and np.isfinite(audio).all() and float(np.sqrt(np.mean(audio**2))) > .001, (target,'silent or invalid audio')
    assert abs(len(audio)/rate-meta['duration']) < .05, (target,'duration mismatch')
    total+=1
  print('PASS',script.parent.parent.name,len(lines)*2)
 print('PASS',total,'exact-script bilingual clips, decodable and non-silent. Pronunciation requires listening review.')

if __name__=='__main__': main()
