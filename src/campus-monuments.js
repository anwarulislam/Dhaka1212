// Sculptures, memorials and small pavilions of the campus that are points on
// the map. Shapes follow openly licensed photographs, sizes are estimated from
// the people in them, see docs/du-campus-inventory.md. They are static copies
// of works that stand there. Names of the dead are never repeated here.
//
// Local z is the front. `m` is the entry of the point, m.bn its Bangla name.
import {outlines} from './campus-pen.js'

const {abs,cos,floor,hypot,PI,sin}=Math
const cement=0xe4e2d9,marble=0xf0efe8

// Half of the arch over Nilkhet Road in metres, from the middle of its middle
// pier outward: a low way through that pier, the wide arch over one roadway,
// a low way for the people on the pavement. The other half is the same turned
// round. Our carriageways are wider than the real ones, so each arch spans
// 10.5 m and the whole is 28.2 m long where the map has 24.2 m.
export const toron={half:14.1,top:13.4,deep:3.3,pier:1.1,axis:6.35,r:5.25,spring:4.8,walk:12.6,low:.65}
outlines.toron=()=>{
  const {half,top,pier,axis,r,spring,walk,low}=toron,line=[]
  const bow=(x,y,r,from,to,n)=>{for(let i=0;i<=n;i++){const a=from+(to-from)*i/n;line.push([x-cos(a)*r,y+sin(a)*r])}}
  bow(0,1.75,.55,PI/2,PI,6);line.push([.55,0],[pier,0]);bow(axis,spring,r,0,PI,26)
  line.push([axis+r,0],[walk-low,0]);bow(walk,1.95,low,0,PI,10);line.push([walk+low,0],[half,0],[half,top],[0,top])
  return line.map(([x,y])=>[x/half-.5,y/top])
}

// A plaster person, 1.7 m tall before it is scaled by k. Elbows and hands are
// given as points, everything else follows the stance.
function figure(p,x,y,z,yaw,k,col,{arms=[],feet=[],robe=0,sit=0,lean=0,hat,hair,extra}={}){
  p.with(x,y,z,yaw,()=>{
    const e=(a,b,c,rx,ry,rz,q=0,turn=0)=>p.egg(a*k,b*k,c*k,rx*k,ry*k,rz*k,col,turn,q)
    const l=(a,b,r)=>p.beam(a[0]*k,a[1]*k,a[2]*k,b[0]*k,b[1]*k,b[2]*k,r*k,col)
    const hip=sit?.45:.92,up=lean*.5
    if(robe)p.cyl(0,0,0,robe*k,(hip+.08)*k,col,.17*k,10,'plaster')
    else for(const s of [-1,1]){
      const [fx,fz]=feet[s<0?0:1]||[s*.12,0]
      if(sit){l([s*.1,hip,0],[s*.17,hip+.02,.44],.09);l([s*.17,hip+.02,.44],[s*.16,.05,.48],.07);e(s*.16,.05,.56,.06,.05,.13)}
      else{const m=[(s*.1+fx)/2,.48,fz/2+.05];l([s*.1,hip,0],m,.09);l(m,[fx,.06,fz],.068);e(fx,.05,fz+.07,.06,.05,.14)}
    }
    e(0,hip+.04,0,.18,.14,.14)
    e(0,hip+.32,up*.3,.2,.3,.14,lean);e(0,hip+.53,up*.5,.24,.1,.12)
    p.cyl(0,(hip+.56)*k,up*.55*k,.06*k,.12*k,col,.06*k,8,'plaster')
    e(0,hip+.76,up*.62,.095,.125,.11)
    if(hair)e(0,hip+.72,up*.62-.07,.12,.17,.08)
    if(hat){p.cyl(0,(hip+.82)*k,up*.62*k,.27*k,.03*k,col,.25*k,14,'plaster');e(0,hip+.86,up*.62,.12,.07,.12)}
    arms.forEach((a,i)=>{const s=i?1:-1,from=[s*.22,hip+.52,up*.5];l(from,a[0],.058);l(a[0],a[1],.05);e(...a[1],.05,.06,.05)})
    extra?.(l,e,hip)
  })
}
const rifle=(p,x,y,z,a,b,c,col)=>{p.beam(x,y,z,a,b,c,.035,col);p.beam(x,y,z,x+(a-x)*.3,y+(b-y)*.3,z+(c-z)*.3,.06,col)}

