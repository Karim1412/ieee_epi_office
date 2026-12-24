// Kalb Badis. Dimensions in metres. The robot faces local +Z.
import {handheld} from './landscape.js'
import {T,pi,group,mesh,mat,basic,box,cyl,ball,plane,rod,cable,label,draw,batch,floorShadow,mats} from './studio.js'

const upper=.19,lower=.205,height=.346,sole=.024
const {sin,cos,acos,atan2,hypot,abs,min,max}=Math
const clamp=(x,a,b)=>min(b,max(a,x))

// Rounded, tapered housing built from a sequence of cross-sections.
function shell(parent,rings,material,power=.68){
 const n=handheld?18:28,verts=[],uv=[],indices=[],squircle=x=>Math.sign(x)*abs(x)**power
 for(let j=0;j<rings.length;j++){
  const [z,rx,ry,y=0]=rings[j]
  for(let i=0;i<n;i++){
   let t=i*2*pi/n
   verts.push(rx*squircle(cos(t)),y+ry*squircle(sin(t)),z)
   uv.push(i/n,j/(rings.length-1))
   const a=j*n+i,b=j*n+(i+1)%n
   if(j)indices.push(a-n,b-n,a,b-n,b,a)
  }
 }
 const end=(rings.length-1)*n
 for(let i=1;i<n-1;i++)indices.push(0,i+1,i,end,end+i,end+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return mesh(parent,g,material)
}
function axle(p,side,x,y,z,r,w,material,n=18){
 const a=cyl(p,r,w,material,x*side,y,z,r,n);a.rotation.z=pi*.5;return a
}
function roundel(p,side,x,y,z,r,body,trim){
 axle(p,side,x,y,z,r,.028,trim)
 axle(p,side,x+.014,y,z,r*.94,.011,body)
 axle(p,side,x+.02,y,z,r*.74,.004,trim)
 axle(p,side,x+.023,y,z,r*.665,.004,body)
 axle(p,side,x+.026,y,z,r*.19,.003,mats.steel,8)
 for(let j=0;j<3;j++){
  const a=j*2*pi/3
  axle(p,side,x+.025,y+r*.51*cos(a),z+r*.51*sin(a),.002,.002,mats.black,6)
 }
}
function makeLeg(p,side,front,m){
 const {white,teal,joint,carbon}=m
 const thigh=group(p),shin=group(p),foot=group(p)
 // Thigh and shin rotate independently about the exposed servo axles.
 const arm=group(thigh);arm.rotation.x=pi/2
 shell(arm,[[-.042,.013,.015],[-.037,.025,.03],[-.02,.037,.044],[.003,.039,.048],[.039,.036,.046],[.114,.027,.032],[.17,.024,.031],[.193,.023,.029],[.211,.016,.02],[.214,.006,.009]],white,.82)
 roundel(thigh,side,.021,0,0,.044,white,joint)
 const marking=group(thigh,.033*side,-.081,0,side*pi/2)
 marking.rotation.z=side*-.128
 for(let j=0;j<4;j++){
  const stripe=plane(marking,.039-j*.003,j===0?.011:.006,teal,0,.034-j*.012,.003)
  stripe.rotation.z=side*.33
 }
 const print=plane(marking,.055,.014,label('SUPER',{aspect:4,fg:'#172630',font:'900 94px Arial'}),0,-.043,.002)
 print.rotation.z=-pi*.5
 axle(thigh,side,.004,-upper,0,.029,.053,joint)
 axle(thigh,side,.026,-upper,0,.024,.01,teal)
 axle(thigh,side,.031,-upper,0,.019,.005,white)
 axle(thigh,side,.034,-upper,0,.008,.003,mats.steel,8)
 cable(shin,[[0,0,0],[0,-.035,-.006],[0,-.111,-.009],[0,-.176,-.002],[0,-lower,0]],.012,carbon,8,8)
 rod(shin,[0,-.013,-.002],[0,-.059,-.009],.015,joint)
 rod(shin,[0,-.179,-.002],[0,-.194,0],.014,teal)
 ball(foot,0,.002,.001,.021,.022,.024,carbon,12)
 cyl(foot,.019,.012,mats.rubber,0,-.018,0,.02,14)
 const shade=floorShadow(p,side*.134,front*.17,.133,.16,.83,.005)
 batch(thigh);batch(shin);batch(foot)
 return {side,front,thigh,shin,foot,shade}
}

// Solve both link rotations against each foot target, keeping both pairs of
// knees behind their hip axes. A diagonal pair supports the body on each beat.
function positionLeg(l,base,pitch,sway,bow,phase,stride,lift){
 const {side,front,thigh,shin,foot,shade}=l
 const hipZ=.174*front*cos(pitch)+base.z,hipY=base.y-.174*front*sin(pitch)+sway*side
 const t=((phase+(side===front?.5:0))%1+1)%1
 const swing=t<.5,arc=swing?sin(t*2*pi):0
 const reach=swing?-cos(t*2*pi):3-4*t
 const fz=front*(.176+(front>0?.073:0)*bow)+stride*reach
 const fy=sole+lift*arc*arc
 const x=.136*side,dy=hipY-fy,dz=hipZ-fz
 const d=clamp(hypot(dy,dz),.012,upper+lower-.0001)
 const a=atan2(dz,dy)+acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1))
 const b=atan2(dz-upper*sin(a),dy-upper*cos(a))
 thigh.position.set(x,hipY,hipZ);thigh.rotation.x=a
 shin.position.set(x,hipY-upper*cos(a),hipZ-upper*sin(a));shin.rotation.x=b
 foot.position.set(x,fy,fz);shade.position.z=fz
 shade.scale.setScalar(1-lift*arc*4)
}

