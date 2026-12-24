// This module runs ahead of the 3D engine, so even an early installation
// event is retained. No browser API is required in order to play.
const sheet=document.getElementById('installApp')
const get=id=>document.getElementById(id)
const offer=get('installNow'),steps=get('installSteps'),tip=get('installTip')
const mode=matchMedia('(display-mode: standalone)')
const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const mobile=apple||navigator.userAgentData?.mobile||/Android|Mobi/i.test(navigator.userAgent)||
 (Math.min(innerWidth,innerHeight)<=600&&Math.max(innerWidth,innerHeight)<=1150)||
 (matchMedia('(pointer: coarse)').matches&&Math.min(innerWidth,innerHeight)<=960)
const installedMode=()=>mode.matches||navigator.standalone===true||document.referrer.startsWith('android-app://')
const key='ieee-epi:'+new URL('./',document.baseURI).pathname
const seen=()=>{try{return sessionStorage.getItem(key+':offered')==='1'}catch{return false}}
const remember=()=>{try{sessionStorage.setItem(key+':offered','1')}catch{}}
let pending=null,complete=false,busy=false
try{complete=localStorage.getItem(key+':installed')==='1'}catch{}
function rememberInstall(){
 try{localStorage.setItem(key+':installed','1')}catch{}
 complete=true
 pending=null
}
const capable=()=>mobile&&!installedMode()&&!complete&&typeof sheet?.showModal==='function'
function refresh(){
 document.documentElement.classList.toggle('offerInstall',capable())
 if(!capable()&&sheet?.open)sheet.close()
}
function finish(){
 const launch=mobile&&!complete
 rememberInstall()
 refresh()
 if(launch)window.dispatchEvent(new Event('office:installed'))
}
function instructions(){
 const share='<svg aria-label="Share" role="img" width="17" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V2m-5 5 5-5 5 5M7 10H4v12h16V10h-3"/></svg>'
 const items=apple?
  ['Open this page in <b>Safari</b> and tap '+share+' <b>Share</b>.','Choose <b>Add to Home Screen</b>.','Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.']:
  ['Open this page in <b>Chrome</b> on your phone.','Tap the <b>⋮</b> menu, then <b>Add to Home screen</b>.','Choose <b>Install</b> or <b>Create shortcut</b> if offered.']
 tip.textContent='After installing, tap IEEE EPI Office on your Home Screen.'
 steps.innerHTML='<ol role="list">'+items.map(s=>'<li>'+s+'</li>').join('')+'</ol>'
 steps.hidden=false
 offer.hidden=!pending
}
function openOffer(){
 if(!capable()||busy||sheet.open)return
 steps.hidden=true
 offer.hidden=false
 tip.textContent='Add the game to your Home Screen and open it with one tap.'
 if(apple&&!pending)instructions()
 sheet.showModal()
 remember()
}
function dismiss(){if(sheet.open)sheet.close()}

window.addEventListener('beforeinstallprompt',event=>{
 if(!mobile||installedMode()||typeof sheet?.showModal!=='function')return
 event.preventDefault()
 pending=event
 // A new prompt means the browser allows reinstallation after removal.
 complete=false
 try{localStorage.removeItem(key+':installed')}catch{}
 refresh()
 if(sheet.open)offer.hidden=false
})
window.addEventListener('appinstalled',finish)
mode.addEventListener?.('change',()=>{if(installedMode())finish();else refresh()})
if(installedMode())rememberInstall()
refresh()
get('skipApp').onclick=dismiss
get('playWeb').onclick=dismiss
sheet.addEventListener('click',e=>{if(e.target===sheet)dismiss()})
offer.onclick=async()=>{
 if(busy)return
 if(!pending){
  instructions()
  steps.focus({preventScroll:true})
  return
 }
 // A prompt can only be used once, and only from this direct tap.
 const event=pending
 pending=null
 busy=true
 offer.disabled=true
 try{
  const result=await event.prompt()
  const choice=result?.outcome?result:await event.userChoice
  if(choice?.outcome==='accepted')finish()
  else dismiss()
 }catch{
  if(sheet.open)instructions()
 }finally{
  busy=false
  offer.disabled=false
 }
}
window.addEventListener('office:offer',openOffer)
window.addEventListener('office:ready',()=>{if(!seen())openOffer()},{once:true})

// Relative registration keeps GitHub project pages under their own scope.
async function register(){
 try{
  if(window.isSecureContext&&'serviceWorker' in navigator){
   await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  }
 }catch{/* An embedded preview or a private window may block workers. */}
}
register()
