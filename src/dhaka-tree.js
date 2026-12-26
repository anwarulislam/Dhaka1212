// One pair of indexed meshes per species and detail level. Local -X faces
// the road. The two meshes use the solid and cutout parts of streetlife's
// existing atlas, including the chase-camera fade on the cutout material.
import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'

const tau=Math.PI*2
const vec=(x,y,z)=>new Vector3(x,y,z)
const offset=(p,a,r,h)=>vec(p.x+Math.cos(a)*r,p.y+h,p.z+Math.sin(a)*r)

function surface(){
  const positions=[],normals=[],uvs=[],colors=[],indices=[]
  function point(p,n,c,light,u=.988,v=.012){
    positions.push(p.x,p.y,p.z)
    normals.push(n.x,n.y,n.z)
    colors.push(c.r*light,c.g*light,c.b*light)
    uvs.push(u,v)
    return positions.length/3-1
  }
  function geometry(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setAttribute('normal',new Float32BufferAttribute(normals,3))
    g.setAttribute('color',new Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new Float32BufferAttribute(uvs,2))
    g.setIndex(indices)
    g.computeBoundingSphere()
    return g
  }
  return {point,indices,geometry}
}

// Keep the ridges running along the grain as each tapered limb bends.
// Elliptical, uneven cross sections catch narrow highlights on the bark.
function limb(bark,wood,sides,rings){
  const axis=vec(),u=vec(1,0,0),v=vec(),n=vec(),p=vec()
  let last
  for(let j=0;j<rings.length;j++){
    const [centre,radius,tint=wood]=rings[j]
    axis.subVectors(rings[Math.min(j+1,rings.length-1)][0],rings[Math.max(j-1,0)][0]).normalize()
    // Distant branches end in a single tip, saving a ring inside the canopy.
    if(!radius){
      const tip=bark.point(centre,axis,tint,.8)
      for(let i=0;i<sides;i++)bark.indices.push(last+i,tip,last+(i+1)%sides)
      return
    }
    if(Math.abs(axis.dot(u))>.98)u.set(0,0,1)
    u.addScaledVector(axis,-u.dot(axis)).normalize()
    v.crossVectors(u,axis)
    let start
    for(let i=0;i<sides;i++){
      const a=tau*i/sides+.16,grain=Math.sin(a*3+.43)+.55*Math.cos(a*5)
      n.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
      p.copy(centre).addScaledVector(n,radius*(1+grain*.049))
      // The hand-painted bands follow the uneven surface of the bark.
      if(centre.y>.5&&centre.y<1.26)p.y+=.015*grain+.012*Math.sin(a)
      const light=(.87+.12*grain+.085*n.y)*(centre.y<.23?.54:1)
      const id=bark.point(p,n,tint,light)
      if(!i)start=id
      if(j){
        const next=(i+1)%sides
        bark.indices.push(last+i,id,last+next,last+next,id,start+next)
      }
    }
    last=start
  }
}

// Curved leaf sprays. The outer corners of both 1024px tiles are empty.
// Clip those corners up close, and bend each spray towards its own centre
// of growth. Shared radial normals soften the seams between sprays.
const rim=[[-.54,-1],[.54,-1],[1,-.44],[1,.44],[.54,1],[-.54,1],[-1,.44],[-1,-.44]]
const flat=[[-1,-1],[1,-1],[1,1],[-1,1]]
function spray(leaf,detail,o,a,w,h,pitch,tile,tint,light,roll=0){
  const tang=vec(Math.cos(a),0,Math.sin(a))
  const up=vec(-Math.sin(a)*Math.sin(pitch),Math.cos(pitch),Math.cos(a)*Math.sin(pitch))
  const out=vec().crossVectors(tang,up)
  if(roll){
    tang.applyAxisAngle(out,roll)
    up.crossVectors(out,tang)
  }
  const p=vec(),n=vec()
  function vertex(x,y){
    const bow=detail?.34*Math.min(w,h)*(1-x*x-y*y):0
    p.copy(o).addScaledVector(tang,x*w).addScaledVector(up,y*h).addScaledVector(out,bow)
    n.copy(out).addScaledVector(tang,x*.83).addScaledVector(up,y*.69).normalize()
    // The painted tiles already have dark lower leaves. Warm bounced
    // light keeps those leaves readable from underneath the boughs.
    return leaf.point(p,n,tint,light*(1.25-.13*y-.075*x*x),.25+tile*.5+x*.247,.5+y*.222)
  }
  if(detail){
    const hub=vertex(0,0)
    for(let i=0;i<rim.length;i++){
      const k=vertex(...rim[i])
      leaf.indices.push(hub,k,i===rim.length-1?hub+1:k+1)
    }
  }else{
    const [a,b,c,d]=flat.map(([x,y])=>vertex(x,y))
    leaf.indices.push(a,b,c,a,c,d)
  }
}

