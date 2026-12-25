import {gamePoint} from './landscape.js'
import {celebrate} from './celebration.js'
import {collection,stories,title,src,chapters,machines} from './stories.js'
import {letterReader} from './letter.js'
import {officerViewer} from './officer-viewer.js'
import {openBlackboard} from './blackboard.js'
import {circuitReader} from './circuits.js'
import {albumViewer} from './album.js'
import {reader,laptopMenu} from './activities.js'
export const $=id=>document.getElementById(id)
const paths={
 letter:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="m3 6 9 7 9-7M3 18l6-7m12 7-6-7"/>',
 paw:'<ellipse cx="4.5" cy="10" rx="1.7" ry="2.25"/><ellipse cx="9" cy="5.7" rx="1.7" ry="2.5"/><ellipse cx="15" cy="5.7" rx="1.7" ry="2.5"/><ellipse cx="19.5" cy="10" rx="1.7" ry="2.25"/><path d="M12 11c-2.3 0-6.6 4.6-6.6 7A2.7 2.7 0 0 0 9 20.4L12 19.4l3 1a2.7 2.7 0 0 0 3.6-2.4c0-2.4-4.3-7-6.6-7Z"/>',
 play:'<path d="M6 4v16l13-8z" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 unzoom:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6m-14-11h6"/>',
 photos:'<rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v12q0 2 2 2h12M6 14l4-4 4 4 3-3 4 4"/><circle cx="16.5" cy="7" r="1"/>',
 gaze:'<path d="M2 12Q6 5 12 5T22 12Q18 19 12 19T2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
 motion:'<path d="m9 5 3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3M12 2v20M2 12h20"/>',
 link:'<path d="M10 13.8a4.8 4.8 0 0 0 6.8.2l3-3a4.8 4.8 0 1 0-6.8-6.8l-1.6 1.6M14 10.2a4.8 4.8 0 0 0-6.8-.2l-3 3A4.8 4.8 0 1 0 11 19.8l1.6-1.6"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.7 7.3-2.8 6.6-6.6 2.8 2.8-6.6z"/>',
 notes:'<path d="M9 17.5V5l11-2v12.5M9 9l11-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5" fill="currentColor"/>',
 notesOff:'<path d="M3 3l18 18M9 17.5V12m0-7 11-2v11M12 8.5 20 7M14.1 15.8a3 2.5 0 0 0 3.3 2.2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5" fill="currentColor"/>',
 mute:'<path d="M11 4 6 9H3v6h3l5 5z M16 10l5 5m-5 0 5-5"/>',
 volume:'<path d="M11 4 6 9H3v6h3l5 5z M15 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 collapse:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 help:'<circle r="9.5" cx="12" cy="12"/><path d="M9.2 9a2.86 2.86 0 1 1 4.2 2.5Q12 12 12 14m0 3h.01"/>',
 door:'<path d="M3 21h18M5 21V4h14v17M5 4l10-2v20L5 21m7-9v1"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 zoom:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6m-14-11h6m-3-3v6"/>',
 tap:'<path d="M8.4 12V5.5a1.7 1.7 0 0 1 3.4 0v5-1a1.7 1.7 0 0 1 3.4.4v1a1.6 1.6 0 0 1 3.2.3v1.2a1.5 1.5 0 0 1 3 .3v3q0 6-5.4 6h-2.6c-1.6 0-3-.8-4.3-2.5l-5-6.1c-.9-1.3.8-3.2 2.1-2.2l2.2 1.7M4.7 7A5.4 5.4 0 0 1 15 4"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 rover:'<rect x="3" y="7" width="18" height="12" rx="5"/><path d="M6 13h4m-2-2v4m7-1h.1m2-2h.1M12 7V4"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 7m-1-7V4m0 6h6"/>',
 tick:'<path d="m5 12 5 5L20 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 move:'<circle cx="12" cy="12" r="9.5"/><path d="M4 12h4m8 0h4m-8-8v4m0 8v4"/>'
}
export const icon=id=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[id]+'</svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const view=$('dialog'),overlay=$('overlay'),zoom=$('zoom')
const captions={'aotn-aquarium':'The AOTN glass aquarium with wired sensors and control boards on a red table','ias-prototype':'The team testing the wired IAS prototype on its white base','table-flag':'White IEEE EPI Student Branch flag with a gold stand and ivory fringe','branch-banner':'A handwritten sign with red Arabic letters, a horned smile and #IEEE','cistac-prizes':'Six team members holding their CISTAC prizes at EPI',ambassador:'CISTAC 1.0 Second Best Ambassador certificate',tambour:'Snare drum with a white head, burgundy hoops and chrome fittings','epi-stadium':'EPI Stadium, its football pitch, curved stands and the neighboring EPI building','epi-school':'EPI School with its red window surrounds, multicoloured panels and courtyard','epi-campus':'EPI Digital School in Sousse, with a red façade, glass windows and the main entrance','kalb-badis':'Kalb Badis, a white robot dog with teal markings and a dark visor','ieee-day':'IEEE Day 2026 group photograph','prize':'First place in Sumo','hoodie':'IEEE EPI hoodie design'},albumKeys=[]
captions['best-technical-event']='IEEE EPI SB’s second-place certificate for Best Technical Event at TSYP'
const photosReady=fetch('./photos/manifest.json?v=4').then(r=>r.json()).then(items=>{
 for(const item of items){
  captions[item.key]=item.alt
  if(item.file.startsWith('album/'))albumKeys.push(item.key)
 }
}).catch(()=>{})
const allIDs=collection.flatMap(g=>g[1]),seen=new Set()
let id='',slide=0,page=0,list=[],origin=null,fromGuide=false,lastTarget=null,toastTimer,api;
let celebration=null
export const showing=()=>!!celebration||!overlay.hidden||!zoom.hidden
function discover(key){
 if(seen.has(key)||!allIDs.includes(key))return
 seen.add(key)
 // Let the last item open first, whether it is a story, an album or a 3D view.
 if(seen.size===allIDs.length)queueMicrotask(()=>{
  const inRoom=overlay.hidden
  if(inRoom)api.pause()
  celebration=celebrate($('stage'),seen.size,()=>{
   celebration=null
   if(inRoom)api.unpause()
  })
 })
}
export function notify(text,stay=3000){$('toast').textContent=text;$('toast').classList.add('active');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('active'),stay)}
function button(action,index,label,name=action){return '<button class="round" aria-label="'+label+'" data-do="'+action+'"'+(index!==null?' data-id="'+index+'"':'')+' title="'+label+'">'+icon(name)+'</button>'}
const close=button('close',null,'Close')
const eventsUI=reader({view,frame,button,close,icon,picture,controls,setPhotos(keys){list=keys;slide=0}})
const boards=circuitReader({view,frame,close,button,icon,sound:()=>api.fx('page')})
const officerUI=officerViewer({view,frame,icon,close,button,setPhotos(keys,i){list=keys;slide=i}})
const inOfficers=()=>view.classList.contains('officersView')
const letterUI=letterReader({view,frame,close,hide})
const inLetter=()=>view.classList.contains('letterView')
const inChalk=()=>view.classList.contains('chalkView')
const inCircuits=()=>view.classList.contains('circuitView')
const inAlbum=()=>view.classList.contains('albumView')
const albumUI=albumViewer({view,frame,close,icon,alt,sound:()=>api.fx('page')})
function frame(type,html){
 if(overlay.hidden){origin=document.activeElement;api.pause()}
 view.scrollTop=0;overlay.hidden=false;$('hud').inert=true;$('view').inert=true;view.className=type;view.innerHTML=html
 view.querySelector('button')?.focus({preventScroll:true})
}
export function hide(){
 if(!zoom.hidden){zoom.hidden=true;zoom.innerHTML='';view.inert=false;if(inOfficers())officerUI.returnTo(slide);else if(['storyView','galleryView'].includes(view.className))renderStory();else if(view.className==='eventsView'){eventsUI.updatePhoto(slide);view.querySelector('.eventPic')?.focus({preventScroll:true})}else lastTarget?.focus({preventScroll:true});return}
 if(overlay.hidden)return
 if(inAlbum())page=albumUI.dispose()
 if(inLetter())letterUI.dispose()
 overlay.hidden=true;view.innerHTML='';$('hud').inert=false;$('view').inert=false;fromGuide=false;id='';api.unpause()
 if(origin?.isConnected)origin.focus({preventScroll:true})
}
function alt(key){
 return (captions[key]||title(key)).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
}
function photoTag(key){
 if(key==='ambassador')return '<svg class="certPhoto" role="img" aria-label="'+alt(key)+'" viewBox="0 0 2048 1536"><image href="'+src(key)+'" width="1536" height="2048" transform="translate(0 1536) rotate(-90)"/></svg>'
 return '<img alt="'+alt(key)+'" src="'+src(key)+'" draggable="false">'
}
function picture(key,i,cls=''){
 return '<button class="photo '+cls+'" data-do="openZoom" data-id="'+i+'" aria-label="Enlarge photo">'+photoTag(key)+'<span>'+icon('zoom')+'</span></button>'
}
function controls(index,length,t='photo'){
 if(length<2)return ''
 return '<nav class="pager">'+button('prev',null,'Previous '+t,'left')+'<span aria-live="polite">'+String(index+1).padStart(2,'0')+' <em>/</em> '+String(length).padStart(2,'0')+'</span>'+button('next',null,'Next '+t,'right')+'</nav>'
}
function photoViewer(i){
 if(zoom.hidden){lastTarget=document.activeElement;view.inert=true}
 slide=(i+list.length)%list.length
 zoom.hidden=false
 const k=list[slide]
 zoom.innerHTML='<div class="bigpic" role="dialog" aria-modal="true" aria-label="Photo viewer">'+close+'<div class="pan">'+photoTag(k)+'</div><div class="zoomfoot">'+controls(slide,list.length)+button('magnify',null,'Toggle zoom','zoom')+'</div></div>'
 zoom.querySelector('button').focus({preventScroll:true});
}
function renderStory(){
 const item=stories[id];
 let media=picture(list[slide],slide,'heroPhoto')+controls(slide,list.length);
 if(item.action==='gallery'){
  frame('galleryView',close+'<h1 class="sr-only" id="heading">'+item.title+'</h1>'+media);return
 }
 if(item.action==='prototype'){
  const [copy,credit]=item.desc.split('\n\n')
  const info='<div class="kicker">'+item.category+'</div><h1 id="heading">'+item.title+'</h1><p>'+copy+'</p>'+
   (credit?'<em class="prototypeCredit">'+credit+'</em>':'')
  const inspect='<button class="primary" data-do="inspectPrototype" data-id="'+id+'">'+icon('gaze')+' View in 3D</button>'
  frame('storyView',close+'<div class="media" data-prototype="'+id+'">'+media+'</div><article>'+info+inspect+'</article>')
  return
 }
 const act=item.action==='drum'?'<button class="primary" data-do="strike">'+icon('tap')+' Strike drum</button>':
 item.action==='walkDog'?'<div class="dogActions"><button class="primary" data-do="drive">'+icon('paw')+' Walk Kalb Badis</button><button class="sub" data-do="hello">Say hello</button></div>':
 item.action==='drive'?'<button class="primary" data-do="drive">'+icon('rover')+' Drive '+(machines[id]||machines.rover)+'</button>':
 item.action==='books'?'<button class="primary" data-do="books">'+icon('book')+' Browse the books</button>':''
 frame('storyView',close+'<div class="media">'+media+'</div><article>'+
 '<div class="kicker">'+item.category+'</div><h1 id="heading">'+item.title+'</h1>'+
 (item.desc?'<p>'+item.desc+'</p>':'')+act+'<button class="sub" data-do="guide">'+icon('compass')+' Explore the office</button></article>')
}
function showGuide(){
 id='guide';fromGuide=true
 frame('guideView',close+'<div class="kicker">IEEE EPI  /  Sousse</div><h1 id="heading">Explore the office</h1><div class="counter">'+
 '<div class="progress"><i style="width:'+100*seen.size/allIDs.length+'%"></i></div><span>'+seen.size+' of '+allIDs.length+' discovered</span></div>'+
 '<div class="index" role="region" tabindex="0" aria-label="Discovery checklist">'+collection.map(([name,keys])=>'<section><h2>'+name+'</h2><ul>'+keys.map(k=>{
  const mark=k==='letter'?icon('letter'):chapters[k]?'<i style="background:'+chapters[k].color+'"></i>':''
  const found=seen.has(k)
  return '<li>'+mark+title(k)+'<span class="checkMark'+(found?' found':'')+'">'+(found?icon('tick'):'')+
   '<span class="sr-only">'+(found?'Discovered':'Still to find')+'</span></span></li>'
 }).join('')+'</ul></section>').join('')+'</div>'+
 '<footer><button data-do="reset" class="sub">'+icon('reset')+' Return to entrance</button><button data-do="close" class="primary">Back to room</button></footer>')
}
function graphicsSettings(){
 if(!api.quality)return ''
 const options=[['auto','Automatic'],['speed','Smooth'],['detail','High detail']]
 const status=api.cpuMode?'Software rendering':api.quality.fps?'Last movement · '+api.quality.fps+' FPS':'WebGL'
 return '<div class="mobileQuality"><label for="qualityMode">3D graphics <small>'+status+'</small></label><select id="qualityMode">'+options.map(([v,text])=>'<option value="'+v+'"'+(api.quality.mode===v?' selected':'')+'>'+text+'</option>').join('')+'</select></div>'
}
function controlsHelp(){
 id='help';
 frame('helpView',close+'<div class="kicker">Visitor controls</div><h1 id="heading">Make yourself at home</h1>'+graphicsSettings()+'<div class="controlList">'+[
 ['Walk','Push the left stick forward to open the door and walk. Push gently for small steps. You can also tap the floor or use WASD or ZQSD.'],
 ['Look around','Use the right stick to turn. Tap its center to level the camera. You can also swipe, drag or use the arrow keys.'],
 ['Interact','Click or tap an object, or aim the center dot and press E. Check your progress in Explore.'],
 ['Letter','Open the envelope on the table or press L. Use A− and A+ to change the text size.'],
 ['Officers','Select a portrait on the left wall or open Officers 2026. Choose a group, then tap a portrait to enlarge it.'],
 ['Blackboard','Select the board beside the doors. Pick a chalk color and draw. Clear marks leaves the original writing in place.'],
 ['Photos','Swipe or use the left and right keys. Tap the photo or pinch to zoom. Use the grid to jump to any photo or press play for a slideshow.'],
 ['Events','Open a book or the chapter laptop. Filter by activity type and use the up and down keys to change events.'],
 ['Drive','Select RS3 or Akfix and choose Drive. Steer with the left joystick, WASD or the arrow keys. Turn the camera with the right joystick.'],
 ['Kalb Badis','Choose Walk Kalb Badis and steer like a rover. Tap Bow or press B to greet the room.'],
 ['Audio','Use the speaker or V for sound effects. Use the music notes or N to pause and resume the soundtrack.'],
 ['Shortcuts','M opens Explore. R returns to the entrance. Esc closes a panel or exits a vehicle.']
 ].map(([a,b])=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div><div class="helpActions"><button class="primary" data-do="close">Got it</button><button class="sub" data-do="install">Install app</button></div>')
 const selector=$('qualityMode')
 if(selector)selector.onchange=()=>api.changeQuality(selector.value)
}
export async function show(key,firstPhoto=''){
 api.fx(key==='tambour'?'snare':'page');id=key;slide=0
 if(id==='guide')return showGuide()
 if(id==='help')return controlsHelp()
 if(id==='album'||id.startsWith('memory')){
  await photosReady
  if(id!==key)return
  if(!albumKeys.length){notify('Could not load the album. Please reload the office.');return}
  if(id!=='album')page=Math.max(0,albumKeys.indexOf(['17','04','07','22','20'][+id.slice(-1)]))
  id='album'
 }
 if(id==='books'){
 frame('booksView',close+'<div class="kicker">Student branch library</div><h1 id="heading">Our chapters & WIE</h1><div class="shelf">'+Object.entries(chapters).map(([key,o])=>'<button style="--book:'+o.color+'" data-do="visit" data-id="'+key+'"><small>IEEE EPI</small><b>'+key+'</b><span>'+o.name+'</span></button>').join('')+'</div>');return}
 if(id.startsWith('officer:'))id='officers'
 discover(id)
 if(id==='letter')return letterUI.open()
 if(id==='officers')return officerUI.open(key)
 if(id==='blackboard')return openBlackboard({view,frame,close})
 if(id==='wael'||id==='carton'||((id==='campus'||id==='pennant')&&!firstPhoto)){hide();api.inspect(key);return}
 if(id==='circuits')return boards.open()
 if(id==='laptop')return frame('deskView',laptopMenu(close))
 if(chapters[id])return eventsUI.open(id)
 if(id==='album'){list=albumKeys;return albumUI.open(list,page)}
 if(!stories[id])return showGuide()
 list=stories[id].photos
 if(firstPhoto)slide=Math.max(0,list.indexOf(firstPhoto))
 renderStory()
}
function turn(d){
 if(inChalk()||inLetter())return
 if(inCircuits())return boards.turn(d)
 if(inAlbum())return albumUI.move(d)
 api.fx('page')
 if(!zoom.hidden)return photoViewer(slide+d)
 if(inOfficers())return officerUI.turn(d)
 if(view.className==='eventsView')return eventsUI.next(d)
 if(['storyView','galleryView'].includes(view.className)){slide=(slide+d+list.length)%list.length;renderStory()}
}
function respond(e){
 if(e.target===overlay)return hide()
 let a=e.target.closest('button')
 if(!a){if(e.target.closest('.pan img,.pan .certPhoto'))enlarge();return}
 let k=a.dataset.id;
 switch(a.dataset.do){
 case 'close':hide();break;
 case 'install':hide();window.dispatchEvent(new Event('office:offer'));break;
 case 'officerGroup':api.fx('click');officerUI.switchGroup(k);break
 case 'selectOfficer':api.fx('page');officerUI.choose(Number(k));break
 case 'inspectPrototype':hide();api.inspect(k);break
 case 'strike':
  api.fx('snare')
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   view.querySelector('.heroPhoto')?.animate([{transform:'scale(1)'},{transform:'scale(.975)'},{transform:'scale(1)'}],{duration:145})
  }
  break
 case 'pcb':boards.inspect(Number(k));break
 case 'allBoards':boards.back();break
 case 'filter':case 'showList':case 'activity':case 'earlier':case 'later':
  api.fx('page');eventsUI.dispatch(a.dataset.do,k);break;
 case 'prev':turn(-1);break;case 'next':turn(1);break;
 case 'openZoom':photoViewer(Number(k));break;
 case 'magnify':enlarge();break;
 case 'guide':showGuide();break;
 case 'visit':show(k);break;case 'books':show('books');break;
 case 'reset':hide();api.reset();break;
 case 'hello':case 'drive':{const name=machines[id]||machines.rover;hide();api.drive(name,a.dataset.do==='hello');break}
 }
}
function enlarge(){let box=zoom.querySelector('.pan');box.classList.toggle('scaled');box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=(box.scrollHeight-box.clientHeight)/2}
export function modalKey(e){
 if(celebration){
  if(e.key==='Escape'){e.preventDefault();celebration()}
  else if(e.key==='Tab')e.preventDefault() // Continue is the only action.
  return
 }
 if(e.target?.tagName==='SELECT'&&e.key!=='Tab'&&e.key!=='Escape')return
 if(inLetter()&&letterUI.key(e))return
 if(inAlbum()&&albumUI.key(e))return
 if(e.key==='Escape'){e.preventDefault();if(inCircuits()&&boards.back())return;hide()}
 if(e.key==='ArrowLeft')turn(-1)
 if(e.key==='ArrowRight')turn(1)
 if(zoom.hidden&&view.className==='eventsView'&&['ArrowDown','ArrowUp'].includes(e.key)&&view.querySelector('.activityDetail').offsetWidth){
  e.preventDefault();eventsUI.dispatch(e.key==='ArrowDown'?'later':'earlier')
 }
 if(e.key==='Tab'){
 let buttons=Array.from((zoom.hidden?view:zoom).querySelectorAll('button:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')).filter(b=>b.tabIndex>=0&&b.getClientRects().length);let i=buttons.indexOf(document.activeElement)
 e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
 }
}
// Anchor the welcome to the real Explore control so it rotates with the HUD.
// Keep the room interactive and never intercept the first tap or movement.
function welcome(){
 const tip=$('exploreTip'),guide=$('guide'),closeTip=$('dismissTip')
 const events=new AbortController()
 const options={capture:true,signal:events.signal}
 function dismiss(){
  events.abort()
  tip.hidden=true
  guide.removeAttribute('aria-describedby')
 }
 function outside(e){
  // Keep the full label under the finger until the compact button gets its click.
  if(e.type==='pointerdown'&&guide.contains(e.target))return
  if(!tip.contains(e.target))dismiss()
 }
 function onKey(e){
  if(['Tab','Shift','Alt','Control','Meta'].includes(e.key))return
  if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('button'))return
  dismiss()
 }
 tip.hidden=false
 $('exploreTotal').textContent=allIDs.length
 guide.setAttribute('aria-describedby','exploreMessage')
 closeTip.addEventListener('click',e=>{
  dismiss()
  if(!e.detail)guide.focus({preventScroll:true})
 },options)
 window.addEventListener('pointerdown',outside,options)
 window.addEventListener('click',outside,options)
 window.addEventListener('keydown',onKey,options)
 window.addEventListener('office:installed',dismiss,options)
}
export function wireUI(callbacks){
 api=callbacks
 window.addEventListener('office:ready',welcome,{once:true})
 for(const box of [overlay,zoom]){
 box.addEventListener('click',respond)
 let start;
 box.addEventListener('touchstart',e=>{start=inAlbum()||inChalk()||inLetter()?null:gamePoint(e.touches[0])},{passive:true})
 box.addEventListener('touchend',e=>{if(inAlbum()||inChalk()||inLetter()||!start||zoom.querySelector('.scaled'))return;const end=gamePoint(e.changedTouches[0]),dx=end.x-start.x,dy=end.y-start.y;if (e.target.closest('.activityIndex')){start=null;return}if(Math.abs(dx)>52&&Math.abs(dx)>1.4*Math.abs(dy)){turn(dx<0?1:-1);if(e.cancelable)e.preventDefault()}start=null},{passive:false})
 }
 $('help').onclick=()=>show('help');$('guide').onclick=()=>show('guide')
 if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true
 $('full').onclick=async()=>{try{
 if(document.fullscreenElement||document.webkitFullscreenElement){await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
 else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)
 }catch{notify('Full screen is unavailable. Try opening in a new tab.')}}
 document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=icon(document.fullscreenElement?'collapse':'expand')})
}
