"""Adapt existing bilingual lesson scripts to the shared narrated player."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def read(path): return json.loads(path.read_text(encoding='utf-8'))
def save(folder, data):
    (folder/'story.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def main():
    folder=ROOT/'chapters/ch01_what_is_ai/lesson01_01_what_is_ai'
    source=read(folder/'introduction.json')
    save(folder,{'id':'1.1','chapters':[s['title'] for s in source['sections']], 'scenes':[
      {'id':f'intro.{s["id"]}.{i}','speaker':'sana' if line['speaker']=='teacher' else 'robo','chapter':c,'visual':s['id'],'text':line['text']}
      for c,s in enumerate(source['sections']) for i,line in enumerate(s['lines'])]})
    folder=ROOT/'chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software'
    source=read(folder/'voice/learning-bilingual.json')['clips']
    scenes=[]; chapters=[]
    # A simple fixed-rule comparison comes before the original traffic demonstration.
    intro=[
      ('Fixed instructions','مقررہ ہدایات','Ordinary software follows instructions written by people. A calculator adds two and three using a fixed rule. The result is five.','عام سافٹ ویئر انسان کی لکھی ہدایات پر چلتا ہے۔ کیلکولیٹر مقررہ اصول سے دو اور تین جمع کرتا ہے۔ جواب پانچ ہے۔','rule'),
      ('Learning from examples','مثالوں سے سیکھنا','A trained AI model uses patterns learned from examples to predict an answer for a new input. Its prediction can be wrong, so we check it.','سکھایا ہوا اے آئی ماڈل مثالوں سے سیکھی پہچان سے نئی چیز کا اندازہ لگاتا ہے۔ اندازہ غلط ہو سکتا ہے، اس لیے جانچتے ہیں۔','learn')]
    for i,(en,ur,text,textur,visual) in enumerate(intro):
      chapters.append({'en':en,'ur':ur}); scenes.append({'id':f'compare.{i}','speaker':'sana','chapter':i,'visual':visual,'text':{'en':text,'ur':textur}})
    for line in [x for x in source if x['language']=='en']:
      ur=next(x for x in source if x['id']==line['id'] and x['language']=='ur')
      chapter=len(chapters); chapters.append({'en':line['title'],'ur':ur['title']})
      scenes.append({'id':line['id'],'speaker':'sana' if line['speaker']=='teacher' else 'robo','chapter':chapter,'visual':'traffic','text':{'en':line['prompt'],'ur':ur['prompt']}})
    save(folder,{'id':'1.2','chapters':chapters,'scenes':scenes})
    for folder in (ROOT/'chapters').glob('ch0[34]*/lesson*'):
      if not (folder/'learning.json').exists(): continue
      lesson=read(folder/'learning.json'); strings=read(folder/'strings.json')['strings']
      sections=lesson['sections']
      save(folder,{'id':lesson['id'],'chapters':[strings[s['title']] for s in sections], 'scenes':[
        {'id':s['id'],'speaker':'sana' if i%2==0 else 'robo','chapter':i,'visual':lesson['kind'],'text':strings[s['narration']]}
        for i,s in enumerate(sections)]})
if __name__=='__main__': main()
