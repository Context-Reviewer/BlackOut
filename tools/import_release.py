"""Run locally against a BlackOut release directory. Only public map payloads and display data leave it."""
from pathlib import Path
import argparse,json,hashlib,zipfile
from PIL import Image
site=Path(__file__).resolve().parents[1]/'site'
def load(path):return json.loads(path.read_text(encoding='utf-8-sig'))
def save(path,data):path.write_text(json.dumps(data,separators=(',',':')),encoding='utf-8')
def ingest(folder,v):
 src=Path(folder)
 report=load(src/'verification.json')
 tracks=load(src/'tracks.json')
 model,=list((src/'Export').glob('*.glb'))
 swm=src/'Export'/('tdm_'+model.stem+'.swm')
 assert hashlib.sha256(model.read_bytes()).hexdigest()==report['glb_sha256']
 assert len(tracks)==312 and all(t['path'] for t in tracks)
 assert not any(val for key,val in report.items() if key.endswith(('_failures','_misses')))
 assert v.count('.')==2 and all(k.isdigit() for k in v.split('.'))
 dest=site/'img'/v
 dest.mkdir(exist_ok=True,parents=True)
 for name in ['overview','intake','channel','bridge','relay']:
  for label in ['before','after']:
   key=name+'-'+label
   with Image.open(src/'Views'/(key+'.png')) as im:
    im.convert('RGB').save(dest/(key+'.webp'),quality=88)
 cells=[[int(a) for a in l.split(',')] for l in (src/'grid.csv').read_text().splitlines()]
 save(site/'data'/(v+'.json'),dict(grid=cells,tracks=[{k:t[k] for k in ['team','destination','m','path']} for t in tracks],sight=report['LOS']))
 z=site/'maps'/('BlackOut-'+v+'-TDM.zip')
 z.parent.mkdir(exist_ok=True)
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as out:
  for f in [model,swm]:
   item=zipfile.ZipInfo(f.name)
   out.writestr(item,f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
 info=report['after']
 save(site/'data'/(v+'-stats.json'),dict(map=model.stem,triangles=info['instanced'],images=info['images'],size=z.stat().st_size,hash=hashlib.sha256(z.read_bytes()).hexdigest(),clearance=report.get('min_center_clearance_m'),seals=report.get('seal_checks'),samples=report.get('sluice_samples'),span=report['range_m']))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('folder');p.add_argument('version')
 args=p.parse_args();ingest(args.folder,args.version)
