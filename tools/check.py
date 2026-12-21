import json,hashlib,zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'site'
def load(name):return json.loads((root/name).read_text(encoding='utf-8-sig'))
expected=set()
for r in load('releases.json'):
 v=r['v']
 s=load(f'data/{v}-stats.json')
 data=load(f'data/{v}.json')
 assert len(data['tracks'])==312 and all(t['path'] for t in data['tracks'])
 assert s['triangles']<=50000
 for k in r['views']:
  for stage in ['before','after']:assert (root/f'img/{v}/{k}-{stage}.webp').is_file()
 z=root/f'maps/BlackOut-{v}-TDM.zip'
 assert hashlib.sha256(z.read_bytes()).hexdigest()==s['hash']
 with zipfile.ZipFile(z) as a:
  assert sorted(a.namelist())==[s['map']+'.glb','tdm_'+s['map']+'.swm'] and a.testzip() is None
 expected.add(z)
 print(v,s['map'],'verified')
assert set((root/'maps').iterdir())==expected
assert all(f.suffix in {'.webp','.html','.css','.js','.json','.woff2','.txt','.svg','.zip'} for f in root.rglob('*') if f.is_file())
