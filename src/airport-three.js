import * as T from 'three'
import {canopy} from './airport-three-canopy.js'
import {concourse,deck,steps,baggage,panel,glazing} from './airport-three-hall.js'
import {apron} from './airport-three-apron.js'
import {forecourt} from './airport-three-forecourt.js'
import {thirdGrounds} from './arrivals-canopy.js'
import {doors,third as arrivals} from './arrivals-plan.js'

const ivory=0xe9e9e3,slate=0x344858,metal=0x98a5af,navy=0x123149,gold=0xffde7e
const sides=[-1,1],gates=[-80,-48,0,48,80]
let windowMaterial
function tintedGlass(){
  const m=new T.MeshStandardMaterial({depthWrite:false,transparent:true,opacity:.194,metalness:.08,roughness:.216})
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      // More sky and less of the concourse at a grazing angle.
      vec3 eye=normalize(vViewPosition);
      float grazing=1.-abs(dot(normal,eye));
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float horizon=smoothstep(-.07,.31,ray.y);
      float lum=clamp(length(irradiance)*.23,.04,.82);
      outgoingLight=mix(outgoingLight,vec3(.58,.76,.91)*lum,.22+.38*horizon);
      diffuseColor.a+=.42*grazing+.145*horizon;
      #include <opaque_fragment>
    `)
  }
  return m
}
export function prepareTerminalThree(chunk){
  if(!chunk?.node)return
  for(const mesh of chunk.node.children){
    if(mesh.userData.mechanism==='dac-pane'){
      windowMaterial??=tintedGlass()
      mesh.material=windowMaterial
      mesh.castShadow=false
    }
  }
}
function rooftop(b){
  b.sign(-85.8,22.161,51.77,46.1,4.35,'HAZRAT SHAHJALAL','transparent',navy)
  b.sign(-37.57,22.161,51.77,53.26,4.35,'INTERNATIONAL AIRPORT','transparent',navy)
  b.sign(1.34,22.161,51.77,27.63,4.35,'TERMINAL 3','transparent',navy)
  b.sign(60.97,22.181,51.77,97.24,4.35,'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর   •   টার্মিনাল ৩','transparent',navy)
  b.box(0,22.55,51.574,214,.1,.124,slate,'metal')
  for(let n=-17;n<=17;n++){
    b.box(n*6.18,22.14,51.5,.145,.61,.18,slate,'metal')
    if(!b.distant)b.box(n*6.18,21.12,51.69,.07,1.089,.05,slate,'metal')
  }
}
function entrances(b,x,y){
  b.with(x,y,38,0,()=>{
    b.box(0,3.29,.16,7.84,.374,.492,metal,'metal')
    for(const s of sides){
      b.solid(s*3.769,0,0,.345,3.52,.91,metal,'metal')
      b.moving('dac-door'+x+'/'+s,()=>{
        b.box(1.793*s,.117,.183,3.58,.279,.133,metal,'metal')
        b.box(1.793*s,3.201,.183,3.58,.116,.133,metal,'metal')
        b.box(.057*s,.079,.183,.107,3.178,.119,slate,'metal')
        b.box(1.793*s,1.216,.183,3.58,.192,.087,0x136b72,'plain')
        b.box(1.793*s,1.504,.183,3.58,.038,.087,ivory,'light')
      })
    }
    b.box(0,.082,.32,7.81,.009,2.79,slate,'plain')
    b.box(0,3.429,1.141,8.843,.09,2.121,metal,'metal')
    b.box(0,3.476,2.124,8.927,.106,.172,ivory,'metal')
    for(const j of [-4.266,4.266]){
      b.beam(j,3.368,2.071,j,4.812,.09,.03,slate)
      b.box(j,3.377,1.126,.047,.066,2.107,slate,'metal')
    }
    panel(b,0,3.58,.48,7.96,1.052,x===0?'টার্মিনাল ৩   /   TERMINAL 3':y?'বহির্গমন   /   Departures':'আগমন   /   Arrivals',navy,gold)
  })
}
function front(b){
  // A continuous mullion grid except where the doors slide into their
  // pockets. The middle three-storey bay looks into the central atrium.
  const spans=[-114,-83.58,-76.42,-51.58,-44.42,-3.58,3.58,44.42,51.58,76.42,83.58,114]
  for(let i=0;i<spans.length-1;i++){
    const x=(spans[i]+spans[i+1])/2,w=spans[i+1]-spans[i]
    if(i%2){
      entrances(b,x,0)
      if(x!==0)entrances(b,x,deck)
      glazing(b,x,3.38,38,w,deck-3.38,.129)
      const h=x===0?deck:deck+3.38
      glazing(b,x,h,38,w,19.44-h,.129)
      continue
    }
    b.block(x,0,38,w,19.44,.16)
    glazing(b,x,0,38,w,19.44,.129)
    b.box(x,0,38,w,.39,.262,metal,'metal')
  }
  for(let i=-57;i<=57;i++){
    const x=i*2,head=gates.includes(x)||gates.includes(x+2)||gates.includes(x-2)?(Math.abs(x)>4?9.13:3.44):0
    const span=i%4===0?.211:.079
    b.box(x,head,38,span,19.52-head,span+.16,slate,'metal')
  }
  for(const y of [3.43,5.76,9.18,12.13,15.07,18.07,19.44])
    b.box(0,y,38,228,y===5.76?.31:.091,.249,slate,'metal')
  for(const s of sides){
    panel(b,s*19.63,10.637,38.53,13.93,1.426,s>0?'টিকিট   /   Tickets':'বাস ও রেল   /   Transport',navy,ivory)
    panel(b,s*16.352,4.459,48.716,5.85,.976,s>0?'ট্যাক্সি   /   Taxi   →':'←   বাস   /   Bus',navy,gold)
    for(const k of sides)b.box(s*16.352+k*2.38,5.48,48.716,.063,12.5,.061,slate,'metal')
  }
  panel(b,0,8.282,38.412,18.648,2.387,'ঢাকা   /   DHAKA   •   DAC',navy,ivory)
  panel(b,0,4.956,38.457,12.476,1.336,'আগমন   /   Arrivals    G',0x12685f,ivory)
}
function walls(b){
  for(const s of sides){
    b.block(114*s,0,2,.15,19.44,72)
    glazing(b,114*s,0,2,.128,19.44,72)
    b.box(114*s,0,2,.323,.54,72,metal,'metal')
    for(let i=-34;i<=38;i+=3)b.box(114*s,0,i,.326,19.44,.106,slate,'metal')
    for(let i=1;i<=6;i++)b.box(114*s,i*2.97,2,.257,.129,72,slate,'metal')
  }
  b.block(0,0,-34,228,21,.23)
  glazing(b,0,deck,-34,228,19.44-deck,.142)
  b.box(0,0,-34,228,deck,.31,metal,'metal')
  for(let i=-114;i<=114;i+=3)b.box(i,deck,-34,.12,19.44-deck,.283,slate,'metal')
  for(let i=1;i<5;i++)b.box(0,deck+i*2.97,-34,228,.112,.31,slate,'metal')
  b.box(0,deck+1.02,-33.832,228,.088,.087,slate,'metal')
  for(const s of sides){
    panel(b,s*22.69,deck+4.91,-33.77,6.48,1.821,s>0?'GATE  05':'GATE  07',navy,gold)
    panel(b,s*22.69,2.66,-33.77,8.39,1.244,'বাংলাদেশে স্বাগতম',0x0a7163,ivory)
  }
}

export function animateTerminalThree(chunk,x,z,time,g,a,dt){
  if(chunk.distant)return
  steps(chunk,time)
  baggage(chunk,time)
  for(const p of gates){
    const dist=Math.max(Math.abs(x-p)-3,Math.abs(z-38))
    const open=Math.max(0,Math.min(1,(7-(p===arrivals.u?Math.min(dist,doors.third):dist))*.26))
    for(const s of sides)chunk.move('dac-door'+p+'/'+s,s*3.53*open,0,0)
  }
  if(g?.type==='foot'&&dt>0&&z>4&&z<16&&Math.abs(x)>.46&&Math.abs(x)<3.56&&
      Math.abs(g.pos.y-(16-z)*deck/12)<.39){
    const next=z-Math.sign(x)*Math.min(.16,.74*dt),h=chunk.blocks.height(x,next,g.pos.y)
    if(h!==null){
      const q=a.world([x,next])
      g.pos.set(q.x,h,q.z)
    }
  }
}

export function terminalThree(b){
  for(const part of terminalThree.parts)part(b)
}
// One after another, each of them in a frame of its own (landmark-kit.js).
terminalThree.parts=[b=>b.with(0,.08,arrivals.shift,0,()=>thirdGrounds(b)),b=>b.with(0,-1.48,0,0,()=>rooftop(b)),b=>canopy(b,12,5,20,18,51,19.52),front,walls,concourse,apron,forecourt]
