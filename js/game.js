import {field,gamePoint,handheld} from './landscape.js'
import {T,pi,V,world,lightRig,studioLights,invalidate,repaint,mats,basic,group,mesh} from './studio.js'
import {assemble,assembly,door,otherDoor,doorOpen,doorStart,cars,hits,blockers,things} from './office.js'
import {wireUI,show,showing,hide,modalKey,notify,icon,$} from './interface.js'
import {title,chapters} from './stories.js'
import {bindStick} from './sticks.js'
import {prototypeViews} from './prototypes.js'
import {flagView} from './table-flag.js'
import {campusPhoto} from './campus-map.js'
import {campusView} from './campus.js'
import {setupAudio,motor,fx} from './sound.js'

const canvas=$('view'),loading=$('loading'),joy=$('joystick'),act=$('action'),hint=$('hint')
const camera=new T.PerspectiveCamera(58,1,.027,85),ray=new T.Raycaster(),ground=new T.Plane(V(0,1,0),0)
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const touch=()=>navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches||innerWidth<760||(innerHeight<=520&&innerWidth<=1024)
const look=$('lookstick'),installApp=$('installApp')
let renderer,complete=false,cpuMode=false,readyAt=0,inside=false,entering=0,activeID='',targetID='',seat=false,drive=null,returnState,doorGoal=doorStart,closeAfterEntry=false
let px=0,pz=4.05,yaw=0,pitch=-.15,fov=59,zoom=0,step=0,bob=0,stepCounter=0
let drag=null,jx=0,jy=0,lookX=0,lookY=0,mouse=null,path=[],paused=false,frameDirty=true,refresh=0,clock=0,still=false
let reach=false,lamp=true,seatHeading=0,deskOn=mats.warm,deskOff=basic('#918879')
const releaseSticks=[]
let mobile=null,quality=null,thumb=null,ratio=0,aimAt=0,telemetryAt=0,pendingAim=false
let moveU=0,moveV=0,turnU=0,turnV=0,panX=0,panY=0
function resolution(settled,force=false){
 if(!quality||cpuMode)return
 const {width:w,height:h}=field
 const next=quality.ratio(w,h,devicePixelRatio,settled)
 if(force||Math.abs(ratio-next)>.002){
  ratio=next;renderer.setDrawingBufferSize(w,h,next)
 }
}
function drawFrame(moving,now){
 if(mobile){
  quality.sample(now,moving)
  resolution(!moving)
  mobile.update(camera,drive,quality.economical)
 }
 renderer.render(world,camera,moving&&cpuMode)
}
function clearMotion(){
 moveU=moveV=turnU=turnV=jx=jy=lookX=lookY=panX=panY=0
 aimAt=telemetryAt=0;pendingAim=false
 quality?.reset()
}
function updateThumbs(dt){
 jx=thumb(jx,moveU,dt);jy=thumb(jy,moveV,dt)
 lookX=thumb(lookX,turnU,dt);lookY=thumb(lookY,turnV,dt)
 if(!panX&&!panY)return false
 const alpha=1-Math.exp(-dt*65)
 const x=Math.abs(panX)<.0008?panX:alpha*panX
 const y=Math.abs(panY)<.0008?panY:alpha*panY
 panX-=x;panY-=y
 if(drive){drive.orbit+=x;drive.elev=clamp(drive.elev+y,.29,1.93)}
 else{yaw+=x;pitch=clamp(pitch+y,-1.427,1.30)}
 return true
}
const shadowChange=()=>{if(!handheld||cpuMode)renderer.shadowMap.needsUpdate=true}
const down=(...names)=>names.some(k=>keys.has(k))?1:0;
const normAng=a=>Math.atan2(Math.sin(a),Math.cos(a))
function progress(p){loading.querySelector('.rail span').style.width=Math.round(100*p)+'%'}
function startAngle(){return field.width/field.height<.8?.945:doorStart}
function initial(){let a=field.width/field.height
 yaw=a<.8?clamp(.255-a*.18,.105,.202):a<1.21?.095:.036
 pitch=a<.8?-.156:-.159
 px=0;pz=a<.8?4.17:3.975
}
function resize(){
 const w=field.width,h=field.height;camera.aspect=w/h;
 drag=null;mouse=null
 for(const release of releaseSticks)release()
 if(handheld)clearMotion()
 if(handheld&&!cpuMode)resolution(true,true)
 else{
  const budget=touch()?1460000:2610000
  renderer.setPixelRatio(Math.min(1.55,devicePixelRatio||1,Math.sqrt(budget/(w*h))))
  renderer.setSize(w,h,false)
 }
 if(!inside&&!entering){initial();door.rotation.y=doorGoal=startAngle()}
 document.body.classList.toggle('touch',touch());if(complete)setMode();invalidate()
}
// These close views use the same look controls and return pose as the chair.
const views={
 ...prototypeViews,
 campus:campusView,
 wael:{x:2.094,z:2.177,yaw:Math.PI-.295,pitch:0,height:1.669,angle:.36,up:.39,down:-.39,fov:76.6},
 pennant:flagView,
 carton:{x:2.104,z:.446,yaw:-1.38,pitch:-.476,height:1.483,angle:.33,up:-.138,down:-.88,fov:55}
}
function inspect(which){
 if(drive)leave()
 if(!inside)enter(true)
 if(entering)advanceEntry(2)
 if(!seat)returnState={px,pz,yaw,pitch,zoom}
 resetInputs();seat=which;zoom=bob=0
 const at=views[which]
 px=at.x;pz=at.z;yaw=at.yaw;pitch=at.pitch
 things.carton.set(which==='carton')
 $('toast').classList.remove('active')
 if(which==='campus')notify('← EPI Stadium   ·   EPI School →',4000)
 setMode();invalidate()
}
function setMode(){
 let mode=drive?'drive':seat?'seat':inside?'walk':'entry';document.body.dataset.mode=mode
 document.body.classList.toggle('inspecting',!!views[seat])
 document.body.classList.toggle('flagView',seat==='pennant'||!!prototypeViews[seat])
 $('reticle').hidden=!inside||!!drive||!!views[seat];
 const dog=drive?.id==='badis'
 $('leave').hidden=!seat&&!drive;$('leave').innerHTML=icon(dog?'paw':drive?'rover':'move')+(dog?'Exit walk':drive?'Exit rover':views[seat]?'Back to room':'Stand up')
 $('bow').hidden=!dog
 $('park').title=dog?'Reset Kalb Badis':'Reset rover'
 $('park').setAttribute('aria-label',$('park').title)
 joy.hidden=!!seat||(!touch()&&!drive)
 look.hidden=!touch()
 joy.querySelector('span').textContent=dog?'Walk':drive?'Drive':'Move'
 $('park').hidden=!drive
 $('telemetry').hidden=!drive
 hint.textContent=prototypeViews[seat]?'Drag to rotate':drive?(touch()?'':dog?'WASD to walk · B to bow · R to reset':'WASD to drive · R to reset'):seat?'Drag to look around':!inside?(touch()?'':'Click or press E to enter'):''
 hint.hidden=!!entering||!hint.textContent;
 act.hidden=true;targetID='';activeID='';
 if(!inside&&!entering)prompt('door')
}
function prompt(id){
 if(id===activeID)return;
 activeID=id;act.hidden=!id||!!drive||!!entering;
 if(!id)return
 act.querySelector('b').textContent=prototypeViews[seat]?'View photo':id==='door'?(inside?(doorGoal===doorOpen?'Close the doors':'Open the door'):'Open the door'):id==='pennant'&&seat==='pennant'?'Flag photo':id==='campus'?(seat==='campus'?'Campus photo':'Look outside'):id==='carton'?(things.carton.opened?'Close carton':'Open carton'):id==='lamp'?(lamp?'Turn off desk lamp':'Turn on desk lamp'):title(id)
 act.querySelector('i').innerHTML=icon(id==='letter'?'letter':id==='door'?'door':chapters[id]||id==='album'||id==='books'?'book':id==='badis'?'paw':['electronics','rover'].includes(id)?'rover':'tap');
}
function aim(pos){
 const uv=pos?new T.Vector2(pos.x/field.width*2-1,1-pos.y/field.height*2):new T.Vector2()
 ray.setFromCamera(uv,camera);
 return ray.intersectObjects(hits,false).find(q=>q.distance<9)
}
function aimUI(){
 if(paused||!inside||entering||drive)return
 if(seat==='wael'){prompt('');return}
 let pick=aim(mouse);targetID=views[seat]?seat:pick?.object.userData.id||'';
 if(targetID==='seat'&&seat)targetID=''
 canvas.style.cursor=drag?.moved?'grabbing':(views[seat]?pick?.object.userData.id===seat:targetID)?'pointer':'grab'
 $('reticle').classList.toggle('focus',!!targetID&&!mouse)
 prompt(targetID)
}
function cameraView(){
 if(drive){driveView();return}
 const at=views[seat]
 if(at){yaw=clamp(yaw,at.yaw-at.angle,at.yaw+at.angle);pitch=clamp(pitch,at.down,at.up)}
 camera.position.set(px,(at?.height??(seat?1.182:1.403))+bob,pz);
 if(at?.orbit){
  // Arc around the hardware without moving the model or changing the walk position.
  const d=at.orbit*Math.cos(pitch)
  camera.position.set(at.x+d*Math.sin(yaw),at.height-at.orbit*Math.sin(pitch),at.z+d*Math.cos(yaw))
 }
 if(seat==='carton'&&camera.aspect<.46){
  // Keep both edges of the parcel visible on especially narrow screens.
  const extra=Math.min(.41,.46/camera.aspect-1)
  camera.position.addScaledVector(V(-.71,.41,.136),extra)
 }
 camera.rotation.set(pitch,yaw,0,'YXZ')
 const a=camera.aspect
 let goal=a<.77?(inside?83:80):clamp(T.MathUtils.radToDeg(2*Math.atan((inside?1.00:.886)/a)),inside?56:50,77)
 if(at)goal=clamp(T.MathUtils.radToDeg(2*Math.atan(.434/a)),at.fov,83)
 if(entering)goal=lerp(startPose.fov,goal,entering);
 fov=goal;camera.fov=clamp(goal-zoom,33,83);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function resetInputs(){
 if(handheld)clearMotion()
 keys.clear();drag=null;mouse=null;path=[];for(const release of releaseSticks)release();canvas.style.cursor='grab';motor(0);
}
function enter(instant=false){
 if(inside||entering)return
 fx('door');initial();doorGoal=doorOpen;entering=.001;inside=true;closeAfterEntry=true;
 startPose={px,pz,yaw,pitch,fov,angle:door.rotation.y}
 setMode();if(instant||reduced)advanceEntry(2)
 if(handheld)invalidate()
}
let startPose
function walkingTips(){
 notify(touch()?'Tap an object to explore it':'WASD to walk · Drag to look · Click an object or the floor',4200)
}
function advanceEntry(dt){
 entering=clamp(entering+dt/1.4,0,1)
 let t=entering*entering*(3-2*entering)
 door.rotation.y=lerp(startPose.angle,doorOpen,1-Math.pow(1-Math.min(entering*1.42,1),3))
 const portrait=camera.aspect<.65
 // Let the reticle rest on the envelope. Opening the letter still requires a tap.
 const endX=portrait?-.045:-.035
 px=lerp(startPose.px,endX,t);pz=lerp(startPose.pz,3.323,t)
 yaw=lerp(startPose.yaw,-Math.atan2(.137-endX,3.433),t)
 pitch=lerp(startPose.pitch,-.136,t);bob=reduced?0:.018*Math.sin(t*pi*3)
 if(entering>=1){entering=0;mouse=null;setMode();shadowChange();
 if(!drive&&!seat)walkingTips()
 }
}
function shape(x,z,w,d,a){return{x,z,w:w/2,d:d/2,c:Math.cos(a),s:Math.sin(a)}}
function doors(){
 const a=door.rotation.y,b=otherDoor.rotation.y
 return[shape(-1.163+.577*Math.cos(a),3.28-.577*Math.sin(a),1.18,.114,a),shape(1.163-.577*Math.cos(b),3.28+.577*Math.sin(b),1.18,.114,b)]
}
function overlaps(x,z,b,r){
 let dx=x-b.x,dz=z-b.z,xx=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.w),zz=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.d)
 return xx*xx+zz*zz<r*r
}
function legal(x,z,r=.179,car=null){
 if(x< -3.225+r||x>3.21-r||z< -2.44+r||z>3.6-r||(z>3.137-r&&Math.abs(x)>1.07-r))return false
 for(let k of blockers)if(overlaps(x,z,k,r))return false
 for(let k of doorObstacles)if(overlaps(x,z,k,r))return false
 return !cars.some(v=>v!==car&&Math.hypot(x-v.g.position.x,z-v.g.position.z)<r+v.radius)
}
let doorObstacles=[]
// Route floor clicks around tables, chairs and wheels on a small walkability grid.
function route(x,z){
 const pitch=.122,places=[[px,pz,-1]],used=new Set(['0,0']);let best=0,closest=Infinity
 x=clamp(x,-2.98,2.98);z=clamp(z,-2.22,3.29);
 for(let i=0;i<places.length;i++){
 let [X,Z]=places[i],d=Math.hypot(x-X,z-Z);
 if(d<closest){closest=d;best=i}if(closest<pitch*.7)break
 for(let [u,v] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
 let nextX=X+u*pitch,nextZ=Z+v*pitch,k=Math.round((nextX-px)/pitch)+','+Math.round((nextZ-pz)/pitch)
 if(!used.has(k)&&legal(nextX,nextZ)){places.push([nextX,nextZ,i]);used.add(k)}
 }}
 let reversed=[];while(best>0){reversed.push(places[best]);best=places[best][2]}
 path=reversed.reverse()
}
function clickRoom(pos,finger=false){
 if(paused||entering||drive)return
 if(!inside){enter();return}
 let p=aim(pos)
 // Expand narrow targets by a few screen pixels on phones. Exact hits always
 // win and a missed tap must keep its original ray for floor navigation.
 if(!p&&finger&&!seat){
  const original=ray.ray.clone()
  for(const [x,y] of [[0,-8],[-8,0],[8,0],[0,8],[-7,-7],[7,-7],[-7,7],[7,7]]){
   const near=aim({x:pos.x+x,y:pos.y+y})
   if(near&&!['door','seat','flag','bench'].includes(near.object.userData.id)){p=near;break}
  }
  ray.ray.copy(original)
 }
 if(views[seat]&&p?.object.userData.id!==seat)return
 if(p)return interact(p.object.userData.id,p.object)
 if(seat)return
 let end=V()
 if(ray.ray.intersectPlane(ground,end)&&Math.abs(end.x)<3.4&&end.z<3.6&&end.z>-2.6){
 route(end.x,end.z);
 const ring=$('tapspot');ring.style.left=pos.x+'px';ring.style.top=pos.y+'px'
 ring.animate([{opacity:1,transform:'translate(-50%,-50%) scale(.4)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.6)'}],{duration:580})
 }}
