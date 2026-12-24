import {T,fixed,lightRig,invalidate,world} from './studio.js'
import {cars,hits,things} from './office.js'
import {makeRover} from './rovers.js'
import {mobileLight} from './mobile-light.js'
import {nextTask} from './mobile-quality.js'

// Preserve separate original canvases for the interactive electronics reader.
// The small in-world pages and silk-screen details share one texture instead.
function artAtlas(){
 const tiles=new Map(),side=1536
 const atlas=document.createElement('canvas');atlas.width=atlas.height=side
 const ctx=atlas.getContext('2d')
 let x=0,y=0,bottom=0
 fixed.traverse(o=>{
  const t=o.material?.map,im=t?.image
  if(!t?.isCanvasTexture||tiles.has(t)||!im||o.material.transparent)return
  const {width:w,height:h}=im
  // Dynamic art (chalk, Arabic type, woven flag, portraits) remains live.
  const pcb=w===800&&h===448,book=w===420&&h===564
  const small=pcb||book||h===128||w===300||w===480||w===640||w===432||w===192
  if(!small)return
  const f=Math.min(1,(pcb?288:book?340:388)/Math.max(w,h))
  const a=Math.ceil(w*f),b=Math.ceil(h*f)
  if(x+a+12>side){x=0;y=bottom}
  if(y+b+12>side)return
  const u=x+6,v=y+6
  ctx.drawImage(im,u,v,a,b)
  for(const i of [0,1]){
   ctx.drawImage(im,0,i*(h-1),w,1,u,i?v+b:y,a,6)
   ctx.drawImage(im,i*(w-1),0,1,h,i?u+a:x,v,6,b)
  }
  tiles.set(t,[u/side,1-(v+b)/side,a/side,b/side])
  x+=a+12;bottom=Math.max(bottom,y+b+12)
 })
 const page=new T.CanvasTexture(atlas)
 page.colorSpace=T.SRGBColorSpace;page.anisotropy=2;page.name='small prints'
 return {page,tiles}
}

