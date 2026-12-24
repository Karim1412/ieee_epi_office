// The game always measures the playing field, including when the phone
// keeps its browser upright. No redirects or reloads on rotation.
// A touch-enabled laptop with a fine primary pointer keeps the desktop renderer.
export const handheld=typeof window!=='undefined'&&
 (navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||
  (navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches&&!matchMedia('(hover: hover)').matches))
export const field={width:0,height:0,turned:false}
export function layout(width,height,phone){
 const turned=phone&&height>width
 return {width:turned?height:width,height:turned?width:height,turned}
}
export function gamePoint({clientX:x,clientY:y},area=field){
 return area.turned?{x:y,y:area.height-x}:{x,y}
}
export function gameBounds(element,area=field){
 const rect=element.getBoundingClientRect()
 if(!area.turned)return rect
 const left=rect.top,top=area.height-rect.right
 return {left,top,width:rect.height,height:rect.width,bottom:top+rect.width,right:left+rect.height}
}

export function preferLandscape(device,enabled){
 if(!enabled||!device?.lock)return
 // Some phones allow the request only in standalone or full-screen mode.
 // Others expose the method but reject it. Never block the room on a lock.
 try{return Promise.resolve(device.lock('landscape')).catch(()=>{})}catch{}
}
if(typeof window!=='undefined'){
 const root=document.documentElement,frame=document.getElementById('gameFrame')
 const touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches||
  navigator.userAgentData?.mobile||/Android|iPhone|iPod|Mobi/i.test(navigator.userAgent)
 const phone=()=>Math.min(innerWidth,innerHeight)<=600&&
  (touch||(Math.min(innerWidth,innerHeight)<=540&&Math.max(innerWidth,innerHeight)<=1100))
 const sync=()=>{
  const next=layout(innerWidth,innerHeight,phone())
  const changed=field.turned!==next.turned||field.width!==next.width||field.height!==next.height
  if(!changed)return
  Object.assign(field,next)
  root.classList.toggle('sideways',field.turned)
  frame.style.width=field.width+'px'
  frame.style.height=field.height+'px'
  window.dispatchEvent(new Event('office:resize'))
 }
 const request=()=>preferLandscape(screen.orientation,touch&&phone())
 sync()
 window.addEventListener('resize',sync)
 window.addEventListener('pageshow',sync)
 screen.orientation?.addEventListener?.('change',sync)
 for(const name of ['fullscreenchange','webkitfullscreenchange']){
  document.addEventListener(name,()=>{
   if(document.fullscreenElement||document.webkitFullscreenElement)request()
   sync()
  })
 }
 window.addEventListener('office:ready',()=>root.classList.add('officeReady'),{once:true})
 request()
}
