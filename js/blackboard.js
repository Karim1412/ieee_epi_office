import {gamePoint,gameBounds} from './landscape.js'
import {pi,group,box,cyl,ball,plane,basic,draw,mats as m,fade,invalidate} from './studio.js'
export const inscription=['رحلتنا من : أمن بالحلمة','إلى','داخو ما فهموا شي','إلى','dagdeg mazel yetnafes']
export const motto='فخر الإنتماء'
const white='#f9f8ea',yellow='#ffdd85',blue='#94e5ef'
const W=1536,H=1000
let texture,base,pen=white
function write(c){
 let seed=27
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 c.clearRect(0,0,W,H)
 const light=c.createRadialGradient(W*.37,H*.32,1,W*.41,H*.44,W*.64)
 light.addColorStop(0,'#304645');light.addColorStop(.6,'#223637');light.addColorStop(1,'#102327')
 c.fillStyle=light;c.fillRect(0,0,W,H)
 c.lineCap='round';c.lineJoin='round'
 for(let i=0;i<160;i++){
  const x=rnd()*W,y=rnd()*H
  c.strokeStyle=i%2?'#e4fff803':'#00191b06'
  c.beginPath();c.moveTo(x-200,y+22);c.quadraticCurveTo(x+40,y-40,x+365,y+rnd()*25);c.lineWidth=4+rnd()*66;c.stroke()
 }
 function line(x1,y1,x2,y2,width,color,curve=0){
  for(let i=0;i<4;i++){
   c.strokeStyle=color;c.lineWidth=width*(.29+rnd()*.54);c.globalAlpha=.36+rnd()*.4
   c.beginPath();c.moveTo(x1+rnd()*5,y1+rnd()*4)
   c.quadraticCurveTo((x1+x2)*.5,(y1+y2)/2+curve+rnd()*3,x2+rnd()*4,y2+rnd()*3);c.stroke()
  }
  c.globalAlpha=1
 }
 function sparkle(x,y,r){
  c.save();c.translate(x,y);c.rotate(-.16)
  const pts=Array.from({length:8},(_,i)=>[Math.sin(i*pi/4)*r*(i%2?.25:.8),Math.cos(i*pi/4)*r*(i%2?.25:1)])
  pts.forEach((p,i)=>line(...p,...pts[(i+1)%pts.length],4,yellow))
  c.restore()
 }
 sparkle(132,162,49);sparkle(204,76,20);sparkle(1391,545,43);sparkle(1341,608,14)
 line(1207,707,1340,667,9,yellow);line(1221,726,1290,712,5,yellow)
 c.fillStyle=white
 c.textAlign='center';c.textBaseline='middle'
 inscription.forEach((s,i)=>{
  const link=i===1||i===3,last=i===4
  c.save();c.translate(W*.5,[114,252,392,530,680][i])
  c.rotate([-.018,.014,-.022,.019,-.022][i])
  if(link){
   for(const side of [-1,1])line(side*119,0,side*255,-2,4,yellow,6)
  }
  c.font=last?'italic bold 105px Georgia, "Times New Roman", serif':'700 '+(link?67:91)+'px OfficeKufi, "Noto Kufi Arabic", Tahoma, sans-serif'
  c.direction=last?'ltr':'rtl';c.fillStyle=last?blue:link?yellow:white
  for(let j=0;j<3;j++){
   c.globalAlpha=j===0?.89:.38
   c.fillText(s,rnd()*2,rnd()*2,last?1278:1090)
  }
  c.restore()
 })
 line(251,754,1254,734,7,blue,-13);line(417,770,1008,752,4,blue,-8)
 // Gold chalk on the permanent slate, underneath the erasable marks.
 c.save()
 c.translate(W/2,864);c.rotate(-.013)
 c.direction='rtl';c.font='700 95px OfficeKufi, "Noto Kufi Arabic", Tahoma, sans-serif'
 c.fillStyle=yellow
 for(let j=0;j<3;j++){c.globalAlpha=j?.37:.91;c.fillText(motto,rnd()*2,rnd()*2,868)}
 c.globalAlpha=1
 const edge=Math.min(434,c.measureText(motto).width/2)+56
 for(const side of [-1,1]){
  line(side*edge,7,side*(edge+135),4,6,yellow,-7)
  sparkle(side*(edge+187),5,24)
 }
 c.restore()
 for(let i=0;i<3;i++){
  line(1271+24*i,110+40*i,1318+46*i,63+46*i,9,yellow)
  line(194-26*i,444+43*i,137-49*i,408+57*i,8,blue)
 }
 // A mottled slate and broken chalk texture, fixed across visits.
 const pixels=c.getImageData(0,0,W,H),data=pixels.data
 for(let i=0;i<data.length;i+=4){
  const grain=14*(rnd()-.5),skip=data[i]>102&&rnd()<.22
  for(let j=0;j<3;j++)data[i+j]=Math.max(0,Math.min(255,data[i+j]*(skip?.57:1)+grain))
 }
 c.putImageData(pixels,0,0)
}
function update(){
 const c=texture.image.getContext('2d')
 c.drawImage(base,0,0)
 if(marks)c.drawImage(marks,0,0)
 texture.needsUpdate=true;invalidate()
}
let marks
function boardTexture(){
 if(texture)return texture
 base=document.createElement('canvas');base.width=W;base.height=H
 write(base.getContext('2d'))
 texture=draw(W,H,c=>c.drawImage(base,0,0))
 if(document.fonts)document.fonts.load('700 91px OfficeKufi',inscription[0]).then(()=>{
  write(base.getContext('2d'));update()
 }).catch(()=>{})
 return texture
}
export function mountBlackboard(room,hit){
 const g=group(room,-2.354,1.701,3.155,pi)
 const w=1.64,h=w*H/W
 box(g,w+.084,h+.084,.052,m.blackwood,0,0,0,.011)
 plane(g,w,h,basic('#fff',boardTexture()),0,0,.028)
 fade(g,0,-.042,-.052,w+.48,h+.44,.5,0)
 for(const s of [-1,1]){
  box(g,w+.083,.047,.049,m.darkOak,0,(h+.041)*s/2,.028,.006)
  box(g,.047,h,.049,m.darkOak,(w+.041)*s/2,0,.028,.006)
  for(const k of [-1,1])ball(g,(w+.035)*s/2,(h+.037)*k/2,.052,.007,.007,.003,m.brass,10)
 }
 const y=-h/2-.025
 box(g,1.31,.027,.111,m.oak,0,y,.09,.005)
 box(g,1.312,.023,.016,m.darkOak,0,y+.012,.141,.003)
 box(g,.158,.029,.076,m.rubber,.401,y+.027,.088,.006)
 box(g,.161,.034,.072,m.darkOak,.401,y+.052,.088,.007)
 for(let j=0;j<3;j++)cyl(g,.011,.106-j*.014,[white,yellow,blue][j],-.401+j*.133,y+.026,.092).rotation.z=pi/2
 hit('blackboard',g,0,0,.045,w+.085,h+.096,.09)
}

