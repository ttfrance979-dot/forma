const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const designs=[
 {name:'Noce',caption:'Nuc, cașmir și marmură',materials:['walnut','cream','marble'],pins:[['Cașmir','cream','upperColor',88,31],['Nuc','walnut','body',31,68]]},
 {name:'Bianca',caption:'Alb mat, cașmir și marmură',materials:['white','cream','marble'],pins:[['Cașmir','cream','upperColor',79,36],['Marmură','marble','top',33,61]]},
 {name:'Ombra',caption:'Stejar negru și grafit',materials:['black','graphite','floor'],pins:[['Stejar negru','black','upperColor',62,24],['Grafit','graphite','body',16,74]]}
]
const hero=$('.hero'),designer=$('#designer'),frame=$('iframe')
let index=0,pending,loaded=false
function samples(d){
 return d.materials.map(k=>'<i aria-hidden="true" data-finish="'+k+'"></i>').join('')
}
designs.forEach((d,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<span><strong>'+d.name+'</strong><small>'+d.caption+'</small></span><span class="samples">'+samples(d)+'</span>'
 b.onclick=()=>display(i)
 $('.models').append(b)
})
function display(n){
 index=(n+designs.length)%designs.length
 const d=designs[index]
 all('.photos img').forEach((img,i)=>{img.classList.toggle('on',index===i);img.setAttribute('aria-hidden',index!==i)})
 all('.models button').forEach((b,i)=>b.setAttribute('aria-pressed',index===i))
 $('.preview img').src=all('.photos img')[index].src
 $('.preview img').alt='Deschide '+d.name+' în 3D'
 $('.picker .btn span').textContent='Deschide '+d.name+' în 3D'
 $('.signature strong').textContent='Colecția '+d.name
 $('.signature small').textContent=d.caption
 $('.signature .samples').innerHTML=samples(d)
 $('.position b').textContent='0'+(index+1)
 all('.pin').forEach((p,i)=>{
 const [name,finish,field,x,y]=d.pins[i]
 p.style.left=x+'%';p.style.top=y+'%'
 p.classList.toggle('left',x>50)
 p.dataset.open='finish:'+index+':'+field
 p.querySelector('span').textContent=name
 p.querySelector('i').dataset.finish=finish
 p.setAttribute('aria-label','Schimbă finisajul în 3D: '+name)
 })
}
display(0)
all('[data-dir]').forEach(b=>b.onclick=()=>display(index+Number(b.dataset.dir)))
let point
hero.addEventListener('touchstart',e=>point=e.touches[0],{passive:true})
hero.addEventListener('touchend',e=>{if(!point)return
 const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.8)display(index+(dx<0?1:-1))
 point=null
},{passive:true})
function menu(on){document.body.classList.toggle('menu',on);$('#hamb').setAttribute('aria-expanded',on)}
$('#hamb').onclick=()=>menu(!document.body.classList.contains('menu'))
document.onclick=e=>{if(!e.target.closest('#hamb'))menu(false)}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){menu(false)}
 if(scrollY<hero.clientHeight*.6&&!designer.open&&['ArrowLeft','ArrowRight'].includes(e.key))display(index+(e.key==='ArrowRight'?1:-1))
})

const detailPics=[['detail','Front mat cu mâner din alamă'],['timber','Fibră de lemn natural'],['drawer','Sertar cu organizatoare']]
all('.options details').forEach((d,i)=>d.ontoggle=()=>{
 if(!d.open)return
 all('.options details').forEach(t=>{if(t!==d)t.open=false})
 const img=$('.swatch-photo img')
 img.src='assets/'+detailPics[i][0]+'.jpg';img.alt=detailPics[i][1]
})
function send(){if(loaded&&pending!=null){frame.contentWindow.postMessage({forma:pending},location.origin);pending=null}}
let loadTimer
function retryStudio(){
 clearTimeout(loadTimer)
 $('.slow').hidden=true
 frame.src='configurator.html'
 loadTimer=setTimeout(()=>{if(!loaded)$('.slow').hidden=false},15000)
}
$('.retry').onclick=retryStudio
$('.cancel').onclick=exit
function openStudio(mode){
 menu(false)
 pending=mode==='hero'?String(index):mode
 if(!designer.open)designer.showModal()
 if(!loaded)frame.style.visibility='hidden'
 if(!frame.hasAttribute('src'))retryStudio()
 send()
}
function enter(mode){
 if(location.hash!=='#configurator')history.pushState({inside:true},'','#configurator')
 openStudio(mode)
}
function exit(){
 designer.close()
 if(location.hash==='#configurator'){
 if(history.state?.inside)history.back()
 else history.replaceState(null,'',location.pathname+location.search)
 }
}
all('[data-open]').forEach(b=>b.onclick=()=>enter(b.dataset.open))
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame.contentWindow)return
 if(e.data==='ready'){clearTimeout(loadTimer);loaded=true;frame.style.visibility='visible';$('.opening').hidden=true;send()}
 if(e.data==='close')exit()
})
designer.oncancel=e=>{e.preventDefault();exit()}
addEventListener('popstate',()=>{if(location.hash==='#configurator')openStudio('current');else designer.close()})
if(location.hash==='#configurator')openStudio('current')

all('[data-offer]').forEach(b=>b.onclick=()=>{
 menu(false)
 const d=designs[index]
 askForma('Colecție de referință: '+d.name+' · '+d.caption,b.dataset.offer)
})

products.forEach((p,i)=>{
 const a=document.createElement('article')
 const units=p.units.map((w,k)=>'<div class="module '+(i===2&&k===3?'tower':w===60?'hood':w===40?'drawers':'double')+'" style="flex:'+w+'"><i></i><i></i></div>').join('')
 a.innerHTML='<button class="elevation" aria-label="Vezi '+p.title+' în 3D"><div class="units" style="width:'+p.size/3+'%;--lower:var(--'+p.body+');--upper:var(--'+p.upperColor+')">'+units+'</div></button><h3>'+p.title+'</h3><p>'+p.size+' cm · '+p.finish+'</p><strong>'+priceMD(p.price)+'</strong><div><button class="btn dark">Vezi în 3D</button><a class="textlink" target="_blank" rel="noopener" href="'+p.url+'">Vezi la magazin</a></div>'
 a.querySelectorAll('button').forEach(b=>b.onclick=()=>enter(String(i+6)))
 $('.catalogue').append(a)
})
