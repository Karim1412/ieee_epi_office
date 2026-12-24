// IEEE EPI SB • all-terrain competition robots. +Z is forward, +Y is up.
// Mechanical drawings use mm. Each rigid assembly is batched by finish in metres.
const tau = 2 * Math.PI, q = Math.PI / 2;
const X = [0,0,-q], Z = [q,0,0], UP = [-q,0,0];
const silver = 0xc1c7cb, steel = 0x839098, graphite = 0x313740, ink = 0x10131a,
      white = 0xefece6, blue = 0x194ba3, brass = 0xce9042, rubber = 0x212126;
const mirror = [-1, 1];

function shop(T,compact=false,parked=false) {
  const finish = (name, roughness, metalness, extras={}) =>
    new T.MeshStandardMaterial({name, vertexColors:true, roughness, metalness, ...extras});
  const metal = finish('Bead-blasted alloy', .32, .57);
  const paint = finish('Enamel', .36, .14);
  const mat = finish('Vulcanised rubber', .76, .01);
  const lamp = finish('Status light', .23, .20, {emissive:0x13caff, emissiveIntensity:.71});
  const buckets = new Map(), color = new T.Color(), r = new T.Euler(), transform = new T.Matrix4();

  function part(geometry, surface, tint, x=0, y=0, z=0, rotation=null) {
    let batch = buckets.get(surface);
    if (!batch) {
      batch={p:[],n:[],c:[],uv:[],i:[]};
      buckets.set(surface,batch);
    }
    if (rotation) geometry.applyMatrix4(transform.makeRotationFromEuler(r.set(...rotation)));
    const {position:p, normal:n, uv,color:vertexColor}=geometry.attributes, index=geometry.index;
    const offset=batch.p.length/3;
    color.setHex(tint);
    for(let i=0; i<p.count;i++){
      batch.p.push((p.getX(i)+x)*.001, (p.getY(i)+y)*.001, (p.getZ(i)+z)*.001);
      batch.n.push(n.getX(i),n.getY(i),n.getZ(i));
      if(vertexColor)batch.c.push(vertexColor.getX(i),vertexColor.getY(i),vertexColor.getZ(i));
      else batch.c.push(color.r,color.g,color.b);
      if(surface.map)batch.uv.push(uv.getX(i), uv.getY(i));
    }
    for(let i=0, count=index ? index.count:p.count; i<count;i++)
      batch.i.push(offset+(index?index.getX(i):i));
    geometry.dispose();
  }

  function finishParts(name){
    const group=new T.Group();
    group.name=name;
    for(const [surface,b] of buckets){
      const geometry=new T.BufferGeometry();
      for(const [a,buff] of [['position',b.p],['normal',b.n],['color',b.c],['uv',b.uv]])
        if(buff.length)geometry.setAttribute(a,new T.Float32BufferAttribute(buff,a==='uv'?2:3));
      geometry.setIndex(b.i);
      geometry.computeBoundingSphere();
      const item=new T.Mesh(geometry,surface);
      item.name=name+' • '+surface.name;
      item.castShadow=item.receiveShadow=true;
      group.add(item);
    }
    buckets.clear();
    return group;
  }

  const box=(s,c,x,y,z,w,h,d,rot)=>part(new T.BoxGeometry(w,h,d),s,c,x,y,z,rot);
  const cyl=(s,c,x,y,z,rad,len,axis=null,steps=12,top=rad)=>
    !(parked&&rad<6)&&part(new T.CylinderGeometry(top,rad,len,compact?Math.min(steps,rad<7?6:12):steps),s,c,x,y,z,axis);
  const tube=(s,c,x,y,z,outer,inner,len,axis=null,steps=20)=>{
    const geo=new T.CylinderGeometry(outer,outer,len,steps,1,true);
    const ring=side=>new T.RingGeometry(inner,outer,steps).rotateX(-q*side).translate(0,side*len/2,0);
    part(geo,s,c,x,y,z,axis);
    for(const side of mirror)part(ring(side),s,c,x,y,z,axis);
  };
  function wire(c,rad,points,steps=points.length*2){
    if(parked)steps=4
    else if(compact)steps=Math.max(4,Math.ceil(steps*.6));
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    part(new T.TubeGeometry(path,steps,rad,compact?4:6,false),paint,c);
  }
  function screw(x,y,z,d=3.8){
    if(parked)return
    if(compact)return cyl(metal,silver,x,y+1.2,z,d,2.4,null,6);
    cyl(metal,steel,x,y+.55,z,d*1.24,1.2,null,10);
    cyl(metal,silver,x,y+1.6,z,d,1.45,null,6,d*.87);
    cyl(mat,ink,x,y+2.4,z,d*.46,.16,null,6);
  }
  // A chamfered outline in millimetres, on the X/Y plane.
  function slab(s,c,shape,thick,x,y,z,rot,holes=[]) {
    const polygon=pts=>pts.map(v=>new T.Vector2(...v));
    const contour=new T.Shape(polygon(shape));
    for(const pts of holes)contour.holes.push(new T.Path(polygon(pts)));
    const geo=new T.ExtrudeGeometry(contour,{depth:thick,bevelEnabled:false,curveSegments:1});
    part(geo,s,c,x,y,z,rot);
  }

  // A custom, local texture contains only printed robot markings, never photographs.
  function print(w,h,draw,x,y,z,W,H) {
    if(parked)return // the near model supplies the exact printing at both distances
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const g=canvas.getContext('2d');
    draw(g,w,h);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=4;
    const m=finish('Screen print', .48,.05,{map:tex, alphaTest:.45, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1});
    part(new T.PlaneGeometry(W,H),m,0xffffff,x,y,z,UP);
  }
  return {compact,parked,part,finishParts,box,cyl,tube,wire,screw,slab,print,metal,paint,mat,lamp};
}

