// A tailored three-piece suit. Measurements below the shoulder line are
// positive downwards, with the front of the garment facing local +Z.
import {T,pi,group,box,mesh,mat,cyl,ball,rod,cable,fade,draw,mats as m} from './studio.js'
import {handheld} from './landscape.js'

function checkCloth(){
 // A repeating grey glen check with herringbone threads and a cream overcheck.
 const t=draw(512,512,c=>{
  const pixels=c.createImageData(512,512),data=pixels.data
  const band=x=>x%128<30?-13:x%128<34?22:x%128<40?-18:x%128<50?8:x%128<92?-2:9
  const stripe=x=>x%128<4||x%128===8?47:x%128===12?-17:x%64===41?15:0
  let seed=93
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const weave=((x+(x&16?y:-y))&7)<4
   const thread=weave?x:y
   const k=4*(x+512*y),v=151+band(x)+band(y)+stripe(x)+stripe(y)
    +(thread%7<3?9:-9)+(weave?4:-4)+23*(seed/4294967296-.5)
   data[k]=v-5;data[k+1]=v+1;data[k+2]=v+5;data[k+3]=255
  }
  c.putImageData(pixels,0,0)
 })
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}

export function mountSuit(room,hit){
 const wall=group(room,1.825,2.107,3.207,pi)
 const g=group(wall,0,0,.094)
 g.scale.setScalar(1.054)
 const checked=checkCloth()
 const cloth=(tint,roughness=.83,map=null)=>mat(tint,{roughness,side:T.DoubleSide,envMapIntensity:.23,...(map?{map}:{})})
 const wool=cloth('#e9eaee',.86,checked),welt=cloth('#efefec',.81,checked)
 const lapel=cloth('#fafaf6',.67,checked),vest=cloth('#d5d6d7',.86,checked)
 const pants=cloth('#d7d9de',.85,checked),lining=cloth('#38383b'),edge=cloth('#585854')
 const white=cloth('#f3f7fe'),collar=cloth('#ffffff'),shade=cloth('#aab4c0')
 const silk=cloth('#bba582',.43),knot=cloth('#d2bc99',.37)
 const horn=mat('#252321',{roughness:.4,metalness:.12}),wood=mat('#8a4721',{roughness:.45,map:m.oak.map})
 const {sin,cos,pow,abs}=Math
 const mix=(a,b,t)=>a+(b-a)*t
 const line=(points,r,m,n)=>cable(g,points.map(([x,d,z])=>[x,-d,z]),r,m,n||Math.max(4,points.length*2))
 // Curved fabric panels. Texels are measured along each cut of cloth so
 // the plaid bends at the sleeves and the bias-cut revers.
 function surface(material,cols,rows,sample,span=.156,angle=0){
  const pos=[],uv=[],indices=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,a=x,b=y]=sample(i/cols,j/rows)
   pos.push(x,-y,z);uv.push((a*cos(angle)-b*sin(angle))/span,(a*sin(angle)+b*cos(angle))/span)
   if(i&&j){
    const q=j*(cols+1)+i
    indices.push(q-cols-2,q-1,q,q-cols-2,q,q-cols-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  return mesh(g,geo,material)
 }
 function cut(side,material,rows,rise=.002,span,angle=0){
  return surface(material,handheld?4:8,rows.length-1,(u,v)=>{
   const [x,d,z,X,D,Z]=rows[Math.round(v*(rows.length-1))]
   return [side*mix(x,X,u),mix(d,D,u),mix(z,Z,u)+rise*sin(pi*u)]
  },span,angle*side)
 }
 function button(x,d,z,r=.008){
  cyl(g,r,.004,horn,x,-d,z,r,handheld?10:16).rotation.x=pi/2
  ball(g,x,-d,z+.002,r*.8,r*.8,.0016,edge,8)
  for(const s of [-1,1])ball(g,x+.23*s*r,-d,z+.0037,.13*r,.13*r,.0008,horn,6)
 }

 // The mounting pin, hook, wooden hanger and its trouser bar.
 fade(wall,0,-.411,.0009,.988,1.45,.45,0)
 fade(wall,-.032,-.515,.0014,.81,1.2,.53,0)
 cyl(wall,.041,.014,m.brass,0,.197,.012,.043,24).rotation.x=pi/2
 rod(wall,[0,.197,.017],[0,.197,.134],.011,m.brass)
 ball(wall,0,.197,.138,.017,.017,.013,m.gold)
 line([[0,-.068,0],[0,-.12,0],[-.029,-.157,0],[-.025,-.192,0],[.003,-.205,0],[.03,-.19,0],[.033,-.167,0]],.0046,m.nickel,22)
 ball(g,.033,.167,0,.0055,.0055,.0055,m.nickel,8)
 box(g,.065,.036,.034,wood,0,.075,0,.008)
 cyl(g,.009,.02,m.brass,0,.099,0)
 rod(g,[-.24,-.15,-.01],[.24,-.15,-.01],.01,wood)
 for(const s of [-1,1]){
  line([[0,-.077,0],[s*.081,-.055,0],[s*.184,-.005,0],[s*.253,.033,0]],.017,wood,11)
  rod(g,[s*.252,-.036,0],[s*.234,-.15,-.01],.006,wood)
 }
 // Trousers folded under the coat, with pressed creases and finished hems.
 for(const s of [-1,1]){
  surface(pants,handheld?14:22,8,(u,v)=>{
   const a=2*pi*u,x=s*(.079+.009*v)+(.087-.007*v)*sin(a)
   const z=.004+.027*cos(a)+.004*sin(x*105+.6*v)+.006*pow(abs(cos(2*a)),15)
   return [x,.17+.814*v+.003*s+.002*sin(a)*v,z,x,v*.85]
  },.092)
  line([[s*.083,.752,.038],[s*.086,.874,.037],[s*.088,.98,.036]],.0008,edge)
  line([[s*.009,.966,.009],[s*.044,.966,.031],[s*.085,.966,.038],[s*.133,.965,.029],[s*.166,.965,.01]],.0012,edge)
 }

 // Back, side seam and lining. Keep the centre clear below the V-shaped vest.
 surface(lining,handheld?16:26,12,(u,v)=>{
  const a=2*pi*u,w=.228-.025*sin(pi*v)+.006*cos(2*pi*v)
  return [w*sin(a),.018+.73*v+.055*abs(sin(a))*(1-v)-.089*v*pow(abs(cos(a)),4),.039*cos(a)+.003]
 })
 // Starched shirt and narrow button placket.
 surface(white,14,10,(u,v)=>{
  const x=(2*u-1)*(.076+.048*v),d=v*.428
  return [x,d,.073-.016*pow(2*u-1,2)+.002*sin(x*118+d*4)]
 })
 box(g,.022,.34,.004,white,0,-.217,.076)
 line([[-.012,.084,.077],[-.012,.245,.077],[-.012,.35,.077]],.0009,shade)
 for(let i=0;i<3;i++)ball(g,0,-.15-.079*i,.079,.004,.004,.002,shade,8)
 for(const s of [-1,1]){
  // Double-breasted waistcoat, six horn buttons, fine weave.
  cut(s,vest,[
   [.072,.047,.067,.174,.08,.046],
   [.088,.174,.074,.178,.174,.049],
   [.062,.276,.077,.187,.276,.048],
   [0,.377,.083,.181,.377,.048],
   [-.002,.538,.08,.184,.527,.047],
   [-.003,.657,.082,.184,.668,.046],
   [.078,.737,.078,.18,.674,.045]
  ],.006,.076)
  for(let i=0;i<3;i++)button(s*(.033+.002*i),.411+i*.093,.09,.0082)
  line([[s*.002,.657,.083],[s*.078,.737,.079],[s*.166,.687,.052]],.0014,edge)
  line([[s*.123,.548,.073],[s*.159,.542,.063]],.0023,edge)
 }
 line([[-.052,.344,.077],[-.055,.492,.087],[-.057,.602,.087],[0,.66,.084]],.001,edge)

 for(const s of [-1,1]){
  // Jacket fronts, slightly flared at the curved hem.
  const front=[
   [.071,.008,.031,.084,-.006,.014],
   [.08,.04,.07,.19,.027,.025],
   [.091,.11,.083,.238,.062,.004],
   [.092,.19,.09,.226,.19,.023],
   [.09,.265,.092,.212,.27,.026],
   [.084,.338,.094,.206,.332,.022],
   [.079,.42,.096,.207,.42,.026],
   [.083,.501,.099,.212,.499,.021],
   [.099,.588,.099,.216,.584,.023],
   [.128,.679,.089,.224,.686,.022],
   [.164,.755,.079,.232,.738,.024],
   [.19,.783,.061,.23,.773,.032]
  ]
  cut(s,wool,front,.021)
  line(front.slice(3).map(r=>[s*r[0],r[1],r[2]]),.0018,edge)
  // Sleeve falls from a rounded shoulder, with eased seams at the elbow.
  surface(wool,handheld?13:21,handheld?17:28,(u,v)=>{
   const a=u*pi*2,hang=.032+v*.677,fold=sin(16*pi*v+s*.8+cos(a)*1.9)
   const cap=Math.min(1,.56+10*v),rx=(.063-.019*v+.003*fold)*cap
   const centre=.207+.071*sin(1.78*v)+.005*s*v
   const x=centre+rx*sin(a)
   const z=(.063-.019*v)*cap*cos(a)+.005+v*.019+.007*fold*pow(v,.7)
   return [s*x,hang+.019*abs(sin(a))*(1-v)+.006*s*v,z,u*.331,hang+.005*fold]
  })
  const cx=s*(.276+.005*s)
  cyl(g,.036,.021,white,cx,-.716,.024,.037,15).scale.z=1.04
  cyl(g,.039,.005,shade,cx,-.726,.024,.038,14)
  cyl(g,.034,.004,lining,cx,-.729,.024,.033,15)
  for(let i=0;i<3;i++)button(cx+s*.032,.688-i*.018,.058,.0058)
  // The lapel is a separate rolled piece, with a notch where the collar turns.
  cut(s,lapel,[
   [.078,.008,.066,.085,-.008,.047],
   [.08,.068,.085,.151,.041,.056],
   [.084,.091,.089,.127,.074,.086]
  ],.009,.156,-.68)
  cut(s,welt,[
   [.084,.091,.09,.127,.074,.086],
   [.088,.109,.096,.171,.064,.069],
   [.091,.172,.099,.16,.155,.095],
   [.091,.256,.1,.137,.245,.11],
   [.083,.361,.104,.109,.359,.108],
   [.079,.427,.1,.082,.425,.102]
  ],.011,.156,.21)
  line([[s*.171,.064,.069],[s*.16,.155,.095],[s*.137,.245,.11],[s*.109,.359,.108],[s*.08,.425,.102]],.0015,edge)
  // Flap pockets and their underfolds.
  for(const off of [.003,0]){
   cut(s,off?edge:wool,[
    [.127,.511+off,.099-off,.207,.487+off,.041-off],
    [.128,.556+off,.102-off,.21,.536+off,.046-off],
    [.134,.56+off,.101-off,.207,.542+off,.05-off]
   ],.008)
  }
  cut(s,collar,[
   [0,.036,.089,.064,-.017,.047],
   [.014,.067,.094,.079,.042,.079],
   [.056,.124,.089,.073,.068,.088]
  ],.006)
 }
 button(-.095,.471,.108,.0096)
 cut(1,welt,[[.151,.223,.102,.207,.206,.054],[.151,.233,.103,.207,.216,.055]],.003)
 // Open neck and folded champagne bow tie.
 ball(g,0,.002,.047,.066,.025,.02,lining,14)
 for(const s of [-1,1]){
  line([[0,.036,.09],[s*.046,.005,.073],[s*.065,-.017,.046]],.0025,white)
  line([[s*.011,.068,.095],[s*.056,.124,.089],[s*.073,.068,.088]],.0016,shade)
 }
 for(const s of [-1,1]){
  surface(silk,8,10,(u,v)=>{
   const k=2*v-1
   return [s*(.008+.055*u-.004*k*k),.063+k*(.012+.017*u)+.002*s*u,
    .1+.011*sin(pi*u)+.006*cos(pi*k*1.8)*sin(pi*.85*u)-.003*k*k]
  })
 }
 box(g,.021,.026,.023,knot,0,-.063,.108,.006)
 hit('wael',g,0,-.385,.037,.637,.83,.168)
 hit('wael',g,0,-.888,0,.326,.204,.068)
 hit('wael',g,0,.099,0,.13,.228,.069)
}