// Personal chalk marks occupy a separate layer. Clearing or leaving the game
// never changes the original inscription.
export function openBlackboard({frame,view,close}){
 const colors=[[white,'White'],[yellow,'Yellow'],[blue,'Blue']]
 const chalk=colors.map(([color,name])=>`<button data-color="${color}" aria-label="${name} chalk" aria-pressed="${color===pen}" style="--chalk:${color}"></button>`).join('')
 frame('chalkView',close+`<h1 id="heading">Blackboard</h1>
  <div class="chalkFrame" role="img" aria-label="${inscription.join(' ')} ${motto}"></div>
  <div class="chalkControls"><span>Draw with chalk</span>${chalk}<button class="wipe">Clear marks</button></div>`)
 const board=view.querySelector('.chalkFrame'),sheet=boardTexture().image
 board.append(sheet)
 if(!marks){marks=document.createElement('canvas');marks.width=W;marks.height=H}
 const c=marks.getContext('2d')
 let stroke=null
 function point(e){
  const r=gameBounds(sheet),p=gamePoint(e)
  return [(p.x-r.left)*W/r.width,(p.y-r.top)*H/r.height]
 }
 function mark(e){
  if(e.pointerId!==stroke?.id)return
  const pos=point(e)
  for(const ctx of [c,sheet.getContext('2d')]){
   ctx.strokeStyle=pen;ctx.globalAlpha=.86;ctx.lineWidth=7;ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(...stroke.pos);ctx.lineTo(...pos);ctx.stroke();ctx.globalAlpha=1
  }
  stroke.pos=pos;texture.needsUpdate=true;invalidate()
 }
 sheet.onpointerdown=e=>{
  if(stroke||e.button!==0)return
  e.preventDefault();sheet.setPointerCapture(e.pointerId)
  const pos=point(e);pos[0]-=.1;stroke={pos,id:e.pointerId};mark(e)
 }
 sheet.onpointermove=mark
 sheet.onlostpointercapture=()=>{stroke=null}
 view.querySelector('.wipe').onclick=()=>{c.clearRect(0,0,W,H);update()}
 const buttons=view.querySelectorAll('[data-color]')
 for(const b of buttons)b.onclick=()=>{pen=b.dataset.color;buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))}
}
