// Seven places of the University of Dhaka with a plot of their own: two old
// halls, the forecourt of the women's hall Ruqayyah, the central mosque with
// the garden of Kazi Nazrul Islam's tomb, Dhaka Gate, Business Studies and
// Mokarram Bhaban. They were chosen because photographs show them well enough
// to be recognised, see docs/du-campus-inventory.md.
//
// Their outsides, walls, gates and trees belong to the campus and are drawn by
// campus-ground.js. Here is what stands in front of them. Exteriors only:
// nothing was found about the rooms that could be drawn, so no door opens.
import {plans} from './campus-land.js'

const {atan2,cos,PI:pi,sin}=Math,sides=[-1,1]
const brick=0xa9553d,stone=0xc9c3b4,pale=0xe4dfd2,cream=0xe9e0c8,ink=0x1d1f20,milk=0xf2eee2,wood=0x6f4a30,iron=0x33413e
const leaf=[0x3f6b33,0x4c7a3a,0x56803c,0x3a6231]

// Walls, trunks, posts and banks inside a plot, as the compile script found
// them. Without campus-ground.js nothing of it is drawn, and then nobody
// should walk into it either. Tests read the plan without a page.
let drawn=typeof document==='undefined'
export const showWalls=()=>{drawn=true}
function walls(site){
  return blocks=>{
    if(!drawn)return
    const list=plans[site.id]||[],turn=site.yaw||0,c=cos(turn),s=sin(turn)
    for(let i=0;i<list.length;i+=6){
      const x=list[i]/10-site.x,z=list[i+1]/10-site.z
      blocks.rect(x*c-z*s,0,x*s+z*c,list[i+2]/10,list[i+4]/10,list[i+3]/10,list[i+5]/100-turn,0)
    }
  }
}

function bench(b,x,z,yaw=0,w=2){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,w,.5,.5)
    for(const s of sides)b.box(s*(w/2-.3),-.03,0,.2,.42,.42,0xa79f8f,'stone')
    b.box(0,.38,0,w,.1,.5,0xcfc6b4,'stone')
  })
}
// A round or long bed behind a brick edge. Leaves first, blossoms in patches.
function flowers(b,x,z,w,d,yaw,tones,round=false){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,w*(round?.84:1),.6,d*(round?.84:1))
    if(round){b.cyl(0,-.05,0,w/2,.24,brick,w/2,22,'brick');b.cyl(0,.1,0,w/2-.14,.12,0x54402e,w/2-.14,22,'plain')}
    else{b.box(0,-.05,0,w,.24,d,brick,'brick');b.box(0,.1,0,w-.26,.12,d-.26,0x54402e,'plain')}
    const n=Math.max(1,Math.round(w/.62)),m=Math.max(1,Math.round(d/.62))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=((i+.5)/n-.5)*(w-.5),v=((j+.5)/m-.5)*(d-.5),k=i*7+j*13
      if(round&&u*u+v*v>(w/2-.42)**2||b.distant&&k%3)continue
      b.foliage(u+.08*sin(k),.3,v+.08*cos(k*3),.26,.2+.05*(k%3),.26,leaf[k%4],k)
      if(b.distant||k%5===4)continue
      for(let q=0;q<3;q++)b.ball(u+.2*sin(k+q*2.1),.4+.05*((k+q)%3),v+.2*cos(k+q*2.1),.055,.05,.055,tones[(k+(q>1))%tones.length])
    }
  })
}
function hedge(b,x,z,l,yaw=0,h=.7){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,l,h,.5)
    b.box(0,-.04,0,l,h-.14,.4,0x31502a,'grass')
    const n=Math.ceil(l/.42)
    for(let i=0;i<n;i++)b.foliage((i+.5)*l/n-l/2,h-.22,.03*sin(i*2.7),.31,.24,.31,leaf[(i*5)%4],i*1.9)
  })
}
// Heavy roadsters lean in a row against a rail.
function bicycles(b,x,z,n,yaw=0,gap=.62){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,n*gap,1,1.7)
    if(b.distant)return
    b.beam(-n*gap/2,.42,-.62,n*gap/2,.42,-.62,.025,0x7d8486)
    for(let i=0;i<n;i++)b.with((i+.5)*gap-n*gap/2,0,.04*sin(i*4),0,()=>{
      const col=[0x24282a,0x2a3f5a,0x6b2420,0x24282a,0x2f4d3a][(i*3)%5],t=.12+.03*sin(i*2.3),at=(y,z)=>[t*y,y,z]
      const rod=(p,q,r,c)=>b.beam(...at(...p),...at(...q),r,c)
      for(const o of [-.52,.52])for(let k=0;k<9;k++){const a=k/9*2*pi,c=(k+1)/9*2*pi;rod([.34+.32*sin(a),o+.32*cos(a)],[.34+.32*sin(c),o+.32*cos(c)],.018,0x17191a)}
      rod([.34,.52],[.3,.08],.014,col);rod([.3,.08],[.84,.2],.017,col);rod([.34,.52],[.84,.2],.012,col);rod([.3,.08],[.8,-.36],.018,col);rod([.82,.16],[.84,-.36],.017,col);rod([.95,-.4],[.34,-.52],.016,col)
      b.box(t*.95-.01,.9,.22,.15,.07,.25,0x2a211c,'plain');b.beam(t-.22,1.02,-.3,t+.22,1.02,-.3,.013,0xb9bdbd);b.box(t*.8,.72,.5,.13,.02,.34,0x8d9294,'metal')
    })
  })
}
// Two posts, a black board and a small roof. Papers hang there, unread.
function board(b,x,z,yaw,title,w=2.6){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,w,1.6,.2)
    for(const s of sides)b.box(s*(w/2-.08),-.04,0,.1,2.35,.1,iron,'metal')
    b.box(0,.85,0,w-.2,1.15,.06,ink,'plain');b.box(0,2.24,0,w+.24,.07,.52,0x7a3b2e,'metal')
    if(title)b.sign(0,2.02,.05,w-.3,.2,title,0x24584a,milk)
    for(let i=0;i<7;i++)b.box((i%4-1.5)*(w-.7)/4+(i>3?.24:0),.95+(i>3?.53:.02)+.03*sin(i*3),.04,.24+.05*(i%2),.38,.012,[0xefeade,0xe3d7a8,0xd6e2e4,0xf0ded6][i%4],'plain')
  })
}