export function makeBadis(){
 const p=new T.Group(),body=group(p),frame=group(body)
 const white=mat('#e9f3f6',{roughness:.29,metalness:.12,envMapIntensity:.58})
 const joint=mat('#899ea8',{roughness:.39,metalness:.38}),carbon=mat('#202b34',{roughness:.52,metalness:.25})
 const teal=mat('#149e9d',{roughness:.32}),glass=mat('#081621',{roughness:.16,metalness:.3}),led=basic('#66f3e5')
 const legMaterials={white,teal,joint,carbon}
 shell(frame,[[-.27,.056,.05],[-.259,.084,.066],[-.235,.093,.078],[-.169,.096,.083],[-.127,.092,.077],[-.092,.087,.071],[.083,.087,.071],[.13,.094,.079],[.18,.096,.083],[.212,.092,.078],[.231,.083,.063]],white)
 box(frame,.138,.058,.31,carbon,0,-.056,0,.025)
 // Dorsal battery cover, latches, cooling slots and carrying recess.
 box(frame,.122,.024,.244,joint,0,.065,.003,.012)
 box(frame,.118,.024,.238,white,0,.068,.003,.011)
 box(frame,.075,.009,.081,carbon,0,.08,-.034,.004)
 for(let i=0;i<7;i++)box(frame,.06,.003,.003,joint,0,.085,-.065+i*.01)
 for(const side of [-1,1]){
  box(frame,.011,.013,.111,carbon,.062*side,.067,.016,.004)
  box(frame,.014,.007,.047,teal,.062*side,.075,.018,.002)
  for(const f of [-1,1]){
   axle(frame,side,.098,0,f*.174,.049,.046,joint)
   axle(frame,side,.097,0,f*.174,.044,.037,white)
   for(let j=0;j<4;j++){
    const vent=box(frame,.003,.016,.004,teal,.094*side,.042,f*.174+(j-1.5)*.008)
    vent.rotation.x=-.34
   }
  }
  const tag=group(frame,side*.088,0,0,side*pi*.5)
  plane(tag,.151,.033,label('KALB BADIS',{aspect:4.7,fg:'#132e39',font:'900 83px Arial',pad:9}),0,.011,.0008)
  box(tag,.122,.009,.0015,teal,0,-.016,.001)
 }
 plane(frame,.099,.04,label('BADIS',{aspect:2.6,fg:'#142633',font:'bold 87px Arial'}),0,.081,.065,-pi/2)
 // Rear sensor pod.
 box(frame,.11,.075,.022,glass,0,0,-.268,.01)
 for(let i=-1;i<=1;i++)box(frame,.023,.005,.005,i?led:teal,i*.033,.017,-.279)
 plane(frame,.095,.026,label('KALB BADIS',{aspect:4.2,bg:'#0d2133',font:'bold 82px Arial',pad:15}),0,-.009,-.28,0,pi)
 batch(frame)
 const head=group(body,0,.005,.218)
 shell(head,[[-.029,.084,.069],[-.012,.094,.08],[.018,.093,.078],[.055,.084,.075],[.077,.074,.068],[.081,.066,.061]],white,.58)
 shell(head,[[.076,.068,.059],[.082,.066,.058],[.09,.059,.053],[.092,.055,.049]],glass,.59)
 const face=draw(384,244,(c,w,h)=>{
  let b=c.createLinearGradient(0,0,w*.35,h);b.addColorStop(0,'#354754');b.addColorStop(.44,'#102030');b.addColorStop(1,'#071019');c.fillStyle=b;c.fillRect(0,0,w,h)
  c.fillStyle='#fff1';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,.15*h);c.lineTo(0,.55*h);c.fill()
  for(let x of [90,294]){
   c.beginPath();c.arc(x,119,39,0,2*pi);c.fillStyle='#050b10';c.fill()
   c.lineWidth=3;c.strokeStyle='#688297';c.stroke()
   c.beginPath();c.arc(x,119,26,0,2*pi);c.fillStyle='#13465d';c.fill()
   c.beginPath();c.arc(x,119,16,0,2*pi);c.fillStyle='#050916';c.fill()
   c.beginPath();c.arc(x-8,110,6,0,2*pi);c.fillStyle='#b3fffc';c.fill()
  }
  c.fillStyle='#46e9dd';c.fillRect(132,194,120,6)
 })
 plane(head,.105,.075,basic('#fff',face),0,0,.0926)
 box(head,.052,.007,.022,glass,0,.08,.022,.003)
 for(const side of [-1,1]){
  box(head,.004,.014,.029,teal,.089*side,.017,.036,.002)
  ball(head,.052*side,-.037,.087,.004,.004,.004,joint,8)
 }
 batch(head)
 const legs=[-1,1].flatMap(side=>[-1,1].map(front=>makeLeg(p,side,front,legMaterials)))
 floorShadow(p,0,0,.67,.91,.49,.004)
 let phase=0,pace=0,hello=0,strength=0
 function pose(dt=0,travel=0,turn=0,reset=false){
  const movement=abs(travel)+abs(turn)*.14
  if(reset){phase=pace=hello=strength=0}
  if(movement>.00001)hello=0
  const wave=hello>0?sin(pi*(1-hello/1.76))**2:0
  const bow=wave*(.89+.11*cos(hello*12))
  if(hello>0)hello=max(0,hello-dt)
  const rate=movement/max(.001,dt),goal=min(1,rate*2.7)
  strength+=clamp(goal-strength,-dt*7,dt*10)
  if(movement>0){
   const stepLength=.14+.18*min(1,rate/.82)
   phase=(phase+movement/stepLength)%1
   pace=stepLength*.25
  }
  const pitch=bow*.325+.023*strength*sin(phase*4*pi)
  const sway=strength*.003*sin(phase*2*pi)
  body.position.set(0,height-.082*bow+strength*.006*cos(phase*4*pi),-.024*bow)
  body.rotation.set(pitch,0,sway/.136)
  head.rotation.x=-.045+wave*.16*sin(hello*14)+strength*.034*sin(phase*4*pi)
  head.rotation.y=wave*.17*sin(hello*6)
  for(const l of legs){
   const dir=movement>.00001?(travel-l.side*turn*.136)/movement:1
   positionLeg(l,body.position,pitch,sway,bow,phase,pace*strength*dir,.046*strength)
  }
  return strength>0||hello>0||wave>0
 }
 pose()
 p.userData.motion={pose,greet(){hello=1.76},rest(){pose(0,0,0,true)}}
 return p
}
