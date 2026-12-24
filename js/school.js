import {T,group,mesh,box,basic,draw,tex,floorShadow} from './studio.js'
import {schoolCorners,schoolGround,schoolLevel} from './campus-map.js'

const mix=(a,b,t)=>a+(b-a)*t
function patch(p,material,columns,rows,point){
 const g=new T.PlaneGeometry(1,1,columns,rows)
 const {position,uv}=g.attributes
 for(let k=0;k<position.count;k++){
  const [x,y,z,u,v]=point(uv.getX(k),1-uv.getY(k))
  position.setXYZ(k,x,y,z)
  uv.setXY(k,u,1-v)
 }
 g.computeVertexNormals()
 mesh(p,g,material,0,0,0,false)
}
function sign(){
 // Reprint the small, multicoloured EPI SCHOOL sign above the windows.
 const art=draw(790,135,(ctx,w,h)=>{
  ctx.fillStyle='#e4e4dc';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#ae192c'
  ctx.beginPath();ctx.moveTo(15,45);ctx.lineTo(55,72);ctx.lineTo(119,11)
  ctx.lineTo(56,106);ctx.closePath();ctx.fill()
  ctx.textBaseline='middle';ctx.font='bold 106px Arial, sans-serif'
  ctx.fillText('EPI',111,74)
  const inks=['#178893','#b72737','#1c75a0','#92a038','#ba822a','#8d2d7c']
  for(let i=0;i<6;i++){
   ctx.fillStyle=inks[i];ctx.fillText('SCHOOL'[i],310+i*77,74)
  }
 })
 return basic('#fff',art,{side:T.DoubleSide})
}
export function school(yard,eye,distance){
 const wall=basic('#fff',tex('photos/epi-school.webp'),{side:T.DoubleSide})
 const ivory=basic('#e4e5df'),cap=basic('#bec9c8'),concrete=basic('#91a1a2'),white=basic('#fff9ed')
 const red=basic('#b52224'),shadow=basic('#892225'),iron=basic('#536572')
 const ground=(u,v)=>schoolGround(u,v,eye,distance)
 const corners=schoolCorners.map(c=>({...c,pt:ground(c.u,c.v)}))
 const roof=13.02,base=schoolLevel
 // Sample in photo coordinates, then lift each point onto its own wall.
 // The bases and the courtyard share an edge, even from the sides of the room.
 for(let i=0;i<corners.length-1;i++){
  const a=corners[i],b=corners[i+1]
  const along=(t,r)=>mix(mix(a.top[0],b.top[0],t),mix(a.base[0],b.base[0],t),r)
  const across=(t,r)=>mix(mix(a.top[1],b.top[1],t),mix(a.base[1],b.base[1],t),r)
  const foot=t=>ground(mix(a.u,b.u,t),mix(a.v,b.v,t))
  const face=(t,r)=>{
   const [x,,z]=foot(t)
   return [x,mix(roof,base,r),z,along(t,r)/587,across(t,r)/287]
  }
  patch(yard,wall,Math.ceil((b.u-a.u)/8),14,face)
  const dx=b.pt[0]-a.pt[0],dz=b.pt[2]-a.pt[2],w=Math.hypot(dx,dz)
  const p=group(yard,a.pt[0],0,a.pt[2],-Math.atan2(dz,dx))
  // Join the walls with thin backing at the fold. A full-depth box
  // here would protrude across the next face of the coloured corner.
  box(p,w,roof-.05,.042,concrete,w/2,(roof-.05)/2,-.035)
  box(p,w+.03,.165,.22,cap,w/2,roof+.024,-.055)
  box(p,w+.03,.079,.214,white,w/2,roof+.103,.072)
  box(p,w+.015,.093,.088,iron,w/2,base+.033,0)
  if(i===0){
   const x=t=>Math.hypot(foot(t)[0]-a.pt[0],foot(t)[2]-a.pt[2])
   const left=x(.008),right=x(.311)
   const label=sign()
   patch(p,label,8,2,(t,r)=>[mix(left,right,t),12.93-r*1.205,.064,t,r])
   // Raised red returns around the horizontal and vertical window strips.
   const rail=(l,r,y,h)=>box(p,x(r)-x(l),h,.205,red,(x(l)+x(r))/2,y,.095)
   rail(.312,.571,13.117,.62)
   rail(.314,.35,11.29,3.48)
   rail(.545,.575,8.206,9.89)
   rail(.321,.57,3.56,.535)
   rail(.32,.352,5.18,3.64)
   rail(-.014,.433,9.49,.57)
   rail(-.014,.433,6.252,.584)
   rail(.402,.437,7.84,3.41)
   box(p,3.41,1.22,2.51,cap,w*.804,13.756,-1.75)
   box(p,3.56,.17,2.57,white,w*.804,14.42,-1.75)
   box(p,3.214,.168,.067,concrete,w*.804,14.229,-.45)
  }
  if(i===3){
   // Set the framed mosaic forward of the base without obscuring the artwork.
   const left=w*.088,right=w*.868
   for(const x of [left,right])box(p,.39,9.77,.16,shadow,x,7.196,.079)
   box(p,right-left,.39,.16,red,(right+left)*.5,11.921,.086)
  }
  if(i<3){
   // Keep the students, painted paths and court in the horizontal plane.
   patch(yard,wall,Math.ceil((b.u-a.u)/7),10,(t,r)=>{
    const u=mix(a.u,b.u,t),v=mix(mix(a.v,b.v,t),283,r)
    return [...ground(u,v),mix(along(t,1),u,r)/587,v/287]
   })
  }
 }
 // A low boundary follows the pavement in front of the school courtyard.
 // The gate and planters connect the angled photograph to the straight street.
 const [x0,,z0]=ground(50,283),[x1,,z1]=ground(431,283)
 const length=Math.hypot(x1-x0,z1-z0)
 const front=group(yard,x0,0,z0,-Math.atan2(z1-z0,x1-x0))
 const path=basic('#d4d9d9'),grass=basic('#779757'),hedge=basic('#50744d')
 // The tiled forecourt stops at the straight kerb. Its surface lies
 // underneath both the oblique edge of the photo and the raised planters.
 box(yard,32,.195,25.64,path,25.1,.097,-9.09)
 for(let i=0;i<11;i++)box(yard,.018,.006,25.64,cap,9.54+i*3.17,.198,-9.09)
 for(let i=0;i<8;i++)box(yard,32,.006,.018,cap,25.1,.198,3.705-i*3.17)
 floorShadow(yard,9.113,-2.38,2.28,8.34,.38,.206)
 floorShadow(front,length*.78,1.03,11.6,3.77,.51,.209)
 floorShadow(front,length*.142,1.05,7,3.75,.49,.209)
 for(const [u,v] of [[0,.29],[.55,.998]]){
  const width=(v-u)*length,mid=(v+u)*length*.5
  box(front,width,.74,.29,ivory,mid,.52,.21)
  box(front,width+.05,.103,.35,white,mid,.933,.21)
  box(front,width,.138,.035,red,mid,.643,.365)
  box(front,width-.03,.19,1.07,grass,mid,.205,1)
  box(front,width-.35,.45,.725,hedge,mid,.411,.953,.13)
 }
 for(const t of [.29,.55]){
  box(front,.35,1.67,.37,cap,length*t,.942,.193)
  box(front,.42,.103,.42,white,length*t,1.812,.193)
 }
 for(const t of [.29,.55])floorShadow(front,length*t+.20,.78,1.98,2.7,.34,.216)
}