function smhall(b){
  // Garden and road between the gate and the hall, both courts, and the
  // playing field with its strip. Centre of the plot is the covered walk.
  for(const [x,z] of [[38.1,-19.3],[37.3,14.6],[-36.8,-19.8],[-37.4,13.2]])flowers(b,x,z,6,6,0,[0xd8a628,0xb8372b,0xe6dfce],true)
  for(const [z,l] of [[71.5,9],[82.5,10]])hedge(b,-2.7,z,l,pi/2)
  hedge(b,4.1,87.6,7.6,pi/2)
  for(const s of sides)b.box(.65+s*2.35,-.05,78,.18,.24,25,s<0?0xa9553d:0xb0593f,'brick')
  bicycles(b,-23,61.6,14);bicycles(b,20.6,57.9,9)
  board(b,-7.6,70.4,.5,'হল অফিসের নোটিশ')
  for(const [x,z,yaw] of [[-24.4,-15.5,pi/2],[-51.7,6,-pi/2],[-24.4,17.5,pi/2],[26,-15.5,-pi/2],[26,18,-pi/2],[53,8,-pi/2]])bench(b,x,z,yaw)
  b.box(-46,-.045,100,3.05,.05,20.1,0xb9b2a2,'stone')
  // What the hall says about itself, on a small stone by the road.
  b.with(6.2,0,83,-pi/2,()=>{b.solid(0,-.05,0,1.7,1,.34,0x8f8b80,'stone');b.sign(0,.2,.19,1.5,.62,'সলিমুল্লাহ মুসলিম হল\nহল ১৯২১ · ভবন ১৯৩১',0xe9e6da,0x3a2c1c)})
  for(const [x,z,yaw] of [[-24.5,-5.3,-1.03],[-25.5,-4.7,2.11],[24.7,-14.6,1.5],[1.9,68,2.9],[-20,59,.4],[-6.2,72.1,-2.5],[51.9,8.4,1.5],[-44,33.4,2.2]])b.person(x,z,yaw)
}

