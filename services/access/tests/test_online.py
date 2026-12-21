import asyncio
import io
import json
import sys
import zipfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from app import db as store, online
from app.main import app

@pytest.fixture
def setup(tmp_path,monkeypatch):
 monkeypatch.setenv('LEARNAI_DB',str(tmp_path/'online.sqlite3'))
 monkeypatch.delenv('GROQ_API_KEY',raising=False)
 online._calls.clear();online._cache.clear();online._school_keys.clear()
 with TestClient(app) as client:
  with store.connect() as db:
   teacher=store.create_user(db,store.create_school(db,'Test school'),'teacher','Teacher')
  token=client.post('/login',json={'code':teacher['code'],'pin':teacher['pin']}).json()['token']
  yield client,{'Authorization':'Bearer '+token}

def test_online_routes_require_auth_and_known_dataset(setup):
 client,auth=setup
 assert client.get('/online/status').status_code==401
 assert client.get('/online/status',headers=auth).json()['groq'] is False
 assert client.get('/online/datasets/not-a-source',headers=auth).status_code==404

def table(rows=40):
 return {'columns':['weight','width','category'],'rows':[[i+1,i/2,'A' if i<rows//2 else 'B'] for i in range(rows)]}

def test_generated_rows_validated_and_key_never_returned(setup,monkeypatch):
 client,auth=setup
 async def fake(messages,**kwargs):return json.dumps(table())
 monkeypatch.setattr(online,'groq',fake)
 response=client.post('/online/generate',headers=auth,json={'topic':'Fictional fruits','rows':40,'consent':True})
 assert response.status_code==200
 data=response.json();assert data['synthetic'] is True and len(data['rows'])==40 and data['target']==2
 assert all(isinstance(cell,str) for row in data['rows'] for cell in row)
 assert 'key' not in data

@pytest.mark.parametrize('change',[lambda v:v['rows'].pop(),lambda v:v['rows'].__setitem__(1,v['rows'][0]),lambda v:v['rows'][0].__setitem__(0,'=RUN()'),lambda v:v['rows'][0].__setitem__(0,float('inf')),lambda v:v.__setitem__('columns',['same','same','category']),lambda v:[row.__setitem__(-1,'A') for row in v['rows']]])
def test_generated_invalid_tables_rejected(change):
 value=table();change(value)
 with pytest.raises(ValueError):online.validate_table(value,40)

def test_consent_and_image_bytes_are_checked(setup):
 client,auth=setup
 assert client.post('/online/generate',headers=auth,json={'topic':'Fruits','consent':False}).status_code==422
 assert client.post('/online/describe',headers=auth,json={'image':'https://arbitrary.test/private','consent':True}).status_code==422
 assert client.post('/online/describe',headers=auth,json={'image':'data:image/jpeg;base64,SGVsbG8=','consent':True}).status_code==422

def test_missing_key_is_clear_without_upstream_request(setup):
 client,auth=setup
 assert client.post('/online/generate',headers=auth,json={'topic':'Fruits','consent':True}).json()['detail']=='groq-not-configured'

def test_configure_checks_key_and_restricts_students(setup,monkeypatch):
 client,auth=setup
 seen=[]
 class FakeClient:
  def __init__(self,**kwargs):pass
  async def __aenter__(self):return self
  async def __aexit__(self,*args):pass
  async def get(self,url,headers):
   seen.append(headers['Authorization'].removeprefix('Bearer '))
   assert url=='https://api.groq.com/openai/v1/models'
   return online.httpx.Response(200,json={'data':[{'id':'test-model'}]})
 monkeypatch.setattr(online.httpx,'AsyncClient',FakeClient)
 key='gsk_example_for_tests_only_123456789'
 result=client.post('/online/configure',headers=auth,json={'key':key})
 assert result.status_code==200 and result.json()=={'configured':True} and seen==[key]
 assert client.get('/online/status',headers=auth).json()['groq'] is True
 group=client.post('/teacher/classes',headers=auth,json={'name':'Class 9'}).json()
 student=client.post('/teacher/classes/'+group['id']+'/students',headers=auth,json={'names':['Test student']}).json()[0]
 token=client.post('/login',json={'code':student['code'],'pin':student['pin']}).json()['token']
 assert client.post('/online/configure',headers={'Authorization':'Bearer '+token},json={'key':key}).status_code==403

def test_limit_prevents_unbounded_generation(setup,monkeypatch):
 client,auth=setup
 async def fake(messages,**kwargs):return json.dumps(table())
 monkeypatch.setattr(online,'groq',fake)
 for _ in range(4):assert client.post('/online/generate',headers=auth,json={'topic':'Fruits','consent':True}).status_code==200
 assert client.post('/online/generate',headers=auth,json={'topic':'Fruits','consent':True}).status_code==429

def test_dataset_unpack_preserves_every_original_row():
 content=io.BytesIO()
 with zipfile.ZipFile(content,'w') as archive:archive.writestr('iris.data','\n'.join('1,2,3,4,Iris-setosa' for _ in range(150)))
 value=online.unpack_dataset('iris',content.getvalue())
 assert len(value['rows'])==150 and value['rows'][0]==['1','2','3','4','Iris-setosa'] and value['synthetic'] is False
