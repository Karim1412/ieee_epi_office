import {gamePoint,gameBounds} from './landscape.js'
// Each thumb captures its own pointer. The neutral zone makes it possible
// to rest a thumb on the pad without moving the player or camera.
export function axes(x,y,radius){
 const length=Math.hypot(x,y),displacement=Math.min(1,length/radius)
 const strength=Math.pow(Math.max(0,(displacement-.13)/.87),1.42)
 const dx=x/(length||1),dy=y/(length||1)
 // Snap very small diagonal drifts to a straight line.
 const u=Math.abs(dx)<.15?0:dx*strength,v=Math.abs(dy)<.15?0:dy*strength
 return {u,v,x:dx*displacement*radius,y:dy*displacement*radius,displacement}
}

export function bindStick(element,output,available,onTap){
 const knob=element.firstElementChild
 let pointer=null,bounds,pressed=0,travel=0
 const center=()=>{
  const old=pointer
  pointer=null
  if(old!==null&&element.hasPointerCapture(old))element.releasePointerCapture(old)
  element.classList.remove('held')
  knob.style.transform=''
  output(0,0)
 }
 function update(e){
  if(e.pointerId!==pointer)return
  const p=gamePoint(e)
  const x=p.x-bounds.left-bounds.width/2,y=p.y-bounds.top-bounds.height/2
  const a=axes(x,y,bounds.width*.324)
  travel=Math.max(travel,a.displacement)
  knob.style.transform='translate3d('+a.x+'px,'+a.y+'px,0)'
  output(a.u,a.v)
 }
 element.addEventListener('pointerdown',e=>{
  if(pointer!==null||!available()||e.button!==0)return
  e.preventDefault()
  pointer=e.pointerId
  pressed=e.timeStamp;travel=0
  bounds=gameBounds(element)
  element.setPointerCapture(pointer)
  element.classList.add('held')
  update(e)
 })
 element.addEventListener('pointermove',update)
 for(const action of ['pointerup','pointercancel','lostpointercapture']){
  element.addEventListener(action,e=>{
   if(e.pointerId!==pointer)return
   const tap=action==='pointerup'&&travel<.37&&e.timeStamp-pressed<290
   center()
   if(tap)onTap?.()
  })
 }
 element.addEventListener('contextmenu',e=>e.preventDefault())
 return center
}