function jagannath(b){
  // The long pond of the hall. A ghat of red brick with two pylons lies on
  // the hall road, steps from the temple on the bank across.
  for(const s of sides)b.with(7.4,0,-46.6+s*5.3,pi/2,()=>{
    b.solid(0,-.05,0,.95,2.7,.95,0x8a4634,'brick');b.box(0,2.62,0,1.14,.14,1.14,0xd9ccb4,'stone')
    for(const k of sides)b.with(0,1.72,k*.49,k<0?pi:0,()=>{b.ball(0,-.16,0,.15,.13,.04,0xe8d8c0);for(const a of [-1,-.5,0,.5,1])b.tri([-.07*cos(a)+.12*sin(a),.05,.03],[.07*cos(a)+.12*sin(a),.05,.03],[.34*sin(a),.12+.28*cos(a),.03],0xe8d8c0)})
    b.box(0,-.05,.95,.95,.55,1,0xb1593f,'brick')
  })
  // A low white railing keeps people off the west bank.
  for(const [z,l] of [[-51.2,18.5],[-24.7,20.5]])b.with(-46.5,0,z,pi/2,()=>{
    b.block(0,0,0,l,.9,.12)
    for(const y of [.4,.78])b.box(0,y,0,l,.05,.05,milk,'metal')
    const n=Math.round(l/1.6);for(let i=0;i<=n;i++)b.box(i*l/n-l/2,-.05,0,.08,.88,.08,milk,'metal')
  })
  for(const z of [-62.5,-31,-18.5])bench(b,9.2,z,-pi/2)
  for(const [x,z,yaw] of [[27.5,-55.5,-pi/2],[27.5,-36.5,-pi/2],[-3,-4.8,pi],[-18,-4.8,pi]])bench(b,x,z,yaw)
  // The court of the southern house: two hedged halves and a path between.
  for(const s of sides){hedge(b,5.6,39.2+s*4.3,6.6,0);hedge(b,-.6,39.2+s*8.6,6.4,pi/2);flowers(b,4.2,39.2+s*10.2,4.6,3.4,0,[0xd8452f,0xe3a92c,0xe9dfd2])}
  board(b,18.25,70.5,-pi/2,'জগন্নাথ হল · নোটিশ')
  bicycles(b,8.6,55.4,7,pi/2)
  for(const [x,z,yaw] of [[9.5,-59.2,-1.5],[9.3,-57.9,-1.9],[26.3,-36.1,1.5],[-17.2,-3.4,3.1],[9.2,-41.6,-1.7],[10,-43.6,-1.3],[15.6,69.6,1.4],[8.9,24.6,2.4]])b.person(x,z,yaw)
}

// The central mosque and, in the garden beside it, the tomb of the national
// poet. The octagon is mapped, the steps follow a photograph. No name stands
// on the graves here, nobody talks and there is nothing to play.
function dumosque(b){
  b.with(2.8,0,-39,pi/8,()=>{
    for(let i=0;i<5;i++){
      const r=4.55-i*.48
      b.cyl(0,-.05+(i?i*.15:0),0,r,i?.15:.2,i%2?0xddd8cb:pale,r,8,'stone')
    }
    b.cyl(0,.7,0,2.2,.06,0xcfc9ba,2.2,8,'tile')
  })
  for(const a of [0,pi/4])b.block(2.8,0,-39,7.9,1.6,7.9,a)
  b.box(2.8,.74,-39,1.25,.3,2.5,0xf1eee6,'stone');b.box(2.8,1.04,-39,.95,.12,2.2,0xf7f5ef,'stone')
  // Planters of brick and grey stone with ixora, red pots with white rims.
  for(const [x,z,w,d] of [[10.4,-46.2,6,1.2],[10.4,-31.8,6,1.2],[-4.6,-46.2,5,1.2]]){
    b.solid(x,-.05,z,w,.62,d,0x9a4c38,'brick');b.box(x,.55,z,w+.1,.08,d+.1,0xa9a69c,'stone')
    const n=Math.round(w/.5)
    for(let i=0;i<n;i++){const u=x+((i+.5)/n-.5)*(w-.3);b.foliage(u,.78,z+.1*sin(i*3),.34,.3,.36,leaf[i%4],i*2.1);if(!b.distant)for(let k=0;k<3;k++)b.ball(u+.18*sin(i+k*2),.95+.05*(k%2),z+.2*cos(i*2+k*2),.06,.05,.06,0xc7352c)}
  }
  for(const [x,z] of [[33.6,-42.2],[33.6,-28.4],[16,-42.8],[16,-34.4],[8.2,-43.4],[8.2,-34.8]]){
    b.block(x,0,z,.5,.6,.5);b.cyl(x,-.04,z,.19,.42,0xa8402f,.25,12,'plain');b.cyl(x,.34,z,.28,.07,milk,.28,12,'plain');b.foliage(x,.62,z,.3,.34,.3,leaf[2],x)
  }
  // A dark red wall closes the garden behind the tomb.
  b.solid(-6.8,-.05,-39,.3,1.25,16,0x7a3329,'brick');b.box(-6.8,1.16,-39,.42,.08,16.1,0xa9a69c,'stone')
  // Taps for the wash before prayer, turned to the lawn, and shelves for shoes
  // beside the door. Both are our reading, no picture shows them.
  b.solid(-33.2,-.05,27.5,4.4,.36,.8,0xbfc4bd,'tile');b.solid(-33.2,-.05,27.02,4.6,1.35,.16,0xc9cfc6,'tile');b.box(-33.2,1.3,27.02,4.7,.07,.26,0xa9a69c,'stone')
  b.sign(-33.2,1,27.11,1.3,.22,'ওজুখানা',0x3d6151,0xe9e6da)
  for(let i=0;i<6;i++){b.box(-35+i*.72,.78,27.16,.05,.05,.18,0x8f9696,'metal');b.box(-35+i*.72,.71,27.24,.04,.08,.04,0x8f9696,'metal');b.cyl(-35+i*.72,-.04,28.35,.15,.34,0x9a9484,.17,10,'stone')}
  b.solid(-16.6,-.05,25.2,2.4,1.15,.36,wood,'wood');for(const y of [.3,.66])b.box(-16.6,y,25.06,2.3,.03,.4,0x8a6040,'wood')
}

