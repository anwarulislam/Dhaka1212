// Shapes of the railway: piers, deck, overhead line and trains. Drawn for rails
// 8.93 m above the street, like the first five kilometres of the line, and
// lifted to the real height of each place. Metres, +Z along the track.
// No survey of the structure was at hand: sizes follow published figures
// (single piers on the median, box girder, six cars of about 20 m) and the rest
// is interpretation.
import {railModel} from './metro-corridor.js'
import {pitch} from './metro-plan.js'

export const steel=0x40474a,stone=0xaaa69d,pale=0xd0cdc1,shade=0x817f79,bright=0xeae9dc,dark=0x504e4c
export const jade=0x14815e,red=0xde301f,silver=0xd6ddda
export const under=7.02,tracks=2.08,hang=12.6
// Radius of the smooth shaft, from the stripes to the head. Whoever paints a
// pier can wrap this cylinder.
export const shaft={radius:1.05,from:1.62,below:2.1}

// A column that stands at the origin and carries the deck at `top`. `side` is
// how far the middle of the deck lies from it, `yaw` turns the head.
export function column(b,top,{stripes=true,side=0}={}){
  const head=top-shaft.below
  b.tube([0,-.16,0],[0,.4,0],1.27,0x585450,16,1.13,true)
  b.tube([0,.35,0],[0,head,0],1.05,stone,18,1.05)
  if(stripes)for(let i=0;i<6;i++)b.tube([0,.36+i*.21,0],[0,.57+i*.21,0],1.075,i%2?0x363431:0xe4ab35,18)
  for(const h of [1.66,3.7,5.8])if(h<head-1)b.tube([0,h,0],[0,h+.035,0],1.068,shade,18)
  // The head reaches further on the side where the deck hangs over.
  const w=2.15+Math.abs(side)*.5,o=side*.5
  b.loft(0,head,0,[[0,1.05,1.05],[.62,1.24+Math.abs(side)*.2,1.1,0,o*.3],[1.42,w,1.22,0,o],[1.72,w+.05,1.24,0,o]],stone,18)
  for(const s of [-1,1])b.box(o*2+1.45*s,top-.19,0,.95,.38,.95,steel)
  b.tube([.81,1.7,.72],[.81,head+.3,.72],.055,0x605d51,5)
}
// The raised kerb around a pier between two lanes, `half` metres long to each
// side. It makes clear that the pier does not stand in a lane.
export function island(b,half,w=1.4,y=.17){
  const ring=[],n=Math.round(half*2/.95),depth=.9
  for(const e of [1,-1]){
    for(let i=0;i<=n;i++)ring.push([w*e,e*(-half+2*half*i/n)])
    for(let j=1;j<4;j++)ring.push([w*e*Math.cos(j*Math.PI/4),e*(half+depth*Math.sin(j*Math.PI/4))])
  }
  ring.forEach(([x,z],i)=>{
    const [X,Z]=ring[(i+1)%ring.length],c=i%2?0x363e40:0xebbd6c
    b.quad([x,-.06,z],[X,-.06,Z],[X,y,Z],[x,y,z],c)
    b.quad([x,y,z],[X,y,Z],[X*.88,y,Z*.96],[x*.88,y,z*.96],c)
    b.quad([x*.88,y,z*.96],[X*.88,y,Z*.96],[0,y+.03,Z*.5],[0,y+.03,z*.5],0x8f8b80)
  })
}
// A frame over a whole carriageway, for the one place with no room between the
// lanes. `legs` are the two distances from the middle of the deck.
export function frame(b,top,legs){
  const lo=Math.min(...legs),hi=Math.max(...legs),beam=top-2.5
  for(const u of legs){
    b.tube([u,-.16,0],[u,.4,0],1.27,0x585450,16,1.13,true)
    b.tube([u,.35,0],[u,beam,0],1.05,stone,18)
    for(let i=0;i<6;i++)b.tube([u,.36+i*.21,0],[u,.57+i*.21,0],1.075,i%2?0x363431:0xe4ab35,18)
  }
  b.box((lo+hi)/2,top-1.4,0,hi-lo+2.7,2.2,2.3,stone)
  b.box((lo+hi)/2,top-2.53,0,hi-lo+2.2,.08,1.8,shade)
  for(const s of [-1,1])b.box(1.45*s,top-.19,0,.95,.38,.95,steel)
}