// The olive atlas has little red in linear RGB. Tint its cutouts into
// narrow coral and vermilion sprays so the flowers share the camera fade
// and lighting of the surrounding leaves, even right below a low branch.
const flowers=[new Color(6.3,.54,1.1),new Color(5.4,.65,.92),new Color(7.3,.41,.73)]
function blossom(leaf,o,a,w,id,detail){
  const tilt=Math.sin(id*5.18+.26),t=a+.24*tilt
  const centre=offset(o,t,w*(.72+.074*Math.cos(id*3.91)),.17+.27*Math.sin(id*4.98))
  const span=(id%2?.38:.53)+.12*Math.cos(id*4.76)
  const pitch=.44+.27*Math.cos(id*2.88),roll=tilt*.23
  spray(leaf,detail,centre,t-Math.PI/2,span,.119+.066*Math.abs(tilt),pitch,id%2,flowers[id%3],1,roll)
  // Break up the ends of the longer drifts. Use the same asymmetrical
  // little offshoot in the distant tree so the colour survives the switch.
  if(!(id%2)){
    const side=id%4?-1:1
    const lip=offset(centre,t-Math.PI/2,side*span*.78,side*span*roll+.15)
    spray(leaf,detail,lip,t-Math.PI/2+side*.44,span*.51,.116,.21,1,flowers[(id+1)%3],.86,-roll)
  }
}

