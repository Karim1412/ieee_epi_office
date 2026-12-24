import {T,group,box,plane,cyl,ball,draw,mat,mats as m,invalidate,batch,phoneGPU} from './studio.js'
import {heading,units,W,H,boardArt,paper} from './circuit-art.js'

const layers=[]
let background

// Keep each component's silkscreen registered with its physical package.
function mountPCB(parent,u,width,height){
 const parts=[],tex=draw(800,448,c=>{c.scale(2,2);boardArt(c,u,parts)})
 layers.push(tex.image)
 const scaleX=width/W, scaleY=height/H
 const w=u.w*scaleX,h=u.h*scaleY
 const p=group(parent,(u.x-W/2)*scaleX,(H/2-u.y)*scaleY,.035)
 p.rotation.z=-u.tilt
 const enamel=mat('#ffffff',{map:tex,roughness:.5})
 box(p,w,h,.006,u.color,0,0,0,.002)
 plane(p,w,h,enamel,0,0,.0032)
 const partsRoot=group(p);partsRoot.userData.zone='components'
 for(const piece of parts){
  const {x,y,w:ww,h:hh,d,col,r}=piece
  const x0=(x/400-.5)*w,y0=(.5-y/224)*h,depth=d*.001
  if(r){
   cyl(partsRoot,r*w/400,depth,m.dark,x0,y0,.003+depth/2,r*w/400,12).rotation.x=Math.PI/2
   cyl(partsRoot,(r-2)*w/400,.0013,m.nickel,x0,y0,.003+depth,(r-2)*w/400,12).rotation.x=Math.PI/2
   box(partsRoot,r*w/315,.001,.0006,m.black,x0,y0,.004+depth).rotation.z=.58
  }else{
   const a=ww/400*w,b=hh/224*h,X=x0+a/2,Y=y0-b/2
   box(partsRoot,a,b,depth,col,X,Y,.003+depth/2)
   const uv=plane(partsRoot,a,b,enamel,X,Y,.00335+depth).geometry.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,(x+uv.getX(j)*ww)/400,1-(y+(1-uv.getY(j))*hh)/224)
  }
 }
 for(const s of [-1,1]){
  const X=s*.457*w,Y=.424*h
  cyl(p,.005,.009,m.steel,X,Y,.003,.005,10).rotation.x=Math.PI/2
  box(p,.0065,.001,.001,m.black,X,Y,.0076).rotation.z=s*.62
 }
 if(!phoneGPU())batch(p)
}
export function mountCircuits(g,w,h){
 background=draw(W,H,paper)
 plane(g,w,h,mat('#fff',{map:background,roughness:.98}),0,0,.025)
 for(let i of [-1,1])for(let j of [-1,1]){
  const x=i*(.5-39/W)*w,y=j*(.5-44/H)*h
  ball(g,x,y,.028,.010,.01,.008,'#b82b1c',10)
 }
 for(const u of units)mountPCB(g,u,w,h)
 // Never block the room on a font download. Redraw once shaping is ready.
 if(document.fonts)document.fonts.load('700 118px OfficeKufi',heading).then(()=>{
  paper(background.image.getContext('2d'))
  background.needsUpdate=true
  invalidate()
 }).catch(()=>{})
}

// Reuse the room textures in a touch-friendly close-up, with no extra photos.
export function circuitReader({view,frame,close,button,icon,sound}){
 let selected=-1
 function open(focus=-1){
  selected=-1
  const buttons=units.map(u=>'<button class="pcb" data-do="pcb" data-id="'+u.i+'" aria-label="Inspect '+u.name+'" style="left:'+100*(u.x-u.w/2)/W+'%;top:'+100*(u.y-u.h/2)/H+'%;width:'+100*u.w/W+'%;height:'+100*u.h/H+'%;--tilt:'+u.tilt+'rad"></button>').join('')
  frame('circuitView',close+'<h1 id="heading" class="sr-only" dir="rtl" lang="ar">'+heading+'</h1><div class="circuitSheet">'+buttons+'</div><div class="circuitHint">'+icon('zoom')+' Select a board to inspect it</div>')
  const sheet=view.querySelector('.circuitSheet')
  sheet.prepend(background.image)
  const boxes=sheet.querySelectorAll('.pcb')
  for(const u of units)boxes[u.i].append(layers[u.i])
  if(focus>=0)boxes[focus].focus({preventScroll:true})
 }
 function inspect(i){
  selected=(i+units.length)%units.length
  sound()
  const u=units[selected]
  frame('circuitView inspected',close+'<div class="component"><h1 id="heading">'+u.name+'</h1><div class="boardDetail"></div><nav class="pager">'+button('prev',null,'Previous board','left')+'<button class="returnPaper" data-do="allBoards">All boards</button>'+button('next',null,'Next board','right')+'</nav></div>')
  view.querySelector('.boardDetail').append(layers[selected])
 }
 return {open,inspect,turn(d){inspect(selected<0?(d<0?units.length-1:0):selected+d)},back(){if(selected<0)return false;open(selected);return true}}
}
