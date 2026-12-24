// Campus coordinates are local to the street. Looking left from the
// window increases camera yaw. The edges of the Digital School are ±27°.
export const campusPhotos=['epi-stadium','epi-campus','epi-school']
export const campusPhoto=angle=>campusPhotos[angle>.48?0:angle<-.48?2:1]

// Survey points in the 587 × 287 EPI School image. From left to right,
// the rear wing, inner return, coloured corner and end wall share vertices.
// Each section has its own depth and the same street-level datum.
export const schoolCorners=[
 {u:50,v:239,top:[53,84],base:[60,239]},
 {u:314,v:214,top:[314,81],base:[316,214]},
 {u:387,v:252,top:[389,82],base:[386,252]},
 {u:431,v:268,top:[435,79],base:[431,268]},
 {u:548,v:237,top:[555,78],base:[546,238]}
]
export const schoolLevel=.222
export function schoolGround(u,v,eye,distance){
 const heading=.862,q=(u-294)/630,depth=(eye-schoolLevel)*492/(v-101)
 const c=Math.cos(heading),s=Math.sin(heading)
 return [depth*(s+q*c),schoolLevel,distance-depth*(c-q*s)]
}
