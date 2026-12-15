import json,math
def read(path):return json.load(open('/tmp/'+path))
l=read('l10n-es.json')
areas=read('d')
rings=[]
for area in areas:
 for r in area['rings']:
  xs,ys=zip(*r)
  rings.append(((max(xs)-min(xs))*(max(ys)-min(ys)),min(xs),max(xs),min(ys),max(ys),area['name'],r))
rings.sort()
def district(x,y):
 for _,a,b,c,d,n,r in rings:
  if a<=x<=b and c<=y<=d and sum((v>y)!=(j>y) and x<(i-u)*(y-v)/(j-v)+u for (u,v),(i,j) in zip(r,r[1:]+r[:1]))%2:return n
 return ''
cats={k['key']:[l['kinds'].get(k['key'],k['name']),k['colour'],k['icon']] for k in read('categories.json')['kinds'] if k['group']=='Collectibles' or k['key'] in ['stunt','race','fishing','easteregg','basejump','arcade','safehouse','food','transport','shop','civic','leisure','bank','safe','building']}
items=[]
for p in read('locations.json'):
 k=p['kind']
 if k not in cats:continue
 name=p.get('name',''); t=p.get('type',''); i=p['id']; x,y=p['x'],p['y'];loc=l['items'].get(i,{})
 title=loc.get('n') or l['names'].get(name) or (name.replace(t,l['types'].get(t,t)) if t else name)
 items.append(dict(id=i,k=k,x=x,y=y,title=title or cats[k][0],zone=district(x,y) or p.get('region','').title(),hint=loc.get('d') or p.get('description',''),photo=p.get('screenshot')))
assert len(set(p['id'] for p in items))==len(items)
print(len(items),sum(bool(p['zone']) for p in items),cats['card'])
json.dump(dict(cats={k:v for k,v in cats.items() if any(p['k']==k for p in items)},items=sorted(items,key=lambda a:a['id'])),open('data.json','w'),ensure_ascii=False)
