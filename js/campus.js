import {T,pi,group,mesh,box,cyl,basic,draw,imagePlane,floorShadow,fade} from './studio.js'

import {stadium} from './stadium.js'
import {school} from './school.js'

// Street level is three storeys below the office. In this coordinate system
// +z points toward the window, x runs along the street, and y is elevation.
export const floorHeight=3.2
export const campusView={x:2.965,z:1.28,yaw:-pi/2,pitch:-.264,height:1.563,angle:.84,up:.41,down:-.78,fov:73}
const white=basic('#faf8ee'),chalk=basic('#e8edf0'),plaster=basic('#cdd6db'),shade=basic('#94a6b2'),
      charcoal=basic('#445461'),metal=basic('#6f808d'),ruby=basic('#bb2231'),darkRed=basic('#8f1021')
const sky=draw(16,512,(c,w,h)=>{
 const gradient=c.createLinearGradient(0,0,0,h)
 gradient.addColorStop(0,'#70a8e5');gradient.addColorStop(.48,'#acdaff')
 gradient.addColorStop(.73,'#eefaff');gradient.addColorStop(1,'#e6eff8')
 c.fillStyle=gradient;c.fillRect(0,0,w,h)
})
// A tapered cabin and shaded paint keep the parked cars legible from above.
const windscreen=basic('#e8f3ff',draw(8,128,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#3e5669');g.addColorStop(.57,'#809db5')
 g.addColorStop(.6,'#7690a4');g.addColorStop(1,'#243b4e');c.fillStyle=g;c.fillRect(0,0,w,h)
}),{side:T.DoubleSide})
const tyre=basic('#26303c')
function parked(p,x,z,paint){
 const a=group(p,x,0,z,x<0?pi:0)
 const bodyColor=new T.Color(paint.color)
 const side=basic(bodyColor.clone().multiplyScalar(.67))
 const body=basic(bodyColor.clone().lerp(new T.Color('#fffffa'),.085))
 floorShadow(a,.07,.06,5.94,2.85,.84,.021)
 floorShadow(a,.64,.312,6.35,3.78,.52,.02)
 for(const s of [-1,1])for(const t of [-1,1]){
  cyl(a,.334,.195,tyre,1.299*s,.314,.799*t,.314,18).rotation.x=pi/2
  cyl(a,.196,.035,shade,1.299*s,.314,.897*t,.196,12).rotation.x=pi/2
 }
 box(a,4.21,.658,1.78,side,0,.64,0,.182)
 box(a,4.086,.263,1.727,paint,0,.834,0,.124)
 box(a,.92,.074,1.613,body,1.46,.951,0,.036)
 box(a,3.874,.087,1.775,tyre,0,.366,0,.037)
 const corners=[]
 for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]])corners.push(u,v)
 function windowGlass(front,back,end,start){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([...front,...back,...end,...start],3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
  geo.setIndex([0,1,2,2,3,0]);geo.computeVertexNormals()
  mesh(a,geo,windscreen)
 }
 windowGlass([.451,1.456,-.642],[.451,1.456,.642],[1.219,.964,.8],[1.219,.964,-.8])
 windowGlass([-.971,1.456,.642],[-.971,1.456,-.642],[-1.667,.964,-.8],[-1.667,.964,.8])
 box(a,1.535,.113,1.315,body,-.26,1.43,0,.056)
 for(const s of [-1,1]){
  windowGlass([-.971,1.456,s*.642],[.451,1.456,s*.642],[1.219,.964,.8*s],[-1.667,.964,.8*s])
  box(a,.075,.552,.04,tyre,-.254,1.188,.726*s).rotation.x=-s*.29
  box(a,.057,.19,.426,white,2.068,.733,.578*s,.025)
  box(a,.057,.203,.343,ruby,-2.067,.7,.581*s,.025)
  box(a,.206,.08,.167,paint,.897,1.011,.871*s,.037)
  for(const X of [-1.172,-.106])box(a,.176,.035,.036,shade,X,.858,.894*s)
 }
}
export function buildCampus(room,photo,palm){
 const yard=group(room,20.6,-3*floorHeight,campusView.z,-pi/2)
 yard.userData.zone='campus'
 const daylight=basic('#fff',sky)
 // Divide the long surfaces so clipping the view at the left jamb leaves
 // stable, short triangles in the software renderer as well as on a GPU.
 const backdrop=(w,x,z,angle)=>{
  const skyPanel=mesh(yard,new T.PlaneGeometry(w,72,Math.ceil(w/6),12),daylight,x,27,z,false)
  skyPanel.rotation.y=angle
 }
 const slab=(width,h,d,material,y,z)=>{
  const geom=new T.BoxGeometry(width,h,d,Math.ceil(width/4),1,Math.ceil(d/3))
  mesh(yard,geom,material,0,y,z,false)
 }
 backdrop(106,0,-29,0)
 for(const s of [-1,1])backdrop(65,s*48,-1,-s*pi/2)
 slab(96,.19,52,chalk,-.09,-4)
 for(let i=-1;i<=4;i++){
  const h=7.6+(i*i*11+i+3)%7
  const z=i>=2?-24.75:-13
  box(yard,8.37,h,6,plaster,i*8.42,h/2,z)
  box(yard,8.41,.16,6.17,white,i*8.42,h,z)
  box(yard,3.25,1.43,2.5,chalk,i*8.42+1,h+.71,z+1)
 }
 // Reproject the original facade separately from the gate. Their separation
 // exposes the canopy from above and gives the two planes different parallax.
 box(yard,17.74,16.66,6.34,darkRed,0,8.33,-3.2)
 imagePlane(yard,17.6,12.6,photo,0,10.4,0,[.233,.076,.731,.074,.761,.624,.199,.624])
 box(yard,17.93,.11,6.71,charcoal,0,16.725,-3.11)
 box(yard,17.94,.044,.16,shade,0,16.796,.18)
 imagePlane(yard,17.65,4.37,photo,0,2.305,.54,[.186,.66,.757,.641,.76,.922,.185,.911])
 // The left return conceals the low, street-level edge of the source.
 for(let j=0;j<4;j++){
  box(yard,.785,4.298,.133,chalk,-8.45+j*.788,2.294,.595)
  box(yard,.019,4.26,.03,shade,-8.073+j*.788,2.296,.656)
 }
 box(yard,17.8,.14,1.022,plaster,0,4.5,.454)
 box(yard,17.81,.066,.108,white,0,4.582,.914)
 box(yard,4.16,.14,2.08,shade,-.394,4.444,1.052)
 box(yard,4.23,.09,2.1,white,-.394,4.556,1.06)
 for(const s of [-1,1]){
  box(yard,.12,4.33,.14,metal,s*1.89-.39,2.3,1.874)
  box(yard,.27,16.46,5.29,chalk,s*8.957,8.23,-2.455)
 }
 // Two photographed courtyards meet the same street and share one eye level.
 school(yard,campusView.height-yard.position.y,yard.position.x-campusView.x)
 stadium(yard,campusView.height-yard.position.y,yard.position.x-campusView.x)
 // Soft shadows at the base of the buildings and under the entrance.
 fade(yard,0,.164,1.58,18.03,2.064,.35,-pi/2,'edge','#354964')
 floorShadow(yard,.06,2.243,6.12,2.38,.31,.175)
 const asphalt=basic('#899299')
 slab(84,.02,8.2,asphalt,.005,8.61)
 for(let i=-9;i<10;i++)if(i)box(yard,1.89,.014,.11,white,i*3.51,.019,8.6)
 for(let i=0;i<9;i++)box(yard,2.39,.009,.427,white,-.314,.022,5.602+i*.737)
 for(const s of [-1,1]){
  const z=s===1?12.7:4.52
  slab(84,.154,4.56,plaster,.076,z+s*2.28)
  for(let i=-32;i<=32;i++)box(yard,1.08,.17,.205,i%2?white:ruby,i*1.08,.091,z)
  for(let i=-8;i<=8;i++)box(yard,.021,.01,4.41,shade,i*3.17,.155,z+s*2.28)
 }
 parked(yard,-6.3,5.881,ruby)
 parked(yard,5.85,5.92,white)
 parked(yard,13.56,5.93,metal)
 parked(yard,-15.36,5.93,white)
 for(const [x,z,h] of [[-12.7,13.7,7.9],[-7.54,3.32,9.4],[-3.64,13.39,5.98],[3.67,13.84,5.14],[6.98,3.18,7.11],[15.67,13.9,6.46]]){
  const tree=group(yard,x,.16,z)
  cyl(tree,.92,.18,shade,0,.003,0,.92,24)
  cyl(tree,.81,.19,charcoal,0,.007,0,.81,24)
  floorShadow(yard,x+.54,z+.046,5.82,4.67,.52,.162)
  const scale=Math.min(2.09,h*.263)
  tree.scale.setScalar(scale);palm(tree,0,0,h/scale)
 }
 yard.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
}
