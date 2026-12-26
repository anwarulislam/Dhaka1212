// Ordinary named schools and mosques share footprint-sized components.
// The large walkable landmarks are modelled separately in dhaka-*.js.
import {streetBoard} from './street-signs.js'
const ivory=0xeee2c9,brass=0xc39744
const prayer=[[0xe6efea,0x277261],[0xf6e2bd,0x245d81],[0xdaada0,0x884733],[0xd1ece4,0x086c65]]
const school=[[0xf7eacb,0x31527a],[0xdca48a,0x8e342f],[0xcbe3e9,0x1d6063],[0xffde9e,0x774539]]

function crown(b,x,h,z,r,accent){
  b.lathe(x,h,z,[[0,r*.86],[.4,r*.87],[.52,r*.93]],ivory,'mosaic',12)
  b.lathe(x,h+.52,z,[[0,r*.93],[.29*r,r],[.61*r,r*.89],[.9*r,r*.62],[1.2*r,.074]],accent,'plaster',14)
  b.lathe(x,h+.52+1.19*r,z,[[0,.09],[.14,.17],[.32,.071],[.79,.013]],brass,'trim',7)
}

function roofline(b,a,h,accent,style){
  const {w,d}=a
  const r=Math.min(w*.236,d*.38,3.4)
  if(style===2){
    // Brick parapet and square lantern with deeply shaded openings.
    b.box(0,h,-d/2,r*1.6,1.45,r*1.6,ivory,'arcade')
    b.box(0,h+1.44,-d/2,r*1.82,.16,r*1.82,accent)
  }else if(style===1&&w>11){
    for(const n of [-1,0,1])crown(b,n*w*.29,h,-d*.51,n?w*.112:w*.145,accent)
  }else crown(b,0,h,-d*.56,r,accent)
  const height=3.4+(a.seed>>>4)%6
  for(const s of (style===3||style===1?[-1,1]:[a.seed%3?1:-1])){
    const x=s*(w/2-.84)
    b.lathe(x,h,-.92,[[0,.53],[height-.82,.39],[height-.63,.72],[height-.37,.72],[height-.31,.4],[height+.6,.4]],ivory,'plaster',8)
    b.lathe(x,h+height-.62,-.92,[[0,.74],[.22,.74]],accent,'mosaic',8)
    crown(b,x,h+height+.6,-.92,.49,accent)
  }
}

export function streetHall(b,a){
  const {w,d,seed,civic}=a,mosque=civic[0]==='mosque'
  const style=(seed>>>8)%4,[wall,accent]=(mosque?prayer:school)[style]
  const levels=2+(seed>>>13)%(mosque?2:4),step=mosque?4:3.38,h=step*levels
  const bays=Math.min(9,Math.max(3,Math.floor(w/3)|1)),pitch=w/bays
  const brick=mosque?style===2:style===1
  b.box(0,-.05,-d/2-.28,w,h+.05,d-.56,wall,brick?'brick':'plaster')
  b.box(0,h,-d/2,w,.24,d,ivory,'concrete')
  b.box(0,h+.24,-.08,w,.48,.21,wall,mosque?'arcade':'plaster')
  b.box(0,h+.72,-.08,w,.12,.26,accent)
  for(let k=0;k<levels;k++){
    const y=k*step
    b.box(0,y,-.17,w,.22,.84,accent)
    for(let i=0;i<bays;i++){
      const x=(i+.5)*pitch-w/2,door=!k&&i===(bays>>1)
      if(mosque){
        b.panel(x,y+.24,-.51,pitch*.85,3.4,door?'portal':'arch',ivory)
        b.panel(x,y+3.65,-.5,pitch,.33,'mosaic')
      }else{
        b.panel(x,y+(door?.21:.68),-.52,pitch*.79,door?2.84:2.1,door?'entry':'shutters',door?ivory:wall)
        b.box(x,y+2.89,-.26,pitch*.9,.105,.74,ivory)
      }
    }
    if(!mosque&&k>0){
      b.box(0,y+.23,-.04,w,.46,.18,wall,'plaster')
      b.panel(0,y+.68,.04,w,.73,'rail')
      b.box(0,y+1.38,.04,w,.08,.11,accent)
    }
  }
  for(let i=0;i<=bays;i++)
    b.box(i*(w-.24)/bays-(w-.24)/2,0,-.16,.24,h,.66,mosque?ivory:accent,mosque?'stripe':'plaster')
  if(mosque)roofline(b,a,h+.24,accent,style)
  else{
    const x=(seed%2?1:-1)*(w/2-1.38)
    b.box(x,h+.24,-d*.55,2.47,2.38,3.5,wall,'plaster')
    b.box(x,h+2.62,-d*.55,2.73,.21,3.69,accent)
    b.box(x,.2,.15,.47,h+.8,.31,ivory)
    for(let i=1;i<levels;i++)b.box(x,i*step+.25,.33,.3,step-.65,.13,accent,'battens')
  }
  const width=Math.min(w*.84,9),height=Math.min(1.76,width*.235)
  b.box(0,step-.48,.24,width,height,.37,accent)
  if(civic[1])streetBoard(b,a,0,step-.41,.44,width-.14,height-.14,'trim')
  else b.panel(0,step-.41,.44,width-.14,height-.14,'mosaic')
}
