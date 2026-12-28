from pathlib import Path as P
import hashlib,json,os
from jsonschema import Draft202012Validator as V
os.chdir(P(__file__).resolve().parents[2]/'UnityMigration')
def read(p):return json.loads(P(p).read_text(encoding='utf-8'))
m=read('DATA-MANIFEST.json')
for name,h in m['checksums'].items():assert hashlib.sha256(P(name).read_bytes()).hexdigest()==h,name
for r in m['files']:
 q=read('Schemas/'+r['collection']+'.schema.json');V.check_schema(q)
 data=read(r['path']);V(q).validate(data)
 assert len({v['id'] for v in data['rows']})==len(data['rows'])==r['rows']
q=read('Schemas/save.schema.json');V.check_schema(q)
for p in P('SaveSamples').glob('*.json'):V(q).validate(read(p))
print('PASS',len(m['files']),'collections',len(m['checksums']),'checksums',len(list(P('SaveSamples').glob('*.json'))),'saves')

