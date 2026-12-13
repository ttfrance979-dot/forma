const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
 back:'M20 12H4m7-7-7 7 7 7',menu:'M3 6h18M3 12h18M3 18h18',x:'M5 5l14 14M19 5 5 19',edit:'M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',save:'M6 3h12v18l-6-4-6 4z',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 undo:'M9 5 3 11l6 6M3 11h11q6 0 6 7',redo:'M15 5l6 6-6 6m6-6H10q-6 0-6 7',
 plan:'M3 3h18v18H3zM3 13h7V3M16 12h5M14 21v-4',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 chair:'M5 11V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5M3 14v-2a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v4q0 3-3 3H6q-3 0-3-3zM6 19v2M18 19v2',
 ruler:'M2 16 16 2l6 6L8 22zM6 12l2 2M10 8l2 2M14 4l2 2',
 swatch:'M3 3h7v14.5a3.5 3.5 0 0 1-7 0zM10 9l5-5 5 5-11 11M15 14h6v7H6M6.5 17h.01',
 check:'M4 12l5 5L20 6',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
const start={name:'Bucătăria mea',island:true,seats:3,upper:true,lamps:true,decor:true,kind:1,body:'pine',top:'marble',upperColor:'oak',isleColor:'oak',room:540,width:236,depth:106,x:0,gap:110}
start.floorColor='floor'
start.sku=-1
start.night=false
start.openDoors=false
const names=['Clasică','Canelată','Cascadă','Cu rafturi']
const finishes={oak:['Stejar','url(assets/oak_veneer_01.jpg)'],ash:['Stejar alb','url(assets/white_oak_veneer.jpg)'],walnut:['Nuc','#71533e'],black:['Stejar negru','#34312c'],pine:['Verde pădure','#3c5147'],sage:['Salvie','#818979'],cream:['Cașmir','#e6dfcf'],clay:['Teracotă','#a76450'],graphite:['Grafit','#303130'],white:['Alb mat','#f6f4ee'],marble:['Marmură albă','#f3efe6'],stone:['Travertin','url(assets/marble_01.jpg)']}
const variants=[
 {...start,name:'Noce',body:'walnut',upperColor:'cream',isleColor:'walnut',kind:0,seats:2},
 {...start,name:'Bianca',body:'white',upperColor:'cream',isleColor:'cream',kind:2,seats:3},
 {...start,name:'Ombra',body:'graphite',upperColor:'black',isleColor:'black',top:'graphite',kind:1,seats:2},
 {...start,name:'Stejar și verde'},{...start,name:'Nordic',body:'cream',upperColor:'ash',isleColor:'ash',kind:2,seats:2},{...start,name:'Nuc și grafit',body:'walnut',upperColor:'graphite',isleColor:'walnut',top:'graphite',kind:3}]
