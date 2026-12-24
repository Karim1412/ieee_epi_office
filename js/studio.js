import {handheld} from './landscape.js'
import * as T from './three.js';
import {RoundedBoxGeometry} from './rounded.js';
import {mergeGeometries} from './merge.js';
import {RoomEnvironment} from './env.js';
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), pi=Math.PI;
let seed=27;export const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
export const world=new T.Scene(), fixed=new T.Group(), lightRig={};
world.add(fixed);
const mobileArt=handheld?await import('./mobile-art.js'):null
export const phoneGPU=()=>handheld&&!software
let software=false
const loader=new T.TextureLoader(),cache=new Map(),simple=new Map();
let dirty=true;
export function invalidate(){dirty=true}
export function repaint(){let d=dirty;dirty=false;return d}
// The framed prints are small in 3D. Limit their GPU footprint on phones,
// while the photo viewer always opens the original source file.
const mobileGPU=matchMedia('(any-pointer: coarse), (max-width: 760px)').matches
function textureReady(texture){
 const image=texture.image,limit=1280
 if(handheld&&texture.name.startsWith('art/mobile/')){invalidate();return}
 if(mobileGPU&&Math.max(image.width,image.height)>limit){
  const scale=limit/Math.max(image.width,image.height)
  const small=document.createElement('canvas')
  small.width=Math.round(image.width*scale);small.height=Math.round(image.height*scale)
  const ctx=small.getContext('2d')
  if(ctx){
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(image,0,0,small.width,small.height)
   texture.image=small
  }
 }
 invalidate()
}
export function tex(url){
 if(cache.has(url))return cache.get(url)
 const local=mobileArt?.resized.includes(url)?'art/mobile/'+url.split('/').pop():url
 const t=loader.load('./'+local,textureReady,undefined,()=>{
  if(local!==url)loader.load('./'+url,original=>{t.image=original.image;t.needsUpdate=true;textureReady(t)})
  else console.warn('Unavailable texture',url)
 })
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=handheld?2:4;t.name=local;cache.set(url,t);return t
}
export function draw(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=handheld?2:4;return t
}
export function repeat(name,u,v){const t=tex('art/'+name+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);return t}
export function mat(color,p={}){return new T.MeshStandardMaterial({color,roughness:.7,envMapIntensity:.32,...p})}
export function solid(m){if(m.isMaterial)return m;if(!simple.has(m))simple.set(m,mat(m));return simple.get(m)}
export const basic=(color,map=null,opt={})=>new T.MeshBasicMaterial({color,map,...opt})
export const layers={oak:repeat('oak',1,1),floor:repeat('terrazzo',1,1),paint:repeat('paint',1,1),fabric:repeat('weave',1,1)};
const mtl=(color,roughness=.27,metalness=.84)=>mat(color,{roughness,metalness,envMapIntensity:1.28});
export const mats={
 oak:mat('#ffedae',{map:layers.oak,roughness:.45}),darkOak:mat('#c29874',{map:layers.oak,roughness:.6}),
 blue:mat('#224570',{map:layers.paint}),ivory:mat('#fffbf2',{map:layers.paint}),white:mat('#f5f4ea'),
 floor:mat('#fffdfa',{map:layers.floor,roughness:.44,envMapIntensity:.22}),
 steel:mtl('#c6c6c7'),nickel:mtl('#d4d3cd',.36,.73),black:mtl('#292c31',.44,.55),
 gold:mtl('#efae42',.21,.85),brass:mtl('#d6954c',.33,.74),
 cloth:mat('#283e69',{map:layers.fabric}),thread:mat('#747c8b'),navy:mat('#102d56'),rubber:mat('#24232b'),
 blackwood:mat('#4f3829',{map:layers.oak}),porcelain:mat('#e6e1d6',{roughness:.24}),
 warm:basic('#fff5d1'),shadow:mat('#19191b'), dark:mat('#27282c'),green:mat('#546323',{side:T.DoubleSide}),
 leaf:mat('#7f962e',{side:T.DoubleSide}),leaf2:mat('#365322',{side:T.DoubleSide})
};
export function place(parent,item,x=0,y=0,z=0){parent.add(item);item.position.set(x,y,z);return item}
export function group(parent,x=0,y=0,z=0,angle=0){let g=place(parent,new T.Group(),x,y,z);g.rotation.y=angle;return g}
export function mesh(parent,geo,m,x=0,y=0,z=0,cast=true){
 const o=new T.Mesh(geo,solid(m));o.castShadow=cast&&!o.material.transparent;o.receiveShadow=true;return place(parent,o,x,y,z)
}
export function box(p,w,h,d,m,x=0,y=0,z=0,r=0){
 if(handheld&&r<=.006)r=0
 let geo=r?new RoundedBoxGeometry(w,h,d,r>.025&&!handheld?2:1,r):new T.BoxGeometry(w,h,d)
 if(m.map&&[layers.oak,layers.floor,layers.fabric,layers.paint].includes(m.map)){
 let uv=geo.attributes.uv,normal=geo.attributes.normal;
 let scale=m.map===layers.floor?2.04:m.map===layers.oak?1.58:m.map===layers.paint?1.4:.72;
 let offset=random();
 for(let i=0;i<uv.count;i++){let U=uv.getX(i)*(Math.abs(normal.getX(i))>.7?d:w)/scale,V=uv.getY(i)*(Math.abs(normal.getY(i))>.7?d:h)/scale;
 if(m.map===layers.oak&&h>w&&h>d)[U,V]=[V,U];uv.setXY(i,U+offset,V+offset)}
 }
 return mesh(p,geo,m,x,y,z)
}
export function plane(p,w,h,m,x=0,y=0,z=0,ax=0,ay=0){let s=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z,false);s.rotation.set(ax,ay,0,'YXZ');return s}
export function ball(p,x,y,z,a,b,c,m,seg=16){if(handheld)seg=Math.min(seg,Math.max(a,b,c)<.024?6:seg<12?7:12)
 let y0=mesh(p,new T.SphereGeometry(1,seg,handheld?Math.max(4,Math.floor(seg/2)):Math.max(6,seg/2)),m,x,y,z);y0.scale.set(a,b,c);return y0}
