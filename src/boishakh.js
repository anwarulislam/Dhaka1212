import {compileSite} from './landmark-kit.js'

// Lines of pennants and two original masks at the TSC entrance. All parts
// share the building instance batches and release when the campus streams out.
export function festivalGate(b){
  const red=0xc63228,orange=0xffad23,leaf=0x087469,pale=0xffe3a2,dark=0x302526
  const flags=[red,orange,pale,leaf,0x228fb2,0xb42b68]
  for(const z of [11,21,29]){
    for(const s of [-1,1])b.cyl(s*6.75,0,z,.066,5.4,0xae8b52,.053,8,'wood')
    const edge=x=>4.28+x*x*.022
    for(let i=0;i<27;i++){
      const x=-6.75+i*.5,y=edge(x)
      b.beam(x,y,z,x+.5,edge(x+.5),z,.013,dark)
      b.tri([x+.04,y,z],[x+.25,y-.45,z+.08*Math.sin(x*4)],[x+.46,edge(x+.5),z],flags[(i+z)%6])
    }
  }
  b.sign(0,3.07,11,8.44,1.08,'শুভ নববর্ষ',red,pale)
  for(const s of [-1,1])b.with(s*6.75,2.8,29,-s*.21,()=>{
    b.ball(0,-1,0,1,1,.19,orange)
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8
      b.box(Math.sin(a)*1.04,Math.cos(a)*1.04-.11,0,.215,.23,.09,j%2===0?leaf:red)
    }
    for(const k of [-1,1]){
      b.ball(.43*k,-.076,.146,.356,.36,.084,red)
      b.ball(.43*k,.007,.221,.266,.273,.042,pale)
      b.ball(.43*k,.108,.258,.162,.164,.042,dark)
      b.tri([k*.89,.61,0],[k*1.08,1.29,0],[k*.23,.81,0],red)
      b.beam(k*.63,-.31,.177,k*.16,-.73,.15,.051,leaf)
    }
    b.tri([-.22,.056,.237],[.21,.05,.237],[0,-.47,.341],dark)
  })
}
export function boishakh(g,scene){
  const tsc=g.landmarks.byId.get('tsc')
  let flags
  return function update(override){
    if((g.clock.boishakh||override)&&!g.landmarks.remote&&Math.hypot(g.pos.x-tsc.x,g.pos.z-tsc.z)<143){
      if(!flags){
        flags=compileSite({...tsc,id:null,build:festivalGate})
        scene.add(flags.node)
        tsc.iftarPeople=[[-5,18],[-4.15,22],[5,24],[5.8,16],[7,10],[3,4],[-4,-16],[2,12]].map(([x,z],i)=>({x,z,y:0,yaw:1.5*i}))
      }
    }else if(flags){flags.dispose();flags=null;tsc.iftarPeople=null}
  }
}

// Register the ink block by aligning its four crosses with the printed
// outlines. A motionless canvas keeps input identical on phones and laptops.
export function printWorkshop(board,done,variant){
  const stage=board.querySelector('.pastime'),canvas=stage.querySelector('canvas'),c=canvas.getContext('2d')
  const mark=stage.querySelector('output')
  let x=variant%2?-66:48,y=variant%3?54:-48,pressed=false
  const red='#bd4026',gold='#ffa735',black='#172f2a',green='#047466'
  function disk(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  }
  function reg(px,py,color){
    c.strokeStyle=color;c.lineWidth=2;c.beginPath()
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=px+i*152,b=py+j*158
      c.moveTo(a-12,b);c.lineTo(a+12,b);c.moveTo(a,b-12);c.lineTo(a,b+12)
    }
    c.stroke()
  }
  function draw(){
    c.fillStyle='#e9c688';c.fillRect(0,0,440,440)
    c.save();c.translate(220,218);reg(0,0,black)
    for(let i=0;i<24;i++){
      c.rotate(Math.PI/12);disk(152,0,20,i%2?green:red);disk(160,0,5,gold)
    }
    disk(0,0,139,black);disk(0,0,134,gold);disk(0,0,121,red)
    for(const k of [-1,1]){disk(k*57,-10,62,black);disk(k*57,-10,57,'#fff1c0')}
    c.translate(x,y);reg(0,0,red);c.globalAlpha=pressed?1:.78
    for(const s of [-1,1]){
      disk(57*s,-10,41,green);disk(57*s,-10,29,black);disk(57*s-9,-21,9,'#fff1c0')
      for(let j=0;j<6;j++)disk(s*(18+j*10),90-j*6,5,black)
    }
    c.fillStyle=black;c.beginPath();c.moveTo(0,68);c.lineTo(-18,15);c.lineTo(18,15);c.fill()
    c.restore()
    c.textAlign='center';c.font='bold 21px "Noto Sans Bengali", sans-serif';c.fillText('শুভ নববর্ষ',220,422)
    mark.textContent=pressed?'Printed!':Math.abs(x)<=5&&Math.abs(y)<=5?'Aligned · Press the block':'Match the red and black crosses.'
  }
  const shift=(x1,y1)=>{x=Math.max(-96,Math.min(96,x+x1));y=Math.max(-96,Math.min(96,y+y1));draw()}
  function stamp(){
    if(pressed)return
    if(Math.abs(x)>5||Math.abs(y)>5){mark.textContent='Check the corners and try again.';return}
    pressed=true;draw();done()
  }
  const keys={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}
  for(const button of stage.querySelectorAll('[data-nudge]'))button.onclick=()=>shift(...keys[button.dataset.nudge])
  stage.querySelector('[data-press]').onclick=stamp
  let drag
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{
    if(!drag)return
    const f=440/canvas.getBoundingClientRect().width
    shift(Math.round(drag[2]+(e.clientX-drag[0])*f)-x,Math.round(drag[3]+(e.clientY-drag[1])*f)-y)
  }
  draw()
  return e=>{
    if(e.code==='Enter'){stamp();return true}
    if(keys[e.code]){shift(...keys[e.code]);return true}
  }
}
