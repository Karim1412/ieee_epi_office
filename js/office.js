import {T,pi,V,random,tex,draw,mat,basic,place,group,mesh,box,cyl,rod,cable,ring,ball,plane,label,imagePlane,decal,mats as m,world,fixed as room,floorShadow,fade,batch,lightRig,invalidate,phoneGPU} from './studio.js';
import {handheld} from './landscape.js'
import {tambour,carton} from './bench-props.js';
import {buildCampus} from './campus.js';
import {mountTableFlag} from './table-flag.js'
import {mountPrototypes} from './prototypes.js'
import {mountLetter} from './letter-stand.js'
import {mountLeadership} from './leadership-wall.js'
import {mountBlackboard} from './blackboard.js'
import {mountBanner} from './banner.js'
import {mountCircuits} from './circuits.js';
import {makeRover} from './rovers.js';
import {makeBadis} from './badis.js';
import {makeHoodie} from './hoodie.js';
import {chapters,machines} from './stories.js';

export const hits=[],blockers=[],cars=[],bookMeshes=[],things={},swings=[];
export let door,otherDoor;
const noMat=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
export function hit(id,p,x,y,z,w,h,d){
 const ob=place(p,new T.Mesh(new T.BoxGeometry(w,h,d),noMat),x,y,z);ob.userData.id=id;hits.push(ob);return ob
}
function obstacle(x,z,w,d,a=0){blockers.push({x,z,w:w/2,d:d/2,a,c:Math.cos(a),s:Math.sin(a)})}
function brand(p,x,y,z,w){
 const t=tex('art/brand.png');let a=basic('#fff',t,{transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 return plane(p,w,w*.465,a,x,y,z)
}
export const doorStart=1.708,doorOpen=2.17;
function epiSign(p,x,y,width){
 const g=group(p,x,y,.002),h=width*.363
 box(g,width,h,.009,m.nickel,0,0,.003,.004)
 plane(g,width-.004,h-.004,basic('#fff'),0,0,.008)
 imagePlane(g,width*.864,width*.864*125/402,'art/epi.png',0,0,.009)
 for(const i of [-1,1])for(const j of [-1,1])ball(g,i*width*.462,j*h*.399,.011,width*.009,width*.009,.003,m.steel,8)
}
function entrance(){
 // The outer pair of leaves frame the visitor's path. The left leaf swings on the hinge.
 const navy=mat('#163962',{roughness:.43,map:m.blue.map})
 for(let s of [-1,1]){
 box(room,2.12,3.2,.14,m.ivory,2.31*s,1.6,3.28)
 box(room,.12,2.67,.21,m.blackwood,1.24*s,1.33,3.28,.012)
 box(room,.03,2.66,.22,m.brass,1.178*s,1.33,3.28)
 }
 box(room,2.56,.58,.14,m.ivory,0,2.92,3.28);box(room,2.56,.115,.21,m.blackwood,0,2.615,3.28)
 box(room,2.4,.017,.2,m.steel,0,.01,3.28)
 box(room,6.76,3,.1,m.ivory,0,1.5,5.5)
 box(room,6.5,.1,.06,m.darkOak,0,.05,5.4)
 // The Educational Group plaque stays on the fixed corridor wall, opposite the doors.
 const outer=group(room,0,1.55,5.42,pi)
 epiSign(outer,0,0,1.55)
 for(let s of [-1,1]){
 const side=group(world,s*1.163,0,3.28,s<0?doorStart:-2.18);
 const a=group(side,-s*.577,1.29,0)
 box(a,1.157,2.53,.071,navy,0,0,0,.009)
 for(let j of [-1,1]){
 const panel=group(a,0,0,.037*j,j===1?0:pi);
 const leftOutside=s<0&&j===1
 brand(panel,leftOutside?.318:0,.315,.001,leftOutside?.459:.908)
 box(panel,.079,.285,.028,m.nickel,-s*j*.465,-.265,.012,.012)
 ball(panel,-s*j*.466,-.351,.03,.01,.014,.004,m.black)
 cyl(panel,.029,.09,m.steel,-s*j*.465,-.238,.056).rotation.x=pi/2
 box(panel,.215,.034,.045,m.steel,-s*j*.38,-.238,.106,.014)
 }
 for(let y of [.22,1.21,2.25])cyl(side,.018,.16,m.brass,0,y,0)
 if(s<0){door=side;hit('door',a,0,0,0,1.18,2.55,.13)}
 else {otherDoor=side;hit('door',a,0,0,0,1.18,2.55,.13)}
 }
}
function interior(){
 box(room,6.7,.09,8.5,m.floor,0,-.046,1.39)
 const ceiling=box(room,6.9,.12,8.6,m.ivory,0,3.11,1.38);ceiling.castShadow=false
 box(room,6.9,3.16,.12,m.blue,0,1.54,-2.63);box(room,.12,3.16,8.4,m.ivory,-3.36,1.54,1.43)
 // A solid return behind both papers, then a window over the workbench.
 const left=-.282,right=2.936,mid=(left+right)/2,span=right-left
 for(const [a,b] of [[-2.675,left],[right,5.57]])box(room,.12,3.17,b-a,m.ivory,3.36,1.55,(a+b)/2)
 box(room,.12,.88,span,m.ivory,3.36,.44,mid)
 box(room,.12,.41,span,m.ivory,3.36,2.865,mid)
 for(let s of [-1,1]){box(room,.048,.105,8.15,m.darkOak,s*3.285,.054,1.45)
 let k=group(room,s*3.28,.008,1.45,-s*pi/2)
 fade(k,0,0,.18,8.15,.36,.47,-pi/2,'edge')
 }
 box(room,6.56,.105,.048,m.darkOak,0,.053,-2.535);
 fade(room,0,.007,-2.315,6.6,.43,.48,-pi/2,'edge')
 fade(room,0,2.83,-2.556,6.62,.46,.42,0,'edge')
 for(let x of [-3.28,3.28]){let b=fade(room,x+Math.sign(-x)*.2,1.55,-2.555,3.06,.4,.38,0,'edge');b.rotation.z=x<0?pi/2:-pi/2}
 for(let z of [-1.12,1.48,4.27]){
 box(room,1.76,.046,.19,m.porcelain,0,2.9,z,.012)
 box(room,1.72,.011,.175,m.warm,0,2.875,z)
 for(let x of [-.76,.76])cyl(room,.006,.17,m.nickel,x,2.98,z)}
 // The wide central pane keeps the school's sign clear of the mullions.
 const win=group(room,3.275,0,mid,-pi/2),end=span/2
 for(const x of [-end,-end+.342,end-.342,end]){
  box(win,.049,1.84,.113,m.porcelain,x,1.765,0,.005)
  box(win,.011,1.78,.068,m.steel,x+.029,1.765,0)
 }
 for(let y of [.898,2.655])box(win,span+.074,.065,.164,m.porcelain,0,y,0)
 box(win,span+.135,.06,.29,m.oak,0,.865,.059,.013)
 for(let j=0;j<7;j++)box(win,span+.03,.008,.046,m.darkOak,0,2.682-j*.033,.117).rotation.x=-.42
 for(const x of [-end+.165,0,end-.165])rod(win,[x,2.477,.136],[x,2.69,.136],.003,'#ded4c9')
 for(const s of [-1,1]){
  const x=s*(end-.342)
  box(win,.031,.104,.031,m.steel,x,1.662,.059,.008)
  box(win,.083,.018,.024,m.nickel,x+s*.027,1.68,.093,.008)
 }
 for(let i=0;i<7;i++)box(win,span-.08,.029,.035,shadeOnly,0,1.02+i*.124,-.095)
 hit('campus',win,0,1.677,-.087,span-.055,1.485,.014)
 buildCampus(room,tex('photos/epi-campus.webp'),palm)
 entrance();
}
const shadeOnly=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
// Narrow, arching fronds frame the photograph without crossing the entrance.
const fronds=basic('#fff',null,{side:T.DoubleSide,vertexColors:true})
function palm(parent,x,z,h){
 const q=group(parent,x,h,z),height=h
 cyl(q,.069,height,'#896849',0,-height/2,0,.102,10).castShadow=false
 for(let y=.04;y<height;y+=.09){
  const r=.075+.033*y/height
  if(!handheld||Math.round((y-.04)/.09)%2===0)cyl(q,r,.046,'#70583b',0,-y,0,r-.007,10).castShadow=false
 }
 floorShadow(parent,x,z,1.08,.78,.48,.007)
 for(let j=0;j<14;j++){
  const g=group(q,0,0,0,pi*2*j/14),lift=random(),length=.7+.37*random(),arch=.35+lift*.88
  const vertices=[],indices=[],colors=[],color=new T.Color([0x638641,0x486832,0x75934e,0x395928][j%4])
  const at=t=>arch*t*2.3-(arch+.49)*t*t*1.68
  for(let k=0;k<28;k++){
   const u=(k+1)/29,y=at(u),bend=at(u+.05)-y
   for(const s of [-1,1]){
    const w=(.19+.05*random())*Math.sin(pi*Math.sqrt(u)),i=vertices.length/3
    const droop=.051+.104*random(),l=length*u
    if(handheld&&k%2)continue
    vertices.push(0,y,l, .011*s,y+bend,l+.05, s*w*.67,y+bend-.016,l+.107, s*w,y+bend-droop,l+.19)
    indices.push(i,i+1,i+2,i,i+2,i+3)
    for(const b of [.68,1.18,.96,.76]){
     const c=b*(.84+lift*.21+u*.33)
     colors.push(color.r*c,color.g*c,color.b*c)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  mesh(g,geo,fronds,0,0,0,false)
 }
}
function potted(p,x,y,z,h){
 let q=group(p,x,y,z);q.scale.setScalar(h);cyl(q,.142,.254,m.porcelain,0,.127,0,.106)
 cyl(q,.141,.016,'#56402d',0,.251,0)
 for(let i=0;i<8;i++){let g=group(q,0,.24,0,i*2.4),a=.1+random()*.16,b=.32+random()*.43;
 rod(g,[0,0,0],[a,b,0],.005,m.green)
 for(let j=1;j<=6;j++){let u=j/6,f=group(g,a*u,b*u,0,j*2.4);
 let leaf=ball(f,.077,0,.01,.122,.019,.053,[m.leaf,m.green,m.leaf2][i%3],8);leaf.rotation.z=random()*.95-.43;leaf.rotation.x=random()}
 }}
function vine(p,x,y,z,len){
 for(let j=0;j<3;j++){
 let prev=[x,y,z],l=len*(.6+.4*random())
 for(let t=0;t<l;t+=.075){
 let a=x+.054*Math.sin(7*t+j)+.056*j,b=y-t,c=z+.04*Math.cos(j+9*t)
 rod(p,prev,[a,b,c],.003,m.green,5);prev=[a,b,c];
 let f=group(p,a,b,c,random()*pi),s=random()*.48+.6;
 let L=ball(f,.027,-.018,0,.046*s,.072*s,.013,[m.leaf,m.green,m.leaf2][~~(random()*3)],8);L.rotation.z=1.1*random();L.rotation.x=.5
 }}}


const img=(key)=>'photos/'+(key==='wall'||key==='outstanding'||key==='cis'||key==='nexus'?'':'thumb/')+key+'.webp'
function framed(p,id,url,x,y,z,w,h,border=m.blackwood,trim=.022,coords=null,stand=false){
 const g=group(p,x,y,z);if(stand)g.rotation.x=-.085;
 const matting=.012
 box(g,w+.014,h+.014,.022,'#efe5d6',0,0,0)
 for(let i of [-1,1]){
 box(g,w+2*trim+matting,trim,.042,border,0,(h+trim+matting)*.5*i,.006,.004)
 box(g,trim,h+matting,.042,border,(w+trim+matting)*i*.5,0,.006,.004)
 }
 imagePlane(g,w,h,url,0,0,.0125,coords);
 hit(id,g,0,0,.008,w+.034,h+.034,.043)
 if(!stand){let s=fade(g,0,-.022,-.023,w*1.35,h*1.4,.75,0);s.renderOrder=1}
 return g
}
// Match the two winners' boards to the span of the CISTAC team portrait.
// The original uncropped images are also available in the award viewer.
function cistacDisplay(wall){
 const rail=group(wall,-1.79,1.425,.008)
 const dark=mat('#121d2a',{roughness:.54})
 box(rail,1.69,.599,.056,m.blackwood,0,0,-.019,.01)
 box(rail,1.659,.565,.014,dark,0,0,.008,.004)
 for(const side of [-1,1]){
  box(rail,1.672,.008,.013,m.brass,0,side*.288,.012,.002)
  box(rail,.008,.579,.013,m.brass,.832*side,0,.012,.002)
 }
 const plates=[
  ['cistac1','WINNER',m.gold,[.04,.075,.955,.08,.944,.94,.032,.917]],
  ['cistac2','SECOND PLACE',m.nickel,[.018,.087,.928,.013,.993,.866,.02,.962]]
 ]
 for(const [i,[key,title,edge,uv]] of plates.entries()){
  const x=(i-.5)*.828
  const frame=framed(rail,key,img(key),x,.045,.026,.751,.386,edge,.022,uv)
  // Fine polished inner edge and the curved hood of a picture light.
  for(const s of [-1,1]){
   box(frame,.77,.006,.006,m.brass,0,s*.2,.029,.001)
   box(frame,.006,.405,.006,m.brass,s*.382,0,.029,.001)
   rod(rail,[x+s*.203,.293,.015],[x+s*.203,.292,.096],.006,m.brass)
  }
  box(rail,.619,.021,.042,m.brass,x,.294,.096,.006)
  box(rail,.594,.006,.03,m.warm,x,.282,.097,.001)
  fade(frame,0,.155,.033,.807,.19,.135,0,'spot','#fff4c8')
  const plate=group(rail,x,-.224,.026)
  box(plate,.542,.076,.017,edge,0,0,0,.005)
  const engraving=draw(950,128,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,w,h)
   const metal=i?['#9baaba','#f3f8fd','#cad5de','#99aaba']:['#cf9749','#ffefad','#f7ca74','#d2933f']
   metal.forEach((v,k)=>a.addColorStop(k/3,v))
   c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle='#453723';c.lineWidth=2;c.strokeRect(8,8,w-16,h-16)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#161d2b'
   c.font='bold 76px Georgia, serif';c.letterSpacing='5px';c.fillText(title,w/2+2,h/2+5,w-160)
  })
  plane(plate,.531,.071,basic('#fff',engraving),0,0,.0095)
  for(const s of [-1,1])ball(plate,s*.245,0,.011,.005,.005,.003,m.blackwood,8)
  hit(key,rail,x,-.224,.032,.65,.103,.043)
 }
}
function gallery(){
 let wall=group(room,.24,0,-2.522)
 framed(wall,'wall',img('wall'),0,1.9,0,1.73,1.30,m.blackwood,.042)
 // Dedicated picture light and brass inner lip on the CISTAC group portrait.
 const portrait=framed(wall,'cistac-team','photos/cistac-team.webp',-1.79,2.189,.005,1.614,.802,m.blackwood,.038)
 for(const s of [-1,1]){
  box(portrait,1.65,.013,.009,m.gold,0,s*.411,.028,.002)
  box(portrait,.013,.828,.009,m.gold,s*.816,0,.028,.002)
  rod(portrait,[.32*s,.484,-.01],[.32*s,.504,.115],.009,m.brass)
 }
 box(portrait,.864,.038,.059,m.brass,0,.5,.114,.013)
 box(portrait,.82,.008,.043,m.warm,0,.48,.114,.003)
 fade(portrait,0,.325,.024,1.58,.35,.15,0,'spot','#ffe7b5')
 cistacDisplay(wall)
 // A short photo ledge keeps all three snapshots under the full-width display.
 const prints=group(wall,-1.79,.967,.01)
 box(prints,1.31,.04,.137,m.blackwood,0,-.194,.014,.006)
 box(prints,1.308,.007,.009,m.brass,0,-.19,.083,.002)
 framed(wall,'challenge',img('challenge'),-1.349,.958,.019,.228,.304,m.blackwood,.014)
 const prizes=framed(wall,'cistac-prizes','photos/cistac-prizes.webp',-1.79,.961,.021,.395,.395*472/601,m.brass,.014)
 for(const s of [-1,1])box(prizes,.4,.004,.006,m.gold,0,s*.162,.025)
 framed(wall,'winners',img('winners'),-2.231,.958,.019,.228,.304,m.blackwood,.014)
 // Match the aspect of each source. The full WIE ACT group belongs in the wide frame.
 framed(wall,'wie','photos/wie.webp',1.835,2.113,0,1.634,1.634*350/750,m.blackwood,.036)
 for(const [i,id] of ['ieee-day','stadium','team'].entries()){
 const src=i===1?'photos/team-005.jpg':i===2?'photos/team-000.jpg':'photos/ieee-day.webp'
 framed(wall,id,src,1.835+(i-1)*.578,1.414,.001,.521,i===0?.521*487/868:.348,m.blackwood,.017)
 }
 cable(wall,[[-.85,1.12,.078],[0,1.035,.078],[.85,1.12,.078]],.004,m.blackwood)
 for(let i=0;i<5;i++){
 let x=-.715+i*.356,y=1.03+x*x*.12;
 let q=group(wall,x,y-.076,.085);q.rotation.z=(random()-.5)*.28;
 box(q,.207,.21,.005,'#f9f8ed',0,0,0)
 imagePlane(q,.188,.16,img(['17','04','07','22','20'][i]),0,.014,.0034)
 box(q,.022,.046,.018,m.oak,0,.085,.007,.002)
 hit('memory'+i,q,0,0,0,.215,.22,.035)
 }
 potted(room,2.83,0,-2.12,1.65);obstacle(2.83,-2.12,.44,.44);floorShadow(room,2.83,-2.12,1,.8)
}
function panda(p,x,y,z){
 let g=group(p,x,y,z);g.scale.setScalar(1.35)
 ball(g,0,.101,0,.092,.107,.083,m.shadow)
 ball(g,0,.239,.02,.12,.107,.094,m.porcelain)
 for(let s of [-1,1]){
 ball(g,s*.088,.317,.002,.042,.046,.035,m.rubber)
 ball(g,s*.049,.241,.098,.031,.037,.013,m.rubber).rotation.z=s*.61
 ball(g,s*.045,.243,.109,.012,.015,.007,m.shadow)
 ball(g,s*.045+.004,.249,.116,.004,.004,.002,m.white)
 ball(g,s*.091,.114,.014,.034,.08,.04,m.shadow).rotation.z=s*.4
 ball(g,s*.059,.044,.079,.048,.044,.069,m.rubber)
 }
 ball(g,0,.21,.097,.039,.034,.03,m.white)
 ball(g,0,.226,.126,.016,.009,.006,m.black)
 brand(g,0,.122,.085,.102)
 hit('panda',g,0,.175,0,.265,.36,.24)
}
function cabinet(){
 let p=group(room,-2.687,0,-.45,1.114),W=2.24
 obstacle(-2.687,-.45,W,.5,1.114);
 // Three illuminated shelves of awards.
 box(p,W,2.231,.055,m.darkOak,0,1.116,-.21)
 for(let side of [-1,1])box(p,.058,2.242,.455,m.oak,side*1.1,1.121,.002,.006)
 for(let y of [.124,.688,1.388,2.205]){
 box(p,W,.058,.469,m.oak,0,y,.002,.007)
 if(y>.8){
 box(p,2.1,.016,.022,m.warm,0,y-.036,.142)
 fade(p,0,y-.338,-.174,2.165,.623,.58,0,'edge','#ffbb5b')
 }
 if(y<2.2)fade(p,0,y+.03,.001,2.17,.393,.67,-pi/2,'edge')
 }
 floorShadow(p,0,.14,3.7,1.1,.745)
 framed(p,'outstanding',img('outstanding'),-.522,1.778,.084,.955,.655,m.gold,.025,[.09,.08,.677,.101,.612,.77,.081,.742],true)
 // Use the inside corners of the photographed certificate on the 3D print.
 // The viewer keeps the original, including its frame.
 const eventAward=framed(p,'best-technical-event','photos/best-technical-event.webp',.508,1.776,.097,.922,.648,m.brass,.026,
   [.026,.102,.898,.071,.964,.859,.07,.957],true)
 box(eventAward,.992,.02,.145,m.blackwood,0,-.349,-.025,.006)
 for(let x of [-.522,.508])floorShadow(p,x,.08,1.12,.35,.74,1.422)
 const crystal=group(p,.735,.719,.078,-.02)
 crystal.scale.setScalar(1.086)
 box(crystal,.562,.062,.19,m.black,0,.034,.025,.013)
 box(crystal,.522,.011,.165,m.steel,0,.071,.025)
 box(crystal,.46,.388,.051,mat('#e0faff',{transparent:true,opacity:.53,roughness:.1,metalness:.24,envMapIntensity:.75}),.013,.275,.023,.012)
 imagePlane(crystal,.373,.35,img('outstanding'),.053,.273,.055,[.706,.4,.971,.398,.951,.82,.701,.851])
 box(crystal,.089,.477,.077,m.navy,-.195,.305,.016,.009)
 imagePlane(crystal,.084,.472,img('outstanding'),-.195,.305,.056,[.641,.31,.694,.308,.686,.895,.63,.9])
 for(let x of [-.24,.24])box(crystal,.009,.39,.045,m.steel,x,.273,.025)
 hit('outstanding',crystal,0,.274,0,.58,.55,.2)
 framed(p,'nexus',img('nexus'),-.713,.997,.083,.665,.504,m.blackwood,.016,[.107,.286,.875,.38,.786,.774,.036,.666],true);
 framed(p,'cis',img('cis'),.035,.997,.075,.664,.504,m.blackwood,.015,[.145,.052,.778,.035,.827,.838,.143,.87],true)
 // The Sumo plaque stands in the former book space, left of the ambassador award.
 const sumo=framed(p,'sumo-prize','art/sumo.webp',-.655,.407,.115,.59,.433,m.blackwood,.016,
   [.05,.056,.95,.156,.974,.956,.102,.975],true)
 box(p,.682,.019,.16,m.blackwood,-.655,.17,.112,.004)
 for(const side of [-1,1]){
  box(p,.068,.008,.134,m.darkOak,-.655+side*.266,.157,.112,.002)
  box(sumo,.606,.004,.005,m.brass,0,side*.221,.027)
  box(sumo,.004,.443,.005,m.brass,side*.300,0,.027)
 }
 floorShadow(p,-.655,.093,.9,.325,.7,.158)
 // The original is a sideways portrait JPEG. Map the four paper corners
 // in reading order, leaving the source file and the handwriting intact.
 const certificate=framed(p,'ambassador','photos/ambassador.jpg',.098,.407,.115,.622,.433,m.navy,.016,
   [.905,.101,.884,.905,.124,.924,.126,.08],true)
 for(const s of [-1,1]){
  box(certificate,.638,.004,.005,m.brass,0,s*.221,.027)
  box(certificate,.004,.443,.005,m.brass,s*.316,0,.027)
 }
 box(p,.702,.024,.16,m.blackwood,.098,.168,.112,.005)
 floorShadow(p,.098,.093,.942,.325,.7,.158)
 box(p,1.98,.009,.015,m.warm,0,.65,.13)
 panda(p,.716,.156,.056)
 vine(p,-1.067,2.244,.28,1.51);vine(p,.935,2.244,.283,1.34);vine(p,.85,2.246,.269,.4)
 for(let x of [-.79,.65])potted(p,x,2.235,0,.414)
}
function album(){
 let p=group(room,-1.694,0,1.338,.55)
 obstacle(-1.694,1.338,1.036,.58,.55)
 box(p,.675,.046,.506,m.darkOak,0,.03,0,.012);
 box(p,.51,.577,.297,m.oak,0,.333,0,.01);floorShadow(p,0,0,1.34,.84,.7)
 let g=group(p,0,.749,0);g.rotation.x=-.823;
 box(g,1.026,.713,.051,m.oak,0,0,0,.018);
 box(g,1,.036,.154,m.darkOak,0,-.331,.055,.008)
 for(const s of [-1,1]){
 let k=group(g,.221*s,.012,.056,.09*s);
 box(k,.451,.594,.029,m.navy,0,0,0,.01);
 box(k,.435,.564,.048,'#ddc8a4',0,0,.029,.009)
 box(k,.429,.56,.004,'#fff4d7',0,0,.054,.002);
 for(let j=0;j<2;j++){
 let photo=group(k,0,.13-j*.259,.057);photo.rotation.z=.034*(s+(j?1:-1));
 const [key,aspect,top]=(s<0?[['56',4/3,.135],['57',4/3,.075]]:[['70',16/9,0],['69',4/3,.158]])[j]
 const width=.36,height=Math.min(.226,width/aspect),bottom=top+height*aspect/width
 box(photo,width+.014,height+.016,.003,m.porcelain);
 imagePlane(photo,width,height,img(key),0,0,.003,[0,top,1,top,1,bottom,0,bottom]);
 for(let u of [-1,1])for(let v of [-1,1])box(photo,.039,.014,.002,m.blackwood,width*.48*u,height*.467*v,.005).rotation.z=-u*v*.7
 }}
 hit('album',g,0,0,.072,.987,.662,.094)
}


function chair(x,z,a,withHoodie=false){
 const p=group(room,x,0,z,a);
 const steel=m.black
 box(p,.476,.079,.464,m.cloth,0,.423,-.204,.036)
 box(p,.446,.034,.418,steel,0,.375,-.21,.012)
 box(p,.466,withHoodie?.393:.506,.064,m.cloth,0,withHoodie?.723:.79,0,.032)
 for(let side of [-1,1]){
 let x=.192*side;
 rod(p,[x,.034,-.014],[x,.73,-.016],.013,steel,12)
 for(let s of [-1,1]){
 let z=-.218+s*.219;
 rod(p,[x*1.095,.013,z],[x,.397,z-.033*s],.015,steel,12)
 cyl(p,.017,.026,m.shadow,x*1.095,.015,z);
 floorShadow(p,x*1.095,z,.117,.101,.62)
 }}
 floorShadow(p,0,-.219,.91,.95,.35)
 if(withHoodie){const hoodie=makeHoodie(T,tex('art/hoodie.webp'),handheld);p.add(hoodie);hit('hoodie',p,0,.642,-.031,.674,.807,.272);things.hoodie=hoodie}
 else hit('seat',p,0,.77,0,.47,.55,.105)
 let c=p.localToWorld(V(0,0,-.18));obstacle(c.x,c.z,.49,.52,a)
}
function cloth(p,x,y,z,w,h,material,freq=5,depth=.025){
 let geo=new T.PlaneGeometry(w,h,handheld?(freq>4?40:18):72,handheld?12:28),pos=geo.attributes.position;for(let i=0;i<pos.count;i++){
 let u=.5+pos.getX(i)/w,v=.5-pos.getY(i)/h;
 let wave=Math.sin((u*freq+.12*v)*2*pi)*.56+Math.cos((u*freq*1.73-.18*v)*2*pi)*.36+Math.sin(u*3*pi-v)*.32
 pos.setZ(i,wave*depth*(.23+v*.77));pos.setY(i,pos.getY(i)+depth*.66*v*(Math.cos(2*pi*u)+.33*wave))
 }
 geo.computeVertexNormals();return mesh(p,geo,material,x,y,z)
}
function tunisia(p,x,z){
 cyl(p,.061,.016,m.steel,x,.816,z);cyl(p,.029,.02,m.steel,x,.831,z,.043)
 cyl(p,.0055,.49,m.brass,x,1.083,z)
 ball(p,x,1.336,z,.012,.016,.012,m.gold)
 let flagTex=draw(660,440,(c,w,h)=>{c.fillStyle='#eb1435';c.fillRect(0,0,w,h)
 let circ=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
 circ(330,220,110,'white');circ(330,220,83,'#eb1435');circ(353,220,68,'white')
 c.beginPath();for(let i=0;i<10;i++){let d=i%2?21:51,a=pi+i*pi/5;c.lineTo(362+d*Math.cos(a),220+d*Math.sin(a))}c.closePath();c.fillStyle='#eb1435';c.fill()})
 let g=group(p,x,1.205,z,.28);g.rotation.z=-.24
 cloth(g,.127,0,0,.26,.174,mat('white',{map:flagTex,side:T.DoubleSide,roughness:.65}),1.2,.036)
 hit('tunisia',p,x+.094,1.065,z,.3,.503,.148)
}
function flag(p){
 let t=tex('art/brand.png');
 let flagTex=draw(1024,549,(c,w,h)=>{c.fillStyle='#173d90';c.fillRect(0,0,w,h);c.strokeStyle='#efede1';c.lineWidth=11;c.strokeRect(6,6,w-12,h-12)
 c.strokeStyle='#ffffff88';c.setLineDash([3,5]);c.lineWidth=1.5;c.strokeRect(22,22,w-44,h-44)})
 const print=()=>{let c=flagTex.image.getContext('2d');c.globalCompositeOperation='screen';c.drawImage(t.image,65,69,894,416);flagTex.needsUpdate=true;invalidate()}
 if(t.image?.width)print();else{let interval=setInterval(()=>{if(t.image?.width){print();clearInterval(interval)}},50);setTimeout(()=>clearInterval(interval),30000)}
 let material=mat('white',{map:flagTex,side:T.DoubleSide,emissive:'#071329',roughness:.8});
 cloth(p,.1,.5,.691,1.29,.623,material,6.3,.036);
 box(p,1.294,.009,.214,m.navy,.099,.809,.581,.004)
 hit('flag',p,.1,.49,.68,1.313,.64,.081)
}
function bookTexture(id,color,txt){
 return draw(420,564,(g,w,h)=>{
 g.fillStyle=color;g.fillRect(0,0,w,h)
 g.strokeStyle='#ffffff70';g.lineWidth=2;g.strokeRect(16,16,w-32,h-32);g.fillStyle='#ffffff';g.font='bold 28px Arial';g.fillText('IEEE   /   EPI',38,78)
 g.lineWidth=3;g.strokeStyle='#ffffffb0';g.beginPath();g.moveTo(35,110);g.lineTo(w-35,110);g.stroke()
 g.save();g.beginPath();g.rect(19,122,w-38,236);g.clip()
 for(let i=0;i<13;i++){g.save();g.translate(212,254);g.rotate(i*.136+id.length*.38);
 g.beginPath();g.ellipse(0,0,154-i*2,49+i*3,0,0,2*pi);g.stroke();g.restore()}g.restore()
 g.font='bold 132px Arial';g.fillText(id,34,482,351);
 g.font='20px Arial';g.fillText(txt,38,522,337);
 })
}
function books(p){
 const g=group(p,.638,.805,.18,-.115)
 for(let [i,id] of Object.keys(chapters).entries()){
 const spec=chapters[id],b=group(g,(i-2)*.22,.014,(i%2)*.019,(i-2)*-.049);
 let color=spec.color,a=mat(color,{roughness:.56})
 box(b,.193,.029,.269,'#f3eacb',.005,.008,0,.004)
 for(let s of [-1,1])box(b,.209,.005,.279,a,0,.008+s*.017,0,.002);
 box(b,.012,.039,.28,a,-.099,.008,0,.005)
 floorShadow(b,0,0,.346,.392,.7,-.014);let cover=bookTexture(id,color,spec.name)
 let panel=plane(b,.208,.275,basic('white',cover),0,.028,0,-pi/2)
 plane(b,.105,.025,label(id,{aspect:4}),0,.009,.141)
 hit(id,b,0,.019,0,.218,.066,.293)
 bookMeshes.push({id,b,cover,color})
 }
}
function laptopSticker(p,x,y,width,angle,blue=true){
 const badge=group(p,x,y,0);badge.rotation.z=angle
 const h=width*.51
 box(badge,width,h,.0008,m.porcelain,0,0,0,.00035)
 plane(badge,width*.97,h*.94,basic(blue?'#075586':'#142841'),0,0,.00048)
 brand(badge,0,0,.00058,width*.888)
}
function laptopScreen(s){
 // Use the same five marks on the physical display and in the interactive launcher.
 const panel=group(s,0,.127,.0075)
 const screen=draw(1100,633,(ctx,w,h)=>{
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#061734');bg.addColorStop(.68,'#0e568e');bg.addColorStop(1,'#31a8bd')
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.lineWidth=2;ctx.strokeStyle='#70d2fe58'
  for(let j=0;j<22;j++){ctx.beginPath();ctx.ellipse(943,603,275+j*29,163+j*10,-.67,0,Math.PI*2);ctx.stroke()}
  ctx.fillStyle='white';ctx.font='bold 50px Arial';ctx.fillText('Chapter events',55,265)
  ctx.font='bold 27px Arial';ctx.fillText('2026',948,259)
  ctx.textAlign='center'
  Object.keys(chapters).forEach((id,i)=>{let x=150+200*i
   ctx.beginPath();ctx.roundRect(x-92,323,184,121,18);ctx.fillStyle='#fff';ctx.fill()
   ctx.fillStyle='#fff';ctx.font='bold 30px Arial';ctx.fillText(id,x,495)
  })
 })
 plane(panel,.411,.235,basic('white',screen),0,0,0)
 brand(panel,-.143,.074,.00035,.082)
 const ratios=[620/228,620/204,620/230,462/275,359/275]
 Object.values(chapters).forEach((ch,i)=>{
  const aspect=ratios[i],w=Math.min(.058,.035*aspect)
  imagePlane(panel,w,w/aspect,ch.logo,(i-2)*.07472,-.025,.0004)
 })
}
function laptop(p){
 let g=group(p,-.596,.819,.073,.24)
 box(g,.436,.015,.295,m.nickel,0,0,0,.007)
 box(g,.129,.002,.079,'#97999e',0,.009,.092,.003)
 const keyboard=group(g);keyboard.userData.zone='keyboard'
 for(let i=0;i<6;i++)for(let j=0;j<14;j++)box(keyboard,.024,.005,.018,m.dark,(j-6.5)*.027,.011,i*.024-.114)
 floorShadow(g,0,0,.724,.45,.76,-.014);let s=group(g,0,.01,-.149);s.rotation.x=-.19
 box(s,.436,.264,.014,m.black,0,.127,0,.007)
 laptopScreen(s)
 const wrist=group(g,0,.0081,0);wrist.rotation.x=-pi/2
 laptopSticker(wrist,-.137,-.089,.122,.087)
 const vinyl=group(wrist,.141,-.09,.0003);vinyl.rotation.z=-.105
 plane(vinyl,.115,.043,label('IEEE EPI SB',{aspect:2.7,bg:'#07528f',fg:'#fff',font:'bold 54px Arial',pad:17}),0,0,.0002)
 const lid=group(s,0,.127,-.0075,pi)
 laptopSticker(lid,-.071,.017,.242,.1,false)
 const mini=group(lid,.11,-.069,0);mini.rotation.z=-.14
 plane(mini,.169,.048,label('IEEE EPI SB',{aspect:3.52,bg:'#0866a1',fg:'white',font:'bold 72px Arial',pad:18}),0,0,.0007)
 ball(s,0,.253,.009,.002,.002,.001,m.steel)
 hit('laptop',g,0,.122,-.04,.439,.264,.355)
}
function officeTable(){
 let p=group(room,.255,0,-.48)
 box(p,2.497,.071,1.313,m.oak,0,.767,0,.014)
 obstacle(.255,-.48,2.5,1.33);floorShadow(p,0,0,3.67,2.64,.67)
 for(let side of [-1,1]){
 for(let s of [-1,1]){
 box(p,.05,.753,.05,m.black,side*1.13,.37,.544*s,.006)
 floorShadow(p,side*1.13,.544*s,.23,.228,.75)}
 box(p,2.298,.057,.033,m.black,0,.689,.544*side)
 box(p,.047,.05,1.09,m.black,1.13*side,.689,0)}
 chair(-.736,.562,.326,true);chair(-.988,-.32,-pi*.46);chair(2.04,-.48,pi*.52)
 for(let i=-1;i<=1;i++)chair(.318+i*.74,-1.576,pi+.08*i);
 const flagX=-.633,flagZ=-.424
 tunisia(p,flagX,flagZ);flag(p);laptop(p);books(p);mountLetter(p,hit);mountTableFlag(p,hit)
 box(p,.273,.022,.217,m.navy,.634,.822,-.358,.003)
 box(p,.265,.019,.2,'#f6eee3',.638,.828,-.36,.004)
 rod(p,[.567,.85,-.327],[.665,.85,-.409],.006,m.gold)
 let mug=group(p,-.96,.805,-.32)
 floorShadow(mug,0,0,.22,.22,.86,.001);floorShadow(p,flagX,flagZ,.216,.213,.86,.806)
 cyl(mug,.052,.109,m.porcelain,0,.054,0,.044);cyl(mug,.046,.002,m.blackwood,0,.109,0)
 ring(mug,.046,.053,0,.03,.008,m.porcelain);
 brand(mug,0,.056,.052,.076)
 mountPrototypes(p,hit)
 hit('books',p,0,.755,0,2.46,.067,1.3)
 hit('flag',mug,0,.055,0,.14,.11,.12);hit('board',p,.634,.836,-.358,.277,.026,.22)
}
function board(){
 const paperWidth=1.072,paperHeight=.9
 function sameFrame(z){
  const frame=group(room,3.255,1.856,z,-pi*.5)
  frame.scale.x=.924
  box(frame,1.113,.942,.044,m.nickel,0,0,0,.004)
  return frame
 }
 const g=sameFrame(-1.999)
 const cards=sameFrame(-.88)
 mountCircuits(cards,paperWidth,paperHeight)
 hit('circuits',cards,0,0,.018,1.113,.942,.085)
 let paint=draw(870,720,(c,w,h)=>{
 c.fillStyle='#f9f7ed';c.fillRect(0,0,w,h);c.strokeStyle='#234067';c.fillStyle='#252e42';c.lineWidth=4;
 let text=(s,x,y,style='italic 28px serif')=>{c.font=style;c.fillText(s,x,y)};
 text('All-terrain chassis',64,89,'italic 46px serif')
 c.strokeRect(198,225,301,362)
 for(let y of [241,494])for(let x of [144,475]){
 c.strokeRect(x,y,74,84);for(let i=0;i<6;i++)c.strokeRect(x+4,y+5+i*13,67,4)}
 for(let y of [283,536]){c.beginPath();c.moveTo(218,y);c.lineTo(475,y);c.stroke()}
 c.strokeRect(254,351,180,97);text('DRIVER',288,410);
 text('4 × DC',628,229);text('PWM',628,280);text('L + R',628,325)
 c.strokeStyle='#aa3b29';c.beginPath();c.moveTo(408,391);c.lineTo(651,422);c.stroke();text('power',640,458)
 for(let [t,x,y] of [['M1',108,221],['M2',530,221],['M3',112,611],['M4',528,614]])text(t,x,y)
 })
 plane(g,paperWidth,paperHeight,mat('white',{map:paint}),0,0,.025)
 box(g,.97,.029,.095,m.steel,0,-.463,.036)
 rod(g,[0,-.432,.065],[.196,-.432,.064],.012,m.blue);hit('board',g,0,0,0,1.13,.99,.105)
}
// Realized by Karim Thabet. The lettering is drawn once on the robotics workbench.
// Its outlines stay the same on phones and computers without a downloaded font.
function engraveWorkbench(p){
 const ink=draw(512,212,(c,w,h)=>{
  const cut=document.createElement('canvas')
  cut.width=w;cut.height=h
  const pen=cut.getContext('2d')
  pen.scale(.5,.5)
  pen.fillStyle=pen.strokeStyle='#fff'
  pen.lineJoin=pen.lineCap='round'
  const stroke=(path,width)=>{pen.lineWidth=width;pen.stroke(new Path2D(path))}
  const fill=path=>pen.fill(new Path2D(path))
  pen.font='bold 76px Arial, sans-serif'
  pen.textAlign='center'
  const credit='REALIZED BY'
  const widths=Array.from(credit,ch=>pen.measureText(ch).width)
  const gap=(636-widths.reduce((a,b)=>a+b,0))/(credit.length-1)
  let x=(2*w-636)/2
  widths.forEach((width,i)=>{pen.fillText(credit[i],x+width/2,91);x+=width+gap})
  // Hand-lettered name, with a tapered pen stroke and a long return flourish.
  pen.save();pen.translate(0,8);pen.transform(1,-.018,0,1,0,11)
  // K
  stroke('M36 218 C18 187 119 118 132 143 C139 158 85 270 67 307',13)
  fill('M125 137 Q153 126 136 171 L82 298 Q66 327 57 312 Q87 239 125 137Z')
  stroke('M229 121 C196 129 130 215 94 237 C126 220 133 283 183 325 Q205 344 220 335',14)
  fill('M103 226 C137 212 155 337 238 337 C171 361 140 287 111 247Z')
  // arim
  stroke('M216 233 C195 200 156 258 163 287 C170 321 211 257 225 222 C214 251 188 336 249 254 Q258 238 264 214 Q245 250 290 229 Q264 272 269 296 Q284 307 320 243 L329 224 C319 245 296 304 315 299 Q329 298 360 250 L370 225 L347 299 C384 237 429 183 396 274 L389 297 C417 252 460 185 440 250 C417 324 448 303 479 267',16)
  pen.beginPath();pen.ellipse(341,190,10,15,.50,0,Math.PI*2);pen.fill()
  // T
  stroke('M495 175 C527 135 652 139 714 140',14)
  fill('M480 192 C501 132 645 140 747 128 C697 151 546 143 480 192Z')
  stroke('M599 148 Q569 219 544 302',20)
  fill('M615 131 C584 190 559 265 533 326 Q530 296 562 216Z')
  // habet
  stroke('M594 301 C629 216 668 132 656 161 L597 302 C622 264 677 178 653 253 C623 332 665 295 688 252',17)
  stroke('M728 237 C711 204 668 273 683 297 C693 311 732 244 737 225 C704 307 729 325 776 244',16)
  stroke('M771 252 Q798 200 827 146 C830 140 769 266 770 291 C776 324 834 252 818 229 C806 212 774 258 798 274 Q822 288 848 256',16)
  stroke('M839 267 C883 255 900 207 860 231 C836 246 824 327 883 288 Q903 273 922 237',15)
  stroke('M955 161 C906 253 877 359 987 256',18)
  fill('M876 212 Q925 191 1004 199 Q944 209 876 212Z')
  fill('M156 392 C351 327 726 321 903 347 C839 349 407 335 156 392Z')
  pen.restore()
  // The lower lip catches the light. The darker cut leaves the oak grain visible.
  pen.resetTransform()
  for(const [dx,dy,color] of [[-1,2,'#fed79b'],[.5,-.5,'#301a09'],[0,1,'#57290e']]){
   pen.globalCompositeOperation='source-in'
   pen.fillStyle=color;pen.fillRect(0,0,w,h)
   c.drawImage(cut,dx,dy)
  }
 })
 ink.name='Realized by Karim Thabet'
 const carving=mat('#ffffff',{map:ink,transparent:true,opacity:.64,roughness:.86,
  envMapIntensity:.12,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 plane(p,.142,.059,carving,-.813,.8039,.203,-pi/2)
}

function bench(){
 let p=group(room,2.936,0,-.271,-pi/2)
 box(p,1.988,.055,.635,m.oak,0,.776,0,.01)
 engraveWorkbench(p)
 obstacle(2.936,-.271,2.03,.67,-pi/2);floorShadow(p,0,0,2.53,.98,.51)
 for(let i of [-1,1])for(let j of [-1,1])box(p,.046,.777,.046,m.black,.934*i,.37,.251*j)
 box(p,.485,.582,.491,m.porcelain,.447,.299,-.011,.008)
 for(let i=0;i<3;i++){box(p,.475,.179,.025,m.white,.447,.103+i*.193,.235,.006);box(p,.112,.018,.027,m.black,.447,.145+i*.193,.26,.003)}
 let peg=draw(480,240,c=>{c.fillStyle='#897968';c.fillRect(0,0,480,240);c.fillStyle='#211c1a'
 for(let j=0;j<12;j++)for(let i=0;i<24;i++){c.beginPath();c.arc(i*20+8,j*20+8,2.5,0,6.29);c.fill()}})
 box(p,.962,.481,.037,mat('white',{map:peg}),-.068,1.077,-.27,.004)
 for(let i=0;i<11;i++){let x=-.46+i*.074,h=.048*random();rod(p,[x,1.035-h,-.22],[x,1.219,-.22],.007,m.steel);
 cyl(p,.024,.119,[m.rubber,'#c7542b',m.gold,m.blue][i%4],x,.976-h,-.22,.017,9)}
 box(p,.424,.412,.234,m.black,-.763,1.014,-.113,.016)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){box(p,.083,.072,.09,m.steel,-.915+i*.101,.867+j*.093,-.006,.006);box(p,.05,.018,.027,m.porcelain,-.915+i*.101,.874+j*.093,.037)}
 box(p,.353,.216,.182,'#d0c7b2',-.346,.922,.021,.015)
 box(p,.212,.156,.008,m.dark,-.39,.923,.116)
 let screen=draw(300,200,c=>{c.fillStyle='#0b2927';c.fillRect(0,0,300,200);c.strokeStyle='#80ebce';c.lineWidth=3;c.beginPath();for(let i=0;i<300;i++)c.lineTo(i,98+38*Math.sin(i*.061)+6*Math.sin(i*.37));c.stroke()})
 plane(p,.184,.123,basic('white',screen),-.388,.926,.121)
 for(let i=0;i<3;i++)cyl(p,.016,.028,m.black,-.227,.864+i*.055,.124).rotation.x=pi/2;
 for(let i=0;i<4;i++){
 let q=group(p,-.068+.194*(i%2),.815,i<2?.16:-.046,(random()-.5)*.5)
 box(q,.142,.009,.127,m.leaf2);for(let j=0;j<5;j++)box(q,.013,.027,.051,m.dark,-.055+.026*j,.015,0)
 cable(q,[[-.03,.025,0],[.04,.107,.005],[.071,.036,.07],[.105,.004,.046]],.0036,i%2?m.rubber:'#dc4737')}
 hit('bench',p,-.354,1.026,-.001,1.274,.489,.562)
 cyl(p,.118,.027,m.black,.854,.824,-.154)
 for(let i of [0,.034]){
 rod(p,[.85+i,.832,-.14],[.93+i,1.369,-.211],.008,m.black)
 rod(p,[.93+i,1.369,-.211],[.512+i,1.59,.01],.008,m.black)}
 let lamp=group(p,.511,1.52,.01);lamp.rotation.z=-.24
 cyl(lamp,.046,.122,m.black,0,0,0,.113)
 let bulb=cyl(lamp,.102,.008,basic('#fff5d1'),0,-.063,0);things.bulb=bulb;
 hit('lamp',p,.566,1.486,0,.429,.396,.36)
 things.carton=carton(p,hit)
 tambour(room,hit,obstacle)
 board()
}
export function assemble(){for(const _ of assembly()){}}
export function* assembly(){
 let start=0
 // Batches respect room boundaries, so the opposite wall can be culled.
 function zone(name){
  for(;start<room.children.length;start++)room.children[start].userData.zone??=name
 }
 interior();zone('architecture');yield
 gallery();zone('gallery');cabinet();zone('cabinet');album();zone('album');yield
 officeTable();zone('table');yield
 bench();zone('workbench');yield
 mountLeadership(room,hit);obstacle(-3.232,1.89,.14,2.36)
 zone('officers');mountBlackboard(room,hit);obstacle(-2.354,3.155,1.77,.127)
 mountBanner(room,hit,obstacle);zone('rear');yield
 for(let i=0;i<2;i++){
 let g=group(world,i===0?.68:1.59,0,i===0?1.16:1.026,i===0?-.34:-.46)
 const id=i?'electronics':'rover', name=machines[id]
 let model=makeRover(T,!!i,name,handheld);g.add(model);model.name=name
 hit(id,g,0,.109,0,.49,.244,.602)
 const badge=label(name,{aspect:3.2,bg:i?'#0c4263':'#1c2229',font:'bold 92px Arial',pad:18})
 // Brace-mounted nameplates on the front bumper and the reverse side.
 for(let dir of [-1,1]){
 const plaque=group(g,0,i?.089:.066,dir*.263,dir<0?pi:0)
 box(plaque,.138,.042,.009,m.nickel,0,0,0,.003)
 plane(plaque,.132,.036,badge,0,0,.0048)
 }
 if(i){
 box(g,.194,.007,.051,m.steel,0,.133,.223,.003)
 plane(g,.182,.048,badge,0,.137,.223,-pi/2)
 }
 floorShadow(g,0,0,.81,.894,.83,.008);floorShadow(g,0,0,.566,.70,.72,.009)
 cars.push({id,name,g,model,radius:.307,home:g.position.clone(),angle:g.rotation.y});
 }
 // Leave a clear route down the middle of the room and space to turn.
 const g=group(world,-.615,0,1.425,.87),model=makeBadis()
 model.name=machines.badis;g.add(model)
 hit('badis',g,0,.323,.018,.345,.219,.609)
 for(const f of [-1,1])hit('badis',g,0,.131,f*.173-.042,.349,.26,.235)
 cars.push({id:'badis',name:machines.badis,g,model,radius:.363,home:g.position.clone(),angle:g.rotation.y})
 if(!phoneGPU())batch(room);world.updateMatrixWorld(true);
}