export function cyl(p,r,h,m,x=0,y=0,z=0,rBottom=r,n=20){if(handheld)n=Math.min(n,Math.max(r,rBottom)<.014?7:Math.max(r,rBottom)<.046?12:36)
 return mesh(p,new T.CylinderGeometry(r,rBottom,h,n),m,x,y,z)}
export function ring(p,x,y,z,r,t,m){let s=mesh(p,new T.TorusGeometry(r,t,handheld?5:7,handheld?(r<.05?14:24):32),m,x,y,z);return s}
export function rod(p,a,b,r,m,n=8){
 const A=V(...a),B=V(...b),C=V().addVectors(A,B).multiplyScalar(.5);
 let s=cyl(p,r,A.distanceTo(B),m,C.x,C.y,C.z,r,n);s.quaternion.setFromUnitVectors(V(0,1),B.sub(A).normalize());return s
}
export function cable(p,points,r,m,div=15){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),div,r,6,false),m)}
export const paints={};
export function label(text,{bg='transparent',fg='white',aspect=4,font='bold 68px Arial',pad=0,line=false}={}){
 const k=[text,bg,fg,aspect,font,pad,line].join();
 if(!paints[k])paints[k]=basic('white',draw(Math.round(128*aspect),128,(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillStyle=fg;c.fillText(text,w/2,68,w-2*pad);if(line)c.fillRect(15,114,w-30,2)
 }),{transparent:bg==='transparent',alphaTest:.1})
 return paints[k]
}
export function decal(url,transparent=false,uv=null,light=1){
 let t=typeof url==='string'?tex(url):url;
 return basic(new T.Color(light,light,light),t,{transparent,alphaTest:transparent?.14:0,side:T.DoubleSide})
}
export function imagePlane(p,w,h,url,x,y,z,coords=null,transparent=false){
 let geo=new T.PlaneGeometry(w,h,handheld?(coords?5:1):12,handheld?(coords?5:1):12);
 if(coords){let uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){
 const u=uv.getX(i),v=1-uv.getY(i);
 const xy=j=>(1-v)*((1-u)*coords[j]+u*coords[j+2])+v*((1-u)*coords[j+6]+u*coords[j+4]);
 uv.setXY(i,xy(0),1-xy(1))}}
 const rect=mobileArt?.prints[url]
 if(rect){
  const [page,u,v,du,dv]=rect,uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,u+du*uv.getX(i),v+dv*uv.getY(i))
  url='art/mobile/'+page+'.webp'
 }
 return mesh(p,geo,decal(url,transparent,null,.935),x,y,z,false)
}
const gradients={};
export function fade(p,x,y,z,w,d,opacity=.5,axis=-pi/2,kind='spot',color='#211207'){
 let k=kind+color+opacity;
 if(!gradients[k]){
 let t=draw(128,128,(c,w,h)=>{let g=kind==='spot'?c.createRadialGradient(64,64,1,64,64,64):c.createLinearGradient(0,0,0,128);
 g.addColorStop(0,'#fff');g.addColorStop(.4,kind==='spot'?'#ffffff9f':'#ffffff3c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 t.userData.falloff=kind
 gradients[k]=basic(color,t,{transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 }
 return plane(p,w,d,gradients[k],x,y,z,axis)
}
export function floorShadow(p,x,z,w,d,strength=.5,y=.006){return fade(p,x,y,z,w,d,strength)}
export function studioLights(renderer,compact){
 software=!!renderer.isCPU
 world.background=new T.Color('#d6eaff');
 if(!renderer.isCPU&&!handheld){const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment(renderer);world.environment=pm.fromScene(env,.032).texture;env.dispose();pm.dispose()}
 let hemi=new T.HemisphereLight('#fff7f0','#f1cdb0',1.54);world.add(hemi)
 let sun=place(world,new T.DirectionalLight('#ffdfad',3.35),7.1,4.4,-3.5);sun.castShadow=true;
 sun.shadow.mapSize.setScalar(compact?1024:2048);
 Object.assign(sun.shadow.camera,{near:.12,far:19,left:-5,right:5,bottom:-4.4,top:4.4});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00019;sun.shadow.normalBias=.009;sun.shadow.radius=2
 let fill=place(world,new T.DirectionalLight('#e6efff',.61),3,4,3);
 let rim=place(world,new T.DirectionalLight('#ffd6a9',.33),-5,2,2);
 let lamp=place(world,new T.PointLight('#ffd6a0',1.4,1.7,1.8),2.76,1.35,.24)
 let cabinet=place(world,new T.PointLight('#ffcd8b',1.9,2.9,1.75),-1.88,1.96,-.52)
 Object.assign(lightRig,{sun,hemi,fill,rim,lamp,cabinet})
 renderer.shadowMap.enabled=!phoneGPU();renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
}
// Batch the fixed architecture once. Collision volumes and selectable meshes are separate.
export function batch(p){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),lists=new Map();
 p.traverse(o=>{if(o.isMesh&&o.material.visible&&!o.isInstancedMesh&&!o.material.transparent&&!Array.isArray(o.material)){
 const id=o.material.uuid+o.castShadow+o.receiveShadow;if(!lists.has(id))lists.set(id,[]);lists.get(id).push(o)}})
 for(let a of lists.values()){
 if(a.length<2)continue;
 let geos=a.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));g.clearGroups();return g})
 let g=mergeGeometries(geos);if(!g)continue;g.computeBoundingSphere();
 let b=mesh(p,g,a[0].material,0,0,0,a[0].castShadow);b.receiveShadow=a[0].receiveShadow
 a.forEach(o=>o.removeFromParent());geos.forEach(g=>g.dispose())
 }
}
