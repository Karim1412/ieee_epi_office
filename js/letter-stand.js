import {T,pi,group,mesh,box,cyl,ring,rod,plane,basic,mat,draw,mats as m,floorShadow} from './studio.js'
import {letterTitle} from './letter-text.js'

// A sheet of cream stationery tucked into a folded navy envelope.
function stationery(){
 const lines=letterTitle.replace(' ❤️','').split(' to ')
 return basic('#fff',draw(900,840,(c,w,h)=>{
  const page=c.createLinearGradient(0,0,0,h)
  page.addColorStop(0,'#fffdf2');page.addColorStop(.55,'#fff5d9');page.addColorStop(1,'#dbc3a4')
  c.fillStyle=page;c.fillRect(0,0,w,h)
  c.strokeStyle='#b58b46';c.lineWidth=5;c.strokeRect(21,21,w-42,h-42)
  c.lineWidth=2;c.strokeRect(34,34,w-68,h-68)
  c.textAlign='center';c.fillStyle='#102c4a'
  c.font='bold 133px Georgia,serif';c.fillText(lines[0],450,183,772)
  c.font='bold italic 140px Georgia,serif';c.fillText('to '+lines[1],450,324,772)
  c.fillStyle='#9d6d2e';c.fillRect(175,395,228,6);c.fillRect(497,395,228,6)
  c.translate(450,398);c.rotate(pi/4);c.fillRect(-15,-15,30,30)
 }))
}
function wax(){
 return basic('#fff',draw(192,192,c=>{
  const red=c.createRadialGradient(80,65,8,96,96,97)
  red.addColorStop(0,'#da4341');red.addColorStop(.83,'#ad182b');red.addColorStop(1,'#670822')
  c.fillStyle=red;c.fillRect(0,0,192,192)
  c.beginPath();c.moveTo(96,149)
  c.bezierCurveTo(-19,72,71,19,96,68)
  c.bezierCurveTo(121,19,211,72,96,149)
  c.fillStyle='#fff0ba';c.fill()
 }))
}
export function mountLetter(table,hit){
 const base=group(table,-.125,.805,.36,-.055)
 floorShadow(base,0,-.04,.61,.36,.8,.0008)
 box(base,.373,.028,.156,m.blackwood,0,.013,-.039,.008)
 box(base,.378,.008,.16,m.brass,0,.023,-.039,.003)
 for(const x of [-.112,.112])rod(base,[x,.024,-.104],[x,.252,-.061],.007,m.brass)
 const g=group(base,0,.023,.01)
 g.rotation.x=-.23
 box(g,.39,.19,.008,m.navy,0,.095,-.005,.002)
 box(g,.36,.335,.004,m.ivory,0,.181,.001,.001)
 const paper=stationery()
 plane(g,.36,.335,paper,0,.181,.0033)
 plane(g,.36,.335,paper,0,.181,-.0014,0,pi)
 // Raised paper folds with a thin gilt edge. Their faces point toward the doors.
 const trim=basic('#edc57a')
 function fold(points,z,color){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[x,y,0]),3))
  geo.computeVertexNormals()
  mesh(g,geo,basic(color),0,0,z,false)
  rod(g,[...points[0],z+.001],[...points[1],z+.001],.0018,trim)
 }
 fold([[.058,0],[-.195,.19],[-.195,0]],.005,'#1f537f')
 fold([[.195,.19],[-.058,0],[.195,0]],.006,'#183f6c')
 fold([[0,.126],[-.195,0],[.195,0]],.008,'#102d50')
 rod(g,[0,.126,.009],[.195,0,.009],.0018,trim)
 const seal=mat('#b52338',{roughness:.39})
 cyl(g,.048,.015,seal,0,.102,.017,.046,30).rotation.x=pi/2
 ring(g,0,.102,.025,.044,.004,seal)
 const stamp=new T.CircleGeometry(.041,36)
 mesh(g,stamp,wax(),0,.102,.026,false)
 const text=basic('#fff',draw(640,94,c=>{
  c.fillStyle='#102d50';c.fillRect(0,0,640,94)
  c.textAlign='center';c.fillStyle='#fff2c7';c.font='bold 79px Arial,sans-serif'
  c.fillText('READ LETTER',320,76,623)
 }))
 plane(g,.218,.032,text,0,.029,.010)
 plane(g,.206,.03,text,0,.113,-.010,0,pi)
 hit('letter',g,0,.164,.008,.406,.37,.058)
}