function ruqayyah(b){
  // Forecourt of the women's hall. Visitors get as far as this.
  hedge(b,-3.6,11.6,6.4,pi/2);hedge(b,3.5,11.2,7.4,pi/2)
  flowers(b,9.2,14.2,6.4,1.7,0,[0xd9488a,0xe9dfd2,0xd8a628]);flowers(b,17.6,14.2,6.4,1.7,0,[0xb8372b,0xe3a92c,0xe9dfd2])
  board(b,-4.7,3.2,1.2,'রোকেয়া হল · নোটিশ')
  for(const [x,z,yaw] of [[11.6,6.4,.2],[17,6.6,-.1]])bench(b,x,z,yaw)
  for(const [x,z,yaw] of [[4.6,6.2,2.36],[5.4,5.4,-.79],[11.9,7.6,-2.94],[-3.2,3.9,-1.9]])b.person(x,z,yaw)
}

// Dhaka Gate, also called Mir Jumla's Gate, restored in 2023 and 2024. Only
// the western part stands here: three round columns of falling height with
// sloping walls between them. The middle column on the traffic island and the
// eastern part would stand on the playable street. Heights are estimated.
function dhakagate(b){
  const clay=0xc0714a,edge=0xd08a62,dark=0x9d5838
  const column=(x,r,h)=>{
    b.solid(x,-.05,0,2.7*r,.55,2.7*r,dark,'plaster');b.cyl(x,.5,0,r*1.24,.16,edge,r*1.24,20,'plaster');b.cyl(x,.66,0,r*1.12,.12,clay,r*1.12,20,'plaster')
    b.cyl(x,.76,0,r,h-1.7,clay,r*.93,20,'plaster')
    for(const [y,k,t] of [[h-1.18,1.05,.1],[h-1,1.1,.12],[h-.88,1.22,.14]])b.cyl(x,y,0,r*k,t,edge,r*k,20,'plaster')
    b.cyl(x,h-.74,0,r*1.2,.34,clay,r*1.5,20,'plaster');b.box(x,h-.42,0,r*3.1,.2,r*3.1,edge,'plaster');b.box(x,h-.22,0,r*2.6,.14,r*2.6,clay,'plaster')
    // Urn with a pointed lid.
    b.cyl(x,h-.08,0,r*.42,.12,edge,r*.42,14,'plaster');b.ball(x,h,0,r*.62,r*.5,r*.62,clay);b.cyl(x,h+r*.92,0,r*.22,r*.7,edge,r*.03,10,'plaster')
  }
  const at=[7.3,1.3,-4.1]
  column(at[0],.62,5);column(at[1],.5,3.9);column(at[2],.42,3.3)
  for(const [x0,x1,h0,h1,hang] of [[6.6,1.9,3.5,2.5,1],[.75,-3.6,2.7,1.95,0],[-4.6,-9.4,2.1,1.2,0]]){
    const l=x0-x1,n=12
    b.block((x0+x1)/2,0,0,l,2.4,.56)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=x0-l*t,h=h0+(h1-h0)*(t*t*(3-2*t))
      b.box(x,-.05,0,l/n+.01,h+.05,.5,clay,'plaster');b.box(x,h-.02,0,l/n+.02,.14,.72,edge,'plaster');b.box(x,h-.26,0,l/n+.01,.08,.6,edge,'plaster')
    }
    b.box((x0+x1)/2,-.05,0,l,.42,.68,dark,'plaster')
    if(hang)for(const s of sides){
      // Half a wheel of chequered bricks hangs in the wall by the street.
      const cx=(x0+x1)/2+.3,cy=2.2,r=1.15
      for(let i=0;i<9;i++)for(let j=0;j<5;j++){const u=(i-4)*.25,v=-j*.25-.1;if(u*u+v*v<r*r&&(i+j)%2)b.box(cx+u,cy+v-.12,s*.255,.23,.23,.04,0x6b3a26,'brick')}
      for(let k=0;k<12;k++){const a=pi+k/12*pi,c=pi+(k+1)/12*pi;b.beam(cx+r*cos(a),cy+r*sin(a),s*.27,cx+r*cos(c),cy+r*sin(c),s*.27,.05,edge)}
      b.box(cx,cy-.02,s*.27,2*r+.1,.1,.1,edge,'plaster')
    }
  }
  // Paved forecourt towards Doyel Chattar, a bed of gravel and boulders, and
  // the old cannon that came with the restoration.
  b.box(0,-.05,5.4,19.4,.07,10.4,0xb8ab98,'stone');for(let i=0;i<9;i++)b.box((i-4)*2.1,.018,5.4,.05,.008,10.3,0x8f8370,'stone')
  for(let i=0;i<6;i++)b.box(-7.5+i*3,.02,1.5,.22,.02,.22,0xffe9b8,'light')
  b.box(-6.2,-.04,7.2,5.4,.1,4.2,0x9a9282,'stone')
  for(const [x,z,r] of [[-7.8,6.4,.55],[-5.6,8.2,.42],[-6.9,8.4,.3],[-4.6,6.2,.36]]){b.ball(x,-.1,z,r,r*.8,r*.9,0x8d877c);b.block(x,0,z,r*1.6,.6,r*1.6)}
  b.tree(-6.4,7.3,5.4)
  b.with(4.6,0,5.6,.5,()=>{
    b.solid(0,-.05,0,2.9,.5,1.5,0x9d5838,'brick');b.box(0,.43,0,3.05,.08,1.65,stone,'stone')
    b.beam(-1.5,.86,0,1.6,1.02,0,.17,0x2b2f30);b.beam(-1.5,.86,0,-.5,.91,0,.23,0x2b2f30);b.beam(1.45,1.01,0,1.68,1.03,0,.22,0x2b2f30);b.ball(-1.68,.75,0,.13,.13,.13,0x2b2f30)
    for(const s of [-.7,.7])b.box(s,.5,0,.3,.36,.62,0x6b4a34,'wood')
  })
  b.with(8.4,0,8.6,.35,()=>{b.solid(0,-.05,0,1.3,.95,.3,0x8f8b80,'stone');b.sign(0,.24,.17,1.16,.5,'ঢাকা গেট\nমীর জুমলা গেট',0xe9e6da,0x3a2c1c)})
  bench(b,-1.6,9.7,pi,2.4);bench(b,2.2,9.7,pi,2.4)
  b.person(-1.2,8.9,.2);b.person(6.5,7.4,2.4);b.person(5.8,7.9,2)
}