// A low desk with an inscription, as beside most memorials here.
function desk(p,x,z,label,yaw=0,w=1.1){
  p.with(x,0,z,yaw,()=>{
    p.box(0,-.05,0,w,.72,.46,0x2b2c30,'stone')
    p.beam(0,.68,.3,0,.98,-.2,.05,0xd9d8d2,'stone',w)
    if(label)p.sign(0,.24,.24,w-.14,.34,label,0x2b2c30,0xe8e4d6)
    p.block?.(0,0,w,.5)
  })
}

export const monuments={
  // Shamim Sikder's Swoparjito Swadhinata, white cement: a block with faces,
  // soldiers and rifles all round, and six people larger than life on it.
  swoparjito(p){
    const w=4.8,d=3,h=2.6,k=1.42
    p.old(()=>{
      p.box(0,.3,0,w+1.1,.22,d+1.1,0xc9c5b8,'stone');p.box(0,.5,0,w,h,d,cement,'plaster')
      // The upper slab has a broken outline.
      for(let i=0;i<9;i++){const a=i/9*2*PI;p.box(sin(a)*w*.36,h+.36,cos(a)*d*.34,1.5+.4*sin(i*5),.3,1.1+.3*cos(i*3),cement,'plaster',a*.7)}
      // Four sides of relief: heads, shoulders, rifles.
      for(let s=0;s<4;s++)p.with(0,.5,0,s*PI/2,()=>{
        const l=s%2?d:w,o=(s%2?w:d)/2,n=s%2?6:10
        for(let i=0;i<n;i++)for(let j=0;j<2;j++){
          const x=(i+.5+.3*sin(i*7+j*3+s))*l/n-l/2,y=.52+j*1.12+.16*sin(i*4+s*2),r=.15+.05*abs(sin(i*3+j+s))
          p.egg(x,y+.36,o,r,r*1.25,.13,cement);p.egg(x,y,o,r*1.7,.26,.13,cement)
          if((i+j+s)%3===0)p.beam(x-.3,y-.3,o+.09,x+.42,y+.66,o+.09,.03,cement)
        }
        p.fine(()=>{for(let i=0;i<n;i++){const x=(i+.2)*l/n-l/2;p.beam(x,.12,o+.05,x+.3*sin(i*9),.62,o+.08,.05,cement);p.egg(x+.2,1.42,o+.04,.09,.05,.1,cement,.4,.6)}})
      })
      const y=h+.64
      // A seated man in a wide hat holds the wounded one across his knees.
      figure(p,-1.35,y,.55,.3,k,cement,{sit:1,hat:1,lean:.25,arms:[[[-.4,.72,.2],[-.3,.62,.5]],[[.42,.74,.2],[.3,.6,.5]]]})
      p.with(-1.35,y,.55,.3,()=>{p.beam(-.95,.98,.62,.35,.86,.72,.2,cement);p.egg(-1.18,1.12,.6,.15,.13,.15,cement);p.beam(.35,.86,.72,1.05,.42,.82,.11,cement);p.beam(-.5,.92,.7,-.42,.3,.98,.07,cement)})
      // The one with the flag stands highest, an arm thrown up.
      figure(p,.1,y+.24,-.35,.1,k*1.08,cement,{feet:[[-.2,.18],[.2,-.2]],arms:[[[-.42,1.5,.12],[-.36,1.95,.16]],[[.44,1.25,.1],[.38,1,.32]]],extra:(l)=>{for(let i=0;i<5;i++)l([-.2+i*.09,1.42-i*.09,.16],[-.14+i*.09,1.36-i*.09,.17],.045)}})
      p.with(.1,y+.24,-.35,.1,()=>{
        p.beam(-.55,2.5,.25,-.52,4.15,.25,.03,cement)
        for(let i=0;i<5;i++)p.beam(-.5+i*.34,3.78+.1*sin(i*1.4),.25+.1*sin(i*2),-.5+(i+1)*.34,3.78+.1*sin(i*1.4+1.4),.25+.1*sin(i*2+2),.05,cement,'plaster',0),p.box(-.33+i*.34,3.34+.08*sin(i*1.4),.25+.08*sin(i*2+1),.36,.82,.06,cement,'plaster',.25*cos(i*2))
      })
      figure(p,.95,y+.05,.5,-.15,k,cement,{robe:.27,hair:1,arms:[[[-.33,1.2,.16],[-.16,1.12,.34]],[[.35,1.22,.1],[.3,1.5,.28]]]})
      figure(p,-.62,y+.08,-.75,-.3,k*1.02,cement,{feet:[[-.15,.1],[.18,-.12]],arms:[[[-.38,1.2,.14],[-.1,1.12,.34]],[[.38,1.25,.18],[.2,1.34,.42]]]})
      rifle(p,-1,y+1.3,-.32,.05,y+2.4,-.05,cement)
      figure(p,1.85,y-.05,-.4,-.5,k*1.04,cement,{feet:[[-.18,.1],[.2,-.1]],arms:[[[-.36,1.2,.2],[-.05,1.18,.4]],[[.4,1.2,.05],[.42,.95,.25]]]})
      rifle(p,2.25,y+.5,.1,1.62,y+2.5,.28,cement)
    })
    p.block?.(0,0,w+1.1,d+1.1)
    p.box(2.7,.3,1.75,.7,.62,.12,0x33352f,'stone',.3)
  },
  // White slab with a round opening and a wing that sweeps down over the
  // steps: the memorial for the night of 25 March 1971 in Jagannath Hall.
  jhmemorial(p){
    const n=16,r=.58,cy=2.95,w=1.9,t=.3,top=4.7
    for(const [y,l,d,z] of [[-.05,8.2,3.9,.5],[.12,7.4,3.2,.35],[.29,6.6,2.5,.2],[.46,5.8,1.8,.05]])p.box(0,y,z,l,.17+(y<0?.05:0),d,0xdedbd0,'stone')
    const x=-2.1,foot=.6
    p.box(x,foot,0,w,cy-r-foot,t,marble,'plaster');p.box(x,cy+r,0,w,top-cy-r,t,marble,'plaster')
    for(let i=0;i<n;i++){
      const y=cy-r+(i+.5)*2*r/n,half=Math.sqrt(Math.max(0,r*r-(y-cy)**2)),side=w/2-half
      for(const s of [-1,1])p.box(x+s*(w/2-side/2),y-r/n,0,side,2*r/n+.004,t,marble,'plaster')
    }
    for(let i=0;i<20;i++){const a=i/20*2*PI,b=(i+1)/20*2*PI;p.beam(x+cos(a)*r,cy+sin(a)*r,0,x+cos(b)*r,cy+sin(b)*r,0,.05,marble,'plaster',t+.03)}
    // The wing, narrow boards that follow a quarter of an ellipse.
    for(let i=0;i<22;i++){const u=(i+.5)/22,h=.42+2.95*(1-Math.sqrt(1-(1-u)**2));p.box(x+w/2+u*4.5,foot,-.16,4.5/22+.004,h,t,marble,'plaster')}
    p.box(x+w/2+4.85,.3,-.05,.8,1,.7,marble,'plaster')
    p.with(-.4,0,3.1,-.25,()=>{p.cyl(0,-.05,0,.05,1.1,0x5a4638,.05,6,'wood');p.beam(0,.92,.2,0,1.42,-.06,.05,0x1b1c1e,'stone',.8)})
    p.block?.(0,.2,7.6,2.9)
  },
  // Seated Buddha of 2015 by Mong Khi Mong Rakhaine, as the plaque names him,
  // on a painted base under a curved tin roof.
  buddha(p,m){
    const gold=0xd0a13f,deep=0xb98a30,maroon=0x611f2c
    p.box(0,-.06,.2,10.4,.2,9.6,0xc9c3b4,'stone');p.box(0,.12,-.1,9.6,.17,8.4,0xd8d2c4,'stone')
    p.with(0,.29,-.5,PI/8,()=>{p.cyl(0,0,0,3.05,.12,0x3a3d45,3.05,8,'stone');p.cyl(0,.1,0,2.9,1,maroon,2.9,8,'plaster');p.cyl(0,1.08,0,3.05,.1,0x2f6f63,3.12,8,'plaster');p.cyl(0,1.17,0,3.2,.11,0x3b62a0,3.28,8,'plaster');p.cyl(0,1.27,0,3.4,.1,0xe6cf8c,3.4,8,'plaster')})
    p.block?.(0,-.5,6.2,6.2)
    p.fine(()=>{
      for(let s=0;s<8;s++)p.with(0,.29,-.5,s*PI/4,()=>{
        for(const k of [-1,1]){p.box(k*.95,.18,2.7,.12,.82,.05,gold,'metal');p.egg(k*.42,.55,2.7,.2,.24,.05,gold,0,0,'metal')}
        p.egg(0,.62,2.7,.17,.3,.06,gold,0,0,'metal');p.beam(-.62,.9,2.72,.62,.9,2.72,.03,gold,'metal')
      })
      // Steel posts with chains.
      for(let i=0;i<22;i++){
        const a=i/22*2*PI,b=(i+1)/22*2*PI,at=a=>[4.35*Math.sign(sin(a))*Math.min(1,abs(sin(a))*1.45),-.5+3.7*Math.sign(cos(a))*Math.min(1,abs(cos(a))*1.45)]
        const [x,z]=at(a),[u,v]=at(b);p.cyl(x,.28,z,.035,.8,0xc9cccd,.035,8,'metal');p.ball(x,1.06,z,.07,.07,.07,0xdfe2e3,'metal')
        p.beam(x,.86,z,(x+u)/2,.66,(z+v)/2,.014,0xaeb1b2,'metal');p.beam((x+u)/2,.66,(z+v)/2,u,.86,v,.014,0xaeb1b2,'metal')
      }
    })
    p.with(0,1.65,-.5,0,()=>{
      const e=(x,y,z,a,b,c,yaw=0,lean=0,col=gold)=>p.egg(x,y,z,a,b,c,col,yaw,lean)
      e(0,.24,.35,1.95,.3,1.35,0,0,deep)
      for(const s of [-1,1]){e(s*1.02,.52,.55,1.02,.5,.84,s*.35);p.beam(s*1.25,.45,.95,-s*.35,.42,1.28,.27,gold)}
      e(0,.82,-.1,1.05,.72,.78);e(0,1.62,-.2,.82,1.02,.58,0,.04);e(0,2.28,-.22,.98,.4,.48)
      p.cyl(0,2.5,-.18,.27,.42,gold,.25,12,'plaster');e(0,3.18,-.12,.42,.56,.46);e(0,3.62,-.18,.4,.24,.42,0,0,0x2a2733);e(0,3.86,-.2,.17,.18,.18,0,0,0x2a2733)
      for(const s of [-1,1])e(s*.43,3.08,-.16,.06,.27,.11)
      e(0,3.13,.33,.055,.13,.06)
      // The left hand rests in the lap, the right one teaches.
      p.beam(.92,2.2,-.18,1.2,1.35,.12,.24,gold);p.beam(1.2,1.35,.12,.24,.92,.82,.19,gold);e(.05,.9,.92,.34,.1,.2)
      p.beam(-.92,2.2,-.18,-1.16,1.32,.2,.23,gold);p.beam(-1.16,1.32,.2,-.5,1.72,.86,.18,gold);e(-.46,1.98,.92,.15,.26,.09)
      p.fine(()=>{
        for(let i=0;i<4;i++)p.beam(-.58+i*.07,2.12,.95,-.6+i*.075,2.4-.05*(i%2),.98,.03,gold)
        // Folds of the robe: rings over the knees, long lines over the chest.
        for(const s of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<9;j++){
          const at=t=>{const a=-.5+t*2.2/9*1.7,r=.22+i*.13;return [s*(1.05-cos(a+1)*r*1.35),.6-sin(a+.3)*r*.62,1.36-(r*r)*.62]}
          p.beam(...at(j),...at(j+1),.024,deep)
        }
        for(let i=0;i<8;i++)for(let j=0;j<5;j++){
          const at=t=>{const y=2.3-t*.3,x=.72-i*.17-t*.05,r=.84;return [x,y,-.2+.6*Math.sqrt(Math.max(.02,1-(x/r)**2-((y-1.62)/1.05)**2*.75))]}
          p.beam(...at(j),...at(j+1),.022,deep)
        }
        for(const s of [-1,1]){e(s*.15,3.28,.3,.075,.028,.05,0,0,0x4a3524);p.beam(s*.06,3.37,.33,s*.25,3.38,.27,.014,0x4a3524)}
        p.beam(-.13,2.94,.29,.13,2.94,.29,.02,0x8a3d2c)
      })
    })
    // The roof on four posts, open to all sides.
    for(const s of [-1,1])for(const t of [-2.9,2.1]){p.cyl(s*4.5,-.05,t,.07,5.7,0x7d8486,.07,8,'metal');p.block?.(s*4.5,t,.2,.2)}
    const arc=t=>{const a=PI*(.2+.6*t);return [-cos(a)/cos(PI*.2)*4.75,5.6+(sin(a)-sin(PI*.2))*3.7]}
    for(let i=0;i<9;i++){const [x,y]=arc(i/9),[u,v]=arc((i+1)/9);p.beam(x,y,-.4,u,v,-.4,.05,i%2?0xb9b6b0:0xc4c1ba,'metal',6.4);for(const t of [-2.9,2.1])p.beam(x,y-.1,t,u,v-.1,t,.035,0x6a6f70,'metal')}
    desk(p,-3.6,4.35,'বুদ্ধমূর্তি',.35);desk(p,3.6,4.35,'',-.35)
  },
  // Swami Vivekananda, white, arms folded, on an eight-sided red base.
  vivekananda(p,m){
    const red=0xa63a2e,k=1.5
    p.cyl(0,-.05,0,2.6,.12,0xb98a72,2.6,20,'brick')
    p.with(0,0,0,PI/8,()=>{p.cyl(0,0,0,1.42,1.5,red,1.34,8,'plaster');p.cyl(0,1.48,0,1.5,.1,0xc9705f,1.5,8,'plaster')})
    p.cyl(0,1.56,0,.95,.34,red,.92,20,'plaster')
    p.block?.(0,0,2.7,2.7)
    for(const a of [-1,0,1])p.with(sin(a*PI/4)*1.33,.28,cos(a*PI/4)*1.33,a*PI/4,()=>{p.box(0,0,0,.8,1.02,.05,0xece9df,'stone');p.fine(()=>{for(let i=0;i<7;i++)p.box(0,.12+i*.1,.03,.6-.1*(i%3===2),.02,.01,0x6a6a66,'plain')})})
    p.sign(0,1.12,1.375,.72,.14,'স্বামী বিবেকানন্দ',0xece9df,0x2a2a2a)
    const c=marble
    p.with(0,1.88,0,0,()=>{
      const q=(x,y,z,a,b,d,lean=0)=>p.egg(x*k,y*k,z*k,a*k,b*k,d*k,c,0,lean)
      for(const s of [-1,1]){p.cyl(s*.1*k,0,.02*k,.085*k,.5*k,c,.09*k,8,'plaster');q(s*.1,.05,.1,.07,.05,.15)}
      p.cyl(0,.42*k,0,.29*k,.66*k,c,.19*k,14,'plaster');p.cyl(0,1.03*k,0,.21*k,.09*k,c,.21*k,14,'plaster')
      q(0,1.3,0,.22,.28,.15);q(0,1.47,-.01,.27,.12,.14)
      for(const s of [-1,1]){p.beam(s*.25*k,1.45*k,0,s*.3*k,1.2*k,.1*k,.07*k,c);p.beam(s*.3*k,1.2*k,.1*k,-s*.12*k,1.24*k,.2*k,.058*k,c);q(-s*.14,1.25,.19,.07,.05,.05)}
      p.cyl(0,1.55*k,0,.065*k,.12*k,c,.065*k,8,'plaster');q(0,1.74,.01,.1,.135,.115);q(0,1.84,-.02,.145,.09,.155);q(.02,1.92,-.03,.1,.06,.11);p.beam(.13*k,1.82*k,-.06*k,.17*k,1.52*k,-.09*k,.035*k,c)
      p.fine(()=>{for(let i=0;i<12;i++){const a=i/12*2*PI;p.beam(sin(a)*.275*k,.44*k,cos(a)*.275*k,sin(a)*.2*k,1.02*k,cos(a)*.2*k,.014*k,0xdcdad2)}})
    })
  },
  // The open pavilion with two red roofs beside the temple of the hall.
  pavilion(p){
    const red=0xa8402f,white=0xe6e2d6
    p.cyl(0,-.05,0,3.7,.35,0xb9a08c,3.7,8,'stone')
    for(let i=0;i<8;i++){const a=i*PI/4;p.cyl(sin(a)*3.2,.3,cos(a)*3.2,.12,2.7,white,.12,8,'plaster');if(i%4)p.fine(()=>{const b=a+PI/8;p.box(sin(b)*2.95,.62,cos(b)*2.95,2.2,.07,.36,0xcfc6b2,'stone',b)});p.block?.(sin(a)*3.2,cos(a)*3.2,.26,.26)}
    p.cyl(0,2.95,0,4.5,1.15,red,1.9,8,'tile');p.cyl(0,2.86,0,4.56,.12,white,4.56,8,'plaster')
    p.cyl(0,4.05,0,1.8,.75,white,1.8,8,'plaster');p.cyl(0,4.75,0,2.7,1.25,red,.2,8,'tile');p.cyl(0,5.95,0,.07,.7,0xc9a24a,.02,6,'metal')
  },
  // Entrance of October Smriti Bhaban: a low roof on ochre walls between the
  // concrete block (right) and the row beside it, the name on its beam.
  october(p,m){
    const ochre=0xd8b867,grey=0xb1ada1
    p.box(-4.5,-.05,-2.2,2.8,3.7,5.4,ochre,'plaster');p.box(4.9,-.05,-1.4,1.9,3.1,3.2,ochre,'plaster')
    p.block?.(-4.5,-2.2,2.8,5.4);p.block?.(4.9,-1.4,1.9,3.2)
    p.box(.4,3.05,-2.3,7.6,.24,5.6,grey,'plaster');p.box(.4,2.95,.62,7.6,.92,.26,0xe7cf8b,'plaster')
    if(m.bn)p.sign(.4,3.02,.76,6.6,.78,m.bn,'transparent',0x3a2413)
    for(const x of [-2.9,.2,3.6])for(const z of [.3,-4.4]){p.box(x,-.05,z,.34,3.1,.34,ochre,'plaster');p.block?.(x,z,.34,.34)}
    p.box(.4,-.05,-2.3,7.2,.36,5.4,0xb9b2a2,'stone');p.box(.4,-.05,.7,7.2,.2,.6,0xc7c0b0,'stone')
    p.box(.4,.3,-4.9,7.2,2.75,.16,0x6b5a45,'plaster');p.block?.(.4,-4.9,7.2,.3)
    p.fine(()=>{for(const [x,c] of [[-1.9,0x35577a],[.3,0x7a3b2e],[2.5,0x3f6b4a]]){p.box(x,1.1,-4.8,1.5,1.1,.05,c,'wood');for(let i=0;i<6;i++)p.box(x-.5+(i%3)*.5,1.2+(i>2?.52:0),-4.76,.34,.42,.02,[0xeae6da,0xd8c36a,0xe6e2d6][i%3],'plain')}})
  },
  // Greek memorial: square with one projecting bay a side, two fluted Doric
  // columns each.
  greek(p){
    // Weathered cream in the photograph of 2015, darker where the rain runs.
    const wall=0xd9c89c,cream=0xe4dabd,worn=0xa89a7c
    p.block?.(0,0,6.4,6.4)
    p.box(0,-.05,0,6.6,.35,6.6,0xbfb6a2,'stone');p.box(0,.3,0,4.4,4,4.4,wall,'plaster')
    for(let k=0;k<4;k++)p.with(0,0,0,k*PI/2,()=>{
      p.box(0,.3,2.45,2.9,.2,.9,cream,'stone')
      for(const s of [-1,1]){p.cyl(s*1.05,.5,2.6,.24,3.2,cream,.2,14,'plaster');p.cyl(s*1.05,.5,2.6,.255,.5,worn,.245,14,'plaster');p.box(s*1.05,3.7,2.6,.56,.18,.56,cream,'plaster')}
      p.box(0,3.88,2.45,2.9,.42,.9,cream,'plaster')
      for(let j=0;j<9;j++)p.box(0,4.3+j*.085,2.45,2.95*(1-(j+.4)/9.6),.09,.92-(j<1?0:.06),cream,'plaster')
      p.box(0,.5,2.24,1.1,2.3,.1,k?wall:0x4a3a2a,k?'plaster':'wood')
    })
    p.box(0,4.3,0,4.7,.3,4.7,cream,'plaster');p.box(0,4.6,0,2.3,.9,2.3,worn,'plaster');p.box(0,5.5,0,2.6,.14,2.6,cream,'plaster')
  },
  // Memory Eternal: low brick walls with black plates that carry the names of
  // the university's dead of 1971. The names are not repeated here.
  smriti(p){
    for(const [x,z,w,yaw] of [[-7,0,9,.35],[2.4,-1.5,8.6,0],[11.4,0,8,-.38]])p.with(x,0,z,yaw,()=>{
      p.box(0,-.05,0,w,1.72,.5,0xa64d36,'brick');p.box(0,1.67,0,w+.2,.12,.7,0xd8cfba,'stone')
      p.box(0,.36,.28,w-.8,1.1,.05,0x17181a,'stone')
      p.fine(()=>{for(let i=0;i<floor((w-1)/1.5);i++)for(let j=0;j<6;j++)p.box(-w/2+1.2+i*1.5,.5+j*.15,.31,1,.03,.01,0xb9b19a,'plain')})
      p.block?.(0,0,w,.7)
    })
    p.box(2,-.05,3,26,.09,5,0xb8a98c,'stone')
  },
  // The central shaft of Swadhinata Sangram. The figures round it were broken
  // after 5 August 2024 and had not been repaired by December 2026.
  sangram(p){
    const white=0xe9e7e0
    for(const a of [0,PI/4])p.block?.(0,0,8.6,8.6,a)
    p.cyl(0,-.05,0,5.4,.5,0xb9b2a2,5.2,20,'stone');p.cyl(0,.45,0,3.6,.7,0xd0cabb,3.4,20,'stone')
    p.box(0,1.15,0,1.9,7.4,1.5,white,'plaster');p.box(.35,8.55,.1,1.2,2.2,1,white,'plaster')
    for(const [x,y,z,r] of [[.9,2.1,.7,.5],[-.95,3.3,.5,.45],[.8,4.6,-.6,.5],[-.6,5.8,.8,.42],[.3,7.1,.75,.4]])p.ball(x,y,z,r,r*1.3,r,white,'plaster')
    for(let i=0;i<14;i++){const a=i/14*2*PI;p.box(cos(a)*8.4,-.05,sin(a)*8.4*.8,.8,1.1,.8,0xd8d3c6,'stone',a);p.block?.(cos(a)*8.4,sin(a)*8.4*.8,.8,.8)}
  },
  // A grave behind a low rail. No figure, no words beyond the name.
  grave(p,m){
    p.block?.(0,0,4.7,5.7)
    p.box(0,-.05,0,3.6,.22,4.6,0xc9c4b6,'stone');p.box(0,.17,0,1.3,.42,2.7,0xe6e2d6,'stone')
    for(const s of [-1,1]){p.box(s*2.3,0,0,.07,.95,5.6,0xe9e6db,'metal');p.box(0,0,s*2.8,4.6,.95,.07,0xe9e6db,'metal')}
    p.sign(0,.98,-2.72,3.4,.42,m.bn,0xe9e4d2,0x2a2a26)
  },
  // Basunia Toron: two dark red brick slabs beside the gate, one behind the
  // other, a round disc and a small plate with the name on the lower one.
  // The gate itself is in campus-gates.js.
  basunia(p,m){
    const red=0x6f2b22
    p.box(.7,-.05,-.35,1.9,3.85,.9,red,'brick');p.box(-.55,-.05,.2,1.6,2.55,.9,red,'brick');p.block?.(.2,-.1,3.1,1.5)
    p.beam(.2,1.1,.62,.2,1.1,.78,.46,0x7d3227,'plaster',0,24)
    p.box(-.75,1.78,.66,.92,.36,.04,0xeeece4,'stone');p.sign(-.75,1.82,.69,.86,.28,m.bn,0xeeece4,0x1e1e1e)
    for(let i=0;i<5;i++)p.cyl(-2+i*.8,-.05,1.35,.045,.95,0xeceae2,.045,8,'metal')
  },
  // Mukti o Gonotontro Toron, the double arch at the Nilkhet end of the
  // campus, after a photograph of 2020 taken from inside. Red-brown bands
  // frame orange panels and round medallions. The plate hangs left of the
  // middle on the campus side. The far side was not photographed: the same
  // pattern and plate there are our reading.
  toron(p,m){
    const {half,top,deep,pier,axis,r,spring,walk,low}=toron
    const red=0x8f3d2b,dark=0x6d2a20,orange=0xd38a4e,rose=0xdba18d
    for(const yaw of [0,PI])p.with(0,0,0,yaw,()=>{
      p.bay('toron',half/2,0,0,half,top,deep,red,'plaster')
      // Coffers under the arch: pale and grey planks across the road.
      for(let i=0,n=22;i<n;i++){
        const a=i/n*PI,b=(i+.86)/n*PI,q=r-.03
        p.beam(axis-cos(a)*q,spring+sin(a)*q,0,axis-cos(b)*q,spring+sin(b)*q,0,.07,i%2?0xc6c5be:0xa3a4a0,'plaster',deep-.5)
      }
      p.fine(()=>{for(const z of [-.85,0,.85])for(let i=0,n=22;i<n;i++){const a=i/n*PI,b=(i+1)/n*PI,q=r-.09;p.beam(axis-cos(a)*q,spring+sin(a)*q,z,axis-cos(b)*q,spring+sin(b)*q,z,.05,0x6f716e,'plaster',.12)}})
      p.block?.(axis+r+.17,0,walk-low-axis-r+.02,deep);p.block?.((walk+low+half)/2,0,half-walk-low,deep)
      p.box(half/2,top,0,half+.2,.2,deep+.4,dark,'plaster')
      // The face of this side, along the whole length.
      const z=deep/2,step=1.41,plate=x=>x<-.6&&x>-5.6
      const free=(x,y,g)=>[-axis,axis].every(c=>hypot(x-c,y-spring)>r+g)
      const medal=(x,y)=>{
        for(const [q,h,c] of [[.56,.05,dark],[.38,.09,rose]])p.beam(x,y,z,x,y,z+h,q,c,'plaster',0,20)
        p.fine(()=>p.beam(x,y,z+.08,x,y,z+.12,.07,0x33201b,'plaster',0,8))
      }
      for(let i=-9;i<=9;i++){
        const x=i*step
        p.box(x,12.92,z+.01,1.02,.24,.05,orange,'plaster')
        if(!plate(x)){medal(x,12.05);if(i<9&&!plate(x+step/2))p.box(x+step/2,11.6,z+.01,.17,.9,.05,orange,'plaster')}
        if(!plate(x)&&free(x,11.2,.86))p.box(x,11.08,z+.01,1.02,.22,.05,orange,'plaster')
        for(const y of [10.4,8.95,7.5])if(free(x,y,1.36)){medal(x,y);p.box(x,y-.82,z+.01,.94,.2,.05,orange,'plaster')}
        p.fine(()=>{for(const y of [12.6,11.45])if(!plate(x+step/2))p.box(x+step/2,y,z+.03,.13,.13,.06,0xe6d9cb,'plaster')})
      }
      for(const y of [6.05,4.6,3.2]){if(y>3)medal(0,y);p.box(0,y-.8,z+.01,.9,.18,.05,orange,'plaster')}
      for(const s of [-1,1]){
        for(const y of [6.05,4.6,3.4]){medal(s*13.05,y);p.box(s*13.05,y-.8,z+.01,1,.18,.05,orange,'plaster')}
        // One row of wedges follows each arch.
        for(let i=0,n=17;i<n;i++){
          const a=(i+.12)/n*PI,b=(i+.88)/n*PI,q=r+.44
          p.beam(s*axis-cos(a)*q,spring+sin(a)*q,z+.03,s*axis-cos(b)*q,spring+sin(b)*q,z+.03,.46,orange,'plaster',.06)
        }
      }
      // The plate: the name of the arch and of the university.
      p.box(-3.1,11.2,z+.04,4.7,1.62,.12,0xb7bab8,'stone')
      p.sign(-3.1,11.92,z+.12,4.4,.74,m.bn,'transparent',0x23262a);p.sign(-3.1,11.36,z+.12,3.2,.46,'ঢাকা বিশ্ববিদ্যালয়','transparent',0x23262a)
    })
    p.block?.(0,0,2*pier,deep)
  },
  // The garden in the court of Bijoy Ekattor Hall: low hedges in ovals, one
  // inside the other, cut by straight paths, after a photograph from an upper
  // floor. Its place is the middle of the court, the size is estimated.
  hedges(p){
    const green=0x4f7c38,deep=0x3f6a33
    for(const [a,b,h] of [[24,13,.55],[17.4,9.3,.55],[11.2,5.9,.6],[5.8,3.1,.65]])for(let i=0,n=Math.round(a*2.2);i<n;i++){
      const t=i/n*2*PI,u=(i+1)/n*2*PI,x=cos((t+u)/2)*a,z=sin((t+u)/2)*b
      if(abs(x)<1.5||abs(z)<1.3)continue
      const l=hypot((cos(u)-cos(t))*a,(sin(u)-sin(t))*b)+.12,yaw=-Math.atan2((sin(u)-sin(t))*b,(cos(u)-cos(t))*a)
      p.box(x,-.05,z,l,h,.62,i%3?green:deep,'grass',yaw);p.block?.(x,z,l,.62,yaw)
    }
    p.cyl(0,-.05,0,1.5,.4,0xb5603f,1.5,20,'brick');p.ball(0,.3,0,1,.7,1,deep,'grass');p.block?.(0,0,2.4,2.4)
    p.fine(()=>{for(let i=0;i<34;i++){const t=(i+.5)/34*2*PI,q=[20.6,14.2,8.4][i%3];p.ball(cos(t)*q,0,sin(t)*q*.54,.24,.26,.24,[0xd9a441,0xc8452f,0xe6d6e4][i%3])}})
  }
}
