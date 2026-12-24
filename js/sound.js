import {$,icon,notify} from './interface.js'

const track=$('soundtrack'), effectsButton=$('sound'), musicButton=$('music')
const effectsLevel=.46, musicLevel=.28
let ac,out,engine,driveGain,noise,snare
const hitFile=fetch('./audio/snare-hit.wav').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
let effectsOn=true,musicOn=true

// The drum and the other sounds share the effects gain. The song streams
// from a single media element for the entire visit, including gallery views.
function initEffects(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)throw new Error('Web Audio unavailable')
 ac=new Audio();out=ac.createGain();out.gain.value=effectsLevel;out.connect(ac.destination)
 snare=hitFile.then(bytes=>bytes?ac.decodeAudioData(bytes):null).catch(()=>null)
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
 let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 engine=ac.createOscillator();engine.type='triangle';driveGain=ac.createGain();driveGain.gain.value=0;engine.connect(driveGain).connect(out);engine.start()
}
function effect(freq,end,dur,level,type='sine',delay=0,pan=0){
 if(!ac||!effectsOn)return;
 let t=ac.currentTime+delay,s,g=ac.createGain(),f,p=ac.createStereoPanner?.();
 if(type==='noise'){s=ac.createBufferSource();s.buffer=noise;f=ac.createBiquadFilter();s.connect(f);f.type='lowpass';f.connect(g)}
 else{s=ac.createOscillator();s.type=type;s.connect(g);f=s}
 f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.012);g.gain.exponentialRampToValueAtTime(.00012,t+dur);
 if(p){p.pan.value=pan;g.connect(p).connect(out)}else g.connect(out)
 s.start(t);s.stop(t+dur+.02)
}
function drawButtons(){
 effectsButton.setAttribute('aria-pressed',String(effectsOn))
 effectsButton.title=effectsOn?'Mute sound effects (V)':'Enable sound effects (V)'
 effectsButton.innerHTML=icon(effectsOn?'volume':'mute')
 musicButton.setAttribute('aria-pressed',String(musicOn))
 musicButton.title=musicOn?'Pause music (N)':'Resume music (N)'
 musicButton.innerHTML=icon(musicOn?'notes':'notesOff')
}

function activateEffects(){
 if(!effectsOn)return
 try{
  if(!ac)initEffects()
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
 }catch{
  effectsOn=false;drawButtons()
  notify('Sound effects are unavailable on this device.')
 }
}
function toggleEffects(){
 effectsOn=!effectsOn
 if(effectsOn)activateEffects()
 if(out)out.gain.setTargetAtTime(effectsOn?effectsLevel:0,ac.currentTime,.018)
 drawButtons()
 if(effectsOn)fx('chime')
}

function musicError(){
 if(!musicOn||document.hidden)return
 musicOn=false;track.pause();drawButtons()
 notify('Music could not load. Tap the notes to retry.')
}
async function playMusic(){
 if(!musicOn||document.hidden||!track.paused)return
 try{
  await track.play()
 }catch(err){
  // A blocked autoplay request can be retried during a user gesture.
  // Pausing before the download completes also rejects a pending play.
  if(err.name!=='NotAllowedError'&&err.name!=='AbortError')musicError()
 }
}
function toggleMusic(){
 musicOn=!musicOn
 drawButtons()
 if(!musicOn){track.pause();return}
 if(track.error)track.load()
 playMusic()
}

function activate(event){
 if(document.hidden)return
 if(event.type==='keydown'&&(event.repeat||event.metaKey||event.altKey||event.ctrlKey))return
 activateEffects()
 // A first gesture on the music switch should turn it off without a blip.
 const onSwitch=musicButton.contains(event.target)
 if(event.code==='KeyN'||(onSwitch&&(!event.code||event.code==='Space'||event.code==='Enter')))return
 if(track.paused)playMusic()
}

export function setupAudio(){
 track.volume=musicLevel
 effectsButton.onclick=toggleEffects
 musicButton.onclick=toggleMusic
 drawButtons()
 // Capture early enough to play the very first door or joystick effect.
 for(const event of ['pointerdown','touchend','keydown','click']){
  window.addEventListener(event,activate,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)track.pause()
  else playMusic()
 })
 window.addEventListener('pagehide',()=>track.pause())
 window.addEventListener('pageshow',playMusic)
 track.addEventListener('error',musicError)
 playMusic()
}

export function motor(v){if(ac){engine.frequency.setTargetAtTime(74+128*v,ac.currentTime,.044);driveGain.gain.setTargetAtTime(Math.min(v*.105,.104),ac.currentTime,.05)}}
export function fx(name,d=0){
 if(!effectsOn)return;
 if(name==='snare'){
  snare?.then(buffer=>{
   if(!buffer||!effectsOn||document.hidden)return
   const hit=ac.createBufferSource();hit.buffer=buffer;hit.connect(out);hit.start()
  })
  return
 }
 if(name==='door'){effect(1710,118,.13,.58,'noise',0,-.52);effect(157,63,.18,.3);effect(237,142,.65,.04,'triangle',.08,-.44);effect(85,42,.24,.17,'sine',.65)}
 else if(name==='page'){effect(4700,834,.27,.105,'noise');effect(2500,342,.13,.102,'noise',.131)}
 else if(name==='step'){effect(362,166,.21,.56,'noise',0,d);effect(108,41,.159,.19,'sine',0,d);effect(2100,157,.079,.081,'noise',.01,d)}
 else if(name==='chime'){effect(587,587,.3,.12);effect(880,880,.46,.082,'sine',.09)}
 else effect(480,143,.078,.14,'triangle')
}