function wheel(T,s) {
  const {part,finishParts,box,cyl,tube,metal,paint,mat}=s;
  // Section revolved around the axle. Soft sidewalls, two bead lines, square shoulder.
  function section(profile, surface, tint, N=36){
    const p=[],idx=[];
    for(let j=0;j<profile.length;j++){
      const [x,r]=profile[j];
      for(let i=0;i<N;i++){
        const t=tau*i/N;
        p.push(x,r*Math.cos(t),r*Math.sin(t));
        if(j){
          const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;
          idx.push(a,b,a+N,a+N,b,b+N);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
    part(geo,surface,tint);
  }
  if(s.parked){
    section([[-36,38],[-39,70],[-29,84],[29,84],[39,70],[36,38]],mat,0x1a1b1e,16)
    for(let i=0;i<14;i++){
      const a=tau*i/14
      box(mat,0x27282b,0,84*Math.cos(a),84*Math.sin(a),74,13,19,[a,0,.04])
    }
    cyl(metal,0x3162c9,0,0,0,44,72,X,12)
    cyl(metal,silver,37,0,0,10,5,X,6)
    return finishParts('Off-road wheel')
  }
  if(s.compact){
    // Continuous sidewall, full-sized blue hub, alternating shoulder blocks.
    section([[-34,39],[-38,50],[-37,73],[-30,80],[30,80],[37,73],[38,50],[34,39]],mat,0x1a1b1e,24)
    for(let i=0;i<18;i++){
      const a=tau*i/18
      for(const k of [-1,1])box(mat,i%2?0x26272a:0x29292d,19*k,83*Math.cos(a),83*Math.sin(a),36,15,20,[a,.19*k,0])
    }
    cyl(metal,0x1b252d,0,0,0,44,54,X,16)
    tube(paint,0x103676,29,0,0,44.3,37.9,12,X,20)
    tube(metal,0x7e97bd,36.2,0,0,44,41.8,.62,X,20)
    cyl(paint,0x123879,30,0,0,16,11.5,X,12,14)
    for(let i=0;i<6;i++){
      const a=tau*i/6
      box(paint,blue,30,26*Math.cos(a),26*Math.sin(a),8,28,9,[a,.09,-.06])
      cyl(metal,silver,36,11*Math.cos(a),11*Math.sin(a),1.6,2.6,X,6)
    }
    cyl(metal,silver,36,0,0,8.4,5.5,X,6)
    return finishParts('Off-road wheel')
  }
  section([[-29,40],[-35,43],[-38,50],[-39,61],[-37,73],[-32,78],[-22,80],
    [22,80],[32,78],[37,73],[39,61],[38,50],[35,43],[29,40]],mat,0x1a1b1e);
  section([[38,53],[39.7,54],[38.8,55.4]],mat,0x25262a);
  section([[38.7,62],[39.6,63],[38.7,64.3]],mat,0x262628);

  // Patterned, recessed tread blocks. Flat faces allow the little mould edges to catch grazing light.
  const blocks=[], shade=[];
  const tri=(a,b,c,t)=>{blocks.push(...a,...b,...c); shade.push(t,t,t);};
  const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(c,d,a,t);};
  for(let i=0;i<18;i++){
    for(let k=-1;k<=1;k++){
      const center=k===0;
      const angle=tau*(i+(center ? .31:0))/18;
      const sin=Math.sin(angle),cos=Math.cos(angle);
      const height=center?91:90.2;
      const wx=center?11.5:12, wz=center?12:11.4;
      function layer(sx,sz,rad,b){
        return [[-sx+b,-sz],[sx-b,-sz],[sx,-sz+b],[sx,sz-b],[sx-b,sz],[-sx+b,sz],[-sx,sz-b],[-sx,-sz+b]].map(([u,v])=>{
          const x=u+k*26.4, z=v + u * (center?(i%2 ? .1:-.1):-.28*k);
          const y=rad - (center?0:Math.max(0,k*u)*.21);
          return [x,y*cos-z*sin,z*cos+y*sin];
        });
      }
      const A=layer(wx+.7,wz+.7,75,3),B=layer(wx,wz,height-1.65,3);
      const C=layer(wx-1.8,wz-1.8,height,2.1),D=layer(4.55,3.9,height,.95),E=layer(3.3,2.7,height-3.65,.85);
      // Perimeter order is clockwise as seen from the outward face (+Y).
      for(let j=0;j<8;j++){
        const m=(j+1)%8;
        quad(A[j],B[j],B[m],A[m],0x1c1d21);
        quad(B[j],C[j],C[m],B[m],0x303034);
        quad(C[j],D[j],D[m],C[m],i%2?0x26272a:0x29292d);
        quad(D[j],E[j],E[m],D[m],0x121316);
      }
      for(let j=1;j<7;j++)tri(E[0],E[j+1],E[j],0x101014);
    }
  }
  const knob=new T.BufferGeometry(), colors=[];
  knob.setAttribute('position',new T.Float32BufferAttribute(blocks,3));
  knob.computeVertexNormals();
  const kColor=new T.Color();
  for(const tint of shade){kColor.setHex(tint);colors.push(kColor.r,kColor.g,kColor.b);}
  // Preserve tread shade variations when combining with the assembly's black rubber.
  knob.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  part(knob,mat,rubber);

  // Deep anodised hub with a machined lip, opposing spokes, hex drive and fasteners.
  cyl(metal,0x1b252d,0,0,0,44,54,X,32);
  tube(paint,0x103676,29,0,0,44.3,37.9,12,X,32);
  section([[34,38.1],[36,39.5],[36.4,44],[34.1,45]],metal,0x3162c9,32);
  tube(metal,0x7e97bd,36.2,0,0,44,42.8,.62,X,32);
  cyl(paint,0x123879,30,0,0,16,11.5,X,18,14);
  for(let i=0;i<6;i++){
    const a=tau*i/6,y=Math.cos(a),z=Math.sin(a);
    box(paint,blue,30,26*y,26*z,8,28,9,[a,.09,-.06]);
    box(metal,0x4285df,34.1,26*y,26*z,1.5,23,2.2,[a,0,0]);
    cyl(metal,silver,36,11*y,11*z,1.6,2.6,X,6);
    box(mat,0x313137,39.1,58.5*y,58.5*z,1,3,10,[a,0,0]);
  }
  cyl(metal,silver,36,0,0,8.4,5.5,X,6);
  cyl(metal,graphite,39,0,0,3.9,1.3,X,10);
  return finishParts('Off-road wheel');
}

function chassis(T,s,open) {
  const {slab,box,cyl,tube,screw,mat,paint,metal,lamp}=s;
  slab(metal,graphite,[[-123,-242],[123,-242],[136,-229],[136,229],[123,242],[-123,242],[-136,229],[-136,-229]],6,0,45,0,UP);
  box(mat,0x151b20,0,53,0,247,5,460);
  for(const sign of mirror){
    // Skids and square side rails.
    box(metal,steel,sign*88,42,0,12,6,443);
    box(metal,silver,sign*133,78,0,5,60,483);
    box(metal,steel,sign*128,53,0,11,5,483);
    box(metal,silver,sign*130,106,0,11,4,483);
    box(metal,0x383e46,sign*136,81,0,2,4,430);
    if(!s.compact)for(let i=-2;i<=2;i++){
      const z=i*36;
      cyl(metal,0x555b60,sign*136,94,z,4.1,2.6,X,9);
      cyl(metal,ink,sign*137.4,94,z,1.9,1.1,X,6);
      cyl(mat,ink,sign*135.8,68,z,5.5,1,X,10);
      screw(sign*130,108,z,2.6);
    }
    for(const end of mirror){
      const z=end*204, x=sign;
      // Silver metal can motors across each axle with vent windows, strain relief and gearboxes.
      cyl(metal,steel,x*148,91,z,11.5,49,X,12);
      cyl(metal,brass,x*145,91,z,15.5,9,X,10);
      if(s.parked)continue
      if(s.compact){cyl(metal,silver,x*75,91,z,31.4,114,X,10);continue}
      cyl(metal,0xa4aab1,x*115,91,z,28,32,X,18);
      cyl(metal,0x76838d,x*98,91,z,29,5,X,18);
      cyl(metal,silver,x*61,91,z,31.4,68,X,22);
      cyl(metal,0x92989c,x*28,91,z,32.3,4,X,22);
      cyl(mat,ink,x*21.5,91,z,28.2,9,X,18);
      cyl(metal,steel,x*15,91,z,21,6,X,14);
      for (const xx of [112,129])cyl(metal,graphite,x*xx,91,z,28.4,2,X,18);
      for(const a of [-1.10,-.40,.30,1,1.7]){
        const y=91+31.15*Math.cos(a),z0=z+31.15*Math.sin(a);
        box(mat,0x232429,x*36,y,z0,7,1.1,11,[a,0,0]);
      }
      for(const off of [-1,1]){
        box(metal,brass,x*16,112,z+off*10,4,7,5);
        box(metal,0x8e969d,x*111,61,z+off*21,24,19,9);
      }
      for(const j of [-1,1])screw(x*129,108,z+j*28,2.8);
    }
    // Boxed end rails, reinforced edges and motor locating brackets.
    box(metal,0xb7c0c3,0,68,sign*243,272,37,5);
    box(metal,silver,0,87,sign*239,272,4,13);
    for(let j=-3;j<=3;j++){
      const x=j*39;
      cyl(metal,j%2===0?graphite:steel,x,70,sign*246,5.5,2,Z,8);
      if(j%2===0)cyl(mat,ink,x,70,sign*247.2,2.4,1,Z,6);
    }
    for(const side of mirror){
      box(metal,0x7f8a91,side*131,74,sign*242,12,44,14);
      box(mat,graphite,side*128,50,sign*241,17,10,14);
      cyl(metal,silver,side*131,79,sign*250,4,4,Z,6);
      cyl(open&&sign>0?lamp:paint,sign>0?0xb4f1ff:0xb81e21,side*119,80,sign*246,2.7,1.6,Z,8);
    }
  }
}

function shell(s,name) {
  const {slab,box,cyl,screw,print,mat,paint,metal,lamp}=s;
  // Folded powder-coated cover and gasket.
  const outline=[[-130,-250],[130,-250],[142,-238],[142,238],[130,250],[-130,250],[-142,238],[-142,-238]];
  slab(mat,0x262a2f,outline,4,0,139,0,UP);
  slab(paint,white,outline,5,0,143,0,UP);
  for(const sign of mirror){
    box(paint,white,sign*140,98,0,4,86,480);
    box(metal,steel,sign*137,55,0,9,6,478);
    for(let i=-2;i<=2;i++)
      box(mat,0x16181b,sign*142.25,93,i*22,1.2,38,10,[.25,0,0]);
    for(const j of [-1,1]){
      cyl(metal,silver,sign*142.7,125,97*j,3.8,2.2,X,6);
      cyl(metal,0x4f5456,sign*144,125,97*j,1.8,.8,X,6);
    }
    // Real apertures through the folded front and rear, recessed black louvers behind them.
    const vent=[[18,86],[21,103],[36,113],[118,113],[98,82],[23,82]];
    const cuts=mirror.map(j=>vent.map(([x,y])=>[x*j,y]));
    slab(paint,white,[[-134,59],[-125,53],[125,53],[134,59],[134,143],[-134,143]],4,0,0,sign*250,sign<0?[0,Math.PI,0]:null,cuts);
    for(const j of mirror){
      box(mat,0x101215,j*68,100,sign*247,103,43,3);
      for(let i=-1;i<=1;i++)box(mat,0x2b2c31,j*69,sign===1?97+i*8:98+i*8,sign*249,96,1.8,1.2);
      for(const x of [-1,1]){
        cyl(metal,steel,j*124,x>0?132:65,sign*254.6,3.7,1.8,Z,8);
        cyl(mat,ink,j*124,x>0?132:65,sign*255.6,1.6,.8,Z,6);
      }
    }
    box(mat,0x1a1a21,0,99,sign*254.75,6,17,1.9);
    box(sign>0?lamp:paint,sign>0?0x9cdcff:0xed2726,0,100,sign*255.8,2,9,1);
    for(const z of [-232,-102,102,232])screw(sign*130,148,z,3.6);
    for(const z of [-243,243])box(metal,0xb2b7b9,sign*94,148.3,z,36,.7,1.2);
  }
  print(568,1000,(g,w,h)=>{
    const polygon=(pts,c)=>{
      g.fillStyle=c;g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fill();
    };
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const text=(t,x,y,size,color,weight='bold')=>{
      g.textAlign='center';g.font=weight+' '+size+'px Arial, sans-serif';g.fillStyle=color;g.fillText(t,x,y);
    };
    const disk=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();};
    for(let i=0;i<3;i++){
      const x=99+i*185;
      polygon([[x-84,693],[x,787],[x+84,693],[x+84,862],[x,956],[x-84,862]],'#1d2025');
    }
    // Club insignia and race stickers.
    const navy='#194577';
    polygon([[187,303],[220,337],[187,371],[154,337]],navy);
    g.save();g.translate(187,337);g.rotate(Math.PI*.25);g.strokeStyle='white';g.lineWidth=2;g.strokeRect(-19,-19,38,38);g.restore();
    polygon([[187,317],[180,332],[185,330],[185,354],[189,354],[189,330],[194,332]],'white');
    g.strokeStyle='white';g.lineWidth=2.3;g.beginPath();g.ellipse(187,339,12,4,0,.1,tau-.1);g.stroke();
    text('IEEE',302,359,65,navy,'900');text(name,267,612,74,'#161b27','900');text('EPI Student Branch',275,388,23,navy);
    g.save();g.translate(129,114);g.rotate(.10);
    disk(0,0,59,'#141820');disk(0,0,47,'#ecece9');disk(0,0,41,'#1c222c');
    text('4×4',0,11,34,'#f6f6f2','900');g.restore();
    rect(361,93,157,45,'#242834');text(name,440,127,34,'#fff');
    rect(365,138,150,6,'#da4c49');
    rect(391,477,130,123,'#181e2a');rect(395,481,122,37,'#4386c1');
    rect(395,522,122,37,'#edb627');rect(395,563,122,33,'#b53835');
    text('RAS',456,545,49,'#fff','900');
    g.save();g.translate(121,530);g.rotate(-.11);
    rect(-73,-34,146,61,'#efefed');
    text('EPI',0,8,44,'#c12c36','900');text('SOUSSE',0,30,16,'#303545');g.restore();
    for(const z of [72,276,574,923]){
      for(const x of [12,531])rect(x,z,25,3,'#999fa2');
    }
  },0,148.35,0,284,500);
}

export function makeRover(THREE, open=false, name='Akfix', compact=false, parked=false) {
  const s=shop(THREE,compact,parked);
  chassis(THREE,s,open);
  if(open)electronics(s);
  else shell(s,name);
  const group=s.finishParts(open?'Open chassis':'Competition shell');
  const rim=wheel(THREE,s);
  const wheels=[];
  for(const x of mirror)for(const z of mirror){
    const tyre=wheels.length ? rim.clone() : rim;
    tyre.position.set(.195*x,.09165141,.204*z);
    tyre.rotation.set(0,x<0?Math.PI:0,0);
    group.add(tyre);
    wheels.push(tyre);
  }
  group.userData.wheelRadius=.09165;
  group.userData.spin=(radians)=>{for(const tire of wheels)tire.rotation.x=(tire.rotation.x+radians)%tau;};
  return group;
}

function electronics(s) {
  const {box,cyl,wire,screw,print,mat,paint,metal,lamp}=s;
  const red=0xc62625, yellow=0xf4b52a, navy=0x08539f, pcb=0x09655b;
  // Double-deck electronics tray isolated from the drive motors.
  box(metal,graphite,0,78,0,243,7,283);
  box(mat,0x161f25,0,83,0,235,4,275);
  for(const ax of mirror){
    box(metal,steel,0,72,ax*150,258,32,4);
    box(metal,silver,0,89,ax*152,261,5,15);
    for(const sx of mirror) {
      cyl(metal,brass,sx*110,66,ax*126,6,26,null,8);
      screw(sx*112,91.5,ax*152);
      box(metal,steel,sx*122,94,ax*103,10,16,36);
      cyl(metal,silver,sx*122,104,ax*103,5,4,null,6);
      cyl(mat,ink,sx*122,106.2,ax*103,2,1,null,6);
    }
  }

  // Shrink-wrapped pack, cloth straps and a recessed power rocker.
  box(mat,ink,59,90,-57,113,9,159);
  box(paint,0x147583,59,112,-57,109,38,153);
  for(const x of [12,105]){
    cyl(paint,0x116874,x,127,-57,8,150,Z);
    box(mat,ink,x,108,-57,17,28,153);
  }
  box(paint,0x247b81,59,132,-57,95,6,147);
  for(const z of [-112,-8]){
    box(mat,0x222428,59,137,z,115,5,18);
    for(const x of [2,116])box(mat,0x24252b,x,113,z,4,49,18);
    box(metal,steel,8,140,z,13,3,22);
    box(mat,graphite,8,142,z,6,2,15);
  }
  print(336,240,(g,w,h)=>{
    g.fillStyle='#182630';g.fillRect(0,0,w,h);g.fillStyle='#dcedec';
    g.fillRect(0,0,w,5);g.fillRect(0,h-5,w,5);
    g.font='bold 34px Arial, sans-serif';g.fillText('LiPo',15,47);
    g.fillStyle='#e2b638';g.fillRect(124,20,185,26);
    g.fillStyle='white';g.font='bold 69px Arial, sans-serif';g.fillText('3S',14,125);
    g.font='bold 51px Arial, sans-serif';g.fillText('11.1 V',121,123);
    g.fillStyle='#42b5c4';g.fillRect(17,139,292,7);
    for(let i=0;i<71;i++)g.fillRect(15+3*i,165,1+(i%3===0),51);
    g.fillStyle='#f8c447';g.beginPath();g.moveTo(253,214);g.lineTo(283,159);g.lineTo(313,214);g.fill();
    g.fillStyle='#16222c';g.font='bold 32px Arial, sans-serif';g.fillText('!',279,207);
  },58,135.3,-56,81,59);

  // Main board, radio module shield, header pins and USB connector.
  box(paint,navy,-64,100,-53,104,4,154);
  box(paint,0x0864b6,-64,102,-53,101,1,150);
  for(const x of [-109,-20])for(const z of [-121,15]){
    cyl(metal,brass,x,91,z,3.7,12,null,6);
    screw(x,103,z,2.8);
  }
  box(mat,ink,-65,106,-55,52,7,105);
  box(metal,silver,-65,113,-70,45,8,43);
  box(metal,0x929fa1,-65,117.3,-70,37,1.2,34);
  for(const z of [-75,-70,-65])box(mat,0x3b4953,-66,118,z,20,.9,1.6);
  box(paint,0x083a40,-65,112,-101,44,3,19);
  for(const x of [-82,-73,-64,-55,-46]){
    box(metal,brass,x,114,-101,1.5,1,12);
    box(metal,brass,x,114,x%2===0?-107:-95,10,1,1);
  }
  box(metal,silver,-65,112,-2,26,12,26);
  box(mat,ink,-65,112,11.4,19,8,1);
  for(const x of [-104,-28]){
    box(mat,ink,x,107,-55,9,10,115);
    for(let pin=0;pin<15;pin++){
      const z=-106+pin*7.15;
      box(metal,brass,x,114,z,2.5,6,2.5);
      box(metal,silver,x+(x<-64?8:-8),104,z,5,3,2.5);
    }
  }
  for(let j=0;j<4;j++){
    box(mat,graphite,-77+j*8,111,-29,4.8,4,10);
    box(metal,silver,-77+j*8,112,-23,4,4,2.6);
  }
  box(lamp,0x169ade,-92,110,7,4,4,5);
  box(paint,0xd8492f,-38,109,-118,5,6,4);

  // Dual motor driver, black heat sink and screw terminals.
  box(paint,0x142f3a,49,99,88,125,7,98);
  box(paint,pcb,49,104,88,122,4,94);
  for(const x of [-5,103])for(const z of [49,125]){
    cyl(metal,brass,x,90,z,4.1,12,null,6);
    screw(x,106,z,2.5);
  }
  box(mat,graphite,58,114,93,49,16,60);
  box(metal,steel,58,123,93,51,5,61);
  for(let i=0;i<8;i++){
    box(metal,i%2?0x39434b:0x333e45,36+i*6.3,136,93,3.9,23,59);
    box(metal,0x647484,36+i*6.3,147.5,93,3.8,.5,59);
  }
  for(const z of [80,109]){
    cyl(mat,0x13233a,13,121,z,10,30,null,13);
    cyl(metal,silver,13,136,z,9,1.8,null,13);
    box(metal,0x525a5e,13,137.1,z,13,.8,1);
    box(metal,0x525a5e,13,137.1,z,1,.8,13);
  }
  for(let j=0;j<4;j++){
    const z=62+17.5*j;
    box(paint,0x167bcc,98,113,z,18,16,17);
    cyl(metal,silver,98,121.4,z,5,2,null,8);
    box(mat,graphite,98,122.5,z,7,.8,1.55,[0,j*.8,0]);
  }

  // Small receiver board and harness retainer.
  box(paint,0x065799,-72,99,86,75,6,85);
  box(mat,0x13181e,-76,109,90,47,15,46);
  box(mat,0x2b3136,-76,117,90,35,2,37);
  for(let i=0;i<9;i++)for(const sign of mirror){
    box(metal,silver,-76+sign*25,108,69+i*5,7,4,2);
    box(metal,brass,-76+sign*29,109,69+i*5,2,12,2);
  }
  for(const x of [-100,-44])for(const z of [52,121]){
    screw(x,102,z,2.4);
    cyl(metal,brass,x,91,z,4,11,null,6);
  }
  box(mat,ink,-71,113,39,37,23,12);
  box(lamp,0xb2e6ff,-71,119,45,12,4,3);

  // Colour-coded leads keep a distinct silhouette from oblique angles.
  wire(ink,3.6,[[42,120,19],[38,150,42],[-3,162,74],[-26,151,95],[-9,117,112]]);
  wire(red,3.6,[[27,120,19],[18,149,42],[-12,160,75],[-33,146,89],[-17,121,107],[-5,116,111]]);
  box(paint,yellow,-10,161,73,30,14,19,[.05,.62,0]);
  box(mat,0x473b23,-10,161.2,73,31,15,2.1,[.05,.62,0]);
  for(const sign of mirror){
    const c=sign>0?0xe7561e:0x202126;
    wire(c,2.35,[[16,113,sign*195],[58,131,sign*177],[101,132,sign*148],[115,139,sign*125],[107,113,sign>0?114:60]]);
    wire(sign>0?0x272728:red,2.35,[[-16,113,sign*195],[-48,125,sign*178],[-109,130,sign*155],[-117,118,sign*83],[-106,110,sign>0?98:-86]]);
  }
  wire(ink,2.35,[[104,113,67],[113,120,18],[114,132,-95],[107,120,-139],[55,128,-174],[16,112,-214]]);
  wire(0x156adf,2.25,[[-103,115,-41],[-105,154,-5],[-111,146,51],[-93,132,88],[-103,113,92]]);
  wire(0xec8414,2.5,[[-30,113,-61],[-69,155,-51],[-92,157,-76],[-79,129,-102],[-109,114,-105]]);
  wire(0x1f1f23,2.35,[[-28,115,-54],[-64,148,-44],[-86,148,-60],[-88,120,-78],[-104,111,-83]]);
  for(let i=0;i<3;i++){
    const x=-79+i*7;
    wire([0xd4412a,0x1a62b3,0xf4a933][i],1.8,[[x,124,39],[x+5,155,31],[x+29,163,-22],[x+38,137,-46],[-27,114,-49+i*8]]);
  }
  wire(0x1761bb,2.6,[[-48,113,96],[-49,138,127],[-26,144,141],[83,137,154],[104,113,101]]);
  for(const z of [-177,172])box(mat,0x28272b,0,100,z,15,26,14);
}