function fbs(b){
  // Lane and lawn between Business Studies and the two lecture theatres.
  for(const x of [-41,-21,-1])flowers(b,x,9.35,7.4,1.3,0,[0xd8a628,0xb8372b,0xe9dfd2])
  board(b,-34.2,9.2,0,'বিজনেস স্টাডিজ · নোটিশ',3.2)
  bicycles(b,-51.5,9.2,9);bicycles(b,-11,9.2,7)
  for(const [x,z,yaw] of [[-32,17.4,pi],[-26,17.4,pi],[7.8,14.8,-pi/2],[-63.1,-1,-pi/2]])bench(b,x,z,yaw)
  // The court of the new block.
  for(const [x,z] of [[24,1.4],[39.4,10.6]])flowers(b,x,z,2.8,2.8,0,[0xd9488a,0xe9dfd2],true)
  bench(b,31.4,-.8,0,2.4)
  for(const [x,z,yaw] of [[-31.6,16.3,0],[-29.8,16.1,-.4],[-29,17.2,-1.2],[-34.6,11,3.1],[6.5,14.4,1.5],[-15.6,11.6,-1.5],[-16.8,11.4,1.5],[31.2,.5,3.1],[-64.5,-1.4,1.5]])b.person(x,z,yaw)
}

function mokarram(b){
  // The court between the two wings, open to the lane: a white pergola from
  // wing to wing and a strip of garden behind it.
  b.with(12.4,0,-3.3,pi/2,()=>{
    for(let i=0;i<=7;i++)for(const s of sides)b.solid(-9.8+i*2.8,-.05,s*1.25,.26,2.95,.26,milk,'plaster')
    for(const s of sides)b.box(0,2.88,s*1.25,20.6,.26,.24,milk,'plaster')
    for(let i=0;i<27;i++)b.box(-10+i*.77,3.12,0,.12,.2,3.7,milk,'plaster')
    b.box(0,-.05,0,20.4,.08,2.9,0xb9b2a2,'stone')
  })
  flowers(b,8.6,-11,3.2,3.2,0,[0xd8452f,0xe3a92c,0xe9dfd2],true);flowers(b,8.6,4.4,3.2,3.2,0,[0xd9488a,0xe9dfd2],true)
  hedge(b,7,-3.3,9.4,pi/2);bench(b,8.3,-3.4,pi/2,2.4)
  bicycles(b,18.4,3.6,9,pi/2)
  board(b,25.4,-9.4,pi/2,'মোকাররম হোসেন খুন্দকার বিজ্ঞান ভবন',3.4)
  for(const [x,z,yaw] of [[9.2,-1.4,-2.2],[16.2,-8.4,.6],[16.9,-7.3,-2.5],[26.6,-8.2,-1.9]])b.person(x,z,yaw)
}

