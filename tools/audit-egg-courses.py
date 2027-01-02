"""Offline inventory audit of a *verified current* retained EGG repository snapshot.
No HTTP requests. Compare master per-file Git identity in authenticated browser first;
do not download unchanged files. A matching local snapshot alone is not freshness proof.
"""
import argparse,json,re,hashlib
from pathlib import Path
from urllib.parse import urljoin
p=argparse.ArgumentParser();p.add_argument('checkout');p.add_argument('--output');a=p.parse_args()
V=Path(a.checkout)/'vyuka';S=V/'egg/courses-source';c=json.loads((V/'catalog.json').read_text('utf8'));u=json.loads((V/'upstream-sources.json').read_text('utf8'))
course=next(x for x in c['courses'] if x['id']=='egg');registered={x.get('sourcePath'):x for x in u['materials'] if x.get('course')=='egg' and x.get('sourcePath')}
plan=(S/'tutorials/index.adoc').read_text('utf8');paths=sorted(set(['tutorials/'+x for x in re.findall(r'link:([^\[]+\.adoc)\[',plan)]+['tutorials/'+x.split('#')[0]+'.adoc' for x in re.findall(r'xref:([^\[]+)\[',plan)]))
if not paths:raise ValueError('No tutorial links parsed: refuse an empty successful inventory')
problems=[];rows=[]
for path in paths+['lectures/egg03.adoc']:
 f=S/path;r=registered.get(path);digest=hashlib.sha256(f.read_bytes()).hexdigest() if f.exists() else None
 status='retained-and-registered' if r and digest==r['sha256'] else 'missing-or-unverified'
 if status!='retained-and-registered':problems.append({'path':path,'reason':status})
 if path.startswith('tutorials/'):
  key=Path(path).parent.name.lower();item=next((x for x in course.get('materials',[]) if x['id']=='egg-'+key),None)
  if not item or not (V/item['primary']).exists():problems.append({'path':path,'reason':'missing published lab entry'})
 for link in re.findall(r'link:([^\[]+)\[',f.read_text('utf8') if f.exists() else ''):
  if '://' not in link:
   target=(f.parent/link).resolve()
   if not target.is_file():problems.append({'path':path,'reason':'missing dependency','link':link})
 rows.append({'path':path,'sha256':digest,'status':status})
report={'tutorials':len(paths),'unity':sum('/'+str(i).zfill(2)+'U/' in s for s in paths for i in range(1,9)),'godot':sum('/'+str(i).zfill(2)+'G/' in s for s in paths for i in range(1,8)),'rows':rows,'problems':problems,'scope':'Retained snapshot completeness only. Freshness requires authenticated current master file identity matched to retained full SHA-256; no repeated GET.'}
if a.output:Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False));raise SystemExit(bool(problems))
