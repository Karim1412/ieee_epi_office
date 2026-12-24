// The static sun depth and the four roughness levels of the studio probe are
// baked from the desktop scene. Moving meshes sample them at world coordinates.
// One program covers all opaque finishes, including the metallic awards.
import {T,lightRig,tex} from './studio.js'

const vertex=`
attribute vec4 tint;
varying vec4 vTint;
varying vec2 vUV;
#ifdef LIT
 attribute vec4 surface;
 varying vec4 vFinish;
 varying vec3 vPos,vN;
 varying vec3 vDepth;
 uniform mat4 sunSpace;
#endif
void main(){
 vTint=vec4(tint.rgb*tint.rgb,tint.a);
 vUV=uv;
 vec4 p=modelMatrix*vec4(position,1.0);
 #ifdef LIT
 vFinish=surface;
 vPos=p.xyz;
 vN=normalize(mat3(modelMatrix)*normal);
 vDepth=(sunSpace*vec4(p.xyz+.009*vN,1.0)).xyz;
 #endif
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragment=`
varying vec4 vTint;
varying vec2 vUV;
#ifdef PRINT
 uniform sampler2D sheet;
#endif
#ifdef LIT
 varying vec4 vFinish;
 varying vec3 vPos,vN,vDepth;
 uniform sampler2D sunMap,probe;
 uniform vec3 sunlight,sky,ground,fill,rim,desk,cabinet,sunDir;
 uniform float deskPower;
 const float invPi=.31830988618;
 // The PNG probe holds sqrt(linear radiance / 8) in octahedral coordinates.
 vec3 lookupLight(vec3 n,float band){
  n/=abs(n.x)+abs(n.y)+abs(n.z);
  vec2 p=n.z<0.0?(1.0-abs(n.yx))*sign(n.xy):n.xy;
  p=.5+.496*p;
  vec3 c=texture2D(probe,vec2(p.x,(p.y+band)*.25)).rgb;
  return c*c*8.;
 }
 float compareSun(vec2 uv,float depth){
  vec2 d=texture2D(sunMap,uv).rg;
  return step(depth,dot(d,vec2(255./256.,255./65536.)));
 }
 float sunVisibility(){
  if(any(lessThan(vDepth,vec3(0.)))||any(greaterThan(vDepth,vec3(1.))))return 1.;
  const vec2 s=vec2(1./1536.,0.);
  vec2 d=vDepth.xy*1536.-.5,f=fract(d),p=(floor(d)+.5)/1536.;
  float z=vDepth.z-.00020;
  return mix(mix(compareSun(p,z),compareSun(p+s.xy,z),f.x),
             mix(compareSun(p+s.yx,z),compareSun(p+s.xx,z),f.x),f.y);
 }
 float falloff(vec3 n,vec3 delta,float range){
  float d2=max(.005,dot(delta,delta)),r=d2/(range*range);
  float edge=clamp(1.-r*r,0.,1.);
  return max(dot(n,delta)*inversesqrt(d2),0.)*edge*edge/max(.01,d2);
 }
 vec3 shade(vec3 base){
  vec3 n=normalize(vN);
  if(!gl_FrontFacing)n=-n;
  vec3 view=normalize(cameraPosition-vPos);
  float rough=max(.15,vFinish.x),metal=vFinish.y,env=vFinish.z*2.;
  float nl=max(0.,dot(n,sunDir)),nv=max(.01,dot(n,view));
  float sun=nl>0.?sunVisibility()*nl:0.;
  vec3 ambient=mix(ground,sky,.5+.5*n.y);
  ambient+=fill*max(0.,dot(n,normalize(vec3(3.,4.,3.))));
  ambient+=rim*max(0.,dot(n,normalize(vec3(-5.,2.,2.))));
  ambient+=desk*(deskPower*falloff(n,vec3(2.76,1.35,.24)-vPos,1.7));
  ambient+=cabinet*(1.9*falloff(n,vec3(-1.88,1.96,-.52)-vPos,2.9));
  vec3 bounce=lookupLight(n,3.)*env;
  vec3 diffuse=(ambient+sun*sunlight)*invPi+bounce;
  vec3 albedo=mix(vec3(.04),base,metal);
  // Prefiltered specular lobe with Schlick Fresnel. The glints follow the camera.
  vec3 r=normalize(mix(reflect(-view,n),n,rough*rough));
  vec3 spec=lookupLight(r,rough<.255?0.:(rough<.425?1.:(rough<.74?2.:3.)))*env;
  float edge=1.-nv;
  vec3 fresnel=mix(albedo,max(vec3(1.-rough),albedo),edge*edge*edge*edge*edge);
  vec3 result=base*(1.-metal)*diffuse+spec*fresnel*(1.-.57*rough*rough);
  if(sun>0.){
   vec3 h=normalize(view+sunDir);
   float nh=max(dot(n,h),0.),a=rough*rough,a2=a*a,d=(nh*nh*(a2-1.)+1.);
   float g=0.5/max(.001,nl*(nv*(1.-a)+a)+nv*(nl*(1.-a)+a));
   result+=albedo*sunlight*(sun*a2*g*invPi/max(.00001,d*d));
  }
  return result;
 }
