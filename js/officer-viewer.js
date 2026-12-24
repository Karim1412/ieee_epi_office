import {gameBounds,handheld} from './landscape.js'
import {units,unitName,groups,officers,accents} from './roster.js'
import {chapters} from './chapters.js'

export function officerViewer({view,frame,icon,close,button,setPhotos}){
 let group='SB',index=0
 const position=()=>groups[group][index]
 const nav=()=>units.map(u=>`<button type="button" data-do="officerGroup" data-id="${u}"
   aria-pressed="${group===u}" style="--unit:${accents[u]}"><i></i>${u==='SB'?'<span>Student Branch</span><b>SB</b>':u}</button>`).join('')
 function team(){
  const chapter=chapters[group]
  const badge=chapter?`<img class="officerLogo" src="${chapter.logo}" alt="">`:''
  return `<div class="unitHeading">${badge}<h2>${unitName(group)}</h2></div>
   <div class="unitList">${groups[group].map(({role,src,name},i)=>{
    const kind=role==='Chair'?'chair':role==='Counselor'?'counselor':''
    return `<button class="who ${kind}" data-do="selectOfficer" data-id="${i}" aria-pressed="${index===i}">
      <img ${handheld?'loading="lazy" decoding="async" ':''}src="${src}" alt=""><span>${name}</span><small>${role}</small></button>`
   }).join('')}</div>
   ${chapter?`<button class="rosterEvents" data-do="visit" data-id="${group}">${icon('book')} Browse ${group} events</button>`:''}`
 }
 function focus(i,scroll=false){
  const people=groups[group]
  index=(i+people.length)%people.length
  setPhotos(people.map(p=>p.key),index)
  const who=position()
  const display=view.querySelector('.portrait')
  display.dataset.id=index
  display.setAttribute('aria-label','Enlarge '+who.name+' portrait')
  display.classList.toggle('honored',who.role==='Chair'||who.role==='Counselor')
  display.innerHTML=`<img src="${who.src}" draggable="false" alt="${who.heading}"><span>${icon('zoom')}</span>`
  view.querySelector('.officeTitle').innerHTML=`<strong>${who.name}</strong><span>${who.group} · ${who.role}</span>`
  let selected
  view.querySelectorAll('.who').forEach((b,k)=>{b.setAttribute('aria-pressed',k===index);if(k===index)selected=b})
  const list=view.querySelector('.unitList')
  const box=gameBounds(selected),bounds=gameBounds(list)
  if(box.top<bounds.top)list.scrollTop-=bounds.top-box.top
  if(box.bottom>bounds.bottom)list.scrollTop+=box.bottom-bounds.bottom
  if(scroll)view.querySelector('.officeBody').scrollTop=0
 }
 function render(){
  frame('officersView',close+`<header class="officerHead">
    <img src="art/brand.png" alt="IEEE EPI Student Branch"><h1 id="heading">Officers <em>2026</em></h1>
   </header><nav class="officerTabs" aria-label="Officer groups">${nav()}</nav>
   <div class="officeBody" style="--accent:${accents[group]}">
   <div class="spotlight">
    <button class="portrait" data-do="openZoom"></button>
    <div class="focusNav">${button('prev',null,'Previous officer','left')}<div class="officeTitle" aria-live="polite"></div>${button('next',null,'Next officer','right')}</div>
   </div>
   <section class="officerRoll">${team()}</section></div>`)
  focus(index)
 }
 return {
  open(key){const officer=officers[key]||groups.SB[0];group=officer.group;index=groups[group].indexOf(officer);render()},
  switchGroup(key){
   if(!groups[key])return
   group=key;index=0;render()
   view.querySelector('.officerTabs [aria-pressed=true]').focus({preventScroll:true})
  },
  choose:i=>focus(i,true),
  turn:d=>focus(index+d,true),
  returnTo:i=>{focus(i,true);view.querySelector('.portrait').focus({preventScroll:true})}
 }
}
