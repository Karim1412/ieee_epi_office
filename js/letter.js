import {field} from './landscape.js'
import {letterTitle,paragraphs} from './letter-text.js'

// The copy stays in the document as selectable text, including its bold lines.
function print(text){
 return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replaceAll('❤️','<span class="redHeart">❤️</span>')
}
const letterhead=`<div class="letterhead" aria-hidden="true">
 <svg width="46" height="40" viewBox="0 0 48 42" fill="none" stroke-linejoin="round">
  <path d="M3 15 24 2l21 13v23H3Z" fill="#163c60" stroke="#102e50" stroke-width="2"/>
  <path d="M8 19V6h32v13L24 29Z" fill="#fff9e9" stroke="#b38a46" stroke-width="1.4"/>
  <path d="M3 15 45 38H3ZM45 15v23H3Z" fill="#1c476f" stroke="#d9b573" stroke-width="1.3"/>
  <path d="M3 38 24 24l21 14Z" fill="#142d49" stroke="#d9b573" stroke-width="1.3"/>
  <circle cx="24" cy="24" r="6.9" fill="#b42033" stroke="#f7dcaa"/>
  <path d="M24 27.5c-9-6.4-1.9-9.4 0-5.4 1.9-4 9-1 0 5.4Z" fill="#fff6d8"/>
 </svg></div>`
function content(){
 const body=paragraphs.slice(0,-2).map(p=>'<p>'+print(p)+'</p>').join('')
 const signature=paragraphs.slice(-2).map(p=>'<p>'+print(p)+'</p>').join('')
 return `<div class="stationery">
  ${letterhead}
  <h1 id="heading">${print(letterTitle)}</h1>
  <div class="letterNote">not an ai text</div>
  <div class="letterBody">${body}</div>
  <div class="signed"><div>${signature}</div>
   <img width="400" height="300" src="photos/thumb/wall.webp" alt="IEEE EPI Student Branch members at their reunion">
  </div>
 </div>`
}

