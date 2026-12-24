import {T,group,mesh,box,rod,basic,tex,draw} from './studio.js'

// Reproject the user's oblique stadium photograph onto 3D surfaces. Coordinates
// in the survey below are pixels of the 418 x 262 original, before any scaling.
// Sight lines all meet at the same third-floor eye as the Digital School view.
// The horizontal pitch, raked terraces, annex and canopy have independent depths.
const focal=476,centre=222,horizon=6,heading=.862
const c=Math.cos(heading),s=Math.sin(heading)
const paving=.21
const mix=(a,b,t)=>a+(b-a)*t
const pos=(a,dy=0)=>[a[0],a[1]+dy,a[2]]
function sample(points,x){
 for(let i=1;i<points.length;i++){
  const [a,y]=points[i-1],[b,z]=points[i]
  if(x<=b)return mix(y,z,(x-a)/(b-a))
 }
 return points[points.length-1][1]
}
function strip(parent,material,N,M,vertex){
 const data=[],uv=[],index=[]
 for(let i=0;i<=N;i++){
  for(let j=0;j<=M;j++){
   const [x,y,z,u,v]=vertex(i/N,j/M)
   data.push(x,y,z);uv.push(u/418,1-v/262)
   if(i&&j){
    const k=i*(M+1)+j
    index.push(k-M-2,k-1,k,k-M-2,k,k-M-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(data,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 mesh(parent,g,material,0,0,0,false)
}
function beam(p,a,b,height,width,material,raise=0){
 const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)
 const unit=group(p,(a[0]+b[0])/2,(a[1]+b[1])/2+raise,(a[2]+b[2])/2,-Math.atan2(dz,dx))
 box(unit,Math.hypot(len,b[1]-a[1])+.014,height,width,material,0,0,0).rotation.z=Math.atan2(b[1]-a[1],len)
}
function follow(line,n,f){
 let a=line(0)
 for(let i=1;i<=n;i++){
  const b=line(i/n)
  f(a,b,i);a=b
 }
}
export function stadium(yard,eye,distance){
 // The window pose comes from campus.js, shared with keyboard and touch views.
 const at=(u,v,depth,tx=u,ty=v)=>{
  const q=(u-centre)/focal
  return [depth*(q*c-s),eye-depth*(v-horizon)/focal,distance-depth*(c+s*q),tx,ty]
 }
 const groundDepth=v=>(eye-paving)*focal/(v-horizon)
 const onGround=(u,v)=>at(u,v,groundDepth(v))
 const p=group(yard)
 const shot=basic('#fff',tex('photos/epi-stadium.webp'),{side:T.DoubleSide})
 const stone=basic('#c9cfd2'),white=basic('#f5f5f4'),cap=basic('#a3b0bb'),iron=basic('#4f6470'),shadow=basic('#74828f')
 const red=basic('#a4202c')
 // Preserve the existing curb and sidewalk. The near edge turns with the field
 // where the lower edge of the photograph cuts across the foreground steps.
 const apron=[[47,122],[152,141],[216,101],[219,133],[257,144],[304,155],[365,164],[416,176]]
 const near=u=>Math.min(259,horizon+(eye-paving)*(focal*c+s*(u-centre))/(distance-3.49))
 strip(p,shot,104,24,(t,r)=>{
  const u=mix(47,416,t)
  return onGround(u,mix(sample(apron,u),near(u),r))
 })
 const rim=t=>{const u=mix(47,416,t);return onGround(u,near(u))}
 follow(rim,32,(a,b,k)=>{
  beam(p,a,b,.41,.21,stone,.17)
  beam(p,a,b,.074,.246,white,.402)
  beam(p,a,b,.054,.043,iron,.922)
  if(k%2===0)rod(p,pos(b,.42),pos(b,.944),.028,iron,8)
 })
 const end=t=>onGround(416,mix(176,259,t))
 follow(end,3,(a,b)=>{
  beam(p,a,b,1.46,.24,stone,.69);beam(p,a,b,.11,.28,white,1.45)
 })
 // Slope the concrete stands up from the touchline. Follow their curved crest
 // with a physical cap so the top edge remains crisp from the side of the room.
 const top=[[215,94],[243,90],[276,89],[306,91],[352,96],[387,104],[416,113]]
 const toe=[[215,138],[256,147],[292,155],[352,166],[386,174],[416,181]]
 function stand(u,r){
  const foot=sample(toe,u),back=sample(top,u)
  return at(u,mix(back,foot,r),groundDepth(foot)+2.46*(1-r))
 }
 strip(p,shot,60,12,(t,r)=>stand(mix(215,416,t),r))
 follow(t=>stand(mix(215,416,t),0),18,(a,b)=>{
  beam(p,a,b,.11,.16,white,.028)
 })
 // The skyline and shade roof use the original pixels.
 // Stop below the corner graphics in the source. The roof is free-standing.
 const roofline=[[214,19],[233,19],[234,5],[255,5],[257,12],[274,12],[275,10],[300,10],[303,17],[319,17],[320,11],[345,11],[349,15],[364,15],[366,30],[397,31],[398,28],[416,27]]
 const hood=u=>60+(u-243)*.069
 const depth=u=>groundDepth(sample(toe,u))+3.34
 strip(p,shot,104,12,(t,r)=>{
  const u=mix(214,416,t)
  const v=mix(sample(roofline,u),sample(top,u)+8,r)
  return at(u,v,depth(u)+1.8*(1-r))
 })
 function roof(u,r){
  return at(u,hood(u)+16*r,depth(u)-.75-2.21*r)
 }
 strip(p,shot,34,4,(t,r)=>roof(mix(244,405,t),r))
 follow(t=>roof(mix(244,405,t),1),8,(a,b)=>{
  beam(p,a,b,.32,.14,stone,-.113)
  beam(p,a,b,.068,.151,white,.048)
 })
 // Reproduce the lettering at the canopy edge at a readable resolution.
 const lettering=basic('#fff',draw(860,158,(ctx,w,h)=>{
  ctx.fillStyle='#9d1c24';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#fff7e8';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.font='italic 600 110px Arial, sans-serif';ctx.fillText('EPI Stadium',w/2,h/2+3,w-52)
 }),{side:T.DoubleSide})
 strip(p,lettering,10,2,(t,r)=>{
  const u=mix(293,360,t)
  return at(u,hood(u)+18.5+12.5*r,depth(u)-3.06,t*418,(.006+.988*r)*262)
 })
 for(const u of [248,289,365,400]){
  const pt=roof(u,1),base=stand(u,.09)
  rod(p,pos(base,-.18),pos(pt,-.04),.056,iron,8)
 }
 // Two elevations of the adjacent EPI building meet at their common corner.
 // The bands above the glass hide the top-left graphic in the supplied photo.
 const foot=u=>u<152?mix(125,144,(u-55)/97):mix(144,105,(u-152)/65)
 const annex=(u,v,sx=u,sy=v)=>at(u,v,groundDepth(foot(u)),sx,sy)
 const A=annex(55,5),B=annex(152,5),C=annex(217,13)
 strip(p,shot,32,32,(t,r)=>{
  const u=mix(55,152,t),v=mix(5,foot(u),r)
  const left=sample([[5,92],[17,86],[25,80],[33,73],[40,61],[48,54],[126,68]],v)
  const sx=mix(42+25*r,146+8*r,t)
  return annex(u,v,sx<left?left+(left-sx)*.43:sx,v)
 })
 strip(p,shot,22,12,(t,r)=>{
  const u=mix(152,217,t),v=mix(mix(5,13,t),foot(u),r)
  return annex(u,v,mix(146+8*r,219-3*r,t),v)
 })
 for(const [a,b] of [[A,B],[B,C]]){
  beam(p,a,b,.183,.34,white,.074)
  beam(p,a,b,.077,.363,cap,.185)
 }
 const behind=[A[0]+C[0]-B[0],A[1],A[2]+C[2]-B[2],0,0]
 strip(p,basic('#cdd2d3',null,{side:T.DoubleSide}),1,1,(t,r)=>r?(t?C:behind):(t?B:A))
 for(const a of [A,C]){
  const b=a===A?behind:[C[0]-5,C[1],C[2]-6,0,0]
  beam(p,a,b,10.91,.18,shadow,-5.47)
 }
 // Low return beside the school conceals the far end of the ground.
 box(p,1.04,3.1,8.52,stone,-9.57,1.55,-5.5)
 box(p,1.11,.19,8.61,white,-9.57,3.143,-5.5)
 box(p,1.12,.11,8.64,red,-9.57,2.867,-5.5)
}
