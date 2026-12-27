// The plaza alpona. Draw one twelfth as adjoining patches of pigment, then
// turn the stencil around the centre. Shared edges keep every colour on the
// same plane, even along the white outlines and the cutouts in the petals.
import {BufferAttribute,BufferGeometry,Color,ShapeUtils,Vector2} from 'three'

const cream=0xfff3d4,gold=0xffc33c,vermilion=0xd93a34,rose=0x992a42
const indigo=0x25396a,teal=0x057479,leaf=0x78ad50,sky=0x40b9bb
const angle=Math.PI/6
let tile
function stencil(){
  const pieces=[]
  function paint(color,outline,...holes){
    const points=outline.concat(...holes)
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,holes))
      pieces.push([points[i],points[k],points[j],color])
  }
  // t runs from the left edge (-1) to the right edge (1) of the wedge.
  const p=(t,r)=>new Vector2(Math.sin(t*angle/2)*r,Math.cos(t*angle/2)*r)
  const arc=(r,n=8)=>Array.from({length:n+1},(_,i)=>{
    const t=i*2/n-1
    return p(t,typeof r==='number'?r:r(t))
  })
  const strip=(a,b)=>a.concat(b.slice().reverse())
  const band=(color,a,b)=>paint(color,strip(a,b))
  const dot=(t,r,size,n=8)=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n,q=p(t,r)
    return new Vector2(q.x+size*Math.sin(a),q.y+size*Math.cos(a))
  })
  const mirror=side=>side.concat(side.slice(1,-1).reverse().map(([u,r])=>[-u,r])).map(([t,r])=>p(t,r))
  const pair=path=>[-1,1].map(s=>path.map(([t,r])=>p(t*s,r)))

  // Padma at the heart, with rice-white strokes round each petal.
  paint(gold,[p(0,0),...arc(.47,2)])
  band(cream,arc(.47,2),arc(.61,2))
  const lotus=mirror([[0,.7],[.49,.99],[.83,1.48],[.85,1.79],[.69,2.07],[.32,2.32],[0,2.68]])
  const inner=mirror([[0,.91],[.41,1.2],[.65,1.6],[.58,1.92],[0,2.43]])
  const seed=mirror([[0,1.24],[.27,1.51],[.26,1.76],[0,2.03]])
  paint(indigo,strip(arc(.61,2),arc(2.84,4)),lotus)
  paint(cream,lotus,inner)
  paint(vermilion,inner,seed)
  paint(gold,seed)
  band(cream,arc(2.84,4),arc(2.98,4))

  // Paired leaves on either side of a red bud. The garland follows the
  // points of the buds, leaving room between them for a second row.
  const edge=t=>4.45+1.18*(1-Math.abs(t))**1.6
  const bud=mirror([[0,3.12],[.28,3.32],[.38,3.75],[.25,4.2],[0,5.2]])
  const flame=mirror([[0,3.38],[.19,3.64],[.18,3.93],[0,4.56]])
  const leaves=pair([[.21,4.74],[.4,4.09],[.49,3.67],[.86,3.26],[.88,3.9],[.71,4.31]])
  paint(gold,strip(arc(2.98,4),arc(edge)),bud,...leaves)
  paint(rose,bud,flame)
  paint(cream,flame)
  for(const [i,l] of leaves.entries())paint(i?teal:leaf,l)
  const crest=arc(t=>edge(t)+.13)
  band(cream,arc(edge),crest)

  // Blue scallops framing a second flower with a gold centre.
  const wave=t=>6.4+1.5*Math.cos(t*Math.PI/2)
  const petal=mirror([[0,5.99],[.32,6.17],[.48,6.48],[.49,6.82],[.4,7.05],[0,7.6]])
  const eye=dot(0,6.8,.35)
  const berry=dot(0,6.8,.2)
  const petals=pair([[.49,6.24],[.37,5.75],[.4,5.36],[.83,4.99],[.87,5.66],[.77,6.21],[.63,6.58]])
  paint(teal,strip(crest,arc(wave)),petal,...petals)
  paint(cream,petal,eye)
  paint(gold,eye,berry)
  paint(rose,berry)
  const veins=pair([[.59,6.22],[.5,5.76],[.67,5.32],[.61,5.77]])
  for(const [i,l] of petals.entries()){
    paint(sky,l,veins[i])
    paint(indigo,veins[i])
  }
  const top=arc(t=>wave(t)+.12)
  band(cream,arc(wave),top)

  // Vermilion rim with paired marigold drops and rice dots.
  const drops=pair([[.29,8.37],[.31,8.09],[.45,7.77],[.88,7.05],[.82,7.83],[.75,8.2],[.64,8.45],[.51,8.55],[.36,8.53]])
  const pearl=dot(0,8.38,.18)
  paint(vermilion,strip(top,arc(8.8)),...drops,pearl)
  const cores=pair([[.41,8.33],[.43,8.07],[.7,7.6],[.65,8.09],[.55,8.34]])
  for(const [i,l] of drops.entries()){
    paint(gold,l,cores[i])
    paint(rose,cores[i])
  }
  paint(cream,pearl)
  band(indigo,arc(8.8),arc(8.93))
  band(cream,arc(8.93),arc(9.1))
  return pieces
}

// The paint belongs to the court mesh, where it can wear through to the slabs.
export function alponaGeometry(){
  tile??=stencil()
  const count=tile.length*36,xyz=new Float32Array(count*3),up=new Float32Array(count*3),tint=new Float32Array(count*3)
  const index=new Uint32Array(count),color=new Color()
  let n=0
  for(let i=0;i<12;i++){
    const c=Math.cos(i*angle),s=Math.sin(i*angle)
    for(const [a,d,e,col] of tile){
      color.set(col)
      for(const p of [a,d,e]){
        xyz.set([-17.2+c*p.x+s*p.y,-3.284,4.4-s*p.x+c*p.y],n*3)
        up[n*3+1]=1
        color.toArray(tint,n*3)
        index[n]=n
        n++
      }
    }
  }
  return new BufferGeometry().setAttribute('position',new BufferAttribute(xyz,3))
    .setAttribute('normal',new BufferAttribute(up,3)).setAttribute('color',new BufferAttribute(tint,3))
    .setIndex(new BufferAttribute(index,1))
}
