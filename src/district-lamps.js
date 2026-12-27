// Poles, bollards and hedges for the kerb of the named zones, in the batches
// of the shared street furniture. Every lamp head hangs 3.4 m over the road
// like the older lamps, where their light and glow already are. Which zone
// gets which stands in district-kerbs.js.
import {Color} from 'three'
import {Batch} from './streetlife-geometry.js'
import {rigPole} from './streetlife.js'

const white=0xffffff,warm=0xffe3a1
// Curved arm from the post to the lamp head, thinner towards the end.
function arm(b,from,out,top,r,col){
  let p=[0,from,0]
  for(let i=1;i<=5;i++){
    const t=i/5,q=[-out*t*(.35+.65*t),from+(top-from)*(1-(1-t)**2),0]
    b.tube(p,q,r*(1-.1*i),col,6);p=q
  }
}
// A slim lamp for quiet residential roads. Its paint is white here and gets
// the colour of the quarter per instance.
function lane(b,e){
  b.tube([0,.128,0],[0,.62,0],.135,white,8,.11,true)
  b.tube([0,.62,0],[0,6.3,0],.078,white,8,.05)
  for(const y of [.62,2.9])b.tube([0,y,0],[0,y+.06,0],.115,white,8)
  arm(b,6.24,3.02,7.5,.05,white)
  b.box(-3.3,7.5,0,.72,.09,.27,white)
  e.box(-3.32,7.445,0,.6,.03,.21,warm)
}
// The tall double lamp of the airport road, one head for the carriageway and
// a small one for the pavement behind it.
function highway(b,e){
  b.box(0,.33,0,.44,.42,.44,0xb8b5ab)
  b.tube([0,.5,0],[0,9.4,0],.125,white,9,.07)
  arm(b,9.2,3.05,9.95,.062,white)
  b.box(-3.36,9.95,0,.86,.1,.32,white)
  e.box(-3.38,9.885,0,.74,.035,.25,0xfff1cf)
  b.tube([0,6.1,0],[1.15,6.5,0],.045,white,6,.035)
  b.box(1.35,6.5,0,.5,.08,.24,white)
  e.box(1.35,6.445,0,.42,.03,.18,warm)
  for(const y of [1.5,1.72,1.94])b.tube([0,y,0],[0,y+.1,0],.13,0xe0b23c,9)
}
// A clipped hedge in a strip of earth with a low stone edge, as long as the
// flower beds of Gulshan Avenue but far cheaper to draw.
const cluster=[0,512,1024,1024]
function hedge(b,l){
  const long=4.1
  for(const s of [-1,1])b.box(s*.43,.2,0,.09,.16,long,0xb5b0a4)
  b.box(0,.17,0,.78,.09,long,0x5a4632)
  for(let i=0;i<5;i++){
    const z=(i/4-.5)*(long-.9)
    for(const turn of [.35,-.35]){
      const dx=Math.sin(turn)*.42,dz=.62
      l.quad([-dx,.2,z-dz],[dx,.2,z+dz],[dx,.98,z+dz],[-dx,.98,z-dz],i%2?0xa8c98a:0x93ba7c,cluster)
    }
  }
  // The clipped top closes the hedge when it is seen from a car or a roof.
  for(const s of [-1,1])l.quad([-.4,.84,s*.97-.97],[.4,.84,s*.97-.97],[.4,.84,s*.97+.97],[-.4,.84,s*.97+.97],0xc3dba4,cluster)
}
// Keeps cars and motorcycles off the corner of a footpath.
function bollard(b){
  b.tube([0,.128,0],[0,.92,0],.072,0x30373a,8,.066,true)
  for(const y of [.62,.78])b.tube([0,y,0],[0,y+.075,0],.078,0xe9e2cc,8)
}
// `lit` holds the glowing parts, which go out in a power cut.
export function zoneLamps(instances,solid,leaves,glow){
  const groups={},lit=[],heads={lane:7.36,highway:9.8}
  for(const [key,draw] of [['lane',lane],['highway',highway]]){
    const b=new Batch(),e=new Batch()
    draw(b,e)
    const light=instances(e,glow,42),post=instances(b,solid,42,true)
    // Ask for the tinted shader at once, not on the first walk to Gulshan.
    post.setColorAt(0,new Color(white))
    groups[key]={post,light,head:heads[key]};lit.push(light)
  }
  const stop=new Batch(),plain=new Batch(),edge=new Batch(),leaf=new Batch()
  bollard(stop);hedge(edge,leaf)
  // The same utility pole without its transformer. Its lamp is drawn already.
  rigPole(plain,new Batch(),0,true,false)
  return {groups,lit,bollards:instances(stop,solid,56,true),plain:instances(plain,solid,72,true),
    hedge:[instances(edge,solid,48),instances(leaf,leaves,48,true)]}
}