export function letterReader({view,frame,close,hide}){
 let size=0,bookmark=null,observer,scroll,more,progress,events,coast=0
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const bottom=()=>scroll.scrollHeight-scroll.clientHeight
 const finished=()=>bottom()-scroll.scrollTop<3
 function update(){
  const value=finished()?100:Math.max(0,Math.floor(100*scroll.scrollTop/bottom()))
  progress.value=value
  const percent=progress.nextElementSibling,action=value===100?'Close letter':'Keep reading'
  if(percent.textContent!==value+'%')percent.textContent=value+'%'
  if(more.textContent!==action)more.textContent=action
 }
 // Track the first visible paragraph instead of storing an absolute pixel
 // offset. Changing the type size or the screen width reflows the lines.
 function mark(){
  const blocks=Array.from(scroll.querySelectorAll('.letterBody p,.signed'))
  const top=scroll.scrollTop
  const index=blocks.findIndex(b=>b.offsetTop+b.offsetHeight>top)
  if(index===-1||index===0&&blocks[0].offsetTop>top)return null
  const block=blocks[index]
  return {index,fraction:(top-block.offsetTop)/block.offsetHeight}
 }
 function goTo(mark){
  if(!mark){scroll.scrollTop=0;return}
  const block=scroll.querySelectorAll('.letterBody p,.signed')[mark.index]
  scroll.scrollTop=block.offsetTop+block.offsetHeight*mark.fraction
 }
 // Wheel input also works over the fixed letterhead and progress bar.
 // In the rotated layout a vertical swipe on the paper travels along screen X.
 function stop(){cancelAnimationFrame(coast);coast=0}
 function bindScrolling(){
  events=new AbortController()
  const signal=events.signal
  let drag=null
  const move=distance=>{
   const was=scroll.scrollTop
   scroll.scrollTop=Math.max(0,Math.min(bottom(),was+distance))
   return scroll.scrollTop!==was
  }
  view.addEventListener('wheel',e=>{
   if(e.ctrlKey)return
   const amount=field.turned&&Math.abs(e.deltaX)>Math.abs(e.deltaY)?-e.deltaX:e.deltaY
   if(!amount)return
   e.preventDefault();stop()
   move(amount*(e.deltaMode===1?24:e.deltaMode===2?scroll.clientHeight:1))
  },{signal,passive:false})
  view.addEventListener('pointerdown',e=>{
   stop()
   if(e.pointerType==='mouse'||!e.isPrimary||e.target.closest('button'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,speed:0,axis:null}
  },{signal})
  view.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY
   if(!drag.axis){
    if(Math.max(Math.abs(dx),Math.abs(dy))<3)return
    drag.axis=field.turned&&Math.abs(dx)>Math.abs(dy)?'x':'y'
    view.setPointerCapture(e.pointerId)
   }
   const delta=drag.axis==='x'?dx:dy
   const dt=Math.max(5,e.timeStamp-drag.time)
   drag.speed=.48*drag.speed+.52*Math.min(2.35,Math.max(-2.35,delta/dt))
   drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp
   move(delta)
  },{signal})
  view.addEventListener('pointerup',e=>{
   if(e.pointerId!==drag?.id)return
   const last=drag
   drag=null
   if(motion.matches||!last.axis||e.timeStamp-last.time>85)return
   let t=performance.now(),v=last.speed
   const glide=now=>{
    const dt=Math.max(1,Math.min(34,now-t));t=now
    v*=Math.exp(-dt/175)
    if(Math.abs(v)>.048&&move(v*dt))coast=requestAnimationFrame(glide)
    else coast=0
   }
   coast=requestAnimationFrame(glide)
  },{signal})
  view.addEventListener('pointercancel',()=>{drag=null;stop()},{signal})
 }
 function typeSize(step){
  stop()
  const pos=step?mark():bookmark,atEnd=step&&finished()
  size=Math.max(-1,Math.min(4,size+step))
  scroll.style.setProperty('--extra',size*2+'px')
  view.querySelector('.smaller').disabled=size===-1
  view.querySelector('.larger').disabled=size===4
  if(atEnd)scroll.scrollTop=bottom()
  else goTo(pos)
  update()
 }
 function next(){
  stop()
  if(finished())return hide()
  scroll.focus({preventScroll:true})
  scroll.scrollBy({top:Math.floor(scroll.clientHeight*.84),behavior:motion.matches?'instant':'smooth'})
 }
 return {
  open(){
   frame('letterView',`<div class="letterTools">
     <img src="art/brand.png" alt="IEEE EPI Student Branch">
     <button class="smaller" title="Smaller text" aria-label="Smaller text">A−</button>
     <button class="larger" title="Larger text" aria-label="Larger text">A+</button>
     ${close}
    </div>
    <div class="letterPage" role="region" aria-labelledby="heading" tabindex="0">${content()}</div>
    <div class="readingFoot">
     <progress aria-label="Letter progress" value="0" max="100"></progress><span aria-hidden="true"></span>
     <button class="primary">Keep reading</button>
    </div>`)
   scroll=view.querySelector('.letterPage')
   more=view.querySelector('.readingFoot button')
   progress=view.querySelector('progress')
   more.onclick=next
   view.querySelector('.smaller').onclick=()=>typeSize(-1)
   view.querySelector('.larger').onclick=()=>typeSize(1)
   bindScrolling()
   scroll.onscroll=update
   typeSize(0)
   scroll.focus({preventScroll:true})
   observer=new ResizeObserver(update)
   observer.observe(scroll)
   observer.observe(scroll.firstElementChild)
  },
  key(e){
   if(!['Home','End','ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key))return false
   e.preventDefault();stop()
   const page=scroll.clientHeight*.84
   const to={Home:0,End:bottom(),ArrowDown:scroll.scrollTop+54,ArrowUp:scroll.scrollTop-54,PageDown:scroll.scrollTop+page,PageUp:scroll.scrollTop-page}
   scroll.scrollTop=to[e.key]
   return true
  },
  dispose(){
   stop();events.abort()
   bookmark=finished()?null:mark()
   observer.disconnect()
   scroll.onscroll=null
   observer=scroll=more=progress=null
  }
 }
}
