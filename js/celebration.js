// A short burst in the game's coordinate system, including portrait-locked phones.
// It runs only on completion and leaves no animation loop after the paper falls.
function burst(canvas){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const colors=['#ffda79','#ffad4f','#a8e5ff','#409cff','#ff7086','#fffbeb','#43e3c1']
 const pieces=Array.from({length:canvas.clientWidth<900?88:148},(_,i)=>({
  side:i%2,delay:Math.random()*310,duration:2350+Math.random()*1650,
  start:.65+Math.random()*.31,lift:.57+Math.random()*.58,range:.18+Math.random()*.68,
  spin:(Math.random()-.5)*24,angle:Math.random()*6.28,
  size:5+Math.random()*6,color:colors[i%colors.length]
 }))
 let w,h,handle
 const scale=Math.min(devicePixelRatio||1,1.5)
 const resize=()=>{
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
 }
 const stop=()=>{
  cancelAnimationFrame(handle)
  window.removeEventListener('office:resize',resize)
  canvas.remove()
 }
 const start=performance.now()
 function draw(now){
  const elapsed=now-start
  ctx.clearRect(0,0,w,h)
  if(elapsed>4300)return stop()
  for(const piece of pieces){
   const t=(elapsed-piece.delay)/piece.duration
   if(t<0||t>1)continue
   const a=piece.angle+t*piece.spin
   const drift=piece.range*(1-(1-t)**2)+.018*Math.sin(a)
   const x=w*(piece.side?1.015-drift:drift-.015)
   const y=h*(piece.start+(1.1-piece.start)*t-piece.lift*4*t*(1-t))
   const s=piece.size*(h<500 ? .78 : 1)
   ctx.save()
   ctx.translate(x,y);ctx.rotate(a)
   ctx.fillStyle=piece.color
   ctx.globalAlpha=Math.min(1,(1-t)*4)*(x>w*.38&&x<w*.94&&y>h*.28&&y<h*.76 ? .28 : 1)
   ctx.scale(1,Math.sin(a*1.7))
   ctx.fillRect(-s*.32,-s*.66,s*.64,s*1.32)
   ctx.restore()
  }
  handle=requestAnimationFrame(draw)
 }
 resize()
 window.addEventListener('office:resize',resize)
 handle=requestAnimationFrame(draw)
 return stop
}

// Keep the actual last discovery underneath, including its scroll position,
// media, focus and paused game state. This layer has just one action.
export function celebrate(stage,total,resume){
 const lastFocus=document.activeElement
 const siblings=Array.from(stage.children).filter(node=>!node.inert&&!node.hidden)
 const layer=document.createElement('div')
 layer.id='celebration'
 layer.innerHTML=`
  <section class="finishCard" role="dialog" aria-modal="true" aria-labelledby="finishTitle" aria-describedby="finishCount finishText finishSignature">
   <figure class="finishPhoto">
    <img src="photos/ieee-day.webp" alt="Our IEEE EPI Student Branch together on IEEE Day" width="868" height="487">
    <figcaption id="finishSignature">With love, <strong>IEEE EPI SB</strong>
     <svg viewBox="0 0 32 30" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M15 27C12 22 0 14 3 7Q8-2 15 12C24-7 40 4 15 27ZM15 25Q26 13 26 9"/>
     </svg>
    </figcaption>
   </figure>
   <div class="finishNote">
    <div id="finishCount">
     <svg width="25" height="25" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 3h12v4c0 5-2.6 8-6 8S6 12 6 7zM6 5H2c0 4 1 6 5 6M18 5h4c0 4-1 6-5 6M12 15v4m-4 2h8m-6-2h4"/>
      <path fill="currentColor" stroke="none" d="m12 5 1 2 2.2.3L13.6 9l.4 2-2-1-2 1 .4-2-1.6-1.7L11 7z"/>
     </svg>
     ${total} of ${total} discovered
    </div>
    <h1 id="finishTitle">Congratulations!</h1>
    <div id="finishText">
     <p>From Kalb Badis to the letter on our table, you found a piece of our story in every corner.</p>
     <p>Thank you for getting to know us. <strong>There’s always a seat for you here.</strong></p>
    </div>
    <button type="button" class="finishReturn">Continue</button>
   </div>
  </section>
  <canvas aria-hidden="true"></canvas>`
 for(const node of siblings)node.inert=true
 stage.append(layer)
 const button=layer.querySelector('button')
 function close(){
  stop?.()
  layer.remove()
  for(const node of siblings)node.inert=false
  resume()
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
 }
 button.addEventListener('click',close,{once:true})
 button.focus({preventScroll:true})
 const stop=burst(layer.querySelector('canvas'))
 return close
}
