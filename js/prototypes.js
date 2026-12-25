// The same model and hit targets are used in the room and in the close-up.
import {T,group,mat,mesh,box,cyl,ball,plane,draw,basic,label,floorShadow,mats as m} from './studio.js'
import {handheld} from './landscape.js'

const R=Math.PI/2,deck=.804
const ias={x:-.658,z:.454,a:.087},aotn={x:1.004,z:-.333,a:-.116}
function view(place,height,orbit,yaw,pitch,angle,up,down,fov){
 return {x:.255+place.x,z:-.48+place.z,height:deck+height,orbit,yaw,pitch,angle,up,down,fov}
}
export const prototypeViews={
 'ias-prototype':view(ias,.045,.545,-.31,-.69,1.34,-.61,-1.38,50),
 'aotn-aquarium':view(aotn,.169,.798,.44,-.345,1.05,-.219,-1.26,53)
}
const red='#bb2632',blue='#1254ad',black='#171820',amber='#fda623',white='#fcf6dd',green='#258457'
const leads=[red,black,blue,amber,'#40a093',white,'#713573']

// Short insulated leads with smooth curves, sharing a small number of materials.
function wire(p,points,color,r=.0018){
 const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
 const count=points.length*(handheld?2:3)
 return mesh(p,new T.TubeGeometry(curve,count,r,handheld?4:6,false),color,0,0,0,false)
}
function nameplate(g,text,w,z){
 const a=group(g,0,.026,z)
 a.rotation.x=-.53
 box(a,w+.007,.047,.008,m.brass,0,0,0,.002)
 plane(a,w,.041,label(text,{bg:'#102942',fg:'#fff8e1',aspect:w/.041,font:'bold 83px Arial',pad:25}),0,0,.0044)
}
const diodes=new Map()
function led(p,x,y,z,color){
 if(!diodes.has(color))diodes.set(color,basic(color))
 const light=diodes.get(color)
 box(p,.008,.003,.006,light,x,y,z)
 box(p,.004,.0035,.003,m.warm,x,y+.001,z)
}
function board(greenBoard){
 const sheet=draw(400,240,(c,w,h)=>{
  c.fillStyle=greenBoard?'#0c5945':'#113160';c.fillRect(0,0,w,h)
  c.lineWidth=2;c.strokeStyle=greenBoard?'#468870':'#326198'
  for(let j=0;j<14;j++){
   let x=34+24*j
   c.beginPath();c.moveTo(x,22);c.lineTo(x,38+(j%3)*12)
   c.lineTo(x+21,81+(j%3)*12);c.lineTo(x+21,160)
   c.lineTo(x,184);c.lineTo(x,219);c.stroke()
  }
  for(const y of [20,220])for(let i=0;i<16;i++){
   c.fillStyle='#f0c673';c.beginPath();c.arc(20+i*24,y,7,0,2*Math.PI);c.fill()
   c.fillStyle='#17232a';c.beginPath();c.arc(20+i*24,y,3,0,2*Math.PI);c.fill()
  }
  c.strokeStyle='#e7ecdd';c.strokeRect(5,5,w-10,h-10)
  c.font='bold 16px monospace';c.fillStyle='#fff';c.fillText('GND   RX   TX   3V3',42,48)
  c.strokeRect(81,64,158,115);c.strokeRect(254,69,104,97)
 })
 return basic('#ffffff',sheet)
}
// One populated PCB pattern is reused on the horizontal and upright mounts.
function module(p,x,y,z,s,skin){
 const a=group(p,x,y,z)
 a.scale.setScalar(s)
 box(a,.122,.005,.072,green,0,0,0,.001)
 plane(a,.121,.071,skin,0,.0026,0,-R)
 box(a,.041,.007,.031,m.dark,-.012,.006,0)
 box(a,.031,.008,.026,m.nickel,.029,.007,0,.001)
 box(a,.019,.01,.018,m.steel,-.056,.007,0,.001)
 box(a,.002,.005,.013,black,-.066,.007,0)
 for(const s of [-1,1]){
  box(a,.086,.007,.006,m.rubber,0,.006,s*.029)
  for(let i=0;i<9;i++)box(a,.002,.011,.002,m.brass,(i-4)*.009,.012,s*.029)
  for(let i=0;i<7;i++)box(a,.002,.003,.006,m.steel,-.028+i*.005,.004,s*.018)
  cyl(a,.005,.003,m.brass,.052,.004,.025*s,.005,10)
 }
 led(a,.036,.014,.012,'#62ff16')
 led(a,.051,.009,-.005,'#ff2b15')
 return a
}
function pack(p,w,h,ink){
 box(p,w,h,.046,'#1c212d',0,0,0,.005)
 plane(p,w*.94,h*.96,ink,0,0,.0234)
 box(p,.036,.006,.024,m.rubber,0,-h/2,0)
}
function packLabel(){
 return basic('white',draw(192,464,(c,w,h)=>{
  c.fillStyle='#151a25';c.fillRect(0,0,w,h)
  c.lineWidth=2;c.strokeStyle='#4c695c'
  for(let i=-4;i<=9;i++){
   c.beginPath();c.moveTo(0,i*61);c.lineTo(72,i*61+45)
   c.lineTo(72,i*61+94);c.lineTo(w,i*61+164);c.stroke()
  }
  c.translate(96,h*.51);c.rotate(-R)
  c.textAlign='center';c.font='italic bold 72px Arial';c.fillStyle='#b8e774';c.fillText('2.7',87,0)
  c.font='bold 23px Arial';c.fillStyle='white';c.fillText('LiPo',-130,-8)
  c.fillRect(-192,19,375,3);c.font='bold 18px Arial';c.fillText('RECHARGEABLE',-98,54)
 }))
}

