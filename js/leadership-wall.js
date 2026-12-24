import {T,pi,group,box,ball,rod,plane,mesh,mat,basic,draw,fade,mats as m,invalidate} from './studio.js'
import {handheld} from './landscape.js'
import {groups,units,accents} from './roster.js'

// One texture for all the prints, inscriptions and enamel panels. Only the
// selected full-resolution JPEG is needed when the visitor enlarges a print.
const W=2.30,H=2.146
// Both branch leads use precisely the same frame, mat and nameplate.
const leads=[{person:groups.SB[1],x:-.836,title:'COUNSELOR'},{person:groups.SB[0],x:-.296,title:'BRANCH CHAIR'}]
const branchWidth=.448,chapterWidth=.342
const px=1536,py=Math.round(px*H/W)
const X=x=>Math.round((.5+x/W)*px),Y=y=>Math.round((.5-y/H)*py)
const gold='#ffda8d',cream='#fffcf1'
function paint(c){
 const gradient=c.createLinearGradient(0,0,0,py)
 for(const [u,v] of [[0,'#112e4a'],[.18,'#193c5b'],[.57,'#0c2036'],[1,'#0c1c2b']])gradient.addColorStop(u,v)
 c.fillStyle=gradient;c.fillRect(0,0,px,py)
 c.strokeStyle='#b7c9e509';c.lineWidth=2
 for(let i=-py;i<px;i+=10){c.beginPath();c.moveTo(i,py);c.lineTo(i+py,0);c.stroke()}
 c.textAlign='center';c.textBaseline='middle'
 function text(s,x,y,size,color=cream,spacing=0,font='Arial, sans-serif',weight='bold'){
  c.font=weight+' '+size+'px '+font
  c.fillStyle=color;c.letterSpacing=spacing+'px';c.fillText(s,X(x)+spacing/2,Y(y));c.letterSpacing='0px'
 }
 function rule(x1,x2,y,t=2,color=gold){c.fillStyle=color;c.fillRect(X(x1),Y(y),X(x2)-X(x1),t)}
 text('IEEE EPI',-.91,.94,34,cream,2)
 text('STUDENT BRANCH',-.91,.892,13,gold,2)
 text('OFFICERS',-.125,.928,75,cream,7,'Georgia, serif')
 text('2026',.39,.93,74,gold,1,'Georgia, serif')
 rule(-.693,-.53,.93);rule(.575,1.048,.93)
 for(const v of [.718,.814,.91]){
  c.save();c.translate(X(v),Y(.93));c.rotate(Math.PI/4)
  c.fillStyle=v===.814?gold:'#af8956';const d=v===.814?20:11;c.fillRect(-d/2,-d/2,d,d);c.restore()
 }
 rule(-1.082,1.082,.824,2,'#cfa268')
 for(const {person,x,title} of leads){
  text(person.name,x,.095,30,gold,0,'Georgia, serif')
  text(title,x,.046,16,cream,2)
 }
 text('STUDENT BRANCH',.553,.071,21,gold,3)
 rule(.06,.276,.071);rule(.83,1.054,.071)
 rule(-1.08,1.08,-.005,2,'#cfa268')
 units.slice(1).forEach((key,j)=>{
  const x=(j-2)*.44,accent=accents[key]
  c.fillStyle=accent+'10';c.fillRect(X(x-.209),Y(-.039),X(x+.209)-X(x-.209),Y(-1.046)-Y(-.039))
  rule(x-.209,x+.209,-.039,5,accent)
  text(key,x,-.078,34,accent,3)
 })
}
async function fillPrints(map,prints){
 const manager=T.DefaultLoadingManager,token='officers-2026'
 manager.itemStart(token)
 const c=map.image.getContext('2d')
 c.imageSmoothingQuality='high'
 // The wall uses one contact sheet. Portrait inspection still reads the full JPEG.
 if(handheld){
  try{
   const {portraits}=await import('./mobile-art.js')
   const im=new Image();im.decoding='async';im.src='./art/mobile/team.webp';await im.decode()
   for(const {person,x,y,w,h} of prints){
    const [sx,sy]=portraits[person.key]
    const left=X(x-w/2),top=Y(y+h/2)
    c.drawImage(im,sx,sy,198,248,left-1,top-1,X(x+w/2)-left+2,Y(y-h/2)-top+2)
   }
   map.needsUpdate=true;invalidate();manager.itemEnd(token);return
  }catch{/* Load individual portraits if a stale deployment lacks the sheet. */}
 }
 const load=async()=>{
  while(prints.length){
   const {person,x,y,w,h}=prints.shift()
   const im=new Image()
   im.decoding='async';im.src=person.src
   try{
    await im.decode()
    const left=X(x-w/2),top=Y(y+h/2)
    c.drawImage(im,left-1,top-1,X(x+w/2)-left+2,Y(y-h/2)-top+2)
   }catch{manager.itemError(person.src)}
  }
 }
 try{await Promise.all(Array.from({length:3},load))}
 finally{map.needsUpdate=true;invalidate();manager.itemEnd(token)}
}

