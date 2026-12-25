import {mountSuit} from './wael.js'
import {handheld} from './landscape.js'
import {T,pi,group,cyl,box,mesh,tex,basic,mats as m,floorShadow} from './studio.js'

// Use the actual writing, red emblem and small #IEEE from the horizontal
// placard in the portrait photo. The slight bend follows the creased paper.
function signSurface(){
 const geo=new T.PlaneGeometry(1.016,.578,handheld?24:48,handheld?14:28)
 const {uv,position}=geo.attributes
 for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=1-uv.getY(i)
  const x=(-42+278*u)*(1-v)+(36+281*u)*v
  const y=(149-138*u)*(1-v)+(300-130*u)*v
  // Follow the slanted edge of the paper. In the corner outside the
  // photograph, reflect only the blank paper margin, keeping the ink intact.
  const edge=6+Math.max(0,y-186)*.27
  uv.setXY(i,(x<edge?edge+(edge-x)*.39:x)/322,1-y/395)
  const curl=.01*Math.sin(u*4*pi+v*.71)+.004*Math.sin(u*8*pi-v*4)+.004*Math.sin((u+v)*19)
  const corner=.008*Math.sin(u*31+v)*Math.pow(Math.abs(v-.5)*2,2)
  position.setXYZ(i,position.getX(i),position.getY(i)+corner,curl)
 }
 geo.computeVertexNormals()
 return geo
}
export function mountBanner(room,hit,obstacle){
 const x=2.545,z=2.666
 const p=group(room,x,0,z,-pi+.575)
 obstacle(x,z,.41,.41)
 floorShadow(p,0,0,.81,.68,.72)
 cyl(p,.185,.038,m.black,0,.021,0,.205,56)
 cyl(p,.159,.014,m.steel,0,.043,0,.169,48)
 cyl(p,.047,.091,m.black,0,.081,0,.062)
 // Upright steel stand with a clipped, tilted handle.
 cyl(p,.015,1.01,m.nickel,0,.548,0)
 cyl(p,.026,.083,m.black,0,.956,0)
 const handle=group(p,0,.952,0)
 handle.rotation.z=.214
 cyl(handle,.0125,.977,m.steel,0,.449,0)
 cyl(handle,.019,.232,m.black,0,.143,0)
 for(const y of [.036,.238,.251])cyl(handle,.02,.009,m.nickel,0,y,0)
 const poster=group(handle,0,.742,.04)
 box(poster,.041,.455,.029,m.rubber,0,-.038,-.039,.006)
 for(const y of [-.214,.19])box(poster,.162,.068,.019,m.porcelain,0,y,-.031,.005)
 const sheet=signSurface()
 mesh(poster,sheet,basic('#ffffff',tex('photos/branch-banner.webp')),0,0,.002,false)
 mesh(poster,sheet,basic('#f2f6ff',null,{side:T.DoubleSide}),0,0,-.001,false)
 hit('banner',poster,0,0,0,1.026,.596,.064)
 hit('banner',handle,0,.245,0,.083,.425,.084)
 hit('banner',p,0,.493,0,.069,.966,.07)
 mountSuit(room,hit)
}
