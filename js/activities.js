import {chapters,src} from './stories.js'

const codes=Object.keys(chapters)
const clean=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const attrs=url=>' target="_blank" rel="noopener noreferrer" href="'+clean(url)+'"'
const shortDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
const displayDate=e=>shortDate.format(new Date(e.date))
const typeOf=e=>e.technical?'Technical':'Non-technical'
const logo=id=>'<img src="'+chapters[id].logo+'" alt="">'

export function laptopMenu(close){
 return close+'<div class="screenTop"><img src="art/brand.png" alt="IEEE EPI Student Branch"><span>SOUSSE &nbsp; / &nbsp; 2026</span></div>'+
 '<div class="desktop"><h1 id="heading">Chapter events</h1><p>Choose a chapter or Women in Engineering to explore its activities.</p>'+
 '<div class="appIcons">'+codes.map(code=>{
  const c=chapters[code]
  return '<button data-do="visit" data-id="'+code+'" aria-label="'+code+'" title="'+c.name+'"><span>'+logo(code)+'</span><strong>'+code+'</strong><small>'+c.events.length+' events</small></button>'
 }).join('')+'</div></div><div class="laptopBase" aria-hidden="true"><span>IEEE EPI SB</span></div>'
}

// Both book and laptop interactions use this single reader and photo viewer.
export function reader({view,frame,button,close,icon,picture,controls,setPhotos}){
 let code,current,filtered,filter='all',photo=0
 const filtering=mode=>mode==='all'?chapters[code].events:chapters[code].events.filter(e=>e.technical===(mode==='tech'))
 const get=s=>view.querySelector(s)
 const row=e=>'<button data-do="activity" data-id="'+e.id+'" aria-pressed="'+(e===current)+'">'+
   (e.photos.length?'<img loading="lazy" decoding="async" src="'+src(e.photos[0],true)+'" alt="">':'<span class="dateMark">'+displayDate(e)+'</span>')+
   '<span><b>'+clean(e.title)+'</b><small>'+(e.photos.length?displayDate(e)+' · ':'')+typeOf(e)+'</small></span></button>'
 function drawList(){
  const bar=get('.filters')
  for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.id===filter)
  get('.activityList').innerHTML=filtered.map(row).join('')
  get('.activityList').scrollTop=0
  get('.countLabel').textContent=filtered.length+(filtered.length===1?' event':' events')
 }
 function updatePhoto(i){
  const n=current.photos.length
  if(!n)return
  photo=(i+n)%n
  const area=get('.activityMedia')
  const key=current.photos[photo]
  const focused=area.querySelector(':focus')?.dataset.do
  area.innerHTML='<div class="activityPic" style="--background:url('+src(key,true)+')">'+picture(key,photo,'eventPic')+'</div>'+controls(photo,n)
  if(focused)area.querySelector('[data-do="'+focused+'"]')?.focus({preventScroll:true})
 }
 function select(e,scroll=false){
  current=e;photo=0;setPhotos(e.photos)
  const idx=filtered.indexOf(e)
  const chosen=get('.activityList button[data-id="'+e.id+'"]')
  for(const el of view.querySelectorAll('.activityList button'))el.setAttribute('aria-pressed',el===chosen)
  if(scroll&&chosen)chosen.scrollIntoView({block:'nearest'})
  const extra=e.groups.filter(k=>k!==code)
  const links=e.links.map((url,i)=>'<a'+attrs(url)+'>'+icon('link')+(e.listing?'IEEE vTools listing':i?'Related record':'IEEE vTools event')+'</a>').join('')
  const source=e.branchImages?'<small class="localCredit">Images from the EPI branch archive</small>':''
  const focus=get('.activityDetail :focus')?.dataset.do
  get('.activityDetail').innerHTML=(e.photos.length?'<div class="activityMedia"></div>':
   '<div class="activityPoster" aria-hidden="true"><div>'+logo(code)+'</div><span>'+displayDate(e)+' 2026</span></div>')+
   '<div class="eventText" aria-live="polite"><div class="eventMeta"><time datetime="'+e.date+'">'+displayDate(e)+' 2026</time> · '+typeOf(e)+(extra.length?' · With '+extra.join(', '):'')+'</div>'+
   '<h2>'+clean(e.title)+'</h2><p>'+clean(e.desc)+'</p><div class="sources">'+links+'</div>'+source+'</div>'+
   '<div class="eventFoot"><button data-do="showList">'+icon('grid')+' Browse events</button><div class="eventNav">'+button('earlier',null,'Previous event','left')+
   '<span>Event '+(idx+1)+' / '+filtered.length+'</span>'+button('later',null,'Next event','right')+'</div></div>'
  updatePhoto(0)
  get('.activityDetail').scrollTop=0
  if(focus)get('.activityDetail [data-do="'+focus+'"]')?.focus({preventScroll:true})
 }
 function open(key){
  code=key;const c=chapters[code];filter='all';filtered=c.events;current=filtered[0]
  const jump='<button class="homeKey" aria-label="Chapter logos" title="Chapter logos" data-do="visit" data-id="laptop">'+icon('grid')+'<span>Chapters</span></button>'
  const tabs=codes.map(k=>'<button data-do="visit" data-id="'+k+'" aria-pressed="'+(code===k)+'" title="'+chapters[k].name+'">'+k+'</button>').join('')
  const filters=[['all','All'],['tech','Technical'],['other','Non-technical']].map(([key,label])=>'<button data-do="filter" data-id="'+key+'">'+label+'</button>').join('')
  frame('eventsView',close+'<header class="eventHeader">'+jump+'<nav aria-label="Chapters and WIE">'+tabs+'</nav></header>'+
   '<div class="eventBody" style="--book:'+c.color+'"><section class="activityIndex">'+
   '<div class="intro"><div class="masthead">'+logo(code)+'<div><div class="kicker">IEEE EPI · 2026</div><h1 id="heading">'+c.name+'</h1></div></div>'+
   '<p>'+c.desc+'</p><div class="indexLinks"><span class="countLabel"></span><a'+attrs(c.listing)+'>IEEE vTools '+icon('link')+'</a></div></div>'+
   '<div class="filters" aria-label="Filter events">'+filters+'</div><div class="activityList"></div></section>'+
   '<section aria-label="Event details" class="activityDetail"></section></div>')
  drawList();select(current)
 }
 function dispatch(which,value){
  const body=get('.eventBody')
  if(which==='filter'){
   filter=value;filtered=filtering(filter)
   drawList();select(filtered[0]);return
  }
  if(which==='showList'){
   body.classList.add('listOnly')
   get('.filters button[aria-pressed=true]').focus({preventScroll:true})
   get('.activityList button[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  if(which==='activity'){
   body.classList.remove('listOnly')
   select(filtered.find(e=>e.id===value))
   if(!get('.activityIndex').offsetWidth)get('.eventFoot button').focus({preventScroll:true})
  }
  if(which==='earlier'||which==='later'){
   const i=filtered.indexOf(current)+(which==='later'?1:-1)
   select(filtered[(i+filtered.length)%filtered.length],true)
  }
 }
 function next(d){
  if(!get('.activityDetail').offsetWidth)return
  if(current.photos.length>1)updatePhoto(photo+d)
  else dispatch(d===1?'later':'earlier')
 }
 return {open,dispatch,next,updatePhoto}
}
