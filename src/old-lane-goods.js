// What stands in the open shops and workshops of the old lanes. Each trade
// fills a shallow room: x across, the street at z 0, the back wall at z -r,
// `p` the height of its floor. Only five kinds of cylinder are used, because
// every other proportion would be one more draw call for the whole lane.
//
// The trades are the ones that articles about these streets describe (see
// old-lane-plan.js and shankhari-plan.js). How a shop is arranged is invented.
const iron=0x303635,wood=0x6b4429,pale=0xb78a58,brass=0xd9a945,cream=0xf1e4c8,white=0xf6f1e4,card=0xa87d4c,jute=0xb59a6c,red=0x9c2430,copper=0xb4693f
const vivid=[0xd8323c,0x1f7fc4,0xf2b21c,0x1d9a5a,0xd63f94,0xf07b22,0x6a3fae,0x12a2a8]
const deep=[0x7c2230,0x1d5a56,0x23486b,0xa9682a,0x5b2a4a,0x5b6b38]
const pick=(list,i)=>list[((i%list.length)+list.length)%list.length]
export const rod=(b,x,y,z,r,h,c,f='metal')=>b.cyl(x,y,z,r,h,c,r,8,f)
export const cup=(b,x,y,z,r,h,c,f='metal')=>b.cyl(x,y,z,r,h,c,r*1.4,8,f)
export const taper=(b,x,y,z,r,h,c,f='metal')=>b.cyl(x,y,z,r,h,c,r*.7,8,f)
export const spike=(b,x,y,z,r,h,c,f='plain')=>b.cyl(x,y,z,r,h,c,r*.3,8,f)

// Boards on the back wall. `fill` gets x, the height of the board and its
// number, for as many things as fit.
function shelves(b,w,r,p,from,rows,gap,step,fill,col=wood,deepness=.34){
  for(let j=0;j<rows;j++){
    const y=p+from+j*gap
    b.box(0,y-.035,-r+deepness/2,w,.035,deepness,col,'wood')
    const n=Math.max(1,Math.floor(w/step))
    for(let i=0;i<n;i++)fill(((i+.5)/n-.5)*w,y,-r+deepness*.52,i,j)
  }
}
const counter=(b,w,p,z,h=.86,d=.5,col=wood,top=pale)=>{
  b.box(0,p,z,w,h,d,col,'wood');b.box(0,p+h,z,w+.05,.04,d+.07,top,'wood')
}
const glassCase=(b,x,p,z,w,h,d)=>{
  b.box(x,p,z,w,h*.45,d,wood,'wood');b.box(x,p+h*.45,z,w-.03,h*.5,d-.03,0x9fc4c4,'glass')
  b.box(x,p+h*.95,z,w,.03,d,brass,'metal')
}
// A low table with a lamp and tools. Whoever works here sits behind it.
export function bench(b,x,p,z,w=.95,lamp=true){
  b.box(x,p+.26,z,w,.06,.52,pale,'wood')
  for(const s of [-1,1])b.box(x+s*(w/2-.05),p,z,.07,.26,.46,wood,'wood')
  b.box(x-.02,p+.32,z,.4,.012,.34,cream,'plain')
  b.box(x+w*.33,p+.32,z+.05,.13,.07,.13,iron,'metal')
  rod(b,x+w*.33,p+.39,z+.05,.036,.04,iron)
  for(let i=0;i<4;i++)b.box(x-w*.4+i*.05,p+.32,z+.1,.016,.02,.2,i%2?iron:wood,'metal',.2*i)
  if(!lamp)return
  b.beam(x-w*.42,p+.32,z-.16,x-w*.42,p+.8,z-.12,.012,iron)
  b.beam(x-w*.42,p+.8,z-.12,x-.06,p+.92,z+.02,.012,iron)
  spike(b,x-.06,p+.8,z+.02,.12,.12,0x1f5a50,'metal');rod(b,x-.06,p+.79,z+.02,.085,.015,0xfff0cc,'light')
}
const sack=(b,x,y,z,c=jute,s=1)=>{rod(b,x,y,z,.23*s,.5*s,c,'plain');taper(b,x,y+.5*s,z,.23*s,.13*s,c,'plain')}
const garland=(b,x,y,z,l,c)=>{for(let i=0;i<Math.floor(l/.09);i++)b.box(x,y-.09*i-.08,z,.085,.075,.085,i%5===4?white:c,'plain',i*.7)}
const shell=(b,x,y,z,s=1,yaw=0)=>b.with(x,y,z,yaw,()=>{b.ball(0,0,0,.085*s,.075*s,.1*s,0xe9dfca);b.beam(0,.07*s,.06*s,0,.05*s,.2*s,.03*s,0xdccfb4)})
// A stack of conch bangles on a rod, or of glass ones in any colour.
const roll=(b,x,y,z,l,c,n=3)=>{for(let i=0;i<n;i++)b.beam(x+(i-n/2)*l/n+.01,y,z,x+(i-n/2+.9)*l/n,y,z,.042,pick(c,i))}

