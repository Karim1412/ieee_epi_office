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
  <div class="letterBody">${body}</div>
  <div class="signed"><div>${signature}</div>
   <img width="400" height="300" src="photos/thumb/wall.webp" alt="IEEE EPI Student Branch members at their reunion">
  </div>
 </div>`
}

export function letterReader({view,frame,close,hide}){
 let size=0,bookmark=null,observer,scroll,more,progress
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
 function typeSize(step){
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
   scroll.onscroll=update
   typeSize(0)
   scroll.focus({preventScroll:true})
   observer=new ResizeObserver(update)
   observer.observe(scroll)
   observer.observe(scroll.firstElementChild)
  },
  key(e){
   if(!['Home','End','ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key))return false
   e.preventDefault()
   const page=scroll.clientHeight*.84
   const to={Home:0,End:bottom(),ArrowDown:scroll.scrollTop+54,ArrowUp:scroll.scrollTop-54,PageDown:scroll.scrollTop+page,PageUp:scroll.scrollTop-page}
   scroll.scrollTop=to[e.key]
   return true
  },
  dispose(){
   bookmark=finished()?null:mark()
   observer.disconnect()
   scroll.onscroll=null
   observer=scroll=more=progress=null
  }
 }
}
