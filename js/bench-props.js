import {handheld} from './landscape.js'
import {T,pi,world,group,mesh,box,ball,cyl,ring,rod,cable,plane,mat,draw,mats as m,floorShadow,batch,invalidate} from './studio.js'
import {parcelName} from './stories.js'

// A short metal shell, red hoops, chrome claws and a tilting tripod basket.
export function tambour(room,hit,obstacle){
 const drumSides=handheld?36:72
 const x=2.667,z=1.106,r=.228
 const stand=group(room,x,0,z,-.93),chrome=mat('#e4e6e8',{metalness:.73,roughness:.24,envMapIntensity:1.55})
 obstacle(x,z,.49,.49)
 floorShadow(stand,0,0,.89,.78,.62)
 cyl(stand,.016,.403,m.steel,0,.279,0)
 cyl(stand,.011,.195,chrome,0,.466,0)
 for(const h of [.153,.312,.445]){
  cyl(stand,.026,.035,m.black,0,h,0)
  rod(stand,[0,h,.025],[0,h,.057],.004,chrome)
  box(stand,.023,.013,.008,chrome,0,h,.057,.003)
 }
 for(let i=0;i<3;i++){
  const foot=group(stand,0,0,0,2*pi*i/3+.1)
  rod(foot,[0,.32,0],[0,.025,.239],.012,m.steel)
  rod(foot,[0,.126,0],[0,.115,.163],.007,chrome)
  ball(foot,0,.023,.239,.023,.02,.037,m.rubber,10)
  floorShadow(foot,0,.239,.124,.14,.81)
 }
 ball(stand,0,.515,0,.038,.037,.036,m.black)
 const pivot=group(stand,0,.515,0)
 pivot.rotation.x=.46
 const g=group(pivot,0,.159,0)
 const red=mat('#881436',{metalness:.26,roughness:.27,envMapIntensity:.9})
 const shell=mat('#777f88',{roughness:.2,metalness:.79,envMapIntensity:1.55})
 cyl(g,r,.152,shell,0,0,0,r,72)
 for(const y of [-.056,-.041,0,.041,.056])cyl(g,r+.002,.004,chrome,0,y,0,r+.002,72)
 for(const s of [-1,1]){
  // A hollow hoop leaves the white membrane visible inside the rim.
  mesh(g,new T.CylinderGeometry(r+.009,r+.009,.025,drumSides,1,true),red,0,s*.081,0)
  mesh(g,new T.CylinderGeometry(r-.006,r-.006,.025,drumSides,1,true).scale(-1,1,1),red,0,s*.081,0)
  const lip=mesh(g,new T.RingGeometry(r-.006,r+.009,drumSides),red,0,s*.0935,0)
  lip.rotation.x=-s*pi/2
  for(const h of [.069,.093])ring(g,0,h*s,0,r+.005,.005,red).rotation.x=pi/2
  cyl(g,r-.006,.009,m.porcelain,0,s*.08,0,r-.006,72)
 }
 const head=draw(640,640,c=>{
  const light=c.createRadialGradient(240,222,18,320,320,320)
  light.addColorStop(0,'#ffffff');light.addColorStop(.92,'#e4eef5');light.addColorStop(1,'#a2aab4')
  c.fillStyle=light;c.fillRect(0,0,640,640)
  c.fillStyle='#1c2734';c.textAlign='center';c.font='italic bold 22px Arial';c.fillText('IEEE',320,69)
  c.fillRect(287,74,66,3);c.font='bold 11px Arial';c.fillText('EPI SB',320,90)
 })
 const skin=new T.Mesh(new T.CircleGeometry(r-.006,80),mat('#fff',{map:head,roughness:.91}))
 skin.position.y=.085;skin.rotation.x=-pi/2;skin.receiveShadow=true;g.add(skin)
 for(let i=0;i<10;i++){
  const k=group(g,0,0,0,2*pi*i/10+.16)
  box(k,.031,.062,.026,m.black,0,0,r+.002,.008)
  box(k,.025,.058,.024,chrome,0,0,r+.008,.005)
  cyl(k,.0045,.19,chrome,0,0,r+.016)
  for(let s of [-1,1]){
   box(k,.022,.011,.038,chrome,0,s*.092,r+.005,.004)
   cyl(k,.008,.012,m.steel,0,.099*s,r+.014,.008,6)
   cyl(k,.008,.018,chrome,0,s*.037,r+.016)
  }
 }
 for(let j=0;j<3;j++){
  const bracket=group(g,0,0,0,2*pi*j/3)
  rod(bracket,[0,-.158,0],[0,-.108,.231],.008,m.steel)
  box(bracket,.043,.045,.02,m.rubber,0,-.092,.244,.005)
 }
 hit('tambour',g,0,0,0,.496,.209,.501)
 hit('tambour',stand,0,.258,0,.122,.421,.119)
}