const plots=[
  {id:'smhall',name:'Salimullah Muslim Hall',bn:'সলিমুল্লাহ মুসলিম হল',x:-947,z:3423.5,w:172,d:187,spawn:[.6,90],meet:[3.7,82.4],build:smhall},
  {id:'jagannath',name:'Jagannath Hall',bn:'জগন্নাথ হল',x:-646,z:3470.5,w:122,d:173,spawn:[14.4,80],meet:[11.6,78.4],build:jagannath},
  {id:'dumosque',name:'DU Central Mosque and the Tomb of Kazi Nazrul Islam',bn:'কেন্দ্রীয় মসজিদ ও জাতীয় কবির সমাধি',x:-515.6,z:2812,w:88.6,d:104,spawn:[41,47.4],meet:[37.4,50.6],build:dumosque},
  {id:'ruqayyah',name:'Ruqayyah Hall gate',bn:'রোকেয়া হল গেট',x:-582.4,z:3048.2,w:56,d:34,yaw:atan2(.436,-.9),spawn:[.3,12.3],meet:[1.9,9.1],build:ruqayyah},
  {id:'dhakagate',name:'Dhaka Gate',bn:'ঢাকা গেট',x:-33.6,z:3518.95,w:19.6,d:22,yaw:atan2(.668,.744),spawn:[8.6,4.2],meet:[6.6,3.4],build:dhakagate},
  {id:'fbs',name:'Faculty of Business Studies',bn:'বিজনেস স্টাডিজ অনুষদ',x:-764,z:2765,w:130,d:72,spawn:[-62,12.5],meet:[-59.6,14.6],build:fbs},
  {id:'mokarram',name:'Mokarram Bhaban',bn:'মোকাররম ভবন',x:-142.5,z:3550.4,w:88,d:84,yaw:.269,spawn:[31.9,34.9],meet:[34.2,32.6],build:mokarram}
]
// Only birds beside the mosque and the graves, the sound of a campus elsewhere.
export const sites=plots.map(site=>({sound:site.id==='dumosque'?'quiet':'campus',...site,layout:walls(site)}))
