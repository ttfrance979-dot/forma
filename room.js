const studio=(()=>{
const T=THREE,host=document.querySelector('#room')
let renderer,scene,isle,view={yaw:.25,pitch:.146,zoom:1},s,textureCache={},pool=[],camera=new T.PerspectiveCamera(42,1,.04,70)
try{renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true})}catch(e){return null}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
host.append(renderer.domElement)
const finish=finishFrame(renderer)
const vec=(...a)=>new T.Vector3(...a),pi=Math.PI,plane=new T.Plane(vec(0,1,0),-.93)
const loader=new T.TextureLoader(),base={oak:'oak_veneer_01',ash:'white_oak_veneer',black:'black_oak_veneer',walnut:'american_walnut_veneer',floor:'herringbone_parquet',stone:'marble_01',trees:'trees'}
const matColors={oak:0xfff5e6,ash:0xfff6e2,black:0x837971,walnut:0xba8e66,floor:0xffeccf,stone:0xfffcf0,trees:0xffffff,cream:0xe6dfcf,sage:0x818979,pine:0x3c5147,clay:0xa76450,graphite:0x303130,white:0xf6f4ee,marble:0xfffefa}
const maps={}
let environment
function init(){
 const hdri=async()=>{
 try{
 const raw=await new T.RGBELoader().loadAsync('assets/studio.hdr')
 const env=new T.PMREMGenerator(renderer)
 environment=env.fromEquirectangular(raw).texture
 raw.dispose();env.dispose()
 }catch{}
 }
 return Promise.all([hdri(),...Object.entries(base).map(async ([k,v])=>{
 try{let t=await loader.loadAsync('assets/'+v+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;maps[k]=t}catch(e){}
 })])
}
function canvasTexture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
maps.marble=canvasTexture(1024,(c,n)=>{
 c.fillStyle='#f4f1e9';c.fillRect(0,0,n,n)
 let a=c.getImageData(0,0,n,n)
 for(let i=0;i<a.data.length;i+=4){const q=(Math.random()-.5)*10;for(let j=0;j<3;j++)a.data[i+j]+=q}
 c.putImageData(a,0,0)
 for(let i=0;i<49;i++){
 let x=Math.random()*n,y=Math.random()*n-650,v=Math.random()*.96-.12
 c.beginPath();c.moveTo(x,y)
 for(let k=0;k<220;k++){x+=v*8+(Math.random()-.5)*13;y+=Math.random()*8;v+=(Math.random()-.5)*.21;c.lineTo(x,y)}
 c.strokeStyle='rgba(127,118,108,'+(Math.random()*.14+.04)+')';c.lineWidth=Math.random()*2;c.stroke();c.lineWidth=9;c.strokeStyle='#857e740b';c.stroke()
 }
})
const shade=canvasTexture(128,(c,n)=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000');g.addColorStop(.5,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,n,n)
})
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),quad=new T.PlaneGeometry(),forms={}
let materials={}
function tex(k,rx,ry,off=0){
 const key=[k,rx,ry,off].join(':')
 if(!maps[k])return null
 if(!textureCache[key]){const t=maps[k].clone();t.repeat.set(rx,ry);t.offset.set(off,0);t.needsUpdate=true;textureCache[key]=t}
 return textureCache[key]
}
function mat(k,rx=1,ry=1,off=0){
 if(k?.isMaterial)return k
 const key=[k,rx,ry,off].join('|')
 const metal=k===0x23221e||k===0x777570||k===0x73706b
 const polished=k==='marble'||k==='stone'||k===0x141718||k===0x212121
 return materials[key]??=new T.MeshStandardMaterial({map:tex(k,rx,ry,off),color:matColors[k]??k,roughness:polished?.22:metal?.26:.55,metalness:metal?.72:k===0x141718?.45:.01,envMapIntensity:polished?.42:metal?.82:.21})
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,m,x,y,z,w=1,h=1,d=1){
 const b=new T.Mesh(geo,mat(m));b.position.set(x,y,z);b.scale.set(w,h,d);b.castShadow=b.receiveShadow=true;p.add(b);return b
}
function box(p,m,x,y,z,w,h,d){
 if(w>.13&&w<3.75&&h>.025&&d>.027&&h<3&&m!==0xeeeae1){
 const k='r'+[w,h,d].join('_')
 return mesh(p,forms[k]??=new T.RoundedBoxGeometry(w,h,d,1,Math.min(.007,h*.24,d*.23)),m,x,y,z)
 }
 return mesh(p,cube,m,x,y,z,w,h,d)
}
function ell(p,m,x,y,z,w,h,d){return mesh(p,ball,m,x,y,z,w,h,d)}
function cyl(p,m,x,y,z,r,h,rt=r){
 const ratio=rt/r,key='c'+ratio
 return mesh(p,forms[key]??=new T.CylinderGeometry(ratio,1,1,36),m,x,y,z,r,h,r)
}
function rod(p,m,a,b,r){
 const v=vec(...a),u=vec(...b),mid=v.clone().lerp(u,.5)
 const o=cyl(p,m,mid.x,mid.y,mid.z,r,v.distanceTo(u));o.quaternion.setFromUnitVectors(vec(0,1,0),u.sub(v).normalize());return o
}
function shadow(p,x,y,z,w,d,opacity=.42){
 const m=materials['shadow'+opacity]??=new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false})
 const b=mesh(p,quad,m,x,y,z,w,d,1);b.rotation.x=-pi/2;b.castShadow=b.receiveShadow=false
}
const brass=new T.MeshStandardMaterial({color:0xe3b47e,roughness:.26,metalness:.8}),iron=0x23221e,glass=0x141718
function lit(color){return materials['glow'+color]??=new T.MeshBasicMaterial({color})}
let moving=[],animation,small=false
function doors(value){
 cancelAnimationFrame(animation)
 const begin=performance.now(),pos=moving.map(h=>h.rotation.y)
 function tick(now){
 const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min((now-begin)/620,1)
 moving.forEach((obj,i)=>obj.rotation.y=T.MathUtils.lerp(pos[i],value?obj.userData.end:0,f*f*(3-2*f)))
 draw()
 if(f<1)animation=requestAnimationFrame(tick)
 }
 animation=requestAnimationFrame(tick)
}
function lights(p,mini=false){
 const night=!mini&&s.night
 p.add(new T.HemisphereLight(night?0x92a2cc:0xfffefd,0xffeee3,mini?1.72:night?.42:.99))
 const sun=new T.DirectionalLight(night?0x89b8ff:0xffedda,mini?1.9:night?.13:2.01);sun.position.set(-5.9,4.3,2.9);p.add(sun)
 if(!mini){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.1,far:16});sun.shadow.bias=-.00022;sun.shadow.normalBias=.012;sun.shadow.radius=3}
 const fill=new T.DirectionalLight(night?0xffc179:0xfffaff,mini?.65:night?.22:.46);fill.position.set(3,1.5,4);p.add(fill)
}
function plant(p,x,y,z,scale=1){
 let g=group(p,x,y,z);g.scale.setScalar(scale)
 cyl(g,0xb69c82,0,.105,0,.089,.21,.112);cyl(g,0x48392a,0,.211,0,.098,.008)
 for(let i=0;i<20;i++){
  const a=2.4*i,h=.32+.18*(.5+.5*Math.sin(i*61)),l=.12+.095*Math.cos(i*3.2)
  let t=group(g);t.rotation.y=a
  rod(t,0x404e26,[0,.18,0],[l,h,0],.0035)
  ell(t,[0x435332,0x506539,0x79844b,0x2c4728][i%4],l,h,0,.043,.109,.016).rotation.z=-.74-l*2
 }
 shadow(g,0,.003,0,.41,.36)
}
function island(p,c,mini=false){
 const w=c.width/100,d=c.depth/100,g=group(p),a=c.kind,base=c.body,top=c.top
 const core=c.isleColor||'oak'
 box(g,iron,0,.055,-.07,w-.22,.11,d-.33)
 box(g,core,0,.48,-.075,w-.12,.78,d-.235)
 const front=d/2-.185
 for(let i=0;i<4;i++){
  const cw=(w-.12)/4
  if(a!==3||i<2)box(g,a===1?0x443528:mat(core,.35,.88,i*.18),(i-1.5)*cw,.48,front,cw-.01,.775,.036)
 }
 if(a===3){
  const side=(w-.12)/2
  box(g,mat('oak'),side/2,.47,front+.02,side,.77,.045)
  for(const y of [.108,.48,.854])box(g,'oak',side/2,y,front+.101,side,.035,.20)
  for(let i=0;i<4;i++){
   cyl(g,i%2?'cream':0xc2ab8f,.23+i*.144,.24,front+.103,.06,.21,.05)
   box(g,i%2?'graphite':0xd4c3ac,.19+i*.07,.64,front+.113,.06,.27,.145)
  }
 }
 if(a===1)for(let i=.021;i<w-.12;i+=.042){
  box(g,mat(core,.08,.91,Math.floor(i*9)%7/7),-w/2+.06+i,.48,front+.025,.029,.781,.022)
 }
 if(!mini&&c.decor){
 const vase=group(g,w*.32,.936,-.13)
 shadow(vase,0,.002,0,.5,.45)
 const vaseBody=forms.vase??=new T.LatheGeometry([[.08,0],[.089,.015],[.1,.11],[.102,.18],[.093,.225],[.059,.262],[.05,.273],[.05,.313],[.042,.313],[.042,.28]].map(t=>new T.Vector2(...t)),36)
 mesh(vase,vaseBody,0xd6c8ad,0,0,0)
 for(let i=0;i<7;i++){
 const branch=group(vase);branch.rotation.y=i*2.399
 const len=.19+Math.sin(i)*.105,height=.60+Math.cos(i*3)*.128
 rod(branch,0x645533,[0,.23,0],[len,height,0],.002)
 for(let j=0;j<9;j++){
 const leaf=group(branch,len*(.33+j*.08),.23+(height-.23)*(.33+j*.08),0)
 leaf.rotation.y=Math.sin(j*2.15)*2.1
 ell(leaf,j%3===0?0x495831:0x6b8050,.027,.01,0,.043,.005,.022).rotation.z=.43+.44*Math.sin(j)
 }
 }
 }
 box(g,mat(top,1.3,.6),0,.9,0,w,.067,d)
 for(const sign of [-1,1]){
 const waterfall=a===2
 box(g,mat(waterfall?top:core,.77,.97),sign*(w/2-.034),waterfall?.435:.48,waterfall?0:-.067,.066,waterfall?.87:.78,waterfall?d:d-.215)
 }
 shadow(g,0,.006,0,w*1.52,d*1.82,.56)
 if(!mini&&c.decor){
 const k=group(g,-w*.29,.936,-.04)
 shadow(k,0,.002,0,.6,.44)
 cyl(k,0x6b4830,0,.045,0,.112,.09,.207)
 for(let i=0;i<7;i++)ell(k,i%3?0xa09838:0xddac3e,.115*Math.sin(i*1.8),.102+i*.005,.087*Math.cos(i*1.8),.056,.053,.053)
 }
 if(!mini)for(let i=0;i<c.seats;i++)stool(g,(i-(c.seats-1)/2)*Math.min(.67,(w-.1)/c.seats),d/2+.178)
 return g
}
function stool(g,x,z){
 const p=group(g,x,0,z);shadow(p,0,.007,0,.77,.72)
 for(const a of [-1,1])for(const b of [-1,1])rod(p,iron,[a*.166,.015,b*.166],[a*.117,.66,b*.117],.016)
 const hoop=mesh(p,forms.ring??=new T.TorusGeometry(.216,.011,10,48),brass,0,.222,0);hoop.rotation.x=pi/2
 cyl(p,'walnut',0,.638,0,.201,.05,.207);cyl(p,0xcdbaa1,0,.676,0,.199,.053);ell(p,0xdecdb6,0,.7,0,.20,.026,.20)
 for(const a of [-1,1])rod(p,iron,[a*.134,.63,.12],[a*.146,.86,.156],.012)
 const back=mesh(p,forms.back??=new T.CylinderGeometry(.219,.217,.10,32,1,true,-1.03,2.06),mat('oak'),0,.855,0)
 back.material.side=T.DoubleSide
}
function room(p,c){
 const wall=0xeeeae1,bl=0x34332d,W=c.room/100,H=3.04,Z=-1.86,L=-W/2,R=W/2
 const ground=mesh(p,quad,mat(c.floorColor||'floor',3.9,4.2),0,0,1.52,W+5,9);ground.rotation.x=-pi/2
 box(p,wall,0,1.54,Z-.051,W+.19,3.15,.1)
 box(p,wall,0,H+.055,.9,W+3,.11,9).castShadow=false
 box(p,wall,R+.05,1.53,.92,.1,3.1,5.65).castShadow=false
 const windowMat=new T.MeshBasicMaterial({map:maps.trees,color:c.night?0x344a6b:0xffffff})
 pool.push(windowMat)
 const outside=mesh(p,quad,windowMat,L-.07,1.56,.35,5,3.18);outside.rotation.y=pi/2;outside.castShadow=false
 const veil=mesh(p,quad,materials.veil??=new T.MeshBasicMaterial({color:0xfffcf5,opacity:.41,transparent:true}),L-.04,1.56,.35,5,3.18);veil.material.opacity=c.night?.015:.36;veil.rotation.y=pi/2;veil.castShadow=false
 for(const [z,d] of [[Z+.52,1.04],[2.55,1]])box(p,wall,L-.04,1.55,z,.12,3.1,d).castShadow=false
 for(const y of [.07,2.91])box(p,wall,L,y,.62,.16,.32,3.04).castShadow=false
 for(const z of [-.84,.135,1.11,2.085])box(p,iron,L+.025,1.47,z,.085,2.68,.045)
 for(let i=0;i<2;i++)box(p,iron,L+.03,i?2.75:.23,.62,.08,.06,2.95)
 if(products[c.sku]){
 const item=products[c.sku],total=item.size/100
 let edge=-total/2
 const tall=c.sku===2,work=total-(tall?.6:0)
 box(p,c.top,-total/2+work/2,.849,Z+.30,work,.045,.60)
 box(p,0xc5bcae,-total/2+work/2,1.19,Z+.015,work,.63,.03)
 for(const [i,cm] of item.units.entries()){
 const w=cm/100,x=edge+w/2,col=tall&&i===3
 box(p,iron,x,.055,Z+.23,w-.01,.11,.435)
 box(p,c.body,x,col?1.07:.465,Z+.246,w-.006,col?1.92:.716,.49)
 const count=cm===80?2:1
 for(let k=0;k<count;k++){
 const dw=w/count,cx=edge+dw*(k+.5)
 box(p,c.body,cx,col?1.07:.465,Z+.503,dw-.006,col?1.92:.706,.022)
 box(p,iron,cx,.773,Z+.525,.145,.011,.025)
 if(cm===40)for(let m=1;m<=(tall?2:1);m++)box(p,iron,cx,.817-m*.21,Z+.516,dw-.006,.004,.004)
 }
 if(!col&&c.upper){
 const h=tall?.715:cm===60?.4:.6,y=2.16-h/2
 box(p,'oak',x,y,Z+.02,w-.006,h,.04)
 for(const yy of [y-h/2,y,y+h/2])box(p,'oak',x,yy,Z+.15,w-.008,.016,.285)
 for(const side of [-1,1])box(p,c.upperColor,x+side*(w/2-.011),y,Z+.15,.018,h,.285)
 for(let k=0;k<count;k++){
 const dw=w/count,s=k?-1:1
 const hinge=group(p,edge+(k+(k?1:0))*dw,y,Z+.305)
 box(hinge,c.upperColor,s*dw/2,0,0,dw-.006,h-.01,.022)
 box(hinge,iron,s*dw/2,-h/2+.048,.025,.135,.012,.021)
 if(i===0){hinge.userData.end=-s*1.35;hinge.rotation.y=c.openDoors?hinge.userData.end:0;moving.push(hinge)}
 }
 }
 shadow(p,x,.005,Z+.48,w*1.4,.69,.54)
 edge+=w
 }
 if(c.decor){plant(p,-total/2+.21,.875,Z+.27,.55);cyl(p,'walnut',-total/2+work-.3,.92,Z+.31,.16,.09,.10)}
 return
 }
 const n=6,mid=W-1.94,x0=L+.65,dx=mid/n
 const x=x0+mid/2
 box(p,0x35352f,0,.06,Z+.267,W,.12,.51)
 box(p,bl,x,.51,Z+.275,mid,.786,.55)
 if(c.upper){
 box(p,0x685447,x,2.2,Z+.048,mid,1.17,.026)
 for(const level of [1.62,1.99,2.36,2.775])box(p,'oak',x,level,Z+.205,mid,.024,.30)
 for(let j=0;j<=6;j++)box(p,0x907859,x0+j*dx,2.2,Z+.20,.021,1.166,.30)
 for(let j=0;j<6;j++){
 const middle=x0+dx*(j+.5)
 for(let level=0;level<3;level++){
 const yy=1.635+.37*level
 if((level+j)%2===0){
 for(let k=0;k<4;k++)cyl(p,level===1?0xc4b295:0xf2ece2,middle,yy+.016+.031*k,Z+.21,.094,.032,.136)
 cyl(p,0xdacdb8,middle,yy+.17,Z+.216,.069,.085,.108)
 }else for(let k=0;k<3;k++){
 const pos=middle+(k-1)*.124,ht=.15+.04*((k+j)%3)
 cyl(p,[0xcab092,0xede4d6,0x7a8675][k],pos,yy+ht/2,Z+.206,.053,ht,.057)
 cyl(p,'walnut',pos,yy+ht+.01,Z+.206,.058,.019)
 }
 }
 }
 }
 box(p,mat(c.top,1.48,.72),x,.902,Z+.312,mid,.055,.624)
 box(p,mat(c.top,1.36,.75),x,1.38,Z+.018,mid,.94,.032)
 for(let i=0;i<n;i++){
 const a=x0+(i+.5)*dx
 const rows=[0,4,5].includes(i)?2:1
 for(let k=0;k<rows;k++)box(p,mat(c.body,.45,.84,i*.11),a,.12+(.75/rows)*(k+.5),Z+.565,dx-.008,.75/rows-.014,.053)
 if(c.upper){
 const sign=i%2===0?1:-1
 const movable=i===2||i===3
 const hinge=group(p,a-sign*(dx/2-.006),2.2,Z+.357)
 const panel=group(hinge,sign*(dx/2-.006),0,0)
 box(panel,mat(c.upperColor,.4,1.0,i*.159),0,0,.012,dx-.012,1.18,.025)
 const framed=c.upperColor==='cream'||c.upperColor==='white'
 if(framed)for(const side of [-1,1]){
 box(panel,c.upperColor,(dx*.5-.033)*side,0,.032,.049,1.166,.018)
 box(panel,c.upperColor,0,side*.557,.032,dx-.116,.052,.018)
 }
 const hx=sign*(dx*.5-.041)
 if(framed||movable){
 box(panel,iron,hx,-.405,.073,.014,.175,.013)
 for(const q of [-1,1])box(panel,iron,hx,-.405+q*.078,.052,.011,.012,.041)
 }
 if(movable){
 hinge.userData.end=-sign*1.34
 moving.push(hinge)
 hinge.rotation.y=c.openDoors?hinge.userData.end:0
 }
 }else{
 box(p,'oak',a,1.67,Z+.13,dx,.045,.24)
 if(c.decor&&i%2===1)cyl(p,0xdbcfc0,a,1.81,Z+.13,.067,.24,.049)
 }
 }
 box(p,lit(0xffeac2),x,c.upper?1.603:1.642,Z+.22,mid,.014,.028)
 for(const a of [-1.5,-.5,.5,1.5]){
 const light=new T.PointLight(0xffd89c,c.night?.64:.24,1.44,1.32);light.position.set(x+a*mid*.245,1.53,Z+.33);p.add(light)
 }
 for(const [i,a] of [L+.323,R-.964,R-.322].entries()){
 box(p,bl,a,1.446,Z+.28,.641,2.66,.56)
 const m=mat(c.body,.57,1,i*.185)
 if(i!==1){
 for(const [y,h]of [[1.13,2.02],[2.47,.64]])box(p,m,a,y,Z+.588,.635,h-.008,.065)
 box(p,iron,a+(i===0?.26:-.257),1.17,Z+.638,.016,.58,.027)
 }else{
 for(const [y,h] of [[.54,.83],[2.175,1.226]])box(p,m,a,y,Z+.59,.635,h,.066)
 box(p,glass,a,1.255,Z+.607,.63,.59,.064)
 box(p,0x323332,a,1.48,Z+.649,.623,.128,.025)
 box(p,0x212121,a,1.205,Z+.645,.54,.327,.01)
 for(let j=-1;j<2;j++)box(p,0x424242,a,1.198+j*.076,Z+.651,.48,.006,.014)
 for(const b of [-1,1])cyl(p,0x73706b,a+b*.215,1.486,Z+.667,.031,.024).rotation.x=pi/2
 box(p,lit(0xffdfb9),a,1.48,Z+.67,.065,.013,.01)
 box(p,0x777570,a,1.385,Z+.684,.566,.026,.059)
 }
 }
 const sink=x0+dx*1.62
 box(p,iron,sink,.937,Z+.335,.65,.015,.392)
 box(p,0x343538,sink,.945,Z+.335,.60,.003,.351)
 cyl(p,0x777570,sink,.948,Z+.28,.041,.004)
 cyl(p,iron,sink,.951,Z+.28,.025,.005)
 const tap=group(p,sink,.933,Z+.111)
 cyl(tap,iron,0,.126,0,.018,.26)
 const arc=mesh(tap,forms.tap??=new T.TorusGeometry(.104,.016,10,30,pi),iron,0,.255,.104);arc.rotation.y=pi/2
 cyl(tap,iron,0,.222,.208,.019,.072)
 box(p,glass,x0+mid*.78,.939,Z+.325,.70,.017,.478)
 if(c.decor){
 plant(p,x0+.27,.931,Z+.28,.82)
 for(let k=0;k<2;k++)box(p,mat('oak'),x0+mid-.32-k*.17,1.139,Z+.135+k*.045,.25,.425-k*.089,.035).rotation.x=.14
 const pot=group(p,x-.04,.933,Z+.25)
 cyl(pot,0xc9bd9e,0,.09,0,.067,.18,.081)
 for(let k=0;k<5;k++)rod(pot,0x875536,[0,.1,0],[Math.sin(k*2)*.09,.28+.057*Math.cos(k),.052*Math.cos(k*3)],.011)
 plant(p,L+.29,0,-.77,1.75)
 for(const level of [1.32,1.94]){
 box(p,'oak',R-.14,level,.04,.28,.048,1.55)
 for(let k=0;k<3;k++)cyl(p,k===0?0x565343:0xddd0bc,R-.15,level+.14+k*.025,-.47+k*.19,.077,.234+k*.05,.058)
 }
 plant(p,R-.143,1.345,.51,.81)
 }
 for(let i=0;i<8;i++)shadow(p,L+.32+i*W/8,.004,Z+.52,1.66,.72,.63)
 for(let i=0;i<7;i++)shadow(p,L+.07+i*W/7,.934,Z+.05,1.76,.4,.43)
}
function hanging(p,c){
 if(!c.island||!c.lamps)return
 for(const i of [-1,1]){
 const a=group(p,i*c.width*.0022,0,0)
 cyl(a,iron,0,2.527,0,.006,1.082)
 cyl(a,iron,0,3.018,0,.063,.038)
 cyl(a,brass,0,2.076,0,.032,.145)
 cyl(a,iron,0,1.973,0,.228,.166,.073)
 cyl(a,lit(0xffefcf),0,1.89,0,.214,.008)
 const light=new T.PointLight(0xffcf8c,c.night?2.35:.58,2.5);light.position.y=1.817;a.add(light)
 }
}
function dispose(){
 cancelAnimationFrame(animation);moving=[]
 if(!scene)return
 scene.traverse(a=>{if(a.isLight)a.dispose()})
 pool.forEach(m=>m.dispose());pool=[]
}
function build(state){
 dispose()
 s=state;scene=new T.Scene()
 if(environment)scene.environment=environment
 scene.background=new T.Color(0xf3efe6)
 lights(scene);room(scene,s)
 isle=group(scene)
 if(s.island){island(isle,s);hanging(isle,s)}
 position()
}
function position(){isle.position.set(s.x/100,0,-1.23+(s.gap+s.depth/2)/100);draw()}
function draw(){
 if(!scene)return
 const aspect=host.clientWidth/host.clientHeight
 camera.aspect=aspect
 const distance=5.54/view.zoom*(products[s.sku]&&!s.island?0.68:1)
 const center=vec(-.08,.99,-.27)
 camera.fov=Math.min(70,Math.max(39,2*Math.atan(3.29/(aspect*6.85))*180/pi))
 camera.position.copy(center).add(vec(Math.sin(view.yaw)*distance*Math.cos(view.pitch),Math.sin(view.pitch)*distance,Math.cos(view.yaw)*distance*Math.cos(view.pitch)))
 camera.position.y=Math.min(2.943,camera.position.y)
 camera.lookAt(center);camera.updateProjectionMatrix()
 finish(scene,camera)
 const pos=vec(isle.position.x,.94,isle.position.z).project(camera),move=document.querySelector('#move')
 move.style.left=(pos.x+1)*50+'%';move.style.top=(1-pos.y)*50+'%'
}
function resize(){if(host.clientWidth&&host.clientHeight){renderer.setSize(host.clientWidth,host.clientHeight);draw()}}
function hit(x,y){
 const ray=new T.Raycaster(),r=host.getBoundingClientRect()
 ray.setFromCamera({x:(x-r.left)*2/r.width-1,y:1-(y-r.top)*2/r.height},camera)
 return ray.ray.intersectPlane(plane,vec(0,0,0))
}

function thumbs(state){
 const results=[]
 renderer.setSize(315,210,false)
 for(let i=0;i<4;i++){
 const mini=new T.Scene();if(environment)mini.environment=environment
 lights(mini,true)
 const cam=new T.OrthographicCamera(-1.69,1.69,1.13,-1.13,.03,25)
 cam.position.set(3.4,3.16,5.95)
 cam.lookAt(0,.46,0)
 island(mini,{...state,width:236,depth:105,kind:i},true)
 renderer.render(mini,cam);results.push(renderer.domElement.toDataURL())
 mini.traverse(o=>{if(o.isLight)o.dispose()})
 }
 resize();return results
}
function renderOptions(presets,state){
 const orig={...view};Object.assign(view,{yaw:.21,pitch:.125,zoom:1})
 const imgs=[]
 renderer.setSize(560,374,false)
 for(const opt of presets){
 build(opt);imgs.push(renderer.domElement.toDataURL('image/jpeg',.9))
 }
 Object.assign(view,orig);resize();build(state);return imgs
}
return {marbleSample:()=>maps.marble.image.toDataURL(),init,doors,build,position,hit,view,resize,draw,thumbs,renderOptions,canvas:renderer.domElement}
})()
