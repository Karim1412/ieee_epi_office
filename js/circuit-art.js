// One set of artwork for the mounted PCBs and their magnified views.
// Component heights are in millimetres. Their top faces reuse the board UVs.
export const heading='المحاولات الفاشلة لحرق المعهد'
export const W=1408,H=1280
export const units=[
 ['Microcontroller','ATmega328P','#12668b',267,487,355,-.056],
 ['Motor driver','L298N','#ae2823',712,492,346,.045],
 ['Wireless controller','ESP32','#153e3a',1148,482,332,-.068],
 ['Step-down converter','LM2596','#284d9c',264,786,337,.072],
 ['Motion sensor','MPU-6050','#087866',707,782,323,-.035],
 ['Relay board','4 CHANNEL','#0e518b',1142,788,367,.036],
 ['Motor controller','DRV8833','#542c71',264,1081,313,-.032],
 ['Development board','STM32','#104e8f',701,1080,374,.067],
 ['Line sensor','IR ARRAY','#186044',1140,1084,343,-.049]
].map(([name,code,color,x,y,w,tilt],i)=>({name,code,color,x,y,w,h:w*.56,tilt,i}))

function tools(c){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const path=(pts,color,width)=>{
  c.beginPath();c.moveTo(...pts[0])
  for(const p of pts.slice(1))c.lineTo(...p)
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function metal(x,y,w,h,colors=['#78808a','#eef1f5','#aeb4ba','#d1d4d9','#737d81']){
  const g=c.createLinearGradient(x,y,x+w,y+h*.25)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  rect(x,y,w,h,g)
 }
 return {dot,rect,path,metal}
}
function rng(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function smudge(c,x,y,r,alpha,seed){
 const rand=rng(seed),{dot}=tools(c)
 c.save();c.globalAlpha=alpha
 for(let i=0;i<14;i++){
  const a=x+r*(rand()-.5),b=y+r*(rand()-.5),d=r*(.26+rand()*.57),g=c.createRadialGradient(a,b,0,a,b,d)
  g.addColorStop(0,'#180e0ade');g.addColorStop(.55,'#5c300f60');g.addColorStop(1,'#ac651200')
  dot(a,b,d,g)
 }
 for(let i=0;i<92;i++){
  const angle=rand()*6.28,dist=rand()*r*1.1
  dot(x+Math.sin(angle)*dist,y+Math.cos(angle)*dist,rand()**2*2.9+.26,'#2e140bcc')
 }
 c.restore()
}
export function paper(c){
 const {rect,dot,path}=tools(c),rand=rng(714)
 const wash=c.createLinearGradient(0,0,W,H)
 wash.addColorStop(0,'#eee7d4');wash.addColorStop(.3,'#fffdf3');wash.addColorStop(.76,'#fcf7e8');wash.addColorStop(1,'#e9dfca')
 rect(0,0,W,H,wash)
 for(let i=0;i<28000;i++)rect(rand()*W,rand()*H,rand()*2+.4,1.3,'#79654213')
 for(let x=18;x<W;x+=26)for(let y=354;y<H-12;y+=26)dot(x,y,1.08,'#32516c2e')
 for(const u of units){
  c.save();c.translate(u.x,u.y);c.rotate(u.tilt)
  smudge(c,u.w*.36,-u.h*.25,u.h*.57,u.i%3===1?.23:.095,u.i+10)
  c.shadowColor='#36190777';c.shadowBlur=16;c.shadowOffsetX=5;c.shadowOffsetY=13
  rect(-u.w/2+1,-u.h/2+1,u.w-2,u.h-2,'#2c201d')
  c.restore()
 }
 for(const x of [39,W-39])for(const y of [44,H-44]){
  dot(x+4,y+6,15,'#270f0033');dot(x,y,15,'#811d15');dot(x,y-3,13,'#c83822');dot(x-4,y-7,4,'#ffe8c4')
 }
 c.save();c.textAlign='center';c.direction='rtl';c.textBaseline='alphabetic'
 const first=heading.split(' ').slice(0,2).join(' '),last=heading.slice(first.length+1)
 for(const [s,y,col] of [[first,137,'#102f50'],[last,270,'#a32d22']]){
  c.fillStyle=col;c.font='700 118px OfficeKufi, "Noto Kufi Arabic", Tahoma, sans-serif'
  c.fillText(s,W/2,y,W*.88)
 }
 c.lineCap='round'
 path([[338,320],[535,313],[937,310],[1085,318]],'#b43425',8)
 path([[758,323],[1070,319]],'#a12b22',3)
 c.restore()
}

export function boardArt(c,u,lifts){
 const {rect,dot,path,metal}=tools(c),rand=rng(712+u.i)
 const white='#edf3e3',ink='#171d23',gold='#e2bd6b'
 const lift=(x,y,w,h,d,col=ink)=>lifts.push({x,y,w,h,d,col})
 function label(text,x,y,size=11,color=white){
  c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(text,x,y)
 }
 function block(x,y,w,h,d,fill=ink){
  rect(x+3,y+4,w,h,'#0c09077a');rect(x,y,w,h,fill);rect(x,y,w,2,'#ffffff54');rect(x,y,2,h,'#ffffff24')
  lift(x,y,w,h,d,fill)
 }
 function pins(x,y,count,step=13){
  block(x-4,y-4,count*step+1,14,7,'#181920')
  for(let i=0;i<count;i++){
   const a=x+step*i
   rect(a-1,y-1,9,9,'#626568');rect(a,y,7,7,'#16181a');rect(a+2,y+1,3,4,gold)
  }
 }
 function chip(x,y,w,h,n,text,quad=false){
  const legs=(i,w0)=>(i+.5)*w0/n
  for(let i=0;i<n;i++){
   for(let s of [-1,1]){
    metal(x+legs(i,w)-2,y+(s<0?-9:h-1),4,10)
    if(quad)metal(x+(s<0?-9:w-1),y+legs(i,h)-2,10,4)
   }
  }
  block(x,y,w,h,3,'#14171c');rect(x+3,y+3,w-6,h-6,'#24272b')
  dot(x+9,y+9,3,'#5d6162')
  label(text,x+8,y+h*.63,Math.min(13,(w-14)/text.length*1.54),'#c7c9bd')
 }
 function cap(x,y,r){
  dot(x+3,y+5,r+2,'#11131a83');dot(x,y,r+1,'#191d22')
  dot(x,y,r-3,'#c8cbd0');dot(x-1,y-2,r-5,'#dedfdf')
  for(const s of [-1,1])path([[x-7,y-s*7],[x+7,y+s*7]],'#76808b',1.4)
  lifts.push({x,y,r,d:10,col:'#282a2a'})
 }
 function terminal(x,y,n,color='#2084aa'){
  block(x,y,n*31,37,11,color)
  for(let i=0;i<n;i++){
   const k=x+15.5+i*31
   rect(k-13,y+2,26,31,'#ffffff25');dot(k,y+16,11,'#101f2c')
   dot(k,y+16,8.7,'#d6d9d0');path([[k-4,y+10],[k+4,y+22]],'#515961',3)
   rect(k-9,y+31,18,4,'#093743')
  }
 }
 function usb(x,y,w=44,h=47){
  block(x,y,w,h,7,'#a7afb6');metal(x,y,w,h)
  rect(x+5,y,3,h,'#ffffffa8');rect(x+w-7,y,2,h,'#646768')
  for(const f of [.21,.66])rect(x+w*.56,y+h*f,7,6,'#3f424c')
 }
 function btn(x,y,col='#d14c2b'){
  metal(x,y,26,26);dot(x+13,y+13,11,'#202226');dot(x+13,y+13,9,col);dot(x+10,y+10,3,'#ffffff49')
  lift(x,y,26,26,5,'#666562')
 }
 rect(0,0,400,224,u.color)
 rect(1,1,398,3,'#ffffff48');rect(1,3,2,220,'#ffffff22')
 rect(0,220,400,4,'#06050482')
 c.strokeStyle='#fff9ce9e';c.lineWidth=1.2;c.strokeRect(7,7,386,210)
 for(let i=0;i<82;i++){
  let a=10+rand()*340,b=16+rand()*192,l=rand()*69+12,sign=rand()>.5?1:-1
  path([[a,b],[a+l/3,b],[a+l*.6,b+l*.27*sign],[a+l*1.45,b+l*.27*sign]],i%3?'#dbf8d42c':'#0018074d',1.5)
  dot(a,b,2.1,'#e4c57bb8');dot(a,b,.88,'#14272f')
 }
 for(let i=0;i<54;i++){
  const x=32+rand()*324,y=31+rand()*155
  metal(x,y,13,6);rect(x+3,y,7,6,rand()<.6?'#272820':'#cfb378')
 }
 for(let x of [17,383])for(let y of [17,207]){
  dot(x,y,11,'#fff1c2');dot(x,y,9.5,gold);dot(x,y,6.8,'#22242a')
  if(y===17){dot(x,y,7.5,'#ced0ce');path([[x-4,y+4],[x+4,y-4]],'#4b4a43',2)}
 }
 switch(u.i){
 case 0:
  pins(88,18,10);pins(233,18,11);pins(158,199,8);pins(279,199,7)
  usb(0,46,67,58);block(0,141,57,45,12);btn(41,9)
  chip(146,106,215,49,14,u.code)
  cap(81,148,17);cap(118,148,17);chip(85,57,40,40,6,'USB',true)
  label('DIGITAL    PWM',250,45);label('ANALOG IN',290,190)
  break
 case 1:
  terminal(9,94,2);terminal(328,94,2);terminal(48,170,3,'#228265')
  block(103,8,194,94,18)
  for(let i=0;i<12;i++){
   const x=108+i*15.6
   rect(x,11,7,88,'#393a3c');rect(x,11,1.6,88,'#888886')
  }
  cap(57,52,22);cap(339,52,22);pins(225,192,9);chip(170,120,64,35,6,u.code)
  label('OUT A',13,145);label('OUT B',335,145)
  break
 case 2:
  pins(45,16,24);pins(45,201,24);usb(0,88,46,49);btn(22,45,ink);btn(22,155,ink)
  chip(88,89,54,44,6,'UART',true)
  block(167,43,160,137,4,'#999fa2');metal(167,43,160,137)
  label('ESP32',203,107,24,'#525861');label('Wi-Fi + BT',212,134,12,'#525861')
  rect(327,45,73,130,'#20232a')
  for(let y=55;y<165;y+=24)path([[327,y],[382,y],[382,y+12],[344,y+12],[344,y+24]],gold,4)
  break
 case 3:
  cap(52,108,35);cap(347,111,35);chip(100,58,90,54,5,u.code)
  block(99,143,96,42,8,'#2786c4');dot(173,164,14,gold);rect(163,162,20,4,'#533d21')
  block(206,62,94,95,9,'#303436');dot(253,109,43,'#141819')
  for(let i=0;i<7;i++){c.beginPath();c.arc(253,109,12+i*4,0,6.29);c.strokeStyle='#c67730';c.lineWidth=2;c.stroke()}
  label('IN +',33,32,15);label('OUT +',309,32,15)
  break
 case 4:
  pins(93,190,14,16);chip(110,59,101,94,12,u.code,true)
  label('GY-521',140,40,17)
  path([[280,57],[280,133],[353,133]],white,3)
  path([[271,72],[280,57],[289,72]],white,3)
  path([[338,124],[353,133],[338,142]],white,3)
  dot(280,133,7,white);dot(280,133,4,'#14715c');label('Y',258,57,17);label('X',355,157,17)
  break
 case 5:
  for(let i=0;i<4;i++){
   const x=32+i*86
   terminal(x,17,2,'#18846a')
   block(x-3,63,74,88,14,'#0562a4');rect(x,69,68,74,'#127bc3')
   label('RELAY',x+9,102,15);label('05V DC',x+10,121,12)
   chip(x+13,172,35,21,2,'',false)
  }
  break
 case 6:
  pins(54,17,9);pins(233,17,9);pins(54,197,9);pins(233,197,9)
  chip(131,65,139,94,13,u.code,true);cap(63,114,20);cap(338,114,20)
  label('A1  A2',52,51);label('B1  B2',298,51)
  break
 case 7:
  pins(46,18,23);pins(46,199,23);usb(0,85);chip(143,63,97,97,12,u.code,true)
  btn(79,49);metal(70,113,45,23);terminal(286,63,2,'#1c2328');pins(293,139,6)
  label('SWD',303,168);label('BOOT',284,54)
  break
 case 8:
  for(let i=0;i<6;i++){
   const x=29+i*59
   block(x,30,43,56,8);dot(x+21.5,44,11,'#414353');dot(x+21.5,69,11,'#6f3880')
   dot(x+19,67,4,'#be9ade');label('S'+(i+1),x+13,103)
  }
  chip(58,134,109,41,7,'LM339');chip(232,134,109,41,7,'LM339');pins(145,203,8)
  break
 }
 const [x,y]=[[76,173],[96,117],[102,91],[66,128],[193,81],[332,146],[213,147],[248,108],[268,52]][u.i]
 smudge(c,x,y,u.i%3===1?62:40,.61,67+u.i)
}
