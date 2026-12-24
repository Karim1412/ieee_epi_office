/**
 * IEEE EPI branch jacket. Chair pivot is at floor level under the backrest.
 * The supplied TextureLoader texture is the full, uncropped garment photo.
 */
export function makeHoodie(THREE, texture, compact=false) {
  const T = THREE;
  const { sin, cos, abs, sqrt, max, min, PI, exp } = Math;
  const tau = 2 * PI;
  const mix = (a, b, t) => a + (b - a) * t;
  function smooth(a, b, x) {
    const t = min(1, max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  const gauss = x => exp(-x * x);
  const group = new T.Group();
  group.name = 'IEEE EPI SB • The Art of Innovation';

  // Batch the garment panels, knit seams and hardware by material.
  const batch = () => ({ p: [], i: [], uv: [], c: [] });
  const cloth = batch(), print = batch(), metal = batch();
  function panel(b, cols, rows, point, flip = false, loop = false) {
    if(compact&&cols>6){
      cols=Math.max(6,Math.round(cols*.54))
      rows=Math.max(3,Math.round(rows*.53))
    }
    const start = b.p.length / 3;
    const stride = loop ? cols : cols + 1;
    for (let j = 0; j <= rows; j++) {
      for (let k = 0; k < stride; k++) {
        const u = k / cols, t = j / rows;
        const [x, y, z, shade = 1, s = u, v = t] = point(u, t);
        b.p.push(x, y, z);
        b.uv.push(s, v);
        b.c.push(shade, shade, shade);
        if (j === rows || k === cols) continue;
        const a = start + j * stride + k;
        const d = start + j * stride + (k + 1) % stride;
        if (flip) b.i.push(a, a + stride, d, d, a + stride, d + stride);
        else b.i.push(a, d, a + stride, d, d + stride, a + stride);
      }
    }
  }
  // Parallel-transport frames keep rolled edges smooth even around corners.
  function welt(path, segments, radius, shade = 1.28, b = cloth, sides = 5) {
    if(compact){sides=4;segments=Math.max(4,Math.ceil(segments*.56))}
    const pts = Array.from({length: segments + 1}, (_, i) =>
      new T.Vector3().fromArray(path(i / segments)));
    let n = new T.Vector3(0, 0, 1), binormal;
    panel(b, sides, segments, (u, t) => {
      const j = Math.round(t * segments), p = pts[j];
      if (!u) {
        const v = pts[min(j + 1, segments)].clone().sub(pts[max(j - 1, 0)]).normalize();
        if (abs(n.dot(v)) > .99) n.set(0, 1, 0);
        n.addScaledVector(v, -n.dot(v)).normalize();
        binormal = v.clone().cross(n);
      }
      const a = radius * cos(u * tau), d = radius * sin(u * tau);
      return [p.x + a*n.x + d*binormal.x, p.y + a*n.y + d*binormal.y,
              p.z + a*n.z + d*binormal.z, shade];
    }, false, true);
  }
  const offset = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];

  // The broad back panel hangs clear of the chair, gathering into its hem.
  const top = u => .910 - .012*u*u + .003*sin(3*u) - .027*smooth(.89,1,abs(u));
  const half = .251;
  const join = u => .055 + .0035*cos(8*u) + .002*sin(15*u);
  function back(u,t) {
    const e = abs(u), sag = sin(PI*t), lower = smooth(.64, .93, t);
    const waist = smooth(.895, .922, t);
    const x = u * (half + .013*sag - .016*waist)
             + .008*sin(t*3.8)*sag + .004*sin(11*t + u*1.8)*t;
    const y = mix(top(u), .229 - .018*u + .004*sin(u*7), t)
             + .004*sag*sin(7*u + t*4)
             + .009*t*t*cos(5*u + 1.4);
    const drop = smooth(0, .2, t);
    const ripples = (.003 + .006*e*e + .004*lower)*sin(12*u + 2*t + sin(5*t+u))
                  + (.0016 + .0025*e)*cos(22*u - 3*t + 1.9*sin(4*t-u))
                  + .002*e*sin(37*u + 5*t);
    const crease = (t - .847 - .062*u - .038*cos(4*u)) * 64;
    const gather = .009*gauss(crease) - .006*gauss(crease-1.8)
                 + .008*gauss((t - .897)*66) - .005*gauss((t - .914)*102);
    const z = join(u)*(1-drop) + drop * (.068 + .011*sag + .008*t
                + ripples*(1 - .24*waist) + gather - .012*waist
                + .004*e*e*sin(27*t + 6*u) - .017*Math.pow(e, 8));
    const shade = (1 - .41*e**5 - .18*waist)
                * (1 - .6*gauss((t-.05)*8)*gauss(u*1.65))
                * (1 - .19*gauss(crease - 1.8));
    // Only the central artwork falls within this portion of the source image.
    return [x,y,z,shade, (568 + 444*u)/1122, 1 - (147 + 1188*t)/1402];
  }
  panel(print, 58, 72, (s,t) => back(2*s-1,t), true);
  for (const t of [.913, .926, .994]) {
    welt(s=>back(2*s-1,t), 48, t>.99 ? .003 : .0016, t>.99 ? .72 : 1.4);
  }
  // Top of the jacket wraps the rounded backrest in a continuous shoulder arc.
  function shoulder(u,t) {
    const k = PI*t;
    const edge = smooth(.88,1,abs(u));
    return [half*u + .006*u*edge*sin(k), top(u) + (.049 + .002*cos(10*u))*sin(k),
            join(u)*cos(k), mix(back(u,0)[3],front(u,0)[3],t)
                              + (.13 + .09*cos(9*u))*sin(k)];
  }
  panel(cloth, 42, 11, (s,t) => shoulder(2*s-1,t));
  // The zipped side hangs down the seat side then folds over the seat cushion.
  function front(u,t) {
    const e = abs(u), bend = smooth(.53, 1, t);
    const x = u * (half - .011*t - .012*bend) + .004*sin(9*t)*t;
    const y = mix(top(u), .565 + .006*sin(7*u), t);
    const f = (t - .92 + .12*cos(5*u))*23;
    const z = -join(u) - t*(.025 + .012*sin(11*u-4*t)
            + .007*cos(20*u + 3*t) + .011*gauss(f) - .006*gauss(f-2))
            - .006*gauss(15*u);
    return [x, y, z, .82 + .13*sin(11*u-4*t) - .25*gauss(15*u)];
  }
  function lap(u,t) {
    const a = front(u,1), k = PI*.5*min(1,t*2.6);
    const ripple = (sin(t*18+u*3)+.6*sin(t*29 + u*5) + .5*cos(u*12+t))*.008;
    const hem = smooth(.8,.87,t);
    const x = a[0] + .014*sin(t*4)*u - .014*t*t + .011*t*cos(4*u);
    const y = a[1] - .067*sin(k) + t*ripple + .008*gauss((t-.765)*21)
            - .005*hem + .007*t;
    const z = a[2] - .071*(1-cos(k)) - .232*max(0,t-.385)
            + .021*t*u;
    return [x,y,z,.75 + .085*sin(t*18+u*3) - .18*hem];
  }
  panel(cloth,32,29,(s,t)=>front(2*s-1,t));
  panel(cloth,32,16,(s,t)=>lap(2*s-1,t));
  welt(s=>lap(2*s-1,.804),32,.0017);
  welt(s=>lap(2*s-1,1),32,.004,.75);
  for(const side of [-1,1]) {
    // Side gussets and turned under edges.
    panel(cloth,6,22,(s,t)=>{
      const a=back(side,.51*t), d=front(side,t);
      return [mix(a[0],d[0],s)+side*.005*sin(s*PI),
              mix(a[1],d[1],s),mix(a[2],d[2],s),.54];
    },side>0);
    welt(t=>back(side,t),32,.0033,.68);
    welt(t=>lap(side,t),20,.0035,.8);
    // Front hand pockets flare away from the center zipper.
    const pocket = (u,t) => {
      const q = side*mix(.045, .36+.44*t, u);
      const pt = front(q, .55+.44*t);
      pt[2] -= .004 + .004*sin(PI*t)*sin(PI*u);
      pt[3] = .93;
      return pt;
    };
    panel(cloth,9,9,pocket,side<0);
    welt(t=>pocket(1,t),12,.0031,1.48);
    welt(t=>pocket(t,0),9,.0014,1.28);
    welt(t=>pocket(t,1),9,.0014,1.28);
    // Zipper tape.
    welt(t=>offset(front(.026*side,t),0,0,-.001),24,.0048,.88);
    welt(t=>offset(lap(.026*side,t),0,.0025,-.001),20,.0047,.86);
  }
  welt(t=>offset(front(0,t),0,0,-.002),34,.0023,.55,metal,6);
  welt(t=>offset(lap(0,t),0,.003,-.001),24,.0023,.55,metal,6);
  const tab = front(0,.072);
  welt(t=>offset(tab,.0065*sin(t*tau),-.015+.016*cos(t*tau),-.007-.008*t),
       14,.0022,.87,metal,6);

  // Swept sleeves. Seam placement and diagonal elbow folds differ on each side.
  function sleeve(side,u,t) {
    const a = u*tau, left = side<0, f = left ? -1 : 1;
    const edge = .887;
    const upper = smooth(0,.19,t);
    const cap = sqrt(max(.00015, 1 - (max(0, 1 - t/.155))**2));
    const cuff = smooth(.868,.897,t);
    const base = (.072 - .020*t - .010*cuff) * cap;
    const phase = t + .03*cos(a + 2*t) + .018*f*sin(a*2-2*t);
    const w1 = (phase-.785)*42, w2 = (phase-.844)*58;
    const slant = t - .05*sin(a+.7) + f*.03*cos(2*a);
    const ripple = .004*sin(4*a + t*2.6 + sin(t*5))
                 + .0028*cos(6*a - t*4.9 + 1.2*cos(4*t))
                 + .005*sin(23*slant + 1.4)*gauss((t-.53)*4)
                 + .0055*gauss((slant-.405)*34) - .003*gauss((slant-.442)*35)
                 - .005*gauss((t-.275+.047*f*cos(a+.7))*23)
                 + .009*gauss((t-.210+.044*f*cos(a+.7))*27)
                 + .006*gauss((t-.624+.069*sin(a+1.3))*32)
                 + .0075*gauss(w1) - .0055*gauss(w1-1.5)
                 + .0065*gauss(w2) - .0048*gauss(w2+1.4)
                 + .008*gauss((slant-.267)*28) - .005*gauss((slant-.307)*34)
                 + .006*gauss((t-.862)*66);
    const r = base + cap*ripple*(1-.86*cuff);
    const cx = side*(.224+.050*upper + .007*sin(3.65*t) - .024*t*t)
             + .009*sin(5*t + .9);
    const cy = .950 - (left ? .710 : .658)*t;
    const cz = -.004 + .035*sin(PI*t) + (left ? .063 : .107)*t*t;
    const x = cx + r*cos(a)*(.86-.06*t);
    const y = cy - side*.027*cos(a)*cap*(1-upper)
           + cap*(.007*f*cos(a + t)*t + .006*sin(a)*sin(3*t));
    const z = cz + r*sin(a)*(1.18-.23*cuff);
    const shade = (.81 + .18*side*cos(a))*(1 - .16*cuff)
                * (1 - .18*gauss(w1 - 1.4) - .12*gauss(w2 + 1.4));
    return [x,y,z,shade];
  }
  for(const side of [-1,1]) {
    panel(cloth,32,60,(u,t)=>sleeve(side,u,t),false,true);
    // Cuffs have a rolled lip and dark recessed lining.
    for(const t of [.879,.894,.993]) {
      welt(u=>sleeve(side,u,t),30, t>.99 ? .003 : .0015, t>.99 ? .84 : 1.22);
    }
    const center = sleeve(side,0,1), opposite = sleeve(side,.5,1);
    panel(cloth,24,3,(u,t)=>{
      const p=sleeve(side,u,1);
      return [mix(p[0],(center[0]+opposite[0])/2,t),
              p[1]+.032*t, mix(p[2],(center[2]+opposite[2])/2,t),.30*(1-t)];
    },true,true);
    welt(t=>sleeve(side,.235+.018*sin(t*7+side),.06+.814*t),34,.0017,1.18);
    welt(u=>sleeve(side,u,.145+.037*sin(tau*u+side)),30,.002,1.35);
    welt(t=>shoulder(side*(.69+.21*t),t),19,.0023,1.15);
  }

  // A collapsed hood, folded onto the shoulders. Cross-sections run from the
  // inner neckline over the rear of the hood and back through the dark lining.
  const profile = new T.CatmullRomCurve3([
    [0,.951,-.031],[0,.968,-.060],[0,1.008,-.068],
    [0,1.025,-.055],[0,.986,-.024],[0,.989,.010],
    [0,1.016,.048],[0,1.006,.076],[0,.974,.103],
    [0,.954,.096],[0,.920,.127],[0,.891,.135],
    [0,.871,.123],[0,.842,.114],[0,.820,.081],
    [0,.849,.056],[0,.907,.048],[0,.944,.021]
  ].map(p=>new T.Vector3(...p)),true);
  function hood(u,t) {
    const k = t + .012*sin(6*u+1.5)*sin(PI*t);
    const p=profile.getPoint(k);
    const f=sqrt(max(.0001,1-u*u)), edge = 1-f;
    const ridge=gauss((t-.23)*12);
    const shape=gauss((t-.68)*5.5);
    const x = .164*u + .016*sin(PI*t)*f - .021;
    const y = .94+(p.y-.94)*f + f*(.016*abs(u)+.006*sin(7*u+4*t))
            + .051*shape*f*abs(u)
            - .013*gauss(5*u)*ridge;
    const z = p.z*(1-edge*.81) + f*(.009*cos(9*u+4*t)*sin(t*PI)
            + .004*sin(15*u-7*t) + .004*gauss(20*u));
    return [x,y,z, (1 - .70*ridge - .51*gauss((t-.93)*9))*(1-.33*edge)];
  }
  panel(cloth,40,38,(s,t)=>hood(s*2-1,t));
  welt(s=>hood(2*s-1,.159),40,.0045,1.34,cloth,6);
  welt(s=>hood(2*s-1,.322),40,.0048,1.37,cloth,6);
  welt(t=>hood(0,.354+t*.427),24,.0018,1.42);
  for (const side of [-1,1]) {
    const cord = t => {
      if (t < .26) {
        const a = hood(.44*side,.159), b = front(.29*side,0);
        const q = t / .26;
        return [mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2]-.009,q)-.024*sin(PI*q)];
      }
      const s = (t-.26)/.74;
      const p=front(.29*side+.046*sin(4*s)*s, s*(side<0?.574:.467));
      return offset(p,0,0,-.009 - .01*sin(PI*s));
    };
    welt(cord,24,.0025,1.8,cloth,6);
    welt(t=>cord(.923+t*.077),4,.0034,.72,metal,6);
  }

  function mesh(b, name, material) {
    const g = new T.BufferGeometry();
    for (const [key,array,count] of [['position', b.p, 3], ['color', b.c, 3], ['uv', b.uv, 2]]) {
      g.setAttribute(key, new T.Float32BufferAttribute(array,count));
    }
    g.setIndex(b.i);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  }
  const fleece = new T.MeshStandardMaterial({
    color: 0x17181c, roughness: .92, metalness: 0,
    side: T.DoubleSide, vertexColors: true
  });
  const ink = fleece.clone();
  if (texture) {
    ink.map = texture;
    // Keep the black fleece continuous at the panel edges. Only ink brighter
    // than the fabric base survives. No duplicate image or atlas is needed.
    ink.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec3 garmentInk = texture2D(map, vMapUv).rgb;
          vec2 garmentD = abs(vMapUv - vec2(.507, .521));
          vec2 garmentEdge = smoothstep(vec2(.300, .253), vec2(.344,.300), garmentD);
          float garmentMask = (1.0 - garmentEdge.x)*(1.0 - garmentEdge.y);
          diffuseColor.rgb = max(diffuseColor.rgb, garmentInk*garmentMask);
        #endif
      `);
    };
  }
  mesh(cloth, 'Cotton fleece • hood, sleeves and front', fleece);
  mesh(print, 'Mountain and eagle • printed back', ink);
  mesh(metal, 'Zip and drawcord tips', new T.MeshStandardMaterial({
    color: 0x73777f, roughness:.36, metalness:.73, vertexColors:true, side:T.DoubleSide
  }));
  return group;
}