// The two side walls: boards with more of the same, or tools on nails.
export function sidewall(b,trade,l,p,seed){
  if(trade==='smith'||trade==='polish'||trade==='melt'||trade==='die'){
    b.box(0,p+1.05,.03,l*.9,.035,.04,wood,'wood')
    for(let i=0;i<6;i++)b.box((i-2.5)*l*.15,p+.74+.06*((i+seed)%2),.04,.045,.3,.03,(i+seed)%3?iron:wood,'plain')
    b.box(l*(seed%2?.2:-.2),p+1.3,.02,.34,.46,.012,0xe9dfc8,'plain');b.box(l*(seed%2?.2:-.2),p+1.52,.028,.3,.2,.01,pick(vivid,seed),'plain')
    return
  }
  if(trade==='music'){
    // Small drums on a board, one-stringed lutes and cymbals on nails.
    b.box(0,p+1.78,.14,l*.92,.03,.26,wood,'wood')
    for(let i=0;i<4;i++){const x=(i-1.5)*l*.21,c=(i+seed)%2?0x99552f:0x7e5a32;taper(b,x,p+1.81,.14,.115,.24,c,'wood');rod(b,x,p+2.05,.14,.085,.015,0xefe3cb,'plain')}
    for(let i=0;i<4;i++){const x=(i-1.5)*l*.21;b.ball(x,p+.92,.12,.1,.12,.09,pick([0xb5793c,0xc9964f],i+seed));b.beam(x,p+1.03,.09,x+.02,p+1.55,.06,.016,0x6a3d20);b.beam(x,p+1.02,.17,x+.02,p+1.52,.08,.004,brass)}
    for(let i=0;i<3;i++)b.beam((i-1)*l*.22,p+.52,.03,(i-1)*l*.22,p+.52,.055,.075,brass)
    return
  }
  if(trade==='cartons'||trade==='sacks'){for(let j=0;j<3;j++)b.box(l*.18*((seed+j)%2?1:-1),p+j*.44,.24,.52,.42,.42,trade==='sacks'?pick([jute,0xc9b889],j):pick([card,0x977047],j+seed),'plain',.04*j);return}
  const colours=trade==='conch'||trade==='shakha'?[white,0xe6dcc6]:trade==='brass'?[brass,copper,0xc98f3a]:trade==='bakery'?[0xd8a25c,0xbf7d3c]:trade==='garland'||trade==='puja'?[0xf08a1c,0xf6b51e,0xd8322e,white]:vivid
  for(let j=0;j<3;j++){
    b.box(0,p+.86+j*.46,.13,l*.92,.03,.24,wood,'wood')
    for(let i=0;i<4;i++){
      const x=(i-1.5)*l*.22,c=pick(colours,i*3+j*2+seed)
      if((i+j+seed)%3)b.box(x,p+.89+j*.46,.13,l*.17,.2+.06*((i+j)%3),.19,c,'plain');else cup(b,x,p+.89+j*.46,.13,.065,.2,c,'plain')
    }
  }
}
// A bangle as one sees it from the front.
export function ring(b,x,y,z,r,c,n=9){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,e=(i+1)/n*Math.PI*2;b.beam(x+Math.cos(a)*r,y+Math.sin(a)*r,z,x+Math.cos(e)*r,y+Math.sin(e)*r,z,.007,c)}}