export function dhakaTree(style,detail=true){
  const bark=surface(),leaf=surface()
  const mast=style===1,flame=style===2
  const wood=new Color([0x886954,0x806e5d,0x8c6a55][style])
  const tint=new Color([0xe0f4d3,0xb1dec7,0xe6f6c1][style])
  const white=new Color(0xe5dec4),red=new Color(0xb73b2b)
  const r=mast?.14:flame?.184:.218
  const base=vec(0,.10,0),fork=vec(mast?-.02:-.12,mast?3.66:3.34,flame?-.08:.068)
  const mid=vec(-.054,mast?5.64:4.85,.145),top=vec(mast?.05:-.27,mast?9.08:6.16,-.17)
  const band=(y,scale,col)=>[base.clone().lerp(fork,(y-base.y)/(fork.y-base.y)),r*scale,col]
  // Whitewash and a band of faded red follow the trunk's ridges. The paint
  // changes in the mesh, avoiding overlapping cylinders that flicker at range.
  const trunk=[[base,r*1.37,white]]
  if(detail)trunk.push(band(.35,1.08,white))
  trunk.push(band(.71,1.01,white),band(.74,1,red),band(.92,.98,red),band(.95,.98,white),band(1.22,.95,white),band(1.25,.945,wood))
  if(detail)trunk.push([vec(-.042,2.16,.015),r*.89])
  trunk.push([fork,r*.79])
  if(detail)trunk.push([mid,r*.54])
  trunk.push([top,.024])
  limb(bark,wood,detail?11:4,trunk)
  if(detail){
    for(let i=0;i<6;i++){
      const a=i*tau/6+.2*Math.cos(i*7)
      limb(bark,wood,4,[
        [offset(base,a,r*.65,.32),.064,white],
        [offset(base,a,r*1.21,.114),.078,white],
        [offset(base,a,.373+.03*Math.sin(7*i),.008),.018]
      ])
    }
  }

  function tuft(o,a,w,h,id,light){
    const tile=id%2
    spray(leaf,detail,o,a,w,h,.21+.19*Math.sin(id*3.85),tile,tint,light)
    spray(leaf,detail,o,a+1.59,w*.91,h*.96,-.31,1-tile,tint,light*.94)
    if(detail){
      // Vary the slope and reach of the underside across neighbouring tufts.
      const slope=.99+.2*Math.sin(2.7*id)
      spray(leaf,true,o,a+.71,w*.82,w*.72,-slope,tile,tint,light*1.13)
    }
  }
  if(mast){
    // Debdaru: a tall central leader with long pendulous fans in a spiral.
    for(let i=0;i<18;i++){
      const a=i*2.4,t=i/17
      const root=mid.clone().lerp(top,t)
      const span=1.03-.58*t+.11*Math.cos(a*2)
      const elbow=offset(root,a,span*.62,.19)
      const end=offset(root,a-.24,span,-.34)
      if(detail)limb(bark,wood,4,[[root,.044],[elbow,.031],[end,.012]])
      else if(i<5)limb(bark,wood,3,[[root,.041],[end,0]])
      tuft(end,a-1.34,.74-.33*t,1.08-.27*t,i,.84+.26*t)
      if(detail) {
        const tip=offset(end,a,.15,-.44)
        spray(leaf,true,tip,a-1.57,.43-.2*t,.79,-.19,i%2,tint,.8+.21*t)
      }
    }
    tuft(top,2.1,.48,.91,18,1.09)
  }else{
    // Rain trees fill out a broad spreading umbrella. Krishnachura forks
    // open lower, leaving windows of sky beneath its flowering tiers.
    const count=flame?6:7
    for(let i=0;i<count;i++){
      const a=i*tau/count+.22*Math.sin(i*5)+.34
      const start=fork.clone().lerp(mid,.09*(i%4))
      const reach=(flame?2.09:2.49)+.32*Math.sin(a*5.43)
      const high=(flame?5.61:5.89)+(flame?.49:.68)*Math.cos(a*2.36)
      const rise=high-5.1
      const knee=offset(start,a+.25,.43,4.31-start.y+.2*rise)
      const elbow=offset(knee,a-.18,reach*.47,.37+.25*rise+.12*Math.sin(a))
      const end=offset(start,a,reach,high-start.y)
      const tip=offset(start,a+.49,reach*.78,high-start.y+.47+.24*Math.cos(a*3))
      if(detail){
        limb(bark,wood,6,[[start,.106],[knee,.089],[elbow,.055],[end,.023]])
        const split=offset(elbow,a+1.35,.56,.26)
        limb(bark,wood,4,[[elbow,.049],[split,.035],[tip,.017]])
        // A lower, finer branch under each crown breaks the clean fork.
        const twig=offset(elbow,a-.94,.79+.22*Math.sin(a),.29+.16*Math.cos(a*4))
        limb(bark,wood,3,[[elbow,.029],[twig,.014]])
        spray(leaf,true,twig,a-2.55,.63,.58+.10*Math.sin(a),.21,i%2,tint,1.24)
      }else limb(bark,wood,3,[[start,.115],[knee,.08],[end,0]])
      const w=(flame?1.25:1.55)+.17*Math.sin(a*4.23)
      tuft(end,a-1.27,w,flame?.72:.98,2*i,.94+.08*Math.cos(a))
      if(flame)blossom(leaf,end,a,w,2*i,detail)
      tuft(tip,a+.21,w*.85,flame?.73:.91,2*i+1,1.06)
      if(flame)blossom(leaf,tip,a+.49,w*.85,2*i+1,detail)
    }
    tuft(top,.12,1.45,1.02,6,1.07)
    tuft(offset(top,.8,.65,.41),2.23,1.14,.91,5,1.12)
  }
  return {bark:bark.geometry(),leaf:leaf.geometry()}
}
