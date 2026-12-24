import {gamePoint,gameBounds,handheld} from './landscape.js'
import {src} from './stories.js'

// The filmstrip and the full index use the same thumbnail elements. The viewer
// changes only the large image so keyboard focus survives photo changes.
export function albumViewer({view,frame,close,icon,alt,sound}){
 const find=selector=>view.querySelector(selector)
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pointers=new Map()
 let keys=[],index=0,grid=false,stage,strip,image,timer=0,controller,buttons=[]
 let scale=1,panX=0,panY=0,start=null,pinch=null,preloads=[]
 const pos=n=>(n+keys.length)%keys.length
 const fmt=n=>String(n).padStart(2,'0')

 function control(type,label,glyph,text=''){
  return '<button type="button" data-album="'+type+'" aria-label="'+label+'" title="'+label+'">'+icon(glyph)+(text?'<span>'+text+'</span>':'')+'</button>'
 }
 function setControl(type,label,glyph,text=''){
  const el=find('[data-album="'+type+'"]')
  if(el.title===label)return
  el.title=label;el.setAttribute('aria-label',label)
  el.innerHTML=icon(glyph)+(text?'<span>'+text+'</span>':'')
 }
 function open(items,initial=0){
  keys=items;grid=false;index=pos(initial)
  controller=new AbortController()
  const signal=controller.signal
  const defer=handheld&&typeof IntersectionObserver!=='undefined'
  frame('albumView',close+
   '<div class="albumBar"><div class="albumName">'+icon('photos')+'<h1 id="heading">Photo album</h1></div>'+
   '<span class="albumCount" role="status" aria-atomic="true"></span>'+
   '<div class="albumTools">'+control('grid','All '+keys.length+' photos','grid','All photos')+
   control('play','Start slideshow','play','Slideshow')+control('zoom','Zoom in','zoom')+'</div></div>'+
   '<div class="albumScene"><div class="albumStage"><div class="ambient"></div><img class="albumMain" alt="" draggable="false" fetchpriority="high"></div></div>'+
   control('previous','Previous photo','left')+control('next','Next photo','right')+
   '<div class="film" role="group" aria-label="Album photos">'+keys.map((k,i)=>
    '<button class="shot" data-album="select" data-index="'+i+'" aria-label="Photo '+(i+1)+' of '+keys.length+'" tabindex="-1"><img alt="" decoding="async" draggable="false" '+(handheld?'loading="lazy" fetchpriority="low" ':'')+(defer?'data-src':'src')+'="'+src(k,true)+'"></button>').join('')+'</div>')
  stage=find('.albumStage');strip=find('.film');image=find('.albumMain');buttons=[...strip.children]
  if(defer){
   // Only decode thumbnails close to the filmstrip or the visible grid.
   const watcher=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting){
     target.src=target.dataset.src;watcher.unobserve(target)
    }
   },{root:strip,rootMargin:'245px'})
   signal.addEventListener('abort',()=>watcher.disconnect(),{once:true})
   for(const b of buttons)watcher.observe(b.firstElementChild)
  }
  view.addEventListener('click',e=>{
   const button=e.target.closest('[data-album]')
   if(!button)return
   switch(button.dataset.album){
    case 'previous':move(-1);break
    case 'next':move(1);break
    case 'zoom':toggleZoom();break
    case 'grid':setGrid(!grid);break
    case 'play':play(!timer);break
    case 'select':
     show(Number(button.dataset.index))
     if(grid)setGrid(false)
     break
   }
  },{signal})
  stage.addEventListener('pointerdown',pointerDown,{signal})
  stage.addEventListener('pointermove',pointerMove,{signal})
  stage.addEventListener('pointerup',pointerUp,{signal})
  stage.addEventListener('pointercancel',pointerUp,{signal})
  stage.addEventListener('wheel',e=>{
   e.preventDefault()
   const p=point(e)
   zoomTo(scale*Math.exp(-e.deltaY*.0028),p.x,p.y)
  },{signal,passive:false})
  strip.addEventListener('wheel',e=>{
   if(grid||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
   e.preventDefault();strip.scrollLeft+=e.deltaY
  },{signal,passive:false})
  window.addEventListener('resize',()=>{centre(false);position()},{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)},{signal})
  image.addEventListener('load',position,{signal})
  show(index,false,true)
 }
 function centre(smooth=true){
  const b=buttons[index]
  const behavior=!smooth||reduced.matches?'instant':'smooth'
  if(grid){
   if(b.offsetTop>=strip.scrollTop&&b.offsetTop+b.offsetHeight<=strip.scrollTop+strip.clientHeight)return
   strip.scrollTo({left:0,top:b.offsetTop-(strip.clientHeight-b.offsetHeight)/2,behavior})
  }else strip.scrollTo({left:b.offsetLeft-(strip.clientWidth-b.offsetWidth)/2,top:0,behavior})
 }
 function show(num,automatic=false,first=false){
  if(!automatic)play(false)
  if(!first&&!automatic)sound()
  const old=buttons[index],focus=old===document.activeElement
  old.removeAttribute('aria-current');old.tabIndex=-1
  index=pos(num)
  const b=buttons[index]
  b.setAttribute('aria-current','true');b.tabIndex=0
  const thumb=b.firstElementChild
  if(thumb.dataset.src&&!thumb.hasAttribute('src'))thumb.src=thumb.dataset.src
  if(focus)b.focus({preventScroll:true})
  const count=find('.albumCount')
  count.innerHTML='<strong>'+fmt(index+1)+'</strong><i>/</i>'+fmt(keys.length)
  count.setAttribute('aria-label','Photo '+(index+1)+' of '+keys.length)
  scale=1;panX=panY=0;start=pinch=null;pointers.clear()
  position()
  const k=keys[index]
  find('.ambient').style.backgroundImage='url("'+src(k,true)+'")'
  image.setAttribute('src',src(k))
  image.alt=alt(k).replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<')
  if(!first&&!grid&&!reduced.matches)image.animate([{opacity:.48},{opacity:1}],{duration:215,easing:'ease-out'})
  centre(!first)
  preloads=navigator.connection?.saveData?[]:[1,-1].map(d=>{
   const im=new Image();im.decoding='async';im.fetchPriority='low';im.src=src(keys[pos(index+d)]);return im
  })
 }
 function move(d){show(index+d)}
 function play(on){
  if(!timer&&!on)return
  clearInterval(timer)
  timer=0
  if(on){
   if(scale>1)zoomTo(1)
   timer=setInterval(()=>show(index+1,true),4400)
  }
  view.classList.toggle('playing',on)
  setControl('play',on?'Pause slideshow':'Start slideshow',on?'pause':'play',on?'Pause':'Slideshow')
 }
 function setGrid(on){
  play(false);grid=on
  view.classList.toggle('allPhotos',grid)
  setControl('grid',grid?'Back to photo':'All '+keys.length+' photos',grid?'photos':'grid',grid?'Back to photo':'All photos')
  find('[data-album="grid"]').setAttribute('aria-expanded',String(grid))
  if(grid)buttons[index].focus({preventScroll:true})
  else find('[data-album="grid"]').focus({preventScroll:true})
  centre(false)
 }
 function position(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  const fit=Math.min(w/(image.naturalWidth||w),h/(image.naturalHeight||h))
  const maxX=Math.max(0,((image.naturalWidth||w)*fit*scale-w)/2)
  const maxY=Math.max(0,((image.naturalHeight||h)*fit*scale-h)/2)
  panX=clamp(panX,-maxX,maxX);panY=clamp(panY,-maxY,maxY)
  image.style.transform='translate3d('+panX+'px,'+panY+'px,0) scale('+scale+')'
  stage.classList.toggle('magnified',scale>1)
  setControl('zoom',scale>1?'Zoom out':'Zoom in',scale>1?'unzoom':'zoom')
 }
 function zoomTo(value,x=0,y=0){
  play(false)
  const next=clamp(value,1,5)
  panX=x-(x-panX)*next/scale;panY=y-(y-panY)*next/scale
  scale=next;position()
 }
 function toggleZoom(x=0,y=0){zoomTo(scale>1?1:2.35,x,y)}
 function point(e){
  const rect=gameBounds(stage),p=gamePoint(e)
  return {x:p.x-rect.left-rect.width/2,y:p.y-rect.top-rect.height/2}
 }
 function measure(){
  const [a,b]=pointers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function pointerDown(e){
  if(e.button!==0||pointers.size>=2)return
  play(false)
  stage.setPointerCapture(e.pointerId)
  const p=point(e)
  pointers.set(e.pointerId,p)
  if(pointers.size===2){pinch=measure();start=null}
  else start={...p,z:scale,moved:false}
 }
 function pointerMove(e){
  const prev=pointers.get(e.pointerId)
  if(!prev)return
  const p=point(e);pointers.set(e.pointerId,p)
  if(pinch){
   const next=measure()
   panX+=next.x-pinch.x;panY+=next.y-pinch.y
   zoomTo(scale*next.d/pinch.d,next.x,next.y)
   pinch=next
  }else if(start){
   if(Math.hypot(p.x-start.x,p.y-start.y)>7)start.moved=true
   if(scale>1){panX+=p.x-prev.x;panY+=p.y-prev.y;position()}
  }
 }
 function pointerUp(e){
  if(!pointers.delete(e.pointerId))return
  if(pinch){
   pinch=null
   if(pointers.size)start={...[...pointers.values()][0],z:scale,moved:true,pinched:true}
   return
  }
  const s=start;start=null
  if(!s||e.type==='pointercancel'||s.pinched)return
  const p=point(e),dx=p.x-s.x,dy=p.y-s.y
  if(s.z===1&&Math.abs(dx)>Math.min(58,stage.clientWidth*.11)&&Math.abs(dx)>1.25*Math.abs(dy))move(dx<0?1:-1)
  else if(!s.moved&&Math.hypot(dx,dy)<9)toggleZoom(p.x,p.y)
 }
 function key(e){
  if(e.key==='Escape'){
   if(grid)setGrid(false)
   else if(scale>1)zoomTo(1)
   else return false
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowRight'?1:-1)
  else if(e.key==='Home'||e.key==='End')show(e.key==='Home'?0:keys.length-1)
  else if(grid&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
   const columns=getComputedStyle(strip).gridTemplateColumns.split(' ').length
   show(clamp(index+(e.key==='ArrowDown'?1:-1)*columns,0,keys.length-1))
  }else if(!grid&&['+','=','-','0'].includes(e.key))zoomTo(e.key==='0'?1:scale*(e.key==='-'?.7:1.4))
  else return false
  e.preventDefault();return true
 }
 function dispose(){
  play(false);controller.abort()
  pointers.clear();preloads=[];buttons=[]
  start=pinch=stage=strip=image=null
  return index
 }
 return {open,move,key,dispose}
}
