const $=id=>document.getElementById(id)
const get=async url=>{const res=await fetch(url);if(!res.ok)throw Error(url);return res.json()}
const q=new URLSearchParams(location.search)
const releases=await get('releases.json')
const versions=releases.map(r=>r.v)
const stats=await Promise.all(versions.map(v=>get('data/'+v+'-stats.json')))
let idx=Math.max(0,versions.indexOf(q.get('v'))),view=q.get('view'),scene=0
const scenes=[['plant','Intake yard'],['pumps','Pump station'],['halls','Process halls']]
function cycle(dir){
 scene=(scene+dir+3)%3
 const [name,caption]=scenes[scene]
 $('scene').src='img/'+name+'.webp';$('scene').alt=caption
 $('caption').textContent='0'+(scene+1)+' / 03   '+caption
}
$('next').onclick=()=>cycle(1);$('back').onclick=()=>cycle(-1)
const menu=document.querySelector('.mobile')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{if($('nav').classList.contains('open'))menu.click()}
const observe=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))
}),{rootMargin:'-15% 0px -70%'})
for(const id of ['journal','routes','feedback','archive'])observe.observe($(id))
const fmt=n=>n.toLocaleString('en-US')
for(const [i,r] of releases.entries()){
 for(const selector of ['version','build'])$(selector).add(new Option(r.v+'  /  '+r.name,i))
 const s=stats[i]
 $('downloads').insertAdjacentHTML('beforeend','<div class="row"><div><h3>'+r.name+' · '+r.v+'</h3><p>'+s.map+' &nbsp; / &nbsp; '+fmt(s.triangles)+' triangles</p></div><a class="link" href="?v='+r.v+'#journal">Review ↗</a><a class="'+(i?'outline':'primary')+'" download href="maps/BlackOut-'+r.v+'-TDM.zip" aria-label="Download '+r.name+' '+r.v+'">ZIP · '+(s.size/1e6).toFixed(1)+' MB ↓</a></div>')
}
const feedback=[
 ['Implemented','Canal access','The connected passage now has road ramps and direct exits into both halls.'],
 ['Retest','Standing clearance','Try walking both ways without crouching. Watch for snags near the lights and barriers.'],
 ['Retest','Stairs and rooftop seams','Check the ramp collision and flush roof panels for camera shake.'],
 ['Retest','Expanded metal','Check the repeating pattern on catwalks from above and below.'],
 ['Under review','Spawn distribution','Test the rear and side exits under pressure before moving more starts outside.'],
 ['Under review','Peek positions','Trial shoulder-height cover with a second angle for counterplay.'],
 ['Partial','Water signage','Non-potable markings are in place. Potable labels still need review.']
]
for(const [status,title,copy] of feedback)$('list').insertAdjacentHTML('beforeend','<div class="entry"><span class="tag '+(status==='Implemented'?'':'pending')+'">'+status+'</span><div><strong>'+title+'</strong><p>'+copy+'</p></div></div>')
const split=()=>$('compare').style.setProperty('--pos',$('split').value+'%')
$('split').oninput=split
function compare(){
 const r=releases[idx],s=stats[idx]
 if(!Object.hasOwn(r.views,view))view=Object.keys(r.views)[0]
 $('views').replaceChildren()
 for(const [key,name] of Object.entries(r.views)){
  const btn=document.createElement('button');btn.textContent=name;btn.setAttribute('aria-pressed',key===view)
  btn.onclick=()=>{view=key;compare();$('views').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
  $('views').append(btn)
 }
 const src='img/'+r.v+'/'+view+'-'
 $('old').src=src+'before.webp';$('fresh').src=src+'after.webp'
 $('previous').textContent='Before · '+r.prior;$('current').textContent='After · '+r.v
 $('issue').textContent=r.name+'  /  '+r.v;$('change').textContent=r.title;$('story').textContent=r.story
 $('notes').innerHTML=r.notes.map(n=>'<li>'+n+'</li>').join('')
 $('stats').innerHTML=[[fmt(s.triangles),'GLB triangles'],[fmt(50000-s.triangles),'Budget remaining'],[s.span.join(' × ')+' m','Ground span'],['312 / 312','Surface paths']].map(([n,l])=>'<div><span class="number">'+n+'</span><small>'+l+'</small></div>').join('')
 $('validation').textContent=(s.samples?fmt(s.samples)+' lower route checks. ':'')+(s.seals?fmt(s.seals)+' seam checks. ':'')+'B13 export verified. The comparison images use Blender inspection lighting. Static tests cannot establish in-game frame rate or balance.'
}
const names=['North crossing','Process court','South crossing','West ammo','East ammo','West health','East health','West ramp foot','East ramp foot','North canal approach','South canal approach','West jump pad','East jump pad']
names.forEach((n,i)=>$('target').add(new Option(n,i)))
for(let i=0;i<12;i++)$('spawn').add(new Option('Pair '+(i+1),i))
function param(key,def,min,max){
 const n=Number(q.get(key));return q.has(key)&&Number.isInteger(n)&&n>=min&&n<=max?n:def
}
$('target').value=param('target',1,0,12);$('spawn').value=param('spawn',-1,-1,11)
$('speed').value=Math.max(1,Math.min(20,Number(q.get('speed'))||6))
$('split').value=param('split',50,0,100);split()
$('sight').checked=q.has('sight');$('lower').checked=q.has('lower')
const canvas=$('map'),c=canvas.getContext('2d'),cache=new Map()
let data
function line(path,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath()
 path.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
}
function dot(x,z,r,color){
 c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
const points=[[52,22],[52,45.5],[52,69],[49.5,45.5],[38,36],[38,55],[66,36],[66,55]]
function draw(){
 if(!data)return
 const k=+$('target').value,pair=+$('spawn').value,speed=Math.max(1,Math.min(20,+$('speed').value||6))
 c.setTransform(10,0,0,10,200,10);c.clearRect(-20,-1,144,93)
 c.fillStyle='#303b40'
 for(const [x,z] of data.grid)c.fillRect(x-.505,z-.505,1.01,1.01)
 for(let x=-18;x<124;x+=10)line([[x,0],[x,91]],'#66788144',.09)
 for(let z=0;z<92;z+=10)line([[-18,z],[122,z]],'#66788144',.09)
 c.fillStyle='#afc1c8';c.font='2.2px Mono,monospace'
 c.fillText('N ↑',-14,8);c.fillText('10 m',102,87);line([[102,88],[112,88]],'#afc1c8',.27)
 if($('lower').checked){
  c.fillStyle='#208e9377';c.fillRect(35,5,31,5.8);c.fillRect(38,80.2,31,5.8)
  if(stats[idx].samples){
   for(const path of [[[52,8],[52,83]],[[42,28],[52,28]],[[52,63],[62,63]],[[39.5,8],[39.5,17.5]],[[64.5,83],[64.5,73.5]]])line(path,'#30d8c899',3)
   for(const z of [33.5,57.5])dot(52,z,1.2,'#ffe397')
  }
 }
 $('measure').textContent=pair<0?'Mean · 12 starts per team':'Pair '+(pair+1)
 $('results').replaceChildren()
 for(const team of [1,2]){
  const color=team===1?'#62ccff':'#ff835d'
  const routes=data.tracks.filter(t=>t.destination===k&&t.team===team).filter((t,i)=>pair<0||i===pair)
  for(const {path} of routes){
   line(path,color+(pair<0?'94':'ff'),pair<0?.33:.54)
   dot(...path[0],.95,'#13191c');dot(...path[0],.68,color)
   dot(...path.at(-1),1.2,'#fff')
  }
  const d=routes.reduce((sum,t)=>sum+t.m,0)/routes.length
  $('results').insertAdjacentHTML('beforeend','<div style="color:'+color+'"><small>'+(team===1?'Blue':'Red')+' · '+d.toFixed(1)+' m</small><span class="number">'+(d/speed).toFixed(2)+' s</span></div>')
 }
 const hint=['White marks the destination. Choose a start pair to isolate two paths.']
 if($('sight').checked){
  points.forEach(([x,z],i)=>{dot(x,z,1.6,'#eed575');c.fillStyle='#13191c';c.fillText(String(i+1),x-.65,z+.8)})
  hint.push('Gold points · '+data.sight.filter(a=>a.length).length+' of 8 viewpoints saw a start.')
 }
 if($('lower').checked)hint.push(stats[idx].samples?'Teal marks the lower route. Yellow dots mark the hall ladders.':'Teal marks the two separate channels.')
 $('hint').textContent=hint.join(' ')
}
async function select(i){
 idx=i;$('build').value=i;$('version').value=i;compare()
 data=null;c.clearRect(-20,-1,1500,950);$('results').textContent='Loading…'
 if(!cache.has(i))cache.set(i,get('data/'+versions[i]+'.json'))
 const value=await cache.get(i)
 if(idx===i){data=value;draw()}
}
for(const id of ['version','build'])$(id).onchange=()=>{view='';$('split').value=50;split();select(+$(id).value)}
for(const id of ['spawn','target','speed','sight','lower'])$(id).oninput=draw
$('speed').onchange=()=>{$('speed').value=Math.max(1,Math.min(20,+$('speed').value||6));draw()}
for(const btn of document.querySelectorAll('.share'))btn.onclick=async()=>{
 const u=new URL(location.pathname,location.origin);u.hash=btn.dataset.section
 const p=u.searchParams;p.set('v',versions[idx])
 if(u.hash==='#journal'){p.set('view',view);p.set('split',$('split').value)}
 else{
  for(const id of ['target','spawn','speed'])p.set(id,$(id).value)
  for(const id of ['sight','lower'])if($(id).checked)p.set(id,'1')
 }
 try{await navigator.clipboard.writeText(u.href);$('toast').textContent='Link copied';setTimeout(()=>$('toast').textContent='',2200)}
 catch{prompt('Copy this link',u.href)}
}
await select(idx)
if(['#journal','#routes','#archive','#feedback'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView()

