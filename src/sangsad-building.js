// The Assembly building, after Louis Kahn: eight blocks around a taller
// octagon, 33.5 m and 47.2 m high, standing in its own lake. The plan follows
// the mapped outline and the heights the published ones. Which opening sits
// where on each face was drawn from photographs; their exact sizes are ours.
import {mason,straight,round,circle,triangle,hole,archway,segment,outline} from './sangsad-mason.js'
import {plaza,bridge,hostels,roof,crown,hall,lift} from './sangsad-map.js'

const stone=0xffffff,marble=0xd9d3c6,brick=0x84473a,deck=0x8c5344,dark=0x6d6a63
const pi=Math.PI
// Soft light from the foot of the walls at night, gone by the roof.
const wash=y=>-.62*Math.max(.12,1-y/30)

function walls(m,list,y0,y1,options={}){
  for(const [a,b,own] of list)m.wall(straight(a,b),y0,y1,{wash,...options,...own})
}
// One of the four office blocks on the diagonals. Its long face looks out,
// with a deep slot down the middle and Kahn's openings on either side.
function office(m){
  const w=21.4,d=18.6,q=2.9,deep=3.6
  const half=[triangle(9.2,8*lift,7,14.4),hole(9.2,1.5*lift,7.4,4.6*lift)]
  const rounds=[circle(9.3,15*lift,4.75,20),circle(9.3,6.4*lift,4.75,20)]
  walls(m,[
    [[-w,0],[-q,0],{holes:half}],[[q,0],[w,0],{holes:half.map(o=>shifted(o,.1)),start:w+q}],
    [[w,0],[w,-d],{holes:rounds}],[[-w,-d],[-w,0],{holes:rounds}],[[w,-d],[-w,-d],{shade:.6,wash:null}]],0,roof,{cave:3.3})
  walls(m,[[[-q,0],[-q,-deep]],[[q,-deep],[q,0]]],0,roof,{shade:.62})
  walls(m,[[[-q,-deep],[q,-deep]]],0,roof,{kind:'rooms',shade:.62,wash:null})
  m.sheet([[-w,0],[-w,-d],[w,-d],[w,0],[q,0],[q,-deep],[-q,-deep],[-q,0]],roof,'plain',0xb0aca2)
  m.box(0,roof,-d/2,2*w-3,1.1,d-3,'concrete',stone,{shade:.9})
}
const shifted=(o,by)=>({...o,from:o.from+by,to:o.to+by,cuts:o.cuts.map(x=>x+by),span:x=>o.span(x-by)})

