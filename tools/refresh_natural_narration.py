"""Refresh Microsoft neural narration atomically from the exact lesson scripts."""
import argparse, asyncio, hashlib, json, os
from pathlib import Path
import edge_tts
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
PROFILE = 'natural-microsoft-v2'
VOICES = {
 'sana': {'en': 'en-US-EmmaNeural', 'ur': 'ur-PK-UzmaNeural'},
 'robo': {'en': 'en-US-BrianNeural', 'ur': 'ur-PK-AsadNeural'},
 'ali': {'en': 'en-US-AndrewNeural', 'ur': 'ur-PK-AsadNeural'},
 'rabia': {'en': 'en-US-JennyNeural', 'ur': 'ur-PK-UzmaNeural'},
}
RATE = '-8%'

async def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--lesson', help='Lesson directory name, e.g. lesson01_01_what_is_ai')
 args=parser.parse_args()
 gate=asyncio.Semaphore(6)
 paths=sorted((ROOT/'chapters').glob('ch*/lesson*/theatre/lines.json'))
 if args.lesson: paths=[p for p in paths if p.parent.parent.name == args.lesson]
 async def record(folder, line, lang):
  text=line[lang]
  voice=VOICES[line['who']][lang]
  fingerprint=hashlib.sha256(json.dumps([PROFILE,text,voice,RATE],ensure_ascii=False).encode()).hexdigest()
  target=folder/'voice'/f"{line['id']}.{lang}.mp3"
  metadata=target.with_suffix('.json')
  if metadata.exists() and target.exists():
   saved=json.loads(metadata.read_text(encoding='utf-8'))
   if saved.get('fingerprint')==fingerprint:
    sf.info(str(target))
    return
  async with gate:
   target.parent.mkdir(parents=True,exist_ok=True)
   temporary=target.with_suffix('.pending.mp3')
   for attempt in range(3):
    try:
     await edge_tts.Communicate(text,voice,rate=RATE,pitch='+0Hz').save(str(temporary))
     info=sf.info(str(temporary))
     if info.duration <= .3: raise ValueError('Incomplete audio')
     os.replace(temporary,target)
     metadata.write_text(json.dumps({'profile':PROFILE,'fingerprint':fingerprint,'text':text,'voice':voice,'rate':RATE,'pitch':'+0Hz','duration':info.duration},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
     print('SAVED',line['id'],lang,round(info.duration,1),flush=True)
     return
    except Exception as error:
     print('RETRY',line['id'],lang,type(error).__name__,str(error)[:150],flush=True)
     if attempt==2: raise
     await asyncio.sleep(2*(attempt+1))

 for path in paths:
  lines=json.loads(path.read_text(encoding='utf-8'))
  await asyncio.gather(*(record(path.parent,line,lang) for line in lines for lang in ('en','ur')))
  print('COMPLETE',path.parent.parent.name,len(lines)*2,flush=True)

if __name__=='__main__': asyncio.run(main())