// Return a wire endpoint in mount coordinates, including the board's rotation.
function header(board,index,side){
 const x=index*.009,z=.029*side
 box(board,.006,.011,.006,m.rubber,x,.019,z)
 board.updateMatrix()
 return new T.Vector3(x,.023,z).applyMatrix4(board.matrix).toArray()
}
function makeIAS(table,hit,skins){
 const g=group(table,ias.x,deck,ias.z,ias.a)
 floorShadow(g,0,.002,.615,.418,.84,.0005)
 // White mounting plate, dark isolation feet, hand-wired test circuit.
 for(const x of [-.164,.164])for(const z of [-.098,.098]){
  cyl(g,.009,.009,m.rubber,x,.005,z)
  cyl(g,.005,.003,m.steel,x,.02,z)
 }
 box(g,.391,.01,.254,'#ebece1',0,.014,0,.004)
 const holder=group(g,-.101,.064,.027,-.12)
 holder.rotation.x=-1.27
 pack(holder,.061,.151,skins.ink)
 box(g,.082,.025,.041,m.shadow,-.104,.031,-.014,.002)
 // Motor in a black saddle, end cap, shaft and leads.
 box(g,.092,.021,.077,m.rubber,-.125,.03,-.066,.003)
 const drive=group(g,-.123,.068,-.069)
 drive.rotation.z=-R
 cyl(drive,.036,.089,m.nickel,0,0,0,.036,24)
 for(const d of [-1,1])cyl(drive,.037,.009,m.black,0,d*.045,0,.037,20)
 cyl(drive,.014,.008,m.steel,0,.051,0)
 cyl(drive,.005,.032,m.brass,0,.061,0)
 for(let i=0;i<5;i++)box(drive,.015,.004,.003,m.dark,0,(i-2)*.012,.036)
 const pcb=module(g,.024,.029,.048,1.06,skins.blue)
 pcb.rotation.y=.085
 const back=module(g,.018,.032,-.068,.83,skins.green)
 back.rotation.y=-.08
 box(g,.037,.033,.036,'#1464c6',.026,.052,-.065,.002)
 for(const z of [-.054,.068]){
  box(g,.059,.007,.053,'#aa2838',.132,.027,z)
  for(const s of [-1,1]){
   box(g,.016,.016,.026,'#1a8585',.132+s*.017,.038,z)
   for(const t of [-1,1])cyl(g,.004,.003,m.steel,.132+s*.017,.047,z+t*.006,.004,8)
  }
  cyl(g,.008,.021,m.rubber,.131,.041,z-.012)
  cyl(g,.007,.002,m.steel,.131,.052,z-.012)
  led(g,.133,.035,z+.016,'#ff290c')
 }
 for(const side of [-1,1]){
  const x=-.101+side*.009
  wire(g,[[x,.077,.103],[x+.018,.119,.108],[.014,.149+side*.012,.09],[.1,.079,.052],[.131+side*.016,.045,.062]],side===1?red:black,.0032)
  wire(g,[[-.171,.068,-.069+side*.014],[-.182,.119,-.058],[-.075,.15+side*.008,-.08],header(back,side===1?-4:-3,-1)],side===1?black:blue,.0025)
 }
 for(let i=0;i<7;i++){
  const x=-.005+i*.009
  wire(g,[header(pcb,i-3,-1),[x-.009,.072,.001],[x+.021,.098+(i%4)*.013,-.017],[x+.01,.075,-.031],header(back,i-3,1)],leads[i])
  wire(g,[header(pcb,i-3,1),[.074,.075+.009*(i%2),.09],[.125+i*.006,.105-.008*i,.01*i],[.169,.081,-.05+i*.005],[.149,.045,-.063+i*.003]],leads[6-i],.00145)
 }
 wire(g,[[.147,.047,.072],[.178,.06,.089],[.184,.028,-.044],[.13,.052,-.108],header(back,2,-1)],amber,.0024)
 for(const x of [-.05,.077]){
  const a=group(g,x,.083,-.054,-.36)
  a.rotation.x=.82
  box(a,.018,.018,.032,'#efb321',0,0,0,.002)
  for(const s of [-1,1])cyl(a,.003,.003,m.gold,s*.004,0,.016).rotation.x=R
  wire(g,[[x,.084,-.054],[x+.017,.067,-.003],header(pcb,x<0?-4:4,-1)],black,.004)
 }
 nameplate(g,'IAS  ·  TSYP',.179,.134)
 hit('ias-prototype',g,0,.063,.006,.4,.123,.288)
 hit('ias-prototype',g,-.023,.137,.006,.29,.049,.195)
}