function interact(id,target){
 if(!id||entering||showing()||drive)return
 if(!inside)return enter()
 path=[];mouse=null
 if(id==='door'){
 if(pz>2 && Math.hypot(1.163-Math.abs(px),3.28-pz)<1.43){notify('Step farther into the office to swing the doors.');return}
 closeAfterEntry=false;doorGoal=doorGoal===doorOpen?0:doorOpen;fx('door');activeID='';invalidate();return
 }
 if(id==='seat'){
 if(seat)return leave()
 const a=(target||hits.find(h=>h.userData.id==='seat')).getWorldPosition(V())
 returnState={px,pz,yaw,pitch,zoom};seat=true;px=lerp(a.x,.26,.118);pz=lerp(a.z,-.48,.118);yaw=Math.atan2(px-.25,pz+.48);pitch=-.36;
 fx('click');setMode();invalidate();return}
 if(id==='lamp'){lamp=!lamp;lightRig.lamp.intensity=lamp?1.4:0;things.bulb.material=lamp?deskOn:deskOff;fx('click');activeID='';invalidate();return}
 if(id==='carton'&&seat==='carton'){
  things.carton.set(!things.carton.opened);fx('click');activeID='';return
 }
 if(id==='wael'&&seat==='wael')return leave()
 if(id==='pennant'&&seat==='pennant')return show(id,'table-flag')
 if(id==='campus'&&seat==='campus'){
  // Pick the photograph under a tap. The E key and the HUD use the view centre.
  const dir=ray.ray.direction
  const angle=target?Math.atan2(-dir.z,dir.x):yaw-views.campus.yaw
  return show(id,campusPhoto(angle))
 }
 show(id)
}
function walk(dt){
 const lr=down('ArrowLeft')-down('ArrowRight'),ud=down('ArrowUp')-down('ArrowDown')
 if(lr||ud){mouse=null;yaw+=lr*dt*1.55;pitch=clamp(pitch+ud*dt*1.23,-1.42,1.28)}
 if(seat)return !!(lr||ud)
 let u=down('KeyD')-down('KeyA','KeyQ')+jx,v=down('KeyW','KeyZ')-down('KeyS')-jy;
 const dist=Math.max(1,Math.hypot(u,v)),speed=(down('ShiftLeft','ShiftRight')?2.46:1.45+.24*Math.hypot(jx,jy)**3)*dt/dist;
 let x=(u*Math.cos(yaw)-v*Math.sin(yaw))*speed,z=(-u*Math.sin(yaw)-v*Math.cos(yaw))*speed
 if(u||v){path=[];mouse=null}
 else if(path.length){
 let [tx,tz]=path[0],d=Math.hypot(tx-px,tz-pz),f=Math.min(speed/(d||1),1)
 x=(tx-px)*f;z=(tz-pz)*f;if(f===1)path.shift()
 }
 let ox=px,oz=pz
 if(legal(px+x,pz))px+=x
 if(legal(px,pz+z))pz+=z
 else if(z){
  // Glance off a rounded robot instead of getting stuck walking down the aisle.
  const v=cars.find(c=>Math.hypot(px-c.g.position.x,pz+z-c.g.position.z)<.179+c.radius)
  if(v){
   const dx=px-v.g.position.x,dz=pz+z-v.g.position.z
   const away=Math.sign(dx)*Math.sqrt(Math.max(0,(v.radius+.18)**2-dz**2))
   if(Math.abs(dx)>.21&&Math.abs(away-dx)<2*Math.abs(z)&&legal(v.g.position.x+away,pz+z)){
    px=v.g.position.x+away;pz+=z
   }
  }
 }
 let moved=Math.hypot(px-ox,pz-oz)
 if(moved>.00001){
 step+=moved;stepCounter+=moved;if(stepCounter>.56){stepCounter=0;fx('step',Math.sin(step*5.5)*.33)}
 bob=reduced?0:(handheld?.008:.015)*Math.sin(step*11)
 }else{if(path.length)path=[];bob*=handheld?Math.exp(-dt*22):.7}
 return !!(moved||lr||ud||Math.abs(bob)>.001)
}
function park(v){
 v.g.position.copy(v.home);v.g.rotation.y=v.angle;v.model.userData.motion?.rest();v.showFront=false
 shadowChange()
}
function followDog(car){
 car.elev=.53;car.orbit=-.19;car.showFront=false
}
function bow(){
 if(drive?.id!=='badis')return
 drive.showFront=true;drive.orbit=pi-.85;drive.elev=.514;drive.speed=0
 drive.model.userData.motion.greet();fx('chime');invalidate()
}
function driveCar(name,sayHello=false){
 if(!inside)enter(true)
 if(!seat)returnState={px,pz,yaw,pitch,zoom}
 if(seat==='carton')things.carton.set(false)
 seat=false;drive=cars.find(v=>v.name===name)||cars[0];drive.speed=0;drive.distance=0;drive.orbit=0;drive.elev=.69
 if(drive.id==='badis')followDog(drive)
 $('toast').classList.remove('active')
 if(sayHello)bow();else fx('chime')
 setMode();invalidate()
}
function driveView(){
 let a=drive.g.rotation.y+drive.orbit,pos=drive.g.position,dist=camera.aspect<.85?1.54:1.174;
 const dx=-Math.sin(a),dz=-Math.cos(a),dog=drive.id==='badis'
 const clearance=dog?clamp(.647/camera.aspect,.94,1.97):0
 dist=Math.max(dist,clearance)
 for(;dist>.17;dist-=.065){
 let X=pos.x+dx*dist,Z=pos.z+dz*dist
 if(X>-3.09&&X<3.09&&Z>-2.34&&Z<3.14&&!doorObstacles.some(b=>overlaps(X,Z,b,.124))&&!blockers.slice(0,3).some(b=>overlaps(X,Z,b,.12)))break
 }
 let height=drive.elev+.54*Math.max(0,1.2-dist);
 // Where a wall or the lectern shortens the boom, raise the camera enough
 // to keep all four paws within a narrow phone viewport.
 if(dog&&dist<clearance)height=Math.max(height,.22+Math.sqrt(clearance*clearance-dist*dist))
 camera.position.set(pos.x+dx*dist,height,pos.z+dz*dist);
 if(blockers.slice(3).some(b=>overlaps(camera.position.x,camera.position.z,b,.19)))camera.position.y=Math.max(1.36,height);
 camera.fov=camera.aspect<.85?72:56
 const offset=dog?.045:.185
 camera.lookAt(pos.x-dx*offset,dog?.22:.086,pos.z-dz*offset)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function driveTick(dt){
 let car=drive,g=car.g,gas=down('KeyW','KeyZ','ArrowUp')-down('KeyS','ArrowDown')-jy,steer=down('KeyA','KeyQ','ArrowLeft')-down('KeyD','ArrowRight')-jx
 let turn=clamp(steer,-1,1)*dt*2.47;
 const gait=car.model.userData.motion
 if(car.showFront&&(turn||gas))followDog(car)
 car.speed=lerp(car.speed,clamp(gas,-.84,1)*(gait?.83:1.6),1-Math.exp(-dt*(gas?6:13)))
 if(Math.abs(car.speed)<.008)car.speed=0
 g.rotation.y+=turn;
 let d=car.speed*dt,x=g.position.x+Math.sin(g.rotation.y)*d,z=g.position.z+Math.cos(g.rotation.y)*d;
 if(legal(x,z,car.radius,car)){
  g.position.set(x,0,z)
  if(!gait)car.model.userData.spin(d/car.model.userData.wheelRadius)
  car.distance+=Math.abs(d)
 }else{if(Math.abs(car.speed)>.25)fx('click');car.speed=d=0}
 const posing=gait?.pose(dt,d,turn)
 motor(Math.abs(car.speed)+Math.abs(steer)*.28)
 if(!handheld||clock>=telemetryAt){
  telemetryAt=clock+90
  const s=car.name+'   /   '+car.distance.toFixed(1)+' m'
  if($('telemetry').textContent!==s)$('telemetry').textContent=s
 }
 return !!(turn||d||gas||posing)
}
function leave(){
 if(drive){park(drive);drive=null}
 if(seat==='carton')things.carton.set(false)
 if(returnState){({px,pz,yaw,pitch,zoom}=returnState);returnState=null}
 seat=false;resetInputs();setMode();invalidate()
}
function reset(){
 if(drive){resetInputs();park(drive);drive.speed=drive.orbit=drive.distance=0;drive.elev=.69;if(drive.id==='badis')followDog(drive);invalidate();return}
 things.carton.set(false);returnState=null
 inside=seat=closeAfterEntry=false;entering=zoom=bob=0;resetInputs();initial();door.rotation.y=doorGoal=startAngle();otherDoor.rotation.y=-2.18;setMode();shadowChange();invalidate()
}
function loop(now){
 requestAnimationFrame(loop)
 if(paused||document.hidden||installApp.open){clock=now;return}
 let dt=Math.min(.09,(now-clock)/1000)||.016;clock=now;
 let changed=repaint();
 if(handheld){
  if(still&&!frameDirty&&!changed&&!keys.size&&!path.length&&!entering&&!moveU&&!moveV&&!turnU&&!turnV&&!panX&&!panY&&!drive&&Math.abs(doorGoal-door.rotation.y)<.0004)return
  if(updateThumbs(dt))changed=true
 }
 if(things.carton.animate(reduced?1:dt)){changed=true;if(!handheld)renderer.shadowMap.needsUpdate=true}
 if(!entering&&(lookX||lookY)){
  mouse=null
  if(drive){
   drive.orbit+=lookX*dt*2.22
   drive.elev=clamp(drive.elev+lookY*dt*1.07,.29,1.93)
  }else{
   yaw-=lookX*dt*2.08;pitch=clamp(pitch-lookY*dt*1.25,-1.39,1.25)
   if(!inside){yaw=clamp(yaw,-.54,.63);pitch=clamp(pitch,-.57,.32)}
  }
  changed=true
 }
 doorObstacles=doors()
 if(entering){advanceEntry(dt);changed=true}
 else if(inside){
 let moved=drive?driveTick(dt):walk(dt);changed=changed||moved
 // The inward-opening doors obscure both displays beside the entrance.
 // Close them once when the visitor is beyond the sweep of both leaves.
 if(closeAfterEntry&&!drive&&!seat&&pz<1.85){
  closeAfterEntry=false;doorGoal=0;activeID=''
 }
 let dif=doorGoal-door.rotation.y;
 if(Math.abs(dif)>.0004){
 const prev=door.rotation.y
 door.rotation.y+=Math.sign(dif)*Math.min(Math.abs(dif),dt*1.96)
 otherDoor.rotation.y=-door.rotation.y
 if(doors().some(b=>overlaps(px,pz,b,.185))){
  door.rotation.y=prev;otherDoor.rotation.y=-prev;doorGoal=doorGoal?0:doorOpen;path=[]
  notify('Step back to let the doors swing.')
 }
 changed=true;if(!handheld&&(Math.abs(dif)<.19||!cpuMode))renderer.shadowMap.needsUpdate=true
 }
 if(moved&&drive&&!cpuMode&&!handheld)renderer.shadowMap.needsUpdate=true
 }
 if(changed||frameDirty||(!still&&now-refresh>(handheld?430:135))){
 const motion=changed||frameDirty
 cameraView()
 if(!motion&&(drive||(cpuMode&&handheld)))shadowChange()
 drawFrame(motion,now)
 if(!handheld||!motion||now>=aimAt){aimUI();aimAt=now+48;pendingAim=false}
 else pendingAim=!drive&&!entering&&inside
 still=!motion;if(motion)refresh=now;frameDirty=false
 }else if(pendingAim&&now>=aimAt){
  // A final hit test after a short swipe cannot wait for the detail redraw.
  pendingAim=false;aimUI();aimAt=now+48
 }
}
function startInputs(){
 window.addEventListener('office:resize',resize);
 window.addEventListener('blur',resetInputs)
 window.addEventListener('office:offer',resetInputs)
 // Phones keep the browser open after installation. Start the visit here
 // without disrupting anyone who has already entered or opened an exhibit.
 window.addEventListener('office:installed',()=>{
  const resume=()=>{
   if(document.hidden)return
   document.removeEventListener('visibilitychange',resume)
   if(!inside&&!showing()&&!entering)enter()
  }
  if(document.hidden)document.addEventListener('visibilitychange',resume)
  else resume()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInputs();invalidate()})
 setupAudio()
 $('leave').onclick=leave;$('park').onclick=reset;$('bow').onclick=bow;
 act.onclick=()=>{if(activeID==='seat'){const obj=aim(mouse)?.object;interact(activeID,obj)}else interact(activeID);if(!showing())canvas.focus({preventScroll:true})}
 canvas.addEventListener('pointerdown',e=>{
 if(drag||paused||entering)return;canvas.setPointerCapture(e.pointerId);canvas.focus();mouse=null;path=[];
 const {x,y}=gamePoint(e)
 drag={id:e.pointerId,x,y,ox:x,oy:y,moved:false}
 })
 canvas.addEventListener('pointermove',e=>{
 if(!drag){if(e.pointerType==='mouse'){mouse=gamePoint(e);aimUI()}return}
 if(e.pointerId!==drag.id)return;
 const p=gamePoint(e),x=p.x-drag.x,y=p.y-drag.y
 if(Math.hypot(p.x-drag.ox,p.y-drag.oy)>(e.pointerType==='touch'?9:4))drag.moved=true;
 if(!drag.moved)return;
 drag.x=p.x;drag.y=p.y;
 let f=clamp(2.45/field.height,.0027,.0056)*(touch()?1.32:1)
 if(handheld&&e.pointerType==='touch'){
  panX+=x*f;panY+=y*f
 }else if(drive){drive.orbit+=x*f;drive.elev=clamp(drive.elev+y*f,.29,1.93)}
 else{yaw+=x*f;pitch=clamp(pitch+y*f,-1.427,1.30)}
 frameDirty=true;
 })
 canvas.addEventListener('pointerleave',()=>{if(!drag){mouse=null;aimUI()}})
 canvas.addEventListener('pointerup',e=>{
 if(e.pointerId!==drag?.id)return
 let moved=drag.moved;drag=null;if(!moved)clickRoom(gamePoint(e),e.pointerType==='touch')
 else aimUI()
 })
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null})
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(!inside||paused||entering)return;if(drive)drive.elev=clamp(drive.elev+.002*e.deltaY,.3,1.96);else zoom=clamp(zoom-.045*e.deltaY,-4,26);frameDirty=true},{passive:false})
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 const available=()=>!paused&&!showing()
 releaseSticks.push(bindStick(joy,(u,v)=>{
  if(handheld){moveU=u;moveV=v;if(!u)jx=0;if(!v)jy=0}
  else{jx=u;jy=v}
  if(u||v){mouse=null;path=[]}
  if(!inside&&v<-.28)enter()
 },available))
 releaseSticks.push(bindStick(look,(u,v)=>{if(handheld){turnU=u;turnV=v;if(!u)lookX=0;if(!v)lookY=0}else{lookX=u;lookY=v}},available,()=>{
  if(entering)return
  if(drive){
   if(drive.id==='badis')followDog(drive)
   else{drive.orbit=0;drive.elev=.69}
  }else{
   pitch=views[seat]?.pitch??(seat?-.36:inside?-.19:-.156)
   zoom=0
  }
  mouse=null;frameDirty=true
 }))
 window.addEventListener('keydown',e=>{
 if(installApp.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='KeyV'||e.code==='KeyN'){
  if(!e.repeat)$(e.code==='KeyV'?'sound':'music').click()
  return
 }
 if(showing())return modalKey(e)
 const k=e.code
 if((k==='Enter'||k==='Space')&&e.target.closest?.('button'))return
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault()
 if(e.repeat)return
 if(k==='KeyF')return $('full').click()
 if(k==='KeyH')return show('help')
 if(k==='Escape'){if(drive||seat)return leave();zoom=0;frameDirty=true;return}
 if(k==='KeyR')return reset()
 if(k==='KeyB'&&drive?.id==='badis')return bow()
 if(k==='KeyM'&&!drive)return show('guide')
 if(k==='KeyL'&&!drive)return show('letter')
 if(!inside&&['KeyE','KeyW','KeyZ','ArrowUp','Enter','Space'].includes(k))return enter()
 if(['KeyE','Enter','Space'].includes(k)&&!drive){if(views[seat])return interact(seat);let obj=aim(mouse)?.object;if(obj)interact(obj.userData.id,obj);return}
 keys.add(k)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 wireUI({fx,reset,inspect,drive:driveCar,quality,cpuMode,changeQuality(mode){
  if(!quality?.choose(mode))return
  if(cpuMode)renderer.setMode?.(mode)
  try{localStorage.setItem('epi:quality:'+location.pathname,mode)}catch{}
  frameDirty=true;invalidate()
 },pause(){resetInputs();paused=true},unpause(){
  paused=false;invalidate();clock=performance.now();setMode()
 }})
}
async function boot(){
 progress(.09)
 const tools=handheld?await import('./mobile-quality.js'):null
 const options={alpha:false,antialias:!handheld||tools.qualityControl(navigator).level>=4,powerPreference:'high-performance'}
 const gl=canvas.getContext('webgl2',options)||canvas.getContext('webgl',options)
 renderer=gl?new T.WebGLRenderer({canvas,context:gl,...options}):await(await import('./software.js')).cpu(canvas)
 cpuMode=!!renderer.isCPU;
 if(handheld){
  quality=tools.qualityControl(navigator,cpuMode);thumb=tools.thumb
  document.documentElement.classList.add('portable')
  try{quality.choose(localStorage.getItem('epi:quality:'+location.pathname))}catch{}
  if(cpuMode)renderer.setMode?.(quality.mode)
 }
 studioLights(renderer,touch());progress(.18)
 const loaded=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve;T.DefaultLoadingManager.onProgress=(name,n,total)=>progress(.22+.7*n/total)})
 if(handheld){
  // Keep one manager item open across yields, so early texture loads cannot
  // signal completion while the rest of the room is still being constructed.
  T.DefaultLoadingManager.itemStart('assembly')
  try{
   if(!cpuMode)mobile=(await import('./mobile-scene.js')).preparePhone()
   for(const _ of assembly())await tools.nextTask()
   if(mobile)await mobile.build()
  }finally{T.DefaultLoadingManager.itemEnd('assembly')}
 }else assemble()
 resize()
 await Promise.race([loaded,new Promise(r=>setTimeout(r,14000))])
 if(mobile){progress(.95);await mobile.warm(renderer,camera)}
 complete=true;setMode();startInputs();initial();cameraView();drawFrame(false,performance.now());progress(1)
 requestAnimationFrame(()=>{loading.classList.add('loaded');window.dispatchEvent(new Event('office:ready'));setTimeout(()=>loading.hidden=true,450);clock=performance.now();still=true;frameDirty=false;repaint();requestAnimationFrame(loop)})
}
boot().catch(err=>{console.error(err);loading.querySelector('p').textContent='The room could not load.';let retry=document.createElement('button');retry.className='primary';retry.textContent='Reload office';retry.onclick=()=>location.reload();loading.append(retry)})