// Faces of the box girder in cross-section, from the middle of its underside
// to the middle of the track bed: [x, y, x, y, colour], mirrored.
const outline=[
  [0,under,2.05,under,0x8d8a83],[2.05,under,2.66,8.12,0x9c988f],[2.66,8.12,4.44,8.4,0x918d85],
  [4.44,8.4,4.44,8.62,0xb9b5aa],[4.44,8.62,4.38,8.66,shade],[4.38,8.66,4.38,9.6,0xb5b1a6],[4.38,9.6,4.12,9.6,pale],
  [4.12,9.6,4.12,8.64,stone],[4.12,8.64,0,8.64,0x8b877f]
]
const bed=[1.36,2.8].flatMap(x=>[
  [x+.24,8.64,x+.24,8.78,stone],[x+.24,8.78,x-.24,8.78,0x9a968d],[x-.24,8.78,x-.24,8.64,stone],
  [x+.036,8.78,x+.036,railModel,0x59544d],[x+.036,railModel,x-.036,railModel,0xb3b6b2],[x-.036,railModel,x-.036,8.78,0x59544d]
]).concat([[.46,8.64,.46,8.88,shade],[.46,8.88,0,8.88,0xa19d93]])

// The deck between two places on the line as one skin that follows the curve
// and the grade. `on(s,u,y)` gives a point; `ends` closes a cut end.
export function deck(b,on,from,to,step=8,joint=()=>true){
  const n=Math.max(1,Math.ceil((to-from)/step)),faces=[...outline,...bed]
  for(const side of [1,-1])for(const [x,y,X,Y,col] of faces){
    let last
    for(let i=0;i<=n;i++){
      const s=from+(to-from)*i/n,k=b.p.length/3
      b.point(...on(s,x*side,y),col);b.point(...on(s,X*side,Y),col)
      if(last!==undefined){
        const [p,q,r,t]=side>0?[last,last+1,k+1,k]:[last+1,last,k,k+1]
        b.i.push(p,q,r,p,r,t)
      }
      last=k
    }
  }
  // Precast segments show their joints on the outside.
  for(let s=Math.ceil(from/3.2)*3.2;s<to;s+=3.2)if(joint(s))for(const side of [1,-1])for(const [x,y,X,Y] of [outline[1],outline[2],outline[5]]){
    const o=(x,y)=>[(x+.012)*side,y-.004]
    const A=o(x,y),B=o(X,Y)
    b.quad(on(s,...A),on(s,...B),on(s+.045,...B),on(s+.045,...A),0x5f5c55)
  }
}
export function cut(b,on,s){
  for(const side of [1,-1]){
    const ring=[[0,under],[2.05,under],[2.66,8.12],[4.44,8.4],[4.44,8.62],[4.38,9.6],[4.12,9.6],[4.12,8.64],[0,8.64]].map(([x,y])=>on(s,x*side,y))
    for(let i=1;i<ring.length-1;i++)b.quad(ring[0],ring[i],ring[i+1],ring[i+1],0x7a776f)
  }
}
// Masts with their arms, and the wires between two places.
export function mast(b,on,s){
  for(const e of [-1,1]){
    b.tube(on(s,3.9*e,8.7),on(s,3.9*e,14.4),.075,steel,6)
    b.tube(on(s,3.9*e,13.98),on(s,1.75*e,13.98),.045,steel,5)
    b.tube(on(s,3.9*e,12.9),on(s,2.75*e,13.95),.04,steel,5)
    b.tube(on(s,2.08*e,13.98),on(s,2.08*e,13.74),.05,0x8a4b32,5)
  }
}
export function wires(b,on,from,to,step=16){
  const n=Math.max(1,Math.ceil((to-from)/step))
  for(const e of [-1,1])for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n
    b.tube(on(a,tracks*e,13.72),on(c,tracks*e,13.72),.022,0x2e3234,3)
    b.tube(on(a,tracks*e,14.5),on(c,tracks*e,14.5),.016,0x2e3234,3)
  }
}
// Sheeting around the last metres at both ends of the open line. Trains drive
// into it and are gone. The line continues to a depot in the north and towards
// Kamalapur in the south, where work goes on; the hoarding is invented.
export function shed(b,on,from,to){
  const panel=(u,y,U,Y,c)=>{
    const n=Math.ceil(Math.abs(to-from)/2.6)
    for(let i=0;i<n;i++){
      const s=from+(to-from)*i/n,e=from+(to-from)*(i+1)/n
      b.quad(on(s,u,y),on(e,u,y),on(e,U,Y),on(s,U,Y),i%2?c:c-0x080a0a)
    }
  }
  for(const e of [1,-1]){
    panel(4.7*e,8.3,4.7*e,14.7,0x4d6f7f)
    panel(4.45*e,8.66,4.45*e,14.6,0x1d2426)
    for(const s of [from,to])b.tube(on(s,4.62*e,8.3),on(s,4.62*e,14.8),.13,0xd0a33a,6)
  }
  panel(-4.7,14.75,4.7,14.75,0x5b7d8c);panel(-4.5,14.6,4.5,14.6,0x1a2022)
  const back=Math.abs(to-from)>0?to:from
  b.quad(on(back,-4.6,8.3),on(back,4.6,8.3),on(back,4.6,14.7),on(back,-4.6,14.7),0x171c1e)
}

