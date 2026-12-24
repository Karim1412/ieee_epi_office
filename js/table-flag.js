import {handheld} from './landscape.js'
import {T,pi,mat,mesh,draw,group,rod,cyl,ring,floorShadow,mats,invalidate} from './studio.js'

// Table coordinates are in metres. The white pennant hangs in front of
// the staff, from a single loop under the spear point.
const X=.325,Z=-.265,top=.534,drop=.421
export const flagView={x:.454,z:.02,yaw:-.133,pitch:-.123,height:1.193,angle:.33,up:.105,down:-.37,fov:49}

function silk(){
 // Print the existing branch artwork vertically, using its white lettering
 // as a mask. The EPI initials on the actual table flag are red.
 const logo=document.querySelector('#loading img')
 const cloth=draw(528,924,(c,w,h)=>{
  const color=c.createLinearGradient(0,0,w,0)
  for(const [t,col] of [[0,'#decfae'],[.16,'#fff8dc'],[.34,'#fffcf0'],[.59,'#fff9df'],[.86,'#fffef5'],[1,'#d1bc9e']])color.addColorStop(t,col)
  c.fillStyle=color;c.fillRect(0,0,w,h)
  for(let i=0;i<h;i+=3){c.fillStyle='#c5a97714';c.fillRect(0,i,w,1)}
  for(let i=0;i<w;i+=4){c.fillStyle='#ffffff45';c.fillRect(i,0,1,h)}
 })
 function print(){
  if(!logo.naturalWidth)return
  const stamp=document.createElement('canvas')
  stamp.width=600;stamp.height=279
  const c=stamp.getContext('2d')
  c.drawImage(logo,0,0)
  const pixels=c.getImageData(0,0,600,279)
  for(let i=0;i<pixels.data.length;i+=4){
   const red=i/4%600<132&&Math.floor(i/2400)>184
   pixels.data[i+3]=pixels.data[i]
   pixels.data[i]=red?188:18;pixels.data[i+1]=red?33:58;pixels.data[i+2]=red?40:132
  }
  c.putImageData(pixels,0,0)
  const face=cloth.image.getContext('2d')
  face.save();face.translate(378,159);face.rotate(pi/2)
  face.drawImage(stamp,0,0,596,231)
  face.restore();cloth.needsUpdate=true;invalidate()
 }
 if(logo.complete)print()
 else logo.addEventListener('load',print,{once:true})
 return mat('#fffdf6',{map:cloth,roughness:.45,envMapIntensity:.25,metalness:.04})
}
function drape(t,v){
 // Open into two gathered folds and fall to a softer central point.
 const span=v<.695?.004+.112*Math.pow(v/.695,.68):.005+.111*Math.pow((1-v)/.305,.81)
 const lean=-.024*v-.0065*Math.sin(2*pi*v)
 const ripple=.007*Math.cos(t*6.7-v*2.6)+.004*Math.sin(t*12+2.3*v)
 const x=lean+t*span
 const y=top-v*drop+.005*t*v+.002*Math.sin(t*5+v)*v
 const z=.01+.038*Math.sin(v*2.22)+(.012*(1-t*t)+ripple)*Math.min(v*4,1)
 return [x,y,z]
}
function hang(g){
 const print=silk()
 for(const side of [1,-1]){
  const geo=new T.PlaneGeometry(1,1,handheld?20:34,handheld?26:46)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
   const v=1-uv.getY(i),u=uv.getX(i)*2-1
   const [x,y,z]=drape(u*side,v)
   position.setXYZ(i,x,y,z+side*.00055)
   // The print follows the folds without shrinking to the point.
   uv.setXY(i,.5+(x+.024*v)*side/.242,1-v)
  }
  geo.computeVertexNormals()
  mesh(g,geo,print,0,0,0,side===1)
 }
 const hem=mat('#f3e1bf',{roughness:.5})
 const threads=[hem,mat('#fff8e3',{roughness:.57}),mat('#e0c9a3',{roughness:.62})]
 const detail=group(g);detail.userData.zone='tassels'
 const trim=(edge,n,long)=>{
  let a=edge(0)
  for(let i=1;i<=n;i++){
   const f=i/n,b=edge(f),jitter=Math.sin(i*33.57)
   rod(g,a,b,long?.0028:.0019,hem,6)
   const len=long?.056+.013*jitter+.009*f:.005+.004*f
   const [x,y,z]=b
   const end=[x-.004*f+.002*Math.cos(i*3.1),y-len,z+.003*jitter]
   rod(g,b,end,long?.00128:.00095,threads[i%3],5)
   if(long)rod(detail,[x+.001,y-.002,z],[end[0]+.002,end[1]+.005,end[2]+.001],.00062,threads[(i+1)%3],4)
   a=b
  }
 }
 for(const side of [-1,1]){
  trim(f=>drape(side,f*.695),handheld?17:38,false)
  trim(f=>drape(side,.695+.305*f),handheld?26:43,true)
 }
}
export function mountTableFlag(table,hit){
 const g=group(table,X,.803,Z,-.126)
 floorShadow(g,0,0,.244,.223,.84,.0012)
 const gilt=mat('#ebb258',{metalness:.72,roughness:.28,envMapIntensity:1.1})
 const lathe=points=>mesh(g,new T.LatheGeometry(points.map(([y,r])=>new T.Vector2(r,y)),handheld?20:36),gilt)
 cyl(g,.069,.006,mats.blackwood,0,.003,0)
 lathe([[.004,.067],[.006,.072],[.011,.073],[.018,.068],[.026,.055],[.03,.041],[.03,.038],[.027,.035],[.027,.032],[.032,.029],[.036,.02],[.041,.013],[.055,.009],[.056,.005]])
 ring(g,0,.014,0,.071,.0017,mats.brass).rotation.x=pi/2
 ring(g,0,.03,0,.032,.0015,mats.gold).rotation.x=pi/2
 cyl(g,.0046,.51,gilt,0,.304,0,.0054)
 lathe([[.538,.005],[.542,.01],[.547,.01],[.55,.006],[.554,.006],[.56,.0105],[.569,.011],[.579,.008],[.593,.0003]])
 const cord=mat('#ffeac3')
 ring(g,0,.542,0,.0065,.00165,cord).rotation.x=pi/2
 for(const sign of [-1,1])rod(g,[sign*.006,.542,.002],drape(sign,.012),.0016,cord)
 hang(g)
 hit('pennant',g,-.014,.315,.035,.231,.445,.096)
 hit('pennant',g,0,.055,0,.152,.111,.15)
 hit('pennant',g,0,.558,0,.055,.071,.055)
}
