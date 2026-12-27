"""Resumable original 8 x 625 cohorts. One atomic checkpoint per completed life."""
import os,sys,pathlib,subprocess,concurrent.futures
root=pathlib.Path(__file__).resolve().parents[2]
out=root/'logs/lives'
out.mkdir(exist_ok=True,parents=True)
if "--restore" in sys.argv:
 import json
 for row in json.loads((root/"evidence/lives.json").read_text()):
  g,i=row["group"],row["i"]
  if g not in range(8) or i not in range(625) or row["seed"]!=123102+g*321947+i*478 or (not row["end"] and row["age"]<50):raise ValueError(row)
  p=out/f"{g}-{i}.json"
  if not p.exists():p.write_text(json.dumps(row))
def run(g):
 for j in range(0,625,10):
  ids=[i for i in range(j,min(j+10,625)) if not (out/f'{g}-{i}.json').exists()]
  if not ids: continue
  with (out/f'group-{g}.log').open('a') as log:
   try:
    res=subprocess.run(['node',str(root/'tests/lives.cjs'),str(g),str(ids[-1]-ids[0]+1),str(ids[0])],env=dict(os.environ,LIFE_DIR=str(out)),stdout=log,stderr=log,timeout=240)
    if res.returncode:print('FAIL',g,ids,flush=True);return False
   except subprocess.TimeoutExpired:print('TIMEOUT',g,ids,flush=True);return False
 return True
with concurrent.futures.ThreadPoolExecutor(int(sys.argv[1]) if len(sys.argv)>1 else 2) as pool:
 results=list(pool.map(run,range(8)))
print(len(list(out.glob('*.json'))),'completed')
if not all(results):sys.exit(1)