// One car. `lit` collects what glows after dark. The doors sit where the
// platform gates are, two leaves each. An open car has a lit room behind them.
export const doorways=[-5.841,-1.947,1.947,5.841]
export function car(b,lit){
  const glass=0x123442
  b.box(0,10.37,0,2.91,2.96,17.86,silver)
  b.box(0,11.88,0,2.7,.25,17.6,0xa0aaae)
  b.box(0,9,0,2.77,.55,17.38,steel)
  for(const z of [-5.8,0,5.8])b.box(0,12.21,z,1.86,.54,3.14,0x9eaaa8)
  for(const s of [-1,1]){
    const x=s*1.464
    b.box(x,10.69,0,.036,1.43,17.84,0x13302e)
    b.box(x,9.61,0,.057,.58,17.93,jade)
    b.box(x,9.92,0,.058,.095,17.91,red)
    b.box(x,11.59,0,.038,.15,17.86,jade)
    for(let i=-4;i<=4;i+=2){
      const z=i*1.947
      b.box(x,10.75,z,.071,1.17,1.69,glass)
      lit.box(x*1.024,11.15,z,.018,.076,1.51,0xffefbe)
    }
    for(const z of doorways){
      b.box(x,10.47,z,.081,2.25,1.54,silver)
      for(const w of [-.36,.36])b.box(x*1.032,10.76,z+w,.025,1.02,.54,glass)
      b.box(x*1.032,10.47,z,.025,2.26,.035,steel)
    }
  }
  b.box(0,10.33,-9.29,2.3,2.37,.63,0x303938)
}
// The driver's end, set on the outside of the first and the last car.
export function nose(b){
  const z=8.9,w=1.45
  // [half width, height, how far forward]: a raked screen over a green apron.
  const rows=[[w,8.75,.1],[w,9.35,.62],[w*.985,9.95,.72],[w*.94,11.05,.42],[w*.9,11.75,.05]]
  for(let i=0;i<rows.length-1;i++){
    const [a,y,f]=rows[i],[c,Y,F]=rows[i+1],col=i<1?steel:i<2?jade:i<3?0x0f2a35:0x122f3a
    b.quad([-a,y,z+f],[a,y,z+f],[c,Y,z+F],[-c,Y,z+F],col)
    for(const s of [1,-1])b.quad([a*s,y,z-.05],[a*s,y,z+f],[c*s,Y,z+F],[c*s,Y,z-.05],i<2?jade:silver)
  }
  b.box(0,9.99,z+.66,2.86,.09,.06,red)
  b.box(0,11.82,z,2.62,.14,.3,silver)
  b.box(.04,10.75,z+.52,.05,.8,.03,steel)
}
export function lamps(b){for(const s of [-1,1])b.box(1.02*s,9.72,9.6,.42,.2,.09,0xffffff)}
export {pitch}