products.forEach((p,sku)=>variants.push({...start,name:p.title,body:p.body,upperColor:p.upperColor,isleColor:p.body==='white'?'cream':p.body==='graphite'?'black':'oak',sku,island:false,seats:2,room:430,width:180}))
variants.forEach((v,i)=>$('#model').add(new Option(v.name+(i>=6?' · '+products[i-6].size+' cm':''),i)))
$('#model').onchange=e=>{change(variants[Number(e.target.value)]);resetCam();tab(0)}
let state={...variants[0]},historyF=[],future=[],flat=!studio,ready=false,panZoom=1,planScale=1,msgTimer,original,previews
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
function notify(msg){clearTimeout(msgTimer);$('#toast').textContent=msg;msgTimer=setTimeout(()=>$('#toast').textContent='',2700)}
const limit=()=>Math.floor((state.room-state.width)/2)-45
const maxGap=()=>425-state.depth-(state.seats?100:60)
function bounds(){
 state.x=clamp(Math.round(state.x),-limit(),limit());state.gap=clamp(Math.round(state.gap),65,maxGap())
 state.seats=clamp(state.seats,0,Math.min(4,Math.floor(state.width/54)))
}
function commit(old){if(old&&!same(old,state)){historyF.push(old);if(historyF.length>55)historyF.shift();future=[]}sync()}
function change(patch){const old={...state};Object.assign(state,patch);bounds();commit(old);paint()}
function paint(){
 if(!ready)return
 if(flat)plan();else studio.build(state)
}
function sample(key,title,list){
 const el=document.createElement('div')
 el.dataset.group=key
 el.innerHTML='<div class="row"><h3>'+title+'</h3><small id="mat-'+key+'"></small></div><div class="samples"></div>'
 list.split(' ').forEach(k=>{
 const b=document.createElement('button');b.title=finishes[k][0];b.setAttribute('aria-label',title+': '+b.title);b.style.background=finishes[k][1];b.style.backgroundSize='cover';b.dataset.mat=key;b.dataset.val=k;b.onclick=()=>change({[key]:k});el.lastChild.append(b)
 })
 $('#palette').append(el)
}
sample('body','Fronturi','pine sage cream clay graphite white oak walnut')
sample('upperColor','Dulapuri suspendate','oak ash walnut black cream pine white')
sample('isleColor','Insulă','oak ash walnut black cream pine')
sample('top','Blat și perete','marble stone oak graphite')
finishes.floor=['Parchet','url(assets/herringbone_parquet.jpg)']
sample('floorColor','Pardoseală','floor stone ash')
const dims=[['room','Lățimea bucătăriei',430,680],['width','Lungimea insulei',140,310],['depth','Adâncimea insulei',75,130],['gap','Distanța față de blat',65,250],['x','Deplasare laterală',-100,100]]
for(const [key,label,min,max] of dims){
 const el=document.createElement('div');el.className='dim';el.innerHTML='<div class="row"><label for="dim-'+key+'">'+label+'</label><output></output></div><input id="dim-'+key+'" type="range" min="'+min+'" max="'+max+'">'
 const r=el.lastChild
 r.oninput=()=>{original??={...state};state[key]=+r.value;bounds();sync();if(!flat&&(key==='gap'||key==='x'))studio.position();else paint()}
 r.onchange=()=>{commit(original);original=null}
 $('#dims').append(el)
}
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img alt=""><span>'+name+'</span><span class="check">'+icon('check')+'</span>'
 b.onclick=()=>change({kind:i,island:true})
 $('#types').append(b)
})
const setSelected=(b,on)=>{b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)}
let thumbKey=''
function updateThumbs(){
 if(!studio||flat||!ready)return
 const key=state.isleColor+':'+state.top
 if(thumbKey===key)return
 const images=studio.thumbs(state)
 all('#types img').forEach((el,i)=>el.src=images[i])
 thumbKey=key
}
function sync(){
 const product=products[state.sku]
 const idx=product?state.sku+6:variants.findIndex(v=>v.name===state.name)
 $('#model').value=idx<0?'':String(idx)
 if(idx<0){if(!$('#model option[value=custom]'))$('#model').add(new Option('Personalizat','custom'));$('#model').value='custom';$('#model').selectedOptions[0].disabled=true}else $('#model option[value=custom]')?.remove()
 $('#shopInfo').hidden=!product
 if(product)$('#shopInfo').innerHTML='<a target="_blank" rel="noopener" href="'+product.url+'">SmadShop · '+priceMD(product.price)+'</a> · Simulare'
 $('#types').hidden=!state.island
 $('[data-group=isleColor]').hidden=!state.island
 $('[data-group=upperColor]').hidden=!state.upper
 $('#count').closest('.row').hidden=!state.island
 $('#doors').hidden=!state.upper

 updateThumbs()
 $('.atmos').hidden=flat
 $('#doors').disabled=!state.upper
 $('#doors span').textContent=state.openDoors&&state.upper?'Închide dulapul':'Deschide dulapul'
 $('#doors').setAttribute('aria-pressed',!!state.openDoors&&state.upper)
 $('#evening span').textContent=state.night?'Zi':'Seară'
 $('#evening').setAttribute('aria-pressed',!!state.night)
 $('#name').textContent=state.name
 $('#undo').disabled=!historyF.length;$('#redo').disabled=!future.length
 all('[role=switch]').forEach(b=>{b.setAttribute('aria-checked',state[b.dataset.key]);b.disabled=b.dataset.key==='lamps'&&!state.island})
 all('#types button').forEach((b,i)=>setSelected(b,state.island&&i===state.kind))
 $('#count').textContent=state.island?state.seats:0
 $('#less').disabled=!state.island||state.seats===0;$('#more').disabled=!state.island||state.seats>=Math.min(4,Math.floor(state.width/54))
 $('#move').hidden=!state.island||flat
 all('[data-mat]').forEach(b=>{let k=b.dataset.mat;setSelected(b,state[k]===b.dataset.val);$('#mat-'+k).textContent=finishes[state[k]][0]})
 for(const [key] of dims){
 const el=$('#dim-'+key)
 if(key==='x'){el.min=-limit();el.max=limit()}
 if(key==='gap')el.max=maxGap()
 el.disabled=key!=='room'&&!state.island
 el.value=state[key];el.previousElementSibling.lastChild.textContent=(el.disabled?'—':state[key]+' cm')
 }
 for(const [b,v]of [[$('#view3'),!flat],[$('#view2'),flat]]){b.classList.toggle('active',v);b.setAttribute('aria-pressed',v)}
}
all('[role=switch]').forEach(b=>b.onclick=()=>change({[b.dataset.key]:!state[b.dataset.key]}))
$('#evening').onclick=()=>change({night:!state.night})
$('#doors').onclick=()=>{
 if(!ready||!state.upper||!studio)return
 const old={...state}
 state.openDoors=!state.openDoors
 commit(old);studio.doors(state.openDoors)
}
$('#less').onclick=()=>change({seats:state.seats-1})
$('#more').onclick=()=>change({seats:state.seats+1})
$('#undo').onclick=()=>{future.push({...state});state=historyF.pop();sync();paint()}
$('#redo').onclick=()=>{historyF.push({...state});state=future.pop();sync();paint()}
function tab(i){
 all('.tabs button').forEach((el,j)=>{el.classList.toggle('active',i===j);el.setAttribute('aria-pressed',i===j)})
 all('.panel').forEach((el,j)=>el.hidden=i!==j);$('.panels').scrollTop=0
}
all('.tabs button').forEach((b,i)=>b.onclick=()=>tab(i))
const planCanvas=$('#plan')
function plan(){
 const c=planCanvas.getContext('2d'),w=planCanvas.clientWidth,h=planCanvas.clientHeight,dpr=Math.min(2,devicePixelRatio)
 planCanvas.width=w*dpr;planCanvas.height=h*dpr;c.scale(dpr,dpr)
 c.fillStyle='#f6f5f0';c.fillRect(0,0,w,h)
 const scale=planScale=Math.min((w-45)/(state.room+65),Math.max(h-24,92)/520)*panZoom
 c.translate(w/2,h/2-200*scale);c.scale(scale,scale)
 const l=-state.room/2,r=-l,depth=425
 function rect(x,y,a,b,fill,stroke='#6c746c',line=1.4){c.fillStyle=fill;c.fillRect(x,y,a,b);c.strokeStyle=stroke;c.lineWidth=line;c.strokeRect(x,y,a,b)}
 function label(t,x,y,size=14,col='#21392e'){c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='600 '+Math.max(size,10/scale)+'px M,Arial';c.fillText(t,x,y)}
 function segment(x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle='#658471';c.lineWidth=1.2;c.stroke()}
 rect(l,0,state.room,depth,'#fffefa','#2f3933',4)
 if(products[state.sku]){
 const item=products[state.sku]
 let edge=-item.size/2
 for(const w of item.units){rect(edge,0,w,60,'#d8d8ca');edge+=w}
 label(item.size+' cm',0,30)
 }else{
 for(let i=0;i<8;i++)rect(l+state.room/8*i,0,state.room/8,63,i===0||i>5?'#a3afa4':'#efebe1')
 rect(l+state.room*.252,12,61,39,'#ccd3cd')
 rect(r-200,10,57,41,'#657068')}
 label(state.room+' cm',0,-25,17)
 c.save();c.translate(r+18,211);c.rotate(-Math.PI/2);label('425 cm',0,0,13);c.restore()
 const a=state.width,d=state.depth,x=state.x,y=63+state.gap
 if(state.island){
 const m=state.kind===1?'#d4ae88':state.kind===2?'#e6dfcd':'#a5b6aa'
 rect(x-a/2,y,a,d,m,'#254835',2.2)
 label(a+' × '+d+' cm',x,y+d/2,17)
 segment(x,63,x,y-1);segment(x-5,63,x+5,63);segment(x-5,y-1,x+5,y-1)
 label(state.gap+' cm',x+40,63+state.gap/2)
 for(const [v,pos] of [[x-a/2-l,(l+x-a/2)/2],[r-x-a/2,(r+x+a/2)/2]]){
 c.save();c.translate(pos,y+d/2);if(v*scale<45)c.rotate(-Math.PI/2);label(v+' cm',0,0,13);c.restore()
 }
 for(let i=0;i<state.seats;i++){
 c.beginPath();c.arc(x+(i-(state.seats-1)/2)*Math.min(67,(a-10)/state.seats),y+d+19,20,0,Math.PI*2);c.fillStyle='#d6c7b3';c.fill();c.stroke()
 }
 }
}
function mode(two){
 if(!studio&&!two)return notify('Redarea 3D necesită WebGL.')
 flat=two;hostView()
}
function hostView(){
 $('#room').hidden=flat;planCanvas.hidden=!flat;sync()
 if(flat)plan();else if(ready){studio.resize();studio.build(state)}
}
$('#view2').onclick=()=>mode(true);$('#view3').onclick=()=>mode(false)
function resetCam(){
 if(studio)Object.assign(studio.view,{yaw:.25,pitch:.146,zoom:1})
 panZoom=1
 flat?plan():studio.draw()
}
$('#center').onclick=resetCam
function zoom(by){if(flat){panZoom=clamp(panZoom+by,.62,1.55);plan()}else{studio.view.zoom=clamp(studio.view.zoom+by,.87,1.57);studio.draw()}}
$('#out').onclick=()=>zoom(-.1);$('#in').onclick=()=>zoom(.1)
$('.stage').onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?-.055:.055)}
function full(){
 document.body.classList.toggle('wide')
 const text=document.body.classList.contains('wide')?'Ieși din ecran complet':'Ecran complet'
 $('#full').title=text;$('#full').setAttribute('aria-label',text)
}
$('#full').onclick=full
window.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
 e.preventDefault()
 if(document.body.classList.contains('menu'))$('#mobile').click()
 else if(document.body.classList.contains('wide'))full()
 else $('#return').click()
})
$('#move').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 const step=e.shiftKey?10:1
 if(e.key==='ArrowUp'||e.key==='ArrowDown')change({gap:state.gap+(e.key==='ArrowDown'?step:-step)})
 else change({x:state.x+(e.key==='ArrowRight'?step:-step)})
 notify('Distanță față de blat: '+state.gap+' cm · Deplasare: '+state.x+' cm')
}
let drag,pinch,ptrs=new Map()
const pointerDist=()=>{const [a,b]=[...ptrs.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
for(const el of [$('#room'),$('#move'),$('#plan')]){
 el.onpointerdown=e=>{
 if(!ready||e.button!==0)return
 e.preventDefault();if(el.id==="move")el.focus({preventScroll:true});el.setPointerCapture(e.pointerId)
 const x=e.clientX,y=e.clientY
 ptrs.set(e.pointerId,{x,y})
 if(ptrs.size>1){pinch=pointerDist();return}
 const move=el.id==='move'||flat
 if(move&&!state.island)return
 drag={x,y,move,id:e.pointerId,old:{...state},v:{...studio?.view},p:move&&!flat?studio.hit(x,y):null}
 }
 el.onpointermove=e=>{
 if(!ptrs.has(e.pointerId))return
 const x=e.clientX,y=e.clientY
 ptrs.set(e.pointerId,{x,y})
 if(ptrs.size>1){const dist=pointerDist();zoom((dist-pinch)*.002);pinch=dist;return}
 if(!drag||drag.id!==e.pointerId)return
 const dx=x-drag.x,dy=y-drag.y
 if(drag.move){
 if(flat){state.x=drag.old.x+dx/planScale;state.gap=drag.old.gap+dy/planScale}
 else{const h=studio.hit(x,y);if(!h||!drag.p)return;state.x=drag.old.x+(h.x-drag.p.x)*100;state.gap=drag.old.gap+(h.z-drag.p.z)*100}
 bounds();sync();flat?plan():studio.position()
 $('#hint').textContent='Distanță față de blat: '+state.gap+' cm'
 }else{
 const v=studio.view
 v.yaw=clamp(drag.v.yaw-dx*.005,-.55,.55)
 v.pitch=clamp(drag.v.pitch+dy*.004,-.09,.52)
 studio.draw()
 }
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
 ptrs.delete(e.pointerId)
 if(!drag)return
 if(drag.move){commit(drag.old);if(same(drag.old,state))tab(2)}
 drag=null;$('#hint').textContent=''
 }
}
const dialog=$('body > dialog:not(.request)')
function modal(title,body,wide=false){
 $('#title').textContent=title;$('#content').innerHTML=body;dialog.classList.toggle('wideDialog',wide);if(!dialog.open)dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
function ask(label,message,action,fn){
 modal(label,'<p></p><button class="solid"></button>')
 $('#content p').textContent=message
 $('#content button').textContent=action
 $('#content button').onclick=()=>{dialog.close();fn()}
}
$('#clear').onclick=()=>ask('Revii la modelul inițial?','Poți recupera configurația anterioară cu butonul de anulare.','Resetează',()=>{change(variants[state.sku>=0?state.sku+6:Math.max(0,variants.findIndex(v=>v.name===state.name))]);resetCam();tab(0)})
function saved(){try{return JSON.parse(localStorage.getItem('forma-kitchens-1'))||[]}catch{return []}}
function keep(list){try{localStorage.setItem('forma-kitchens-1',JSON.stringify(list));return true}catch{notify('Nu s-a putut salva pe dispozitiv.');return false}}
function nameForm(save){
 modal(save?'Salvează proiectul':'Redenumește proiectul','<form><label>Numele proiectului<input required maxlength="36" autocomplete="off"></label><button class="solid">'+(save?'Salvează':'Aplică')+'</button></form>'+(save?'<p class="note">Proiectele se păstrează în acest browser, pe acest dispozitiv.</p>':''))
 const input=$('#content input')
 input.value=state.name;input.focus();input.select()
 $('#content form').onsubmit=e=>{
 e.preventDefault();const name=input.value.trim();if(!name)return input.focus()
 if(!save){change({name});dialog.close();return}
 const list=saved().filter(p=>p.name!==name)
 const doSave=()=>{if(keep([{...state,name},...list])){state.name=name;sync();dialog.close();notify('Proiect salvat pe acest dispozitiv')}}
 if(list.length!==saved().length)ask('Actualizezi proiectul?',name+' există deja. Versiunea salvată va fi înlocuită.','Actualizează',doSave)
 else doSave()
 }
}
$('#save').onclick=()=>nameForm(true);$('#rename').onclick=()=>nameForm(false)
function library(){
 const list=saved()
 modal('Proiectele mele',list.length?'':'<p>Nu ai proiecte salvate în acest browser.</p><button class="solid">Salvează bucătăria curentă</button>')
 if(!list.length)$('#content button').onclick=()=>nameForm(true)
 list.forEach(p=>{
 const el=document.createElement('div');el.className='project'
 el.innerHTML='<button><strong></strong><small></small></button><button aria-label="Șterge proiectul">'+icon('trash')+'</button>'
 el.querySelector('strong').textContent=p.name
 el.querySelector('small').textContent=p.island?names[p.kind]+' · '+p.width+' × '+p.depth+' cm':'Fără insulă'
 el.firstChild.onclick=()=>{dialog.close();change({sku:-1,...p});resetCam();tab(0)}
 el.lastChild.onclick=()=>ask('Ștergi proiectul?',p.name,'Șterge',()=>{keep(list.filter(i=>i!==p));library()})
 $('#content').append(el)
 })
}
$('#library').onclick=library
$('#looks').onclick=()=>{
 if(!ready)return notify('Se pregătesc modelele…')
 if(studio&&!previews){const wasFlat=flat;$('#room').hidden=false;previews=studio.renderOptions(variants,state);$('#room').hidden=wasFlat}
 modal('Colecții','<div class="choices"></div>',true)
 variants.forEach((p,i)=>{
 const b=document.createElement('button')
 if(previews){const image=new Image();image.src=previews[i];image.alt='';b.append(image)}
 b.append(p.name);b.onclick=()=>{dialog.close();change(p);resetCam();tab(0)}
 $('.choices').append(b)
 })
}
$('#home').onclick=()=>tab(0)
$('#mobile').onclick=()=>$('#mobile').setAttribute('aria-expanded',document.body.classList.toggle('menu'))
document.addEventListener('click',e=>{if(!$('#mobile').contains(e.target)){document.body.classList.remove('menu');$('#mobile').setAttribute('aria-expanded',false)}})
$('#download').onclick=()=>{
 if(!ready)return
 const a=document.createElement('a')
 a.href=(flat?planCanvas:studio.canvas).toDataURL('image/png');a.download='FORMA-'+state.name+(flat?'-plan':'-3D')+'.png';a.click()
}
new ResizeObserver(()=>{if(ready)flat?plan():studio.resize()}).observe($('.stage'))
async function startApp(){
 sync()
 if(studio){
 await studio.init()
 $('#palette [data-val=marble]').style.backgroundImage='url('+studio.marbleSample()+')'
 }else{
 $('#view3').disabled=true
 all('#types img').forEach(el=>el.hidden=true)
 notify('Este disponibil planul 2D. Modul 3D necesită WebGL.')
 }
 ready=true;hostView();$('.load').hidden=true;$('#types').setAttribute('aria-busy','false')
 if(parent!==window)parent.postMessage('ready',location.origin)
}
$('#return').onclick=()=>{if(parent===window)location.href='./';else parent.postMessage('close',location.origin)}
addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||!ready)return
 const k=e.data?.forma
 if(!k)return
 if(dialog.open)dialog.close()
 if(document.body.classList.contains('wide'))full()
 if(k==='saved')library()
 else if(k==='materials'){mode(!studio);tab(1)}
 else if(/^[0-8]$|^finish:[0-2]:(body|upperColor|top)$/.test(k)){
 const [,num,field]=k.split(':')
 const preset=variants[Number(num??k)]
 const use=()=>{
 if(!same(state,preset))change(preset)
 mode(!studio);resetCam();tab(field?1:0)
 if(field){
 const row=$('[data-group="'+field+'"]')
 $('.panels').scrollTop=row.offsetTop-8
 row.querySelector('.selected')?.focus({preventScroll:true})
 }
 }
 if(historyF.length&&!same(state,preset)&&!variants.some(v=>same(v,state)))ask('Deschizi colecția '+preset.name+'?','Poți reveni la varianta curentă folosind butonul de anulare.','Deschide',use)
 else use()
 }
})
startApp()

$('#quote').onclick=()=>{
 const s=state
 askForma([s.name,products[s.sku]?'Model de referință: Yasen '+products[s.sku].title+' · '+products[s.sku].size+' cm':'','Lățimea bucătăriei: '+s.room+' cm','Fronturi: '+finishes[s.body][0],'Blat: '+finishes[s.top][0],'Pardoseală: '+finishes[s.floorColor||'floor'][0],'Dulapuri suspendate: '+(s.upper?finishes[s.upperColor][0]:'nu'),s.island?['Insulă: '+names[s.kind]+' · '+finishes[s.isleColor][0],s.width+' × '+s.depth+' cm · '+s.seats+' scaune','Distanță față de blat: '+s.gap+' cm','Deplasare laterală: '+s.x+' cm','Lămpi: '+(s.lamps?'da':'nu')].join('\n'):'Fără insulă'].filter(Boolean).join('\n'))
}
