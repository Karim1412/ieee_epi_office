// Quality affects only the 3D canvas. Controls and the full-screen photo readers
// stay native resolution even when the GPU needs a smaller rendering surface.
const ranges=[
 // pixel ratio ceiling, pixel budget
 [.78,300000],[.9,385000],[1,486000],[1.12,618000],[1.24,790000],[1.38,940000],[1.55,1180000]
]
export function qualityControl(hardware={},soft=false) {
 const {hardwareConcurrency:cores,deviceMemory:ram}=hardware
 const low=soft||(ram>0&&ram<=3)||(cores>0&&cores<=4)
 const high=!low&&cores>=8&&(!ram||ram>=6)
 const first=low?1:high?4:3
 let level=first,mode='auto',last=0,frames=0,elapsed=0,slow=0,cool=0,good=0,fps=0
 function clear(){frames=elapsed=slow=last=0}
 function reset(){clear();good=0;cool=0}
 return {
  get mode(){return mode},
  get level(){return level},
  get fps(){return fps},
  get economical(){return mode==='speed'||(mode==='auto'&&level<=1)},
  choose(m){
   if(!['auto','speed','detail'].includes(m))return false
   mode=m;level=m==='auto'?first:m==='detail'?6:1;reset();return true
  },
  ratio(w,h,dpr,settled=false){
   const index=settled?Math.min(6,level+(mode==='speed'?2:3)):level
   const [limit,area]=ranges[index]
   return Math.min(limit,dpr||1,Math.sqrt(area/Math.max(1,w*h)))
  },
  reset,
  sample(now,moving){
   // Ignore menus, idle redraws, tab restores, orientation changes and startup.
   if(!moving){clear();return false}
   const ms=now-last
   if(!last||ms<=0||ms>350){clear();last=now;return false}
   last=now
   if(now<cool)return false
   frames++;elapsed+=ms
   if(ms>24)slow++
   if(elapsed<620&&!(frames>=6&&elapsed>370))return false
   const avg=elapsed/frames,misses=slow/frames
   fps=Math.round(1000/avg)
   frames=elapsed=slow=0
   if(mode!=='auto'||soft)return false
   const prev=level
   if(avg>23.4||misses>.29){
    level=Math.max(0,level-(avg>36?2:1));good=0
   }else if(avg<17.85&&misses<.07){
    // Only climb after several consecutive samples with spare time.
    if(++good>=6){level=Math.min(high?6:low?3:5,level+1);good=0}
   }else good=0
   if(level===prev)return false
   cool=now+(level<prev?800:1550);return true
  }
 }
}

// Drag/tap hit testing remains exact. Only steady joystick deflection is filtered.
// Releasing a finger is an immediate stop, even on a slow device.
export function thumb(value,target,dt){
 return target===0?0:value+(target-value)*(1-Math.exp(-Math.min(.07,dt)*32))
}
export function nextTask(){
 if(globalThis.scheduler?.yield)return scheduler.yield()
 return new Promise(resolve=>setTimeout(resolve,0))
}