// A small articulated hand model sits just below the lip in a foam insert.
function hand(p){
 const hand=group(p,.028,.243,-.016)
 hand.userData.zone='hand'
 hand.rotation.y=-.055
 const white=mat('#f1ede1',{roughness:.41}),turquoise=mat('#10636c',{roughness:.43})
 box(hand,.116,.024,.118,m.dark,-.021,0,0,.012)
 box(hand,.107,.018,.11,white,-.019,.016,0,.009)
 box(hand,.016,.004,.092,turquoise,-.05,.026,0,.002)
 for(const s of [-1,1]){
  cyl(hand,.005,.003,m.steel,-.004,.026,s*.04,.005,8)
  rod(hand,[-.09,.007,s*.029],[-.156,.007,s*.029],.01,m.steel)
 }
 box(hand,.053,.046,.09,m.black,-.154,.002,0,.007)
 box(hand,.055,.005,.066,turquoise,-.154,.027,0)
 for(let j=0;j<5;j++)box(hand,.006,.006,.023,m.nickel,-.171+j*.008,.032,0)
 for(let j=0;j<3;j++){
  const z=(j-1)*.018
  cable(hand,[[-.144,.029,z],[-.1,.039,z],[-.071,.018,z]],.0023,['#e09721','#b72b21','#20262f'][j])
 }
 for(let i=0;i<5;i++){
  const thumb=i===4,x=thumb?-.052:.03,z=thumb?.052:(i-1.5)*.028
  const finger=group(hand,x,0,z,thumb?-.76:(1.5-i)*.067)
  let offset=0
  for(const length of (thumb?[.044,.036]:[[.035,.026,.02],[.05,.034,.022],[.055,.034,.023],[.049,.031,.021]][i])){
   cyl(finger,.011,.024,m.black,offset,.003,0,.011,12)
   cyl(finger,.005,.004,m.nickel,offset,.016,0,.005,10)
   box(finger,length-.008,.021,.022,white,offset+length/2,.007,0,.006)
   offset+=length
  }
  ball(finger,offset,.008,0,.01,.009,.01,turquoise,10)
 }
}
function printFace(){
 const paint=(c,w,h)=>{
  c.fillStyle='#e0ad71';c.fillRect(0,0,w,h)
  let n=114
  function next(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  for(let i=0;i<w;i++){c.fillStyle=i%6?'#743d1108':'#64370710';c.fillRect(i,0,1,h)}
  for(let i=0;i<33000;i++){
   c.fillStyle=i%2?'#ffd7a034':'#81441528';c.fillRect(next()*w,next()*h,1+next()*3,1+next())
  }
  c.save();c.translate(w/2,h*.57);c.rotate(-.031)
  c.font='700 133px OfficeKufi, "Noto Kufi Arabic", Tahoma, sans-serif'
  c.textAlign='center';c.direction='rtl';c.fillStyle='#261a17'
  c.fillText(parcelName,0,0,w*.92)
  c.strokeStyle='#391f15';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-351,48)
  c.quadraticCurveTo(31,33,342,52);c.stroke()
  c.restore()
  c.fillStyle='#2e221d'
  for(let x of [62,97]){
   c.fillRect(x-4,h-96,8,55);c.beginPath();c.moveTo(x,h-111);c.lineTo(x-14,h-90);c.lineTo(x+14,h-90);c.fill()
  }
  c.fillRect(43,h-37,74,7)
  c.fillStyle='#f5e9d2';c.fillRect(w-196,h-112,155,82)
  for(let i=w-183;i<w-57;){c.fillStyle='#2d251e';c.fillRect(i,h-102,1+next()*4,42);i+=3+Math.floor(next()*5)}
  c.fillStyle='#2d251e';c.font='bold 16px monospace';c.textAlign='center';c.fillText('IEEE EPI SB',w-117,h-40)
 }
 const t=draw(1000,560,paint)
 if(document.fonts)document.fonts.load('700 133px OfficeKufi',parcelName).then(()=>{
  paint(t.image.getContext('2d'),1000,560);t.needsUpdate=true;invalidate()
 }).catch(()=>{})
 return mat('#fff',{map:t,roughness:.95})
}
export function carton(parent,hit){
 const angle=.14,localX=.58,localZ=.120
 const p=group(parent,localX,.805,localZ,angle)
 const kraft=mat('#cb9154',{roughness:.88}),inner=mat('#8a572e'),tape=mat('#eaca8b',{roughness:.32})
 const print=printFace()
 floorShadow(p,0,0,.78,.51,.81,.001)
 box(p,.516,.023,.306,kraft,0,.012,0,.003)
 for(const s of [-1,1]){
  box(p,.52,.284,.008,kraft,0,.142,s*.15,.002)
  box(p,.009,.283,.293,kraft,s*.255,.141,0,.002)
  box(p,.009,.006,.288,inner,s*.255,.279,0)
  box(p,.042,.069,.002,tape,s*.204,.248,.155)
 }
 plane(p,.517,.282,print,0,.142,.1543)
 // The side packing label is visible from the doorway.
 plane(p,.277,.151,print,.2602,.154,0,0,pi/2)
 box(p,.494,.19,.286,inner,0,.115,0)
 box(p,.49,.017,.276,'#242a32',0,.218,0,.006)
 hand(p)
 hit('carton',p,0,.149,.007,.529,.3,.32)
 const lid=group(world)
 parent.updateWorldMatrix(true,true)
 p.getWorldPosition(lid.position)
 lid.rotation.order='YXZ'
 lid.rotation.y=-pi/2+angle
 lid.translateY(.286);lid.translateZ(-.152)
 box(lid,.522,.009,.308,kraft,0,0,.154,.003)
 box(lid,.491,.004,.277,'#e0b17b',0,-.006,.154)
 for(const s of [-1,1]){
  box(lid,.042,.001,.308,tape,s*.204,.0047,.154)
  box(lid,.005,.001,.308,'#eed298',s*.211,.0051,.154)
 }
 box(lid,.31,.001,.002,inner,0,.005,.151)
 const seal=draw(432,264,c=>{
  c.fillStyle='#f9f4e6';c.fillRect(0,0,432,264)
  c.fillStyle='#172537';c.font='bold 39px Arial';c.fillText('IEEE EPI SB',24,59)
  c.font='bold 23px monospace';c.fillText('RAS   /   SOUSSE',26,98)
  c.fillRect(24,121,383,3)
  for(let i=0;i<78;i++)c.fillRect(24+i*4.9,144,1+(i*i+3*i)%3,69)
  c.font='16px monospace';c.fillText('EPI   ·   ROBOTICS LAB',24,243)
 })
 plane(lid,.165,.101,mat('#fff',{map:seal}),-.066,.0058,.092,-pi/2)
 hit('carton',lid,0,0,.154,.521,.022,.31)
 batch(lid)
 let value=0,opened=false
 function animate(dt){
  const target=opened?1:0
  if(value===target)return false
  value=T.MathUtils.clamp(value+(opened?1:-1)*dt*1.8,0,1)
  lid.rotation.x=-value*value*(3-2*value)*1.88
  return true
 }
 return {get opened(){return opened},get revealed(){return opened||value>0},set(open){opened=open;invalidate()},animate}
}
