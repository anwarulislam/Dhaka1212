// T3's most recognisable detail is the seamless transition from fluted
// trunks to a field of coloured rosettes. The pattern here is drawn in
// local metres and folded over the column heads, not a photograph.
const porcelain=0xe9e8de,aluminium=0xc6d3d5,steel=0x576873
const accents=[0x327b88,0x597d97,0xffbb51,0xb5714d,0x75adad,0x155666,0x838891,0xd6a358]
const outline=[
  [-1,-1],[-.5,-1],[0,-1],[.5,-1],[1,-1],[1,-.5],[1,0],[1,.5],
  [1,1],[.5,1],[0,1],[-.5,1],[-1,1],[-1,.5],[-1,0],[-1,-.5]
]
function capitals(b,x,z,w,d,y,seed){
  const radius=Math.min(w,d)/2
  const depth=radius*.853,neck=y-depth
  const project=(u,v)=>[x+u*w*.5,y-depth*Math.pow(Math.max(0,1-Math.hypot(u,v)),2.78),z+v*d*.5]
  b.block(x,0,z,1.57,neck,1.57)
  b.cyl(x,0,z,.74,neck+1.22,porcelain,.74,16,'plain')
  b.cyl(x,0,z,.81,.83,steel,.81,16,'metal')
  b.cyl(x,.81,z,.82,.097,aluminium,.82,16,'metal')
  // Split the crown into ribbed, tapering fingers. The small rings where
  // they meet hide the discontinuity between circular columns and bays.
  b.cyl(x,neck-.07,z,.746,depth*.39,aluminium,1.486,16,'plain')
  b.cyl(x,neck-.14,z,.84,.155,porcelain,.84,16,'plain')
  if(b.distant){
    b.cyl(x,neck+depth*.39,z,1.486,depth*.61,porcelain,7,12,'plain')
    return
  }
  for(let i=0;i<16;i++){
    const t=Math.PI*i/8,U=Math.cos(t),V=Math.sin(t)
    if(z>38||Math.abs(x)<34)b.box(x+.738*U,.89,z+.738*V,.092,neck-.89,.092,0xd1d6d4,'plain',-t)
    if(i%2===1)continue
    const p=project(U*.246,V*.246),q=project(U*.561,V*.561),r=project(U,V)
    b.beam(x+.74*U,neck,z+.74*V,p[0],p[1]-.25,p[2],.112,porcelain)
    b.beam(p[0],p[1]-.25,p[2],q[0],q[1]-.24,q[2],.113,porcelain)
    // Raised outer ribs sit flush with the soffit toward each bay edge.
    b.tri(q,r,[q[0],q[1]-.34,q[2]],porcelain)
  }
  // Each triangular light well is inset below its ribs. Flat per-facet
  // colours allow the entire ceiling to share a single triangle batch.
  const inset=(p,a,c)=>[p[0]*.86+.07*(a[0]+c[0]),p[1]*.86+.07*(a[1]+c[1])-.037,p[2]*.86+.07*(a[2]+c[2])]
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    const u=(j-1.5)*.5,v=(k-1.5)*.5
    const centre=project(u,v)
    const loop=outline.map(([a,c])=>project(u+a*.25,v+c*.25))
    for(let i=0;i<16;i++){
      const a=loop[i],c=loop[(i+1)%16]
      b.tri(centre,a,c,porcelain)
      b.tri(inset(centre,a,c),inset(a,c,centre),inset(c,centre,a),accents[(i*3+seed+j*3+k)%8])
    }
    const [px,py,pz]=centre
    b.box(px,py-.175,pz,.502,.191,.502,porcelain,'plain',Math.PI/4)
    b.box(px,py-.212,pz,.262,.052,.262,0xfff6cd,'light',Math.PI/4)
  }
}

export function canopy(b,nx,nz,w,d,front,y){
  const depth=nz*d,width=nx*w,z=front-depth/2
  b.box(0,y+.034,z,width+1.29,1.26,depth+1.28,0xcbdbdf,'plain')
  b.box(0,y+.014,z,width+1.41,.173,depth+1.401,porcelain,'plain')
  b.box(0,y+1.181,z,width+1.401,.126,depth+1.41,aluminium,'metal')
  for(let i=0;i<nx;i++){
    const x=(i-(nx-1)*.5)*w
    for(let j=0;j<nz;j++)capitals(b,x,front-d*(j+.5),w,d,y,i*7+j*3)
    if(!b.distant)for(let t=-2;t<2;t++){
      b.box(x+t*w/4,y+.18,front+.655,.029,1,.026,steel,'metal')
    }
  }
}