export function mountLeadership(room,hit){
 const p=group(room,-3.252,1.735,1.89,pi/2)
 const prints=[],map=draw(px,py,paint),paper=basic('#fff',map)
 const wood=mat('#4a2b1c',{map:m.oak.map,roughness:.44})
 const gilt=mat('#e9ae53',{roughness:.27,metalness:.54,envMapIntensity:1.35})
 const pewter=mat('#aebcc7',{roughness:.4,metalness:.48})
 const back=mat('#091627')
 box(p,W+.055,H+.055,.054,wood,0,0,0,.013)
 plane(p,W,H,paper,0,0,.028)
 fade(p,0,-.044,-.046,2.88,2.69,.55,0)
 hit('officers',p,0,0,.025,W,H,.008)
 for(const s of [-1,1]){
  box(p,W+.032,.029,.048,wood,0,s*(H/2+.006),.03,.005)
  box(p,.029,H,.048,wood,s*(W/2+.006),0,.03,.005)
  box(p,W-.009,.009,.015,gilt,0,s*(H/2-.012),.051,.002)
  box(p,.009,H-.015,.015,gilt,s*(W/2-.012),0,.051,.002)
  for(const t of [-1,1])ball(p,s*(W/2-.046),t*(H/2-.046),.035,.007,.007,.004,gilt,8)
 }
 function frame(person,x,y,w,trim,outline,special=false,depth=.054){
  const h=w*1.25
  prints.push({person,x,y,w,h})
  box(p,w+trim*2+.005,h+trim*2+.005,depth-.029,back,x,y,(depth+.029)/2,.002)
  box(p,w+trim*2,h+trim*2,.008,outline,x,y,depth,.002)
  box(p,w+trim*.79,h+trim*.79,.005,special?m.blackwood:m.white,x,y,depth+.004)
  const geo=new T.PlaneGeometry(w,h)
  const uv=geo.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,.5+(x+(uv.getX(i)-.5)*w)/W,.5+(y+(uv.getY(i)-.5)*h)/H)
  mesh(p,geo,paper,x,y,depth+.0075,false)
  if(special)for(const s of [-1,1]){
   box(p,w+2*trim,.006,.007,gilt,x,y+s*(h/2+trim*.85),depth+.006,.001)
   box(p,.006,h+trim*1.8,.007,gilt,x+s*(w/2+trim*.85),y,depth+.006,.001)
  }
  hit(person.key,p,x,y,depth+.01,w+trim*2,h+trim*2,.02)
 }
 for(const {person,x} of leads)frame(person,x,.467,branchWidth,.02,gilt,true,.084)
 groups.SB.slice(2).forEach((person,i)=>frame(person,.218+i%3*.336,.622-Math.floor(i/3)*.349,.229,.009,pewter))
 units.slice(1).forEach((key,j)=>{
  const x=(j-2)*.44,[lead,...staff]=groups[key]
  frame(lead,x,-.346,chapterWidth,.011,gilt,true,.062)
  staff.forEach((person,i)=>frame(person,x+(i%2?.098:-.098),-.696-Math.floor(i/2)*.232,.166,.005,pewter,false,.045))
  hit(lead.key,p,x,-.078,.043,.384,.078,.011)
 })
 // Slim walnut picture lights above the two principal portraits and the team.
 for(const [x,width] of [[-.57,.926],[.548,.833]]){
  for(const s of [-1,1])rod(p,[x+width*.33*s,1.055,.017],[x+width*.33*s,1.092,.136],.009,gilt)
  box(p,width,.036,.054,gilt,x,1.085,.139,.009)
  box(p,width-.04,.012,.034,m.warm,x,1.064,.136,.004)
 }
 fillPrints(map,prints)
}