// Build indexed, local-space batches. Color, opacity, roughness and metalness
// are vertex data, so e.g. gold and chrome can keep their distinct finishes.
function combine(items,parent,material,lit){
 let nv=0,ni=0
 for(const {o} of items){
  const g=o.geometry
  nv+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count
 }
 const pos=new Float32Array(nv*3),norm=lit?new Int16Array(nv*3):null
 const uv=material.map?new Float32Array(nv*2):null,tint=new Uint8Array(nv*4)
 const surface=lit?new Uint8Array(nv*4):null
 const indices=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
 const inv=parent.matrixWorld.clone().invert(),transform=new T.Matrix4(),normal=new T.Matrix3(),p=new T.Vector3()
 let v=0,k=0
 const byte=x=>Math.round(Math.min(1,Math.max(0,x))*255)
 const channel=x=>byte(Math.sqrt(x))
 for(const {o,tile} of items){
  const g=o.geometry,m=o.material,{position:q,normal:n,uv:u,color:c}=g.attributes
  transform.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(transform)
  const reversed=transform.determinant()<0
  for(let i=0,count=(g.index||q).count;i<count;i++){
   const j=reversed&&i%3!==0?i+(i%3===1?1:-1):i
   indices[k++]=v+(g.index?g.index.getX(j):j)
  }
  const rgb=m.color,A=byte(m.opacity),R=byte(m.roughness||0),M=byte(m.metalness||0),E=byte((m.envMapIntensity||0)*.5)
  for(let i=0;i<q.count;i++,v++){
   p.fromBufferAttribute(q,i).applyMatrix4(transform).toArray(pos,3*v)
   if(lit){
    p.fromBufferAttribute(n,i).applyNormalMatrix(normal)
    norm[v*3]=p.x*32767;norm[v*3+1]=p.y*32767;norm[v*3+2]=p.z*32767
    surface[v*4]=R;surface[v*4+1]=M;surface[v*4+2]=E
   }
   if(uv&&u){
    uv[v*2]=tile?tile[0]+u.getX(i)*tile[2]:u.getX(i)
    uv[v*2+1]=tile?tile[1]+u.getY(i)*tile[3]:u.getY(i)
   }
   tint[v*4]=channel(rgb.r*(c&&m.vertexColors?c.getX(i):1))
   tint[v*4+1]=channel(rgb.g*(c&&m.vertexColors?c.getY(i):1))
   tint[v*4+2]=channel(rgb.b*(c&&m.vertexColors?c.getZ(i):1))
   tint[v*4+3]=A
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 if(norm)g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
 if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.setAttribute('tint',new T.BufferAttribute(tint,4,true))
 if(surface)g.setAttribute('surface',new T.BufferAttribute(surface,4,true))
 g.setIndex(new T.BufferAttribute(indices,1));g.computeBoundingBox();g.computeBoundingSphere()
 const mesh=new T.Mesh(g,material)
 mesh.matrixAutoUpdate=false;mesh.renderOrder=items[0].o.renderOrder
 parent.add(mesh)
 return mesh
}

export function preparePhone(){
 const light=mobileLight()
 const windowBox=new T.Box3(new T.Vector3(3.145,.83,-.37),new T.Vector3(3.46,2.72,3.04))
 const frustum=new T.Frustum(),vp=new T.Matrix4(),fades=new Map(),zones=new Map()
 let atlas
 function pack(items,parent,remove=true,zone=''){
  const batches=new Map()
  for(const o of items){
   const m=o.material
   if(!m.colorWrite){if(remove)o.removeFromParent();continue}
   let map=m.map
   const tile=atlas?.tiles.get(map)
   if(tile)map=atlas.page
   if(map?.isCanvasTexture&&map.image.width===128&&map.image.height===128&&m.polygonOffset&&m.transparent){
    // 128px gradients differ only in color and opacity within the same family.
    const type=map.userData.falloff
    if(type){if(!fades.has(type))fades.set(type,map);map=fades.get(type)}
   }
   const ink=m.isMeshStandardMaterial&&m.map&&m.onBeforeCompile!==T.Material.prototype.onBeforeCompile
   const material=light.get(m,map,ink),key=material.id+':'+o.renderOrder
   if(!batches.has(key))batches.set(key,{material,items:[]})
   batches.get(key).items.push({o,tile})
  }
  for(const {material,items} of batches.values()){
   const mesh=combine(items,parent,material,!!material.defines.LIT)
   mesh.name='mobile '+zone
   if(zone){
    if(!zones.has(zone))zones.set(zone,[])
    zones.get(zone).push(mesh)
   }
  }
  if(remove)for(const o of items)o.removeFromParent()
 }
 const visible=o=>o.isMesh&&o.material.visible
 function freeze(o){
  const matrix=o.matrixWorld.clone()
  fixed.add(o)
  o.matrix.copy(matrix);o.matrixAutoUpdate=false;o.matrixWorld.copy(matrix)
 }
 function animated(group,skip){
  // Never bake through a wheel, paw, lid or door hinge.
  for(const child of group.children.slice())if(child.isGroup&&child!==skip)animated(child)
  pack(group.children.filter(visible),group)
 }
 function parked(car,index){
  const model=car.model,group=new T.Group()
  car.g.add(group);group.updateWorldMatrix(true,false)
  const items=[]
  if(index<2){
   const low=makeRover(T,index===1,car.name,true,true)
   group.add(low);low.updateWorldMatrix(true,true)
   low.traverse(o=>{if(visible(o))items.push(o)})
   model.traverse(o=>{if(visible(o)&&o.material.map)items.push(o)})
   pack(items,group,false)
   group.remove(low)
  }else{
   // Keep the dog's exact resting pose, face and markings in the far mesh.
   model.traverse(o=>{if(visible(o))items.push(o)})
   pack(items,group,false)
  }
  car.parked=group
  animated(car.g,group)
  model.visible=false
 }
 async function build(){
  world.updateMatrixWorld(true)
  atlas=artAtlas()
  const groups=new Map()
  function collect(o,zone){
   zone=o.userData.zone||zone
   if(visible(o)&&o!==things.bulb){
    if(!groups.has(zone))groups.set(zone,[])
    groups.get(zone).push(o)
   }
   for(const child of o.children)collect(child,zone)
  }
  collect(fixed,'architecture')
  // Keep the original world matrices of every pick target, including those on
  // a scaled wall and the seats. Camera placement still uses those same targets.
  const targetSet=new Set(hits)
  const keep=[things.bulb]
  fixed.traverse(o=>{if(targetSet.has(o))keep.push(o)})
  fixed.clear()
  keep.forEach(freeze)
  for(const [zone,items] of groups){
   pack(items,fixed,true,zone)
   if(zone==='table'||zone==='cabinet'||zone==='workbench')await nextTask()
  }
  atlas=null
  for(const g of world.children){
   if(!g.isGroup||g===fixed||cars.some(c=>g===c.g))continue
   animated(g)
  }
  cars.forEach(parked)
  fixed.updateMatrixWorld(true);fixed.matrixAutoUpdate=false;fixed.matrixWorldAutoUpdate=false
  for(const o of fixed.children)o.matrixAutoUpdate=false
  world.updateMatrixWorld(true)
  invalidate()
 }
 // These bounds are already in room space. A long thin picture rail or desk
 // may have a large bounding sphere even when it is entirely behind the viewer.
 const hidden=new Set()
 function set(zone,on){if(!on)hidden.add(zone)}
 function update(camera,drive,economical){
  light.update()
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  // A facade can be in the camera frustum but completely hidden by a wall.
  hidden.clear()
  set('campus',frustum.intersectsBox(windowBox))
  const eye=camera.position,near=(x,y,z,r)=>(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2<r*r
  set('components',near(3.24,1.86,-.88,economical?1.65:2.48))
  set('hand',things.carton.revealed)
  set('tassels',near(.58,1.1,-.745,2.3))
  set('keyboard',near(-.34,.83,-.41,2.6))
  for(const [zone,list] of zones){
   const on=!hidden.has(zone)
   for(const mesh of list)mesh.visible=on&&frustum.intersectsBox(mesh.geometry.boundingBox)
  }
  for(const car of cars){
   const p=car.g.position
   const distance=(economical?1.54:1.98)+(car.model.visible?.23:0)
   const close=drive===car||near(p.x,car.id==='badis'?.22:.115,p.z,distance)
   car.model.visible=close;car.parked.visible=!close
  }
 }
 async function warm(renderer,camera){
  // Upload large sheets in short bursts before the first pan to a new wall.
  const unique=new Set()
  world.traverse(o=>{
   const t=o.material?.map,im=t?.image
   if(im&&t.version>0&&im.width*im.height>360000)unique.add(t)
  })
  const shaders=renderer.compileAsync?.(world,camera)
  for(const t of unique){
   renderer.initTexture(t)
   await nextTask()
  }
  if(shaders)await Promise.race([shaders,new Promise(resolve=>setTimeout(resolve,1200))])
 }
 return {build,update,warm}
}