#endif
void main(){
 vec4 col=vTint;
 #ifdef PRINT
  vec4 photo=texture2D(sheet,vUV);
  #ifdef JACKET
   vec2 d=abs(vUV-vec2(.507,.521));
   vec2 ink=1.-smoothstep(vec2(.300,.253),vec2(.344,.300),d);
   col.rgb=max(col.rgb,photo.rgb*ink.x*ink.y);
  #else
   col*=photo;
  #endif
 #endif
 #ifdef CUTOUT
  if(col.a<.14)discard;
 #endif
 #ifdef LIT
  col.rgb=shade(col.rgb);
  #ifdef EMISSIVE
   col.rgb+=glow;
  #endif
 #endif
 gl_FragColor=col;
 #include <colorspace_fragment>
}`

export function mobileLight(){
 const {sun,hemi,fill,rim,lamp,cabinet}=lightRig
 sun.updateMatrixWorld();sun.shadow.updateMatrices(sun)
 const depth=tex('art/mobile/depth.webp'),env=tex('art/mobile/light.png')
 for(const map of [depth,env]){
  map.colorSpace=T.NoColorSpace;map.generateMipmaps=false;map.anisotropy=1
  map.minFilter=map.magFilter=map===depth?T.NearestFilter:T.LinearFilter
 }
 const power={value:lamp.intensity}
 const light=l=>({value:l.color.clone().multiplyScalar(l.intensity)})
 const common={sunMap:{value:depth},probe:{value:env},sunSpace:{value:sun.shadow.matrix},
  sunDir:{value:sun.position.clone().normalize()},sunlight:light(sun),sky:light(hemi),
  ground:{value:hemi.groundColor.clone().multiplyScalar(hemi.intensity)},fill:light(fill),
  rim:light(rim),desk:{value:lamp.color},cabinet:{value:cabinet.color},deskPower:power}
 const pool=new Map()
 function get(source,map,ink){
  const lit=!!source.isMeshStandardMaterial
  const glow=lit&&source.emissive.getHex()!==0
  const defines={}
  if(lit)defines.LIT=1
  if(ink)defines.JACKET=1
  if(map)defines.PRINT=1
  if(glow)defines.EMISSIVE=1
  if(source.alphaTest>0)defines.CUTOUT=1
  const key=[Object.keys(defines).join('/'),map?.uuid,source.side,source.transparent,
   source.blending,source.depthWrite,source.polygonOffset,source.polygonOffsetFactor,source.polygonOffsetUnits,
   glow&&source.emissive.getHex(),glow&&source.emissiveIntensity].join(':')
  if(pool.has(key))return pool.get(key)
  const material=new T.ShaderMaterial({name:'Office mobile',defines,
   vertexShader:vertex,fragmentShader:(glow?'uniform vec3 glow;\n':'')+fragment,
   uniforms:{...common,sheet:{value:map},glow:{value:glow?source.emissive.clone().multiplyScalar(source.emissiveIntensity):null}},
   side:source.side,transparent:source.transparent,depthWrite:source.depthWrite,blending:source.blending,
   polygonOffset:source.polygonOffset,polygonOffsetFactor:source.polygonOffsetFactor,
   polygonOffsetUnits:source.polygonOffsetUnits,toneMapped:false})
  material.forceSinglePass=true
  material.map=map
  pool.set(key,material)
  return material
 }
 return {get,update(){power.value=lamp.intensity}}
}