export const goods={
  // Tatibazar
  smith(b,w,r,p){
    for(const s of [-1,1])bench(b,s*w*.24,p,-.62,Math.min(1.05,w*.4))
    shelves(b,w,r,p,1.2,2,.5,.36,(x,y,z,i,j)=>{
      if((i+j)%3===0)rod(b,x,y,z,.09,.16,pick([brass,copper,iron],i));else if((i+j)%3===1)b.box(x,y,z,.24,.14,.2,pick(deep,i+j),'wood')
      else cup(b,x,y,z,.07,.1,brass)
    })
    for(let i=0;i<8;i++)b.box((i-3.5)*w*.1,p+.92,-r+.05,.03,.2,.03,i%2?iron:wood,'metal')
    b.box(0,p+1.14,-r+.03,w*.9,.03,.04,iron,'metal')
  },
  die(b,w,r,p){
    // A screw press: two pillars, the beam, the spindle and its long arm.
    for(const s of [-1,1])b.box(-w*.2+s*.27,p,-.95,.12,1.35,.2,0x2c4a48,'metal')
    b.box(-w*.2,p+1.3,-.95,.72,.2,.24,0x2c4a48,'metal');b.box(-w*.2,p,-.95,.8,.42,.42,0x263f3e,'metal')
    // Its long arm turns with whoever works it, see old-lane-craft.js.
    bench(b,w*.25,p,-.6,Math.min(1.05,w*.38))
    shelves(b,w,r,p,.5,4,.44,.2,(x,y,z,i,j)=>b.box(x,y,z,.15,.09+.03*((i*7+j)%3),.17,pick([0x55595a,0x6b6a63,0x474b4e],i+j),'metal'),0x4b4b48)
  },
  melt(b,w,r,p){
    b.box(-w*.18,p,-1.05,1.05,.62,.75,0x5c3427,'brick');b.box(-w*.18,p+.62,-1.05,.36,.03,.34,0xff7a26,'light')
    rod(b,-w*.18,p+.6,-1.05,.24,.1,0x3a2a26,'stone');cup(b,-w*.18+.04,p+.66,-1.02,.07,.12,0x4d443f,'stone')
    b.box(-w*.18,p+1.75,-1.1,1.1,.5,.8,0x2e3331,'metal');rod(b,-w*.18,p+2.2,-1.2,.14,.7,0x2e3331)
    b.box(-w*.18,p+.16,-.665,.3,.22,.03,0xff9a3c,'light')
    counter(b,w*.4,p,-.55,.7,.42);b.box(w*.0,p+.76,-.55,.3,.05,.2,iron,'metal')
    for(let i=0;i<5;i++)cup(b,w*.12+i*.16,p,-r+.3,.06,.14,0x574a42,'stone')
    for(let i=0;i<6;i++)b.beam(w*.16+i*.12,p+1.75,-r+.06,w*.16+i*.12+.03,p+1.2,-r+.06,.011,iron)
    b.box(w*.32,p,-r+.32,.34,.9,.36,0x3f6b8c,'metal');rod(b,w*.1,p,-r+.75,.15,.62,0x9b2f2a)
  },
  polish(b,w,r,p){
    for(const s of [-1,1]){
      const x=s*w*.23
      b.box(x,p,-.64,.72,.5,.36,0x415a63,'wood');b.box(x+.02,p+.5,-.64,.3,.19,.24,0x2c5c62,'metal')
      b.beam(x-.3,p+.6,-.64,x+.34,p+.6,-.64,.014,0x9aa09c)
      b.beam(x+.24,p+.6,-.64,x+.3,p+.6,-.64,.11,0xe9e2cf);b.beam(x-.32,p+.6,-.64,x-.27,p+.6,-.64,.085,0xc9b28b)
      cup(b,x+.44,p,-.56,.12,.14,0x2f7f9a);rod(b,x+.27,p,-1.27,.15,.28,wood,'wood')
    }
    shelves(b,w,r,p,1.5,2,.42,.3,(x,y,z,i,j)=>{if((i+j)%2)b.box(x,y,z,.24,.05,.24,red,'plain');else b.box(x,y,z,.2,.13,.18,pick(deep,i),'wood');if((i+j)%2)cup(b,x,y+.05,z,.045,.04,brass)})
    b.box(w*.38,p+.9,-r+.05,.3,.42,.05,0xcfd6d2,'metal')
  },
  jewel(b,w,r,p){
    glassCase(b,0,p,-.5,w-.1,.95,.48)
    for(let i=0;i<Math.floor(w/.3);i++){
      const x=(i-(Math.floor(w/.3)-1)/2)*.3
      b.box(x,p+.6,-.47,.2,.03,.26,pick([red,0x26324e,0x4a1f3f],i),'plain');b.box(x,p+.63,-.45,.07,.02,.07,brass,'metal',i)
    }
    b.box(0,p+1,-r+.04,w,1.45,.05,0x5f1622,'plain')
    for(let i=0;i<Math.floor(w/.44);i++)for(let j=0;j<2;j++){
      const x=(i-(Math.floor(w/.44)-1)/2)*.44,y=p+1.12+j*.62
      b.box(x,y,-r+.09,.32,.46,.03,0x23202a,'plain')
      for(let k=-2;k<3;k++)b.box(x+k*.05,y+.3-(4-k*k)*.045,-r+.12,.042,.05,.02,brass,'metal',k*.3)
      b.box(x,y+.06,-r+.12,.05,.07,.025,brass,'metal')
    }
    b.box(0,p+2.42,-r+.12,w*.9,.035,.06,0xfff3da,'light')
  },
  scales(b,w,r,p){
    counter(b,w-.1,p,-.5)
    for(let i=0;i<3;i++){
      const x=(i-1)*w*.29,y=p+1.62+.12*(i%2)
      b.beam(x-.22,y,-.55,x+.22,y,-.55,.011,brass);b.beam(x,y,-.55,x,y+.5,-.55,.006,iron)
      for(const s of [-1,1]){b.beam(x+s*.21,y,-.55,x+s*.21,y-.3,-.55,.004,brass);cup(b,x+s*.21,y-.34,-.55,.07,.035,brass)}
    }
    shelves(b,w,r,p,1.02,3,.46,.27,(x,y,z,i,j)=>j===1?(b.box(x,y,z,.05,.24,.05,wood,'wood'),b.box(x,y+.22,z,.06,.06,.15,iron,'metal')):b.box(x,y,z,.22,.15+.05*(i%2),.2,pick([0x2d5b86,0xb8412e,0xe0c37a,0x2f6b4d],i+j),'plain'))
    for(let i=0;i<5;i++)rod(b,(i-2)*.13,p+.9,-.45,.03+.007*i,.05+.012*i,brass)
  },
  boxes(b,w,r,p){
    const n=Math.floor(w/.32)
    for(let i=0;i<n;i++)for(let j=0;j<6;j++){
      const k=i*5+j*3
      b.box((i-(n-1)/2)*.32,p+j*.27,-r+.25+.05*(k%3),.29,.25,.3,pick([0x8c1d32,0x23316b,0x1c6350,0xc49a45,0xe6d9bd,0x5b2559],k),'plain',(k%5-2)*.03)
    }
    counter(b,w*.62,p,-.45,.72,.42)
    for(let i=0;i<4;i++)b.box((i-1.5)*.3,p+.76,-.45,.24,.09+.05*(i%2),.24,pick([red,0x23316b,0xc49a45],i),'plain',i*.2)
  },
  thread(b,w,r,p){
    shelves(b,w,r,p,.55,4,.42,.15,(x,y,z,i,j)=>rod(b,x,y,z,.055,.17,pick(vivid,i*3+j*5),'plain'))
    for(let i=0;i<Math.floor(w/.17);i++)b.box((i-(Math.floor(w/.17)-1)/2)*.17,p+1.55+.1*(i%3),-.16,.04,.8,.03,pick(vivid,i*5+2),'plain')
    counter(b,w-.1,p,-.55,.8,.42)
    for(let i=0;i<6;i++)cup(b,(i-2.5)*w*.14,p+.84,-.5,.07,.05,pick(vivid,i),'plain')
  },
  cloth(b,w,r,p){
    for(let i=0;i<Math.floor(w/.24);i++)b.box((i-(Math.floor(w/.24)-1)/2)*.24,p+1.2+.12*(i%2),-.14-.05*(i%2),.21,1.12,.03,pick(vivid,i*3+1),'plain')
    shelves(b,w,r,p,.45,4,.45,.34,(x,y,z,i,j)=>{for(let k=0;k<3;k++)b.box(x,y+k*.09,z,.3,.08,.28,pick(vivid,i*2+j*3+k),'plain')})
    counter(b,w*.7,p,-.75,.62,.5)
  },
  grocer(b,w,r,p){
    for(let i=0;i<Math.floor(w/.52);i++){const x=(i-(Math.floor(w/.52)-1)/2)*.52;sack(b,x,p,-.42,pick([jute,0xcabf9f,0xa98b5b],i),.8);rod(b,x,p+.44,-.42,.17,.05,pick([0xe5d6a8,0xb8512e,0xd7a03a,0x6c7c3a,0xeee7d4],i),'plain')}
    shelves(b,w,r,p,1,3,.46,.25,(x,y,z,i,j)=>(i+j)%3?b.box(x,y,z,.17,.28,.15,pick(vivid,i*3+j),'plain'):taper(b,x,y,z,.08,.27,pick([0xd9c48c,0xb7dce0,0xd98c4a],i),'glass'))
    // Strips of small packets by the door.
    for(let i=0;i<7;i++)for(let k=0;k<4;k++)b.box((i-3)*w*.14,p+2.2-k*.23,-.1,.15,.19,.03,pick(vivid,i*2+(i%3)),'plain')
    for(let i=0;i<5;i++)b.beam(-w*.42+i*.05,p+1.9,-.2,-w*.42+.06*i-.03,p+1.62,-.16+.02*i,.026,0xe0b52c)
  },
  bakery(b,w,r,p){
    // The clay oven, its glow, and round flaky breads on trays.
    rod(b,-w*.27,p,-1,.46,.72,0x9a6a4a,'plaster');taper(b,-w*.27,p+.72,-1,.46,.2,0x8d5e42,'plaster');rod(b,-w*.27,p+.9,-1,.24,.03,0xff8a35,'light')
    counter(b,w*.5,p,-.5,.74,.46)
    glassCase(b,w*.27,p,-.5,w*.4,1.05,.46)
    for(let i=0;i<4;i++)for(let k=0;k<4;k++)rod(b,w*.27+(i-1.5)*.25,p+.5+k*.05,-.5,.1,.04,k%2?0xd49a52:0xc2823e,'plain')
    for(let i=0;i<3;i++)for(let k=0;k<5;k++)rod(b,-.1+(i-1.5)*.26,p+.78+k*.045,-.5,.105,.036,(k+i)%2?0xd8a25c:0xbf7d3c,'plain')
    shelves(b,w,r,p,1.3,2,.46,.3,(x,y,z,i,j)=>{for(let k=0;k<3;k++)rod(b,x,y+k*.045,z,.11,.037,(i+j+k)%2?0xd8a25c:0xc78846,'plain')})
  },
  // Chawk
  cartons(b,w,r,p){
    const n=Math.floor(w/.56)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++)for(let k=0;k<(j<2?2:1);k++){
      const x=(i-(n-1)/2)*.56,q=i*3+j*5+k
      b.box(x,p+j*.45,-r+.3+k*.52,.53,.43,.5,pick([card,0xb58a55,0x977047],q),'plain',(q%5-2)*.02)
      if(k||j>1)b.box(x,p+j*.45+.15,-r+.56+k*.52,.54,.07,.01,q%2?0xd9c79d:0xc8452f,'plain')
    }
    b.box(w*.3,p,-.42,.62,.5,.44,card,'plain',.2);b.box(w*.3,p+.2,-.19,.5,.08,.01,0xd9c79d,'plain',.2)
  },
  toys(b,w,r,p){
    for(let i=0;i<7;i++){const x=(i-3)*w*.138;b.beam(x,p+2.35,-.22,x,p+2.02-.16*(i%3),-.22,.004,iron);b.ball(x,p+1.75-.16*(i%3),-.22,.13,.13,.13,pick(vivid,i*3))}
    shelves(b,w,r,p,.3,5,.42,.3,(x,y,z,i,j)=>{
      const c=pick(vivid,i*3+j*2)
      if((i+j)%3===0){b.box(x,y+.05,z,.24,.08,.14,c,'plain');b.box(x,y+.13,z,.13,.07,.12,white,'plain');for(const s of [-1,1])b.box(x+s*.08,y,z+.07,.06,.06,.02,iron,'plain')}
      else if((i+j)%3===1){b.box(x,y,z,.13,.19,.1,c,'plain');b.box(x,y+.19,z,.1,.1,.09,0xe5b48c,'plain');b.box(x,y+.28,z,.11,.04,.1,0x3a2620,'plain')}
      else b.box(x,y,z,.25,.3,.18,c,'plain')
    })
    counter(b,w-.1,p,-.55,.7,.4)
    for(let i=0;i<5;i++)b.box((i-2)*w*.17,p+.74,-.55,.24,.14,.2,pick(vivid,i*2+1),'plain',i)
  },
  bangles(b,w,r,p){
    // Glass bangles on rods from wall to wall, a dozen to a paper.
    for(let j=0;j<5;j++){
      const y=p+.98+j*.3
      b.beam(-w/2+.05,y,-r+.2,w/2-.05,y,-r+.2,.01,iron)
      for(let i=0;i<Math.floor(w/.46);i++)roll(b,(i-(Math.floor(w/.46)-1)/2)*.46,y,-r+.2,.4,[pick(vivid,i*3+j*5),i%3?pick(vivid,i*3+j*5+1):brass],2)
    }
    counter(b,w-.1,p,-.5,.72,.5,0x5a2a44)
    for(let i=0;i<Math.floor(w/.4);i++)for(let k=0;k<2;k++)roll(b,(i-(Math.floor(w/.4)-1)/2)*.4,p+.81+k*.08,-.42-.1*k,.32,[pick(vivid,i*2+k),brass],2)
  },
  plastic(b,w,r,p){
    for(let i=0;i<Math.floor(w/.42);i++)for(let j=0;j<4;j++){
      const x=(i-(Math.floor(w/.42)-1)/2)*.42,c=pick(vivid,i*3+Math.floor(j/2))
      cup(b,x,p+j*.2,-r+.32,.14,.3,c,'plain')
    }
    for(let i=0;i<7;i++){const x=(i-3)*w*.14;b.beam(x,p+2.42,-.2,x,p+2.2,-.2,.005,iron);cup(b,x,p+1.92-.05*(i%2),-.2,.1,.24,pick(vivid,i*5+1),'plain');b.box(x+.14,p+1.98-.05*(i%2),-.2,.04,.14,.03,pick(vivid,i*5+1),'plain')}
    shelves(b,w,r,p,1.35,3,.36,.26,(x,y,z,i,j)=>(i+j)%2?cup(b,x,y,z,.08,.12,pick(vivid,i+j*3),'plain'):rod(b,x,y,z,.11,.05,pick([white,0xd9e3e6],i),'plain'))
    for(let i=0;i<4;i++)for(let k=0;k<3;k++)cup(b,(i-1.5)*w*.23,p+k*.07,-.42,.19,.17,pick(vivid,i*2+3),'plain')
  },
  perfume(b,w,r,p){
    counter(b,w-.1,p,-.5,.84,.44,0x4e2f22,brass)
    shelves(b,w,r,p,.95,4,.36,.17,(x,y,z,i,j)=>{rod(b,x,y,z,.052,.17,pick([0xc7852f,0x8e2f3c,0x5a8f86,0xd7b46a,0x6b4a86],i*2+j),'glass');rod(b,x,y+.17,z,.024,.05,brass)},brass)
    for(let i=0;i<Math.floor(w/.2);i++)rod(b,(i-(Math.floor(w/.2)-1)/2)*.2,p+.88,-.45,.045,.13,pick([0xc7852f,0xa33a55,0x4f8f6a],i),'glass')
    b.box(0,p+2.35,-r+.12,w*.8,.03,.06,0xffe6b8,'light')
  },
  sacks(b,w,r,p){
    const n=Math.floor(w/.5)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++)b.box((i-(n-1)/2)*.5+(j%2)*.08,p+j*.3,-r+.42,.47,.28,.72,pick([jute,0xc9b889,0xa58a5c,0xd8cdb0],i*2+j),'plain',((i+j)%3-1)*.05)
    for(let i=0;i<3;i++)sack(b,-w*.34+i*.5,p,-.5,pick([jute,0xcabf9f],i),.95)
    // Bales sewn into cloth and tied with rope.
    for(let k=0;k<2;k++){b.box(w*.28,p+k*.52,-.6,.86,.5,.56,k?0xd6c9a4:0xb7a071,'plain',k*.12);for(const s of [-1,1])b.box(w*.28+s*.22,p+k*.52-.005,-.6,.03,.515,.575,0x6d5430,'plain',k*.12)}
  },
  // Shankhari Bazar
  conch(b,w,r,p){
    // Cutters sit on the raised floor. Between them the board, water, shells
    // and white dust.
    b.box(0,p,-r/2,w,.012,r-.1,0xe6dfcf,'plain')
    for(const s of [-1,1]){
      const x=s*w*.25
      b.box(x,p,-.62,.62,.11,.34,wood,'wood');b.box(x,p+.11,-.62,.16,.1,.2,pale,'wood')
      cup(b,x+.44,p,-.5,.11,.1,0x8b9ba0);rod(b,x+.44,p+.08,-.5,.12,.012,0xc9dadb,'glass')
      for(let i=0;i<4;i++)b.beam(x-.4+.06*i,p+.02,-.5-.05*(i%2),x-.3+.06*i,p+.02,-.34,.008,i%2?iron:wood)
    }
    for(let i=0;i<13;i++)shell(b,-w*.36+(i%5)*.17,p+(i>7?.13:0),-r+.72-.17*(Math.floor(i/5)),1,i*1.7)
    for(let i=0;i<5;i++)shell(b,w*.05+(i%3)*.15,p,-.95-.13*(i>2),.8,i*2.3)
    shelves(b,w,r,p,1.05,3,.45,.3,(x,y,z,i,j)=>roll(b,x,y+.045,z,.26,[white,0xe9e0cc,white]))
    for(let i=0;i<Math.floor(w/.3);i++)roll(b,(i-(Math.floor(w/.3)-1)/2)*.3,p+2.1,-.2,.22,[white,0xe6dcc6,white])
    b.beam(-w/2,p+2.1,-.2,w/2,p+2.1,-.2,.008,iron)
  },
  // The shop one can step into: glass along the left and the back, space for
  // two customers on the right.
  shakha(b,w,r,p){
    glassCase(b,-w*.18,p,-r+1.05,w*.62,.95,.46)
    b.with(-w*.41,0,-r/2+.45,Math.PI/2,()=>glassCase(b,0,p,0,r-2,.95,.44))
    // Open trays with today's work, and single pieces against the red cloth.
    b.box(-w*.2,p+.98,-r+1.05,.8,.025,.34,red,'plain')
    for(let i=0;i<6;i++)roll(b,-w*.2+(i%3-1)*.24,p+1.045,-r+.97+.15*Math.floor(i/3),.2,[white,i%2?red:0xe9e0cc,white])
    for(let i=0;i<5;i++)b.with(-w*.41,p+1.045,-r/2-.2+i*.3,Math.PI/2,()=>roll(b,0,0,0,.24,[white,0xe9e0cc,white]))
    for(let j=0;j<2;j++)for(let i=0;i<9;i++)ring(b,(i-4)*w*.108,p+1.24+j*.36+.03,-r+.31,.05,(i+j)%4?white:0xe7c9b0)
    b.box(0,p+.9,-r+.03,w,1.6,.04,0x74202b,'plain')
    for(let j=0;j<4;j++){
      const y=p+1.05+j*.36
      b.box(0,y-.03,-r+.16,w,.025,.26,brass,'metal')
      if(j===0||j===3)for(let i=0;i<Math.floor(w/.3);i++)roll(b,(i-(Math.floor(w/.3)-1)/2)*.3,y+.045,-r+.16,.25,[white,(i+j)%3?0xeee5d2:red,white])
    }
    b.box(w*.46,p+1,-r*.5,.04,1.1,.8,0x9fb6b9,'glass');b.box(w*.475,p+.95,-r*.5,.03,1.2,.9,brass,'metal')
    // Two low stools for customers.
    for(const z of [-r+1.75,-r+2.4]){rod(b,w*.12,p,z,.15,.4,0x7b2b2b,'wood');rod(b,w*.12,p+.4,z,.18,.05,0xb9892f,'plain')}
    b.box(0,p+2.4,-r*.55,w*.6,.035,.07,0xfff1d8,'light')
  },
  brass(b,w,r,p){
    for(let j=0;j<3;j++)for(let i=0;i<Math.floor(w/.42);i++){
      const x=(i-(Math.floor(w/.42)-1)/2)*.42+(j%2)*.1
      b.beam(x,p+1.1+j*.42,-r+.04,x,p+1.1+j*.42,-r+.07,.18-.02*(i%2),pick([brass,0xc98f3a,copper],i+j))
    }
    for(let i=0;i<Math.floor(w/.4);i++){
      const x=(i-(Math.floor(w/.4)-1)/2)*.4
      // Pitchers in front, bowls stacked behind them, bells above.
      taper(b,x,p,-.42,.15,.2,brass);cup(b,x,p+.2,-.42,.07,.1,brass)
      for(let k=0;k<3;k++)cup(b,x+.05,p+.02+k*.07,-.85,.13,.08,pick([brass,copper,0xcaa052],i+k))
      b.beam(x,p+2.38,-.2,x,p+2.16-.08*(i%2),-.2,.005,iron);spike(b,x,p+2.02-.08*(i%2),-.2,.075,.13,brass,'metal')
    }
    shelves(b,w,r,p,.62,1,.4,.3,(x,y,z,i)=>(rod(b,x,y,z,.035,.2,brass),cup(b,x,y+.2,z,.06,.03,brass)))
  },
  music(b,w,r,p){
    // Harmoniums, tablas in pairs, drums on the wall, long-necked lutes.
    for(const [x,z] of [[-w*.3,-.55],[w*.02,-.6]]){
      b.box(x,p,z,.62,.3,.34,0x5a2f1c,'wood');b.box(x,p+.3,z+.08,.56,.02,.14,white,'plain')
      for(let i=0;i<9;i++)b.box(x-.24+i*.06,p+.32,z+.05,.022,.015,.08,0x1d1a1a,'plain')
      b.box(x,p+.3,z-.13,.6,.24,.05,0x74401f,'wood')
    }
    for(let i=0;i<4;i++){const x=w*.2+i*.27;taper(b,x,p,-.45-.12*(i%2),.13,.24,i%2?0x7e5a32:0x99552f,'wood');rod(b,x,p+.24,-.45-.12*(i%2),.093,.02,0xefe3cb,'plain');rod(b,x,p+.26,-.45-.12*(i%2),.036,.006,0x241d1b,'plain')}
    for(let i=0;i<3;i++){
      const x=(i-1)*w*.3,y=p+1.95
      b.beam(x-.24,y,-r+.22,x,y,-r+.22,.15,0xa5532c);b.beam(x,y,-r+.22,x+.24,y,-r+.22,.15,0x8f4425)
      for(const s of [-1,1])b.beam(x+s*.24,y,-r+.22,x+s*.26,y,-r+.22,.158,0xeadfc6)
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w*.22
      b.ball(x,p+.85,-r+.2,.15,.17,.1,0xb5793c);b.beam(x,p+1.1,-r+.2,x+.03,p+1.72,-r+.16,.025,0x6a3d20)
      b.beam(x,p+1.02,-r+.3,x+.03,p+1.68,-r+.19,.004,brass)
    }
    b.beam(-w*.42,p+.02,-.9,-w*.42,p+1.05,-1.1,.02,0x8d5a2f);for(let i=0;i<5;i++)b.beam(-w*.2+i*.09,p+2.4,-.18,-w*.2+i*.09,p+1.98,-.18,.014,pick([0xc9964f,0x8a5a2d],i))
  },
  kite(b,w,r,p){
    const kite=(x,y,z,s,c,e)=>{
      b.tri([x,y+s,z],[x-s*.95,y,z],[x,y-s,z],c);b.tri([x,y+s,z],[x,y-s,z],[x+s*.95,y,z],e)
      b.tri([x,y-s,z],[x-s*.25,y-s*1.35,z],[x+s*.25,y-s*1.35,z],e)
    }
    for(let j=0;j<3;j++)for(let i=0;i<Math.floor(w/.42);i++)kite((i-(Math.floor(w/.42)-1)/2)*.42+(j%2)*.08,p+.95+j*.55,-r+.08+.02*((i+j)%3),.24,pick(vivid,i*3+j),pick(vivid,i*3+j*2+3))
    for(let i=0;i<4;i++)kite((i-1.5)*w*.25,p+2.05-.1*(i%2),-.12,.2,pick(vivid,i*2+1),pick([white,...vivid],i*3))
    // Reels, some with string and some still empty.
    for(let i=0;i<Math.floor(w/.3);i++){const x=(i-(Math.floor(w/.3)-1)/2)*.3;b.beam(x-.08,p+.62,-.45,x+.08,p+.62,-.45,.07,pick([0xf1e9d8,0xd63f94,0xf2b21c,0x1f7fc4],i));b.beam(x,p+.62,-.45,x,p+.62,-.18,.012,pale)}
    counter(b,w-.1,p,-.5,.54,.42)
    for(let k=0;k<7;k++)b.box(w*.24,p+.02+k*.012,-r+.5,.5,.01,.5,pick(vivid,k),'plain',.78+k*.05)
  },
  puja(b,w,r,p){
    for(let i=0;i<7;i++)garland(b,(i-3)*w*.14,p+2.36,-.14,.55+.2*(i%3),pick([0xf08a1c,0xf6b51e,0xd8322e],i))
    shelves(b,w,r,p,.95,4,.38,.2,(x,y,z,i,j)=>{
      if(j===0)taper(b,x,y,z,.06,.15,i%2?brass:copper);else if((i+j)%2)b.box(x,y,z,.07,.27,.05,pick([0xb3261e,0x6d2f7a,0x20744f,0xe2a21c],i+j),'plain')
      else b.box(x,y,z,.16,.12,.12,pick([red,0xe8c13f,white],i),'plain')
    })
    counter(b,w-.1,p,-.55,.62,.5)
    for(let i=0;i<Math.floor(w/.26);i++){const x=(i-(Math.floor(w/.26)-1)/2)*.26;spike(b,x,p+.66,-.5,.07,.13,pick([0xc3241d,0xf0a21a,0xf6f1e4],i));if(i%3===0)rod(b,x,p+.66,-.36,.05,.03,0xb56038,'plaster')}
    for(let i=0;i<3;i++)b.beam(-w*.4+.02*i,p+.9,-.36,-w*.4+.05*i,p+1.2,-.34,.004,0x5d3a22)
  },
  garland(b,w,r,p){
    for(let i=0;i<Math.floor(w/.26);i++)garland(b,(i-(Math.floor(w/.26)-1)/2)*.26,p+2.4,-.13,.8+.22*((i*3)%4),pick([0xf08a1c,0xf6b51e,white,0xd8322e,0xf6b51e],i))
    // White crowns and fans of pith on red paper.
    for(let i=0;i<3;i++){
      const x=(i-1)*w*.3
      b.box(x,p+1.02,-r+.05,.7,1.1,.03,red,'plain')
      for(let k=-3;k<4;k++)b.box(x+k*.085,p+1.2+(9-k*k)*.035,-r+.09,.055,.42,.02,white,'plain',0)
      b.ball(x,p+1.3,-r+.1,.09,.09,.03,brass)
    }
    for(let i=0;i<5;i++){const x=(i-2)*w*.18;cup(b,x,p,-.5,.2,.24,0x8a5a32,'wood');b.ball(x,p+.18,-.5,.23,.11,.23,pick([0xf08a1c,0xf6b51e,0xf4efe2,0xc3241d],i))}
  }
}