// The prayer hall on the south side, a square between four drums of light,
// turned a few degrees off the building's axis towards Mecca.
function prayer(m){
  const drums=[[-13,86.2,7.5],[7.4,87.6,7.6],[8.4,67.8,7.3],[-13,65.8,7.2]]
  for(const [i,[x,z,r]] of drums.entries()){
    const out=[2.36,.78,-.78,-2.36][i]
    m.wall(round(x,z,r,out+pi,out-pi,.2),0,hall,{wash,
      // A slit down the outer side of each drum lets the daylight in.
      holes:[hole(pi*r,3*lift,.86,15*lift)],cave:2.2,thick:.6})
    m.tube(x,hall-.02,z,r-.35,.06,'plain',0x8f8b82,{n:24})
    m.wall(round(x,z,r-.4,0,pi*2,.3),hall-1.6,hall,{shade:.7})
  }
  // Recessed walls between the drums, with the entrance in the south one.
  const a=[-9.7,83.2],b=[4.6,84.3],c=[4.9,71.2],d=[-9.4,69.9]
  walls(m,[
    [a,b,{holes:[archway(7.2,plaza.top,5.4,5.6),circle(7.2,14.2*lift,3.5)]}],
    [[4.6,82],[4.9,71.2],{holes:[circle(5.4,12*lift,3.6)]}],[[-9.4,69.9],[-9.7,82],{holes:[circle(6,12*lift,3.6)]}]],0,hall-lift,{cave:3,shade:.86})
  m.sheet([a,b,c,d],hall-lift,'plain',0x9a968c)
  // The doors at the end of the bridge. They are closed.
  m.with(-2.52,plaza.top,83.75-.62,-Math.atan2(b[1]-a[1],b[0]-a[0]),m=>{
    m.box(0,0,0,5.4,.14,.5,'marble',marble)
    for(const s of [-1,1]){
      m.box(s*.68,.14,0,1.3,3.05,.09,'timber',0x5a3d28)
      for(const y of [.4,1.35,2.3])m.box(s*.68,y,.055,.98,.72,.03,'timber',0x6d4c33)
      m.box(s*.14,1.15,.08,.035,.55,.05,'metal',0xc9b27a);m.box(s*2.02,.14,0,1.3,3.05,.07,'glass',0x3a474b)
    }
    m.box(0,3.19,0,5.4,.14,.16,'metal',0x3b3f3c)
  })
  // The half drum that joins the hall to the ambulatory.
  m.wall(round(-1.6,46.9,11.6,pi,0,.24),0,hall,{shade:.8,wash,holes:[hole(9,3*lift,1.1,14*lift),hole(27.4,3*lift,1.1,14*lift)],cave:2})
  walls(m,[[[-13.5,47],[-13.5,60]],[[10.4,60],[10.4,47]]],0,hall,{shade:.7})
  m.sheet([[-13.5,46],[10.4,46],[10.4,60],[-13.5,60]],hall-.1,'plain',0x9a968c)
}
// Ministers' lounge: two half drums face each other across a slot.
function lounge(m){
  const x=-65.4,r=11.2
  for(const [z,from,to,side] of [[.2,pi,0,1],[-4.6,0,-pi,-1]]){
    const len=pi*r
    m.wall(round(x,z,r,from,to,.16),0,roof,{wash,thick:.7,cave:3.4,
      holes:[triangle(len*(side>0?.36:.64),6*lift,10.4,9.4*lift),hole(len*(side>0?.36:.64),1.5*lift,6.6,2.9*lift),
        circle(len*(side>0?.79:.21),14*lift,3.1)]})
    walls(m,[side>0?[[x+r,z],[x-r,z]]:[[x-r,z],[x+r,z]]],0,roof,{kind:'rooms',shade:.5,wash:null})
    m.tube(x,roof-.05,z,r-.4,.06,'plain',0xaaa69c,{n:26})
  }
  walls(m,[[[-54.4,-4.6],[-54.4,.2]]],0,roof,{shade:.3,wash:null})
  walls(m,[[[-54.6,16],[-47,16]],[[-47,-18.4],[-54.6,-18.4]],[[-54.6,.2],[-54.6,16]],[[-54.6,-18.4],[-54.6,-4.6]]],0,hall,{shade:.72})
  m.sheet([[-54.6,-18.4],[-47,-18.4],[-47,16],[-54.6,16]],hall,'plain',0x9a968c)
}
// Recreation block on the east side: one flat face, cut by a slot and by
// pieces of two large circles.
function east(m){
  const w=15.9
  walls(m,[
    [[74,w-1.5],[74,-w-1.5],{holes:[segment(w,16.4*lift,6.9,-2.4),segment(w,8.2*lift,6.9,2.2,false),triangle(w,.4*lift,11,2.6*lift)]}],
    [[59,w-1.5],[74,w-1.5],{holes:[circle(7.5,14.6*lift,4.4),hole(7.5,2*lift,5,5*lift)]}],
    [[74,-w-1.5],[59,-w-1.5],{holes:[circle(7.5,14.6*lift,4.4)]}]],0,roof,{cave:3.3})
  walls(m,[[[59,-w-1.5],[59,w-1.5]]],0,roof,{shade:.5,wash:null})
  walls(m,[[[47,16],[59,16]],[[59,-18],[47,-18]]],0,hall,{shade:.7})
  m.sheet([[47,-18],[74,-17.4],[74,14.4],[47,16]],hall,'plain',0x9a968c)
  m.sheet([[59,-w-1.5],[74,-w-1.5],[74,w-1.5],[59,w-1.5]],roof,'plain',0xaeaaa0)
}
// The stair hall on the north, two tall plates with a slot of shade between.
function north(m){
  const s=[circle(9.4,15.6*lift,4.9,20),circle(9.4,6*lift,4.9,20)]
  walls(m,[
    [[16.2,-79.3],[3.5,-79.4]],[[-3.4,-79.5],[-15.9,-79.5]],
    [[15.6,-52],[16.2,-79.3],{holes:[...s,triangle(20.6,8*lift,5.4,12*lift)]}],
    [[-15.9,-79.5],[-15.6,-52],{holes:[...s.map(o=>shifted(o,8.6)),triangle(6.8,8*lift,5.4,12*lift)]}]],0,roof,{cave:3.2})
  walls(m,[[[3.5,-79.4],[3.3,-73.9]],[[-3.3,-73.9],[-3.4,-79.5]]],0,roof,{shade:.55})
  walls(m,[[[3.3,-73.9],[-3.3,-73.9],{holes:[archway(3.3,plaza.top,3.6,5)]}]],0,roof,{kind:'rooms',shade:.6,cave:2,wash:null})
  m.sheet([[-15.9,-79.5],[-3.4,-79.5],[-3.3,-73.9],[3.3,-73.9],[3.5,-79.4],[16.2,-79.3],[15.6,-50],[-15.6,-50]],roof,'plain',0xaeaaa0)
}
// The ambulatory and the chamber, with the eight arched fins on its shoulders.
function centre(m){
  const p=17.4,q=48.4
  const ring=outline([[p,q],[q,p],[q,-p],[p,-q],[-p,-q],[-q,-p],[-q,p],[-p,q]])
  walls(m,ring.map(([a,b])=>[a,b]),0,hall,{shade:.5,kind:'concrete'})
  m.sheet(ring.map(e=>e[0]),hall,'plain',0xa29e94)
  const octagon=r=>Array.from({length:8},(_,i)=>{const a=(i+.5)*pi/4;return [r*Math.cos(a),r*Math.sin(a)]})
  walls(m,outline(octagon(24.4)),hall,roof+3.4,{shade:.8})
  m.sheet(octagon(24.4),roof+3.4,'plain',0xaeaaa0)
  walls(m,outline(octagon(18.6)).map(([a,b])=>[a,b,{holes:[hole(7.1,crown-6.2,9.6,2.6)]}]),roof+3.4,crown,{cave:2.2,wash:null})
  m.sheet(octagon(18.6),crown-.5,'plain',0xbab6ab)
  for(let i=0;i<8;i++)m.with(0,0,0,i*pi/4,()=>{
    const f=30.8,g=20.8,h=5.9
    walls(m,[[[-h,f],[h,f],{holes:[archway(h,roof-.6,8.8,6.2)]}],[[h,f],[h,g]],[[-h,g],[-h,f]]],hall,roof+7.6,{cave:4.2,thick:.6,wash:null})
    m.sheet([[-h,g],[-h,f],[h,f],[h,g]].reverse(),roof+7.6,'plain',0xb4b0a6)
  })
  // Aerials and a warning light, as seen in every photograph.
  m.tube(9,crown,-6,.16,11,'metal',0x9aa0a0,{n:6,top:.06});m.tube(-7,crown,5,.13,7.4,'metal',0x9aa0a0,{n:6,top:.05})
}
// South Plaza: brick terraces with marble edges, two drives and wing walls.
function southPlaza(m){
  const [l,r]=plaza.u,mid=(l+r)/2,w=r-l
  let from=plaza.v[0],level=plaza.top
  for(const [a,b,high,low] of plaza.flights){
    m.sheet([[l,from],[r,from],[r,a],[l,a]],high,'paving',deck)
    // A marble line at the top of every flight, as the photographs show.
    m.sheet([[l,a-.5],[r,a-.5],[r,a],[l,a]],high+.012,'marble',marble)
    m.flight(mid,low,b,w,high-low,b-a,'paving',0x834b3d)
    from=b;level=low
  }
  // Marble bands run down over the steps, from nose to nose. The wide ones
  // spread outwards, the narrow ones carry on the lines of the terraces.
  for(const [a,b,high,low] of plaza.flights){
    const d=(b-a)/Math.max(1,Math.round((high-low)/.155)),y0=low+.03,y1=high+.03
    const band=(x,e,shift)=>{
      m.quad([x+shift-e,y0,b+d+.05],[x+shift+e,y0,b+d+.05],[x+e,y1,a+d],[x-e,y1,a+d],'marble',marble)
      m.quad([x-e,y1,a+d],[x+e,y1,a+d],[x+e,y1-.015,a],[x-e,y1-.015,a],'marble',marble)
    }
    for(const x of [-41,-20.4,21.4,42])band(x,.42,Math.sign(x)*2.7)
    for(let x=l+12.3;x<r;x+=12.3)band(x,.16,0)
  }
  // The outer retaining walls, the wing slopes and the two car ramps.
  const top=plaza.top,foot=231,head=146
  for(const [a,b] of [...plaza.arms,...plaza.ramps]){
    const arm=b-a>8,kind=arm?'paving':'plain',col=arm?brick:0x77736b
    m.quad([a,0,foot],[b,0,foot],[b,top,head],[a,top,head],kind,col)
    m.sheet([[a,plaza.v[0]],[b,plaza.v[0]],[b,head],[a,head]],top,kind,col)
  }
  for(const [x,out] of [[-84.3,-1],[-66.4,1],[-61,-1],[62,1],[66.8,-1],[82.8,1]]){
    // The side face of the slope, then a low white kerb along its edge.
    const p=[[x,0,foot],[x,0,plaza.v[0]],[x,top,plaza.v[0]],[x,top,head]]
    const face=out<0?[p[1],p[0],p[3],p[2]]:p
    if(Math.abs(x)>80||Math.abs(x)<63)m.quad(face[0],face[1],face[2],face[3],'brick',brick,{n:[out,0,0]})
    const a=x-.24,b=x+.24
    m.quad([a,.42,foot],[b,.42,foot],[b,top+.42,head],[a,top+.42,head],'marble',marble)
    m.quad([b,0,foot],[b,top,head],[b,top+.42,head],[b,.42,foot],'marble',marble,{n:[1,0,0]})
    m.quad([a,0,foot],[a,.42,foot],[a,top+.42,head],[a,top,head],'marble',marble,{n:[-1,0,0]})
    m.quad([a,0,foot],[b,0,foot],[b,.42,foot],[a,.42,foot],'marble',marble)
    m.box(x,top,(plaza.v[0]+head)/2,.48,.42,head-plaza.v[0],'marble',marble)
  }
  const back=plaza.v[0]
  m.quad([82.8,0,back],[-84.3,0,back],[-84.3,top,back],[82.8,top,back],'brick',brick)
  // Parapet over the water, open where the bridge begins.
  for(const [a,b] of [[-84.3,bridge.u[0]],[bridge.u[1],82.8]]){
    m.box((a+b)/2,top,back+.3,b-a,.72,.42,'brick',brick,{top:false});m.box((a+b)/2,top+.72,back+.3,b-a,.12,.56,'marble',marble)
  }
  // Marble strips divide the brick of the wide terraces.
  for(const [v0,v1,y] of [[plaza.v[0]+.6,157.4,top],[162.7,175.8,4.7],[181.1,196,3.15],[201.3,216.6,1.6]])
    for(let x=l+12.3;x<r;x+=12.3)m.sheet([[x-.16,v0],[x+.16,v0],[x+.16,v1],[x-.16,v1]],y+.011,'marble',marble)
  // Bridge to the entrance.
  const [p,q]=bridge.u,z0=bridge.v[0],z1=bridge.v[1]
  m.sheet([[p,z0],[q,z0],[q,z1],[p,z1]],top,'paving',deck)
  for(const [x,s] of [[p,-1],[q,1]]){
    m.box(x,top-.9,(z0+z1)/2,.4,1.95,z1-z0,'marble',marble)
    m.box(x-s*.9,-.4,(z0+z1)/2,.5,top-.5,z1-z0-8,'concrete',stone,{shade:.55})
  }
  m.sheet([[p,z0],[q,z0],[q,z1],[p,z1]],top-.9,'plain',dark,{down:true,shade:.5})
}
// The presidential plaza on the lake's north side: brick, with marble steps
// spreading from the entrance like a small theatre.
function northPlaza(m){
  const y=1.5,p=[[-39.1,-84.2],[-40,-156.1],[-1.7,-156.1],[-1,-139],[6.2,-139],[4.9,-156.1],[41.6,-155.7],[44.3,-85.2]]
  for(const [a,b] of outline(p))m.wall(straight(a,b),-.3,y,{kind:'brick',col:brick})
  m.sheet(p,y,'paving',deck)
  m.flight(2.6,0,-156,6.5,y,4,'marble',marble)
  m.with(0,0,0,pi,()=>{
    let foot=y
    for(const [w,z,n] of [[62,107.5,8],[46,103.3,8],[30,99.1,8]]){
      m.flight(-1,foot,z,w,n*.155,n*.5,'marble',marble,{n});m.box(-1,foot,(z-4+82)/2,w,n*.155,z-4-82,'marble',marble)
      foot+=n*.155
    }
    m.flight(-1,foot,95,17,plaza.top-foot,3.4,'marble',marble);m.box(-1,foot,85.4,17,plaza.top-foot,12.4,'marble',marble)
  })
  for(const x of [-30,33])for(const z of [-96,-150])m.box(x,y,z,8,.7,3,'brick',brick)
}
function hostel(m,{h,p,ring,low}){
  for(const [a,b] of outline(p)){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),holes=[]
    // Wide faces get Kahn's round openings, narrow ones a slit.
    if(low){for(let i=1,n=Math.floor(l/3.3);i<=n;i++)holes.push(hole(l*(i-.5)/n,h*.24,1.3,1.5))}
    else if(l>11)for(let i=1,n=Math.floor(l/9);i<=n;i++)holes.push(circle(l*i/(n+1),h*.52,Math.min(2.5,h*.3),12))
    else if(l>5&&!ring)holes.push(archway(l/2,h*.18,Math.min(3,l*.45),h*.55,8))
    else if(ring&&l>2.6)holes.push(hole(l/2,h*.2,.9,h*.6))
    m.wall(straight(a,b),0,h,{kind:'brick',col:0x7a3f33,holes,cave:holes.length?2.2:0,thick:.4,wash:null})
  }
  m.sheet(p,h-.5,'plain',0x9a7a68)
}
// Built in steps, so that the city never waits for it.
export function* assembly(){
  const m=mason()
  for(const yaw of [-pi/4,pi/4,pi*.75,-pi*.75]){m.with(63.8*Math.sin(yaw),0,63.8*Math.cos(yaw),yaw,()=>office(m));yield}
  prayer(m);yield
  lounge(m);east(m);yield
  north(m);centre(m);yield
  southPlaza(m);yield
  northPlaza(m)
  for(const h of hostels){hostel(m,h);yield}
  return m
}