function aquarium(table,hit,skins){
 const g=group(table,aotn.x,deck,aotn.z,aotn.a)
 floorShadow(g,0,.025,.64,.58,.8,.001)
 // A shallow red work mat under the glass, like the red surface in the photograph.
 box(g,.369,.006,.396,'#a63032',0,.004,.02,.002)
 box(g,.321,.012,.294,m.rubber,0,.013,0,.003)
 const edge=mat('#619e98',{metalness:.25,roughness:.19,envMapIntensity:1.48})
 const glint=basic('#c6f8f3')
 const glass=mat('#c4e8e8',{roughness:.095,metalness:.24,envMapIntensity:1.38,
  transparent:true,opacity:.115,side:T.DoubleSide,depthWrite:false})
 glass.forceSinglePass=true
 const water=basic('#40a8b2',null,{transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
 const highlight=basic('#e3ffff',null,{transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false})
 box(g,.309,.009,.284,'#6c9999',0,.022,0,.002)
 box(g,.30,.002,.274,'#9dc5c2',0,.027,0)
 // An open top with independent glass panes and a visible waterline.
 const h=.305,surface=.187
 const sides=[[0,.143,0,.31],[0,-.143,Math.PI,.31],[-.155,0,-R,.286],[.155,0,R,.286]]
 for(const [x,z,a,w] of sides){
  const pane=group(g,x,0,z,a)
  plane(pane,w,h,glass,0,h/2+.022,0)
  plane(pane,w-.008,surface-.027,water,0,(surface+.027)/2,-.003)
  box(pane,w,.004,.005,edge,0,h+.022,0)
  box(pane,w-.003,.001,.002,glint,0,h+.024,.001)
  plane(pane,w-.004,.0018,highlight,0,surface,-.002)
  plane(pane,.003,h*.9,highlight,w*.46,h*.549+.01,.0006)
  box(pane,.004,h,.004,edge,-w*.5,h/2+.022,0)
 }
 plane(g,.302,.278,water,0,surface,0,-R)
 // Rim clip, feeding bottle, silicone tubing and probe inside the tank.
 const clip=group(g,.112,.321,-.084)
 box(clip,.065,.013,.034,m.black,.026,0,0,.002)
 box(clip,.014,.068,.037,m.rubber,.047,-.01,0,.002)
 cyl(clip,.017,.041,m.steel,0,.011,0,.012,18)
 cyl(clip,.029,.027,glass,0,.043,0,.015,18)
 cyl(clip,.029,.063,glass,0,.088,0,.029,20)
 cyl(clip,.031,.012,m.navy,0,.12,0,.031,16)
 cyl(clip,.011,.017,m.black,0,-.015,0)
 for(const y of [.056,.115])cyl(clip,.0296,.002,highlight,0,y,0,.0296,18)
 plane(clip,.004,.053,highlight,-.011,.087,.027)
 const pipe=mat('#c8e2de',{roughness:.26,transparent:true,opacity:.63,depthWrite:false})
 wire(g,[[.112,.30,-.084],[.118,.254,-.084],[.125,.148,-.082],[.103,.063,-.076],[.043,.046,-.074]],pipe,.006)
 box(g,.059,.046,.044,m.navy,.037,.051,-.071,.003)
 for(let i=0;i<5;i++)box(g,.003,.029,.003,m.rubber,.023+i*.007,.05,-.048)
 wire(g,[[-.121,.059,.022],[-.107,.208,.008],[-.108,.334,-.013],[-.119,.369,-.025],[-.159,.37,-.039],[-.17,.281,-.035],[-.166,.075,.02],[-.14,.029,.17]],black,.0034)
 cyl(g,.008,.063,m.steel,-.121,.063,.022,.007,10)
 for(let i=0;i<12;i++){
  const r=.0019+.0024*(1+Math.sin(i*7))/2
  ball(g,.041+Math.sin(i*3.4)*.009,.082+i*.009,-.069+.008*Math.cos(i*2.5),r,r,r,highlight,7)
 }
 // Two monitoring boards mounted on the outside of the front pane.
 const controller=group(g,-.003,.262,.157)
 controller.rotation.x=R
 const sensor=module(controller,0,0,0,.67,skins.green)
 sensor.rotation.y=-.06
 const radio=module(controller,.077,0,0,.56,skins.blue)
 for(const x of [-.026,.024,.064,.099])cyl(controller,.003,.013,m.brass,x,-.007,.018,.003,8)
 const battery=group(g,-.119,.225,.17,.02)
 pack(battery,.062,.168,skins.ink)
 box(g,.049,.022,.031,m.rubber,-.119,.127,.166,.003)
 box(g,.015,.014,.022,amber,-.113,.1,.174,.001)
 wire(g,[[-.039,.262,.16],[-.049,.332,.146],[-.029,.381,.13],[.003,.337,.148],[.006,.294,.161]],black,.0034)
 for(let j=0;j<3;j++){
  const dy=.0024*Math.cos(j*2)
  wire(g,[[-.121,.31,.174+j*.002],[-.124,.326+dy,.153],[-.074,.324-dy,.151+j*.002],[-.03,.317+dy,.151],[.019+.001*j,.282,.167]],[black,red,amber][j],.00145)
 }
 const driver=module(g,.091,.019,.171,.64,skins.blue)
 wire(g,[[.1,.266,.165],[.144,.243,.17],[.143,.137,.176],[.095,.091,.174],header(driver,0,-1)],black,.0038)
 // Short jumper leads terminate on the readout and driver boards on the mat.
 const readout=group(g,-.071,.04,.172)
 readout.rotation.x=-.48
 box(readout,.115,.042,.022,green,0,0,0,.002)
 box(readout,.079,.034,.012,m.black,.01,0,.014,.002)
 plane(readout,.073,.028,label('05.1',{aspect:2.6,font:'bold 101px monospace',fg:'#ff774a',bg:'#291013'}),.01,0,.0202)
 box(readout,.01,.009,.005,basic('#66ff39'),-.039,0,.014)
 for(let i=0;i<8;i++){
  const start=header(i<4?sensor:radio,(i%4)*2-3,1)
  controller.updateMatrix()
  const pin=new T.Vector3(...start).applyMatrix4(controller.matrix).toArray()
  const a=pin[0],b=i%2===0?.07+.006*i:-.071-.006*i
  wire(g,[pin,[a-.007,.204-i*.007,.178],[.051*Math.sin(i*4),.128+.007*i,.178+i*.003],
   [b-.017,.067,.17+.005*i],i%2===0?header(driver,i-3,1):[b,.039,.168]],leads[(i+2)%7],.00175)
 }
 for(const s of [-1,1])wire(g,[[-.115,.119,.183],[-.148,.089,.18+s*.014],[-.161,.032,.165],[-.129,.023,.188],[-.115,.04,.164+s*.01]],s>0?red:black,.0023)
 nameplate(g,'AOTN',.137,.225)
 hit('aotn-aquarium',g,0,.164,.019,.363,.328,.377)
 hit('aotn-aquarium',g,.122,.382,-.084,.093,.14,.083)
}
export function mountPrototypes(table,hit){
 const skins={green:board(true),blue:board(false),ink:packLabel()}
 makeIAS(table,hit,skins)
 aquarium(table,hit,skins)
}

