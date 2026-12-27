// Building parts shared by every facade family. Everything here draws into
// the caller's batch in local metres: X along the footpath, Z out to the
// street. Faces nobody can see are left out to pay for the extra depth.
import {random} from './city-build-plots.js'
import {settle} from './district-kits.js'

export const bay=4.36,step=3.12
// Nothing belonging to the upper storeys may hang lower than this. Shop signs,
// street banners and the doors of playable stores need the space below.
export const clear=4.31
export const white=0xfaf6ec,iron=0x3d3a35,concrete=0xc6c2b7

export const blend=(a,b,t)=>{
  let c=0
  for(const s of [16,8,0])c|=Math.round((a>>s&255)*(1-t)+(b>>s&255)*t)<<s
  return c
}

// A slab, band or canopy fixed to the wall, optionally open at the top.
export function ledge(b,x,y,w,h,out,col,tex='trim',top=out>.3,ends=true,from=0){
  if(y<clear){h-=clear-y;y=clear}
  const l=x-w/2,r=x+w/2,t=y+h
  b.panel(x,y,out,w,h,tex,col)
  b.quad([l,y,from],[r,y,from],[r,y,out],[l,y,out],col,tex,.56)
  if(top)b.quad([l,t,out],[r,t,out],[r,t,from],[l,t,from],col,tex,.97)
  if(!ends)return
  b.quad([l,y,from],[l,y,out],[l,t,out],[l,t,from],col,tex,.86)
  b.quad([r,y,out],[r,y,from],[r,t,from],[r,t,out],col,tex,.86)
}
// Column, fin or pilaster. Its ends disappear into slabs.
export function post(b,x,y,w,h,out,col,tex='trim',from=0){
  if(y<clear){h-=clear-y;y=clear}
  if(tex==='coursing'&&h>step*1.2){
    // Keep brick courses to scale: one storey of tile per storey of pier.
    // The narrow returns read as plain brick, so one quad each will do.
    const n=Math.round(h/step),part=Math.min(1,w/2.8)
    for(let k=0;k<n;k++){b.panel(x,y+h*k/n,out,w,h/n,tex,col);slice(b,tex,0,part)}
    const [red,green,blue]=[16,8,0].map(i=>col>>i&255)
    col=Math.round(red*.61)<<16|Math.round(green*.39)<<8|Math.round(blue*.33);tex='render'
  }else b.panel(x,y,out,w,h,tex,col)
  const l=x-w/2,r=x+w/2,t=y+h
  b.quad([l,y,from],[l,y,out],[l,t,out],[l,t,from],col,tex,.84)
  b.quad([r,y,out],[r,y,from],[r,t,from],[r,t,out],col,tex,.84)
}
// Box standing on a roof or slab, without an underside.
export function crate(b,x,y,z,w,h,d,col,tex='trim',cap=tex){
  const l=x-w/2,r=x+w/2,k=z-d/2,f=z+d/2,t=y+h
  b.panel(x,y,f,w,h,tex,col)
  b.quad([r,y,k],[l,y,k],[l,t,k],[r,t,k],col,tex,.9)
  b.quad([l,y,k],[l,y,f],[l,t,f],[l,t,k],col,tex,.88)
  b.quad([r,y,f],[r,y,k],[r,t,k],[r,t,f],col,tex,.88)
  b.quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],col,cap,.97)
}
// Show only part of a tile so that a motif continues across a curved face.
export function slice(b,tex,from,to,back=0){
  const [u0,,u1]=b.tiles[tex],n=b.uv.length-back*8,l=u0+(u1-u0)*from,r=u0+(u1-u0)*to
  b.uv[n-8]=l;b.uv[n-6]=r;b.uv[n-4]=r;b.uv[n-2]=l
}

// Recessed veranda. One pair of returns serves the whole stack.
export function loggia(b,c,floors,deep,col,back,from=0){
  const l=c.x-c.w/2,r=c.x+c.w/2,y=bay+from*step,t=bay+floors*step
  b.quad([l,y,0],[l,y,-deep],[l,t,-deep],[l,t,0],col,'plaster',.7)
  b.quad([r,y,-deep],[r,y,0],[r,t,0],[r,t,-deep],col,'plaster',.7)
  for(let k=from;k<floors;k++){
    const v=bay+k*step
    b.panel(c.x,v,-deep,c.w,step,back(k),col,.86,.8)
    b.quad([l,v+.03,0],[r,v+.03,0],[r,v+.03,-deep],[l,v+.03,-deep],0xb9a894,'plaster',.8)
    b.quad([l,v+step-.12,-deep],[r,v+step-.12,-deep],[r,v+step-.12,0],[l,v+step-.12,0],col,'plaster',.45)
  }
}
// Projecting veranda with a solid parapet. Open to view from above as well.
export function balcony(b,x,y,w,out,col,cap,tex='trim',high=.94){
  // Set flush in front of a loggia it needs no ends or floor of its own.
  const l=x-w/2,r=x+w/2,t=y+high,flush=out<.3
  ledge(b,x,y-.16,w,high+.16,out,col,tex,false,!flush)
  if(!flush)b.quad([l,y+.03,out],[r,y+.03,out],[r,y+.03,0],[l,y+.03,0],0xb9a894,'plaster',.8)
  b.quad([r,y,out-.09],[l,y,out-.09],[l,t,out-.09],[r,t,out-.09],col,tex,.68)
  b.panel(x,t,out+.03,w+.06,.075,'trim',cap)
  b.quad([l,t+.075,out+.03],[r,t+.075,out+.03],[r,t+.075,out-.1],[l,t+.075,out-.1],cap,'trim')
}
// The same with an open metal railing.
export function railing(b,x,y,w,out,col,tex,tint,tall=.98){
  const l=x-w/2,r=x+w/2,t=y+tall
  ledge(b,x,y-.16,w,.2,out,col,'trim',true)
  b.panel(x,y+.03,out-.03,w,tall,tex,tint)
  b.quad([l,y+.03,0],[l,y+.03,out],[l,t,out],[l,t,0],tint,tex,.9)
  b.quad([r,y+.03,out],[r,y+.03,0],[r,t,0],[r,t,out],tint,tex,.9)
}
// Security grille closing a veranda from parapet to slab.
export function cage(b,x,y,w,h,out,tint,tex,sides=true){
  b.panel(x,y,out,w,h,tex,tint)
  if(!sides)return
  const l=x-w/2,r=x+w/2,t=y+h
  b.quad([l,y,0],[l,y,out],[l,t,out],[l,t,0],tint,tex,.9);slice(b,tex,0,.42)
  b.quad([r,y,out],[r,y,0],[r,t,0],[r,t,out],tint,tex,.9);slice(b,tex,0,.42)
}
// A bowed balcony or window. Points follow a flattened ellipse.
const arc=[0,.07,.28,.72,.93,1].map(t=>[t,(1-Math.abs(2*t-1)**2.6)**.5])
export function bow(b,x,y,w,h,out,col,tex='trim',dim=1){
  if(y<clear){h-=clear-y;y=clear}
  for(let i=1;i<arc.length;i++){
    const [s,p]=arc[i-1],[t,q]=arc[i]
    b.quad([x+(s-.5)*w,y,p*out],[x+(t-.5)*w,y,q*out],[x+(t-.5)*w,y+h,q*out],[x+(s-.5)*w,y+h,p*out],col,tex,dim*(i===1||i===5?.86:1))
    slice(b,tex,s,t)
  }
}
export function bowFloor(b,x,y,w,out,col,up){
  y=Math.max(y,clear)
  // Two trapezia follow the curve closely enough from the footpath.
  const at=i=>[x+(arc[i][0]-.5)*w,y,arc[i][1]*out]
  for(const [i,j,k,l] of [[0,1,4,5],[1,2,3,4]]){
    if(up)b.quad(at(j),at(k),at(l),at(i),col,'plaster',.82)
    else b.quad(at(i),at(l),at(k),at(j),col,'plaster',.52)
  }
}

// Divide the frontage into structural bays from left to right.
const sizes={V:1.14,W:1,S:.76}
export function columns(a){
  const {bays}=a.look
  let total=0,x=-a.w/2
  for(const type of bays)total+=sizes[type]
  return [...bays].map((type,i)=>{
    const w=a.w*sizes[type]/total
    x+=w
    return {type,i,w,x:x-w/2}
  })
}
export const equal=(w,n)=>Array.from({length:n},(_,i)=>({i,w:w/n,x:(i+.5)*w/n-w/2}))
// Paint on a freshly decorated front hides the stains of an older one.
export const skin=a=>a.look.fresh>.42?'trim':'render'

// Foundations, rear and side walls. Owners rarely paint the party walls, so
// many flanks stay in raw cement or brick behind a coloured front.
const raw=0xe2ded3
export function carcass(b,a){
  if(a.zone)settle(a)
  const {w,d,h,floors,look,glass,seed}=a
  b.box(0,-.112,.693,w,.228,1.74,0x8f867b,'concrete')
  if(look.houses)return rows(b,a)
  const l=-w/2,r=w/2,z=-d,y=-.39
  const styles=glass?['offices','offices']:
    [['party','party'],['cement','party'],['flats','party'],['redbrick','redbrick']][look.flank]
  const painted=glass||look.flank===2
  const tint=look.flank===3&&!glass?0xe9dfd2:painted?look.wall:raw
  // A solid flank reaches the ground, so only the storeys carry windows.
  b.quad([r,y,z],[l,y,z],[l,bay,z],[r,bay,z],tint,'render',.82,.55)
  const across=w>15?2:1
  for(let k=0;k<floors;k++)for(let j=0;j<across;j++){
    const v=bay+k*step,u=r-j*w/across,q=u-w/across
    b.quad([u,v,z],[q,v,z],[q,v+step,z],[u,v+step,z],tint,k%2&&look.flank===0?'cement':styles[0],.86)
  }
  b.quad([l,h,0],[r,h,0],[r,h,z],[l,h,z],0xa49e90,'plaster')
  b.panel(0,y,-2.57,w,bay-y,'concrete',0x605248)
  for(const s of [-1,1]){
    const x=r*s,A=s===1?0:z,B=s===1?z:0
    if(a.mirpur&&a.commons===s){club(b,a,x,A,B,s,tint);continue}
    b.quad([x,y,A],[x,y,B],[x,bay,B],[x,bay,A],tint,'render',.95,.62)
    const style=styles[(s+1)/2^seed&1],parts=d>13?2:1
    for(let k=0;k<floors;k++)for(let j=0;j<parts;j++){
      const v=bay+k*step,p=A+(B-A)*j/parts,q=A+(B-A)*(j+1)/parts
      b.quad([x,v,p],[x,v,q],[x,v+step,q],[x,v+step,p],tint,style,.93)
    }
  }
}
// The same for every house of a divided plot. A party wall only shows above a
// lower neighbour, and a house with a yard keeps its parking open.
const flankTiles=[['party','party'],['cement','party'],['flats','party'],['redbrick','redbrick']]
// Lanes of the old town show shutters and verandas at the back, the planned
// quarters kitchens and stairs, a commercial street mostly bare cement.
const rears={shankhari:['townhouse','gallery'],chawk:['cement','gallery'],'old-lanes':['gallery','townhouse'],
  'gulshan-residential':['flats','gallery'],'banani-residential':['gallery','flats'],'uttara-sector':['flats','gallery'],
  'nikunja-1':['flats','townhouse'],'nikunja-2':['gallery','flats']}
// How many equal parts a storey of eleven metres divides into without cutting
// through a window. A narrow house shows only as many as fit.
const cells={flats:4,gallery:2,redbrick:4,townhouse:5,cement:3,party:2,offices:8}
function rear(b,h,low,tint){
  const {w,floors,glass,seed}=h,r=w/2,z=-h.d,f=h.look.flank,across=w>15?2:1
  const own=rears[h.zone]?.[seed>>>5&1]??(f===2?'flats':'cement')
  for(let k=low;k<floors;k++){
    const v=bay+k*step,tile=glass?'offices':f===3?'redbrick':f===0&&(k+seed)%3===0?'party':own
    const n=cells[tile],seen=Math.min(n,Math.max(1,Math.round(w/across/11*n)))/n
    for(let j=0;j<across;j++){
      const u=r-j*w/across,q=u-w/across
      b.quad([u,v,z],[q,v,z],[q,v+step,z],[u,v+step,z],tint,tile,.86)
      if(seen<1)slice(b,tile,1-seen,1)
    }
  }
  // One soil pipe from the roof to the drain. From afar it is a single line.
  if(glass||low||floors<2)return
  const x=(seed>>>7&1?.31:-.36)*w,e=z-.07
  b.quad([x+.07,-.2,e],[x-.07,-.2,e],[x-.07,h.h,e],[x+.07,h.h,e],0x9b9588,'trim',.8,.6)
}
function rows(b,a){
  const {look}=a,y=-.39,podium=look.houses.at(-1).look.form==='podium'
  if(!look.walled)b.panel(0,y,-2.57,a.w,bay-y,'concrete',0x605248)
  for(const h of look.houses)within(b,h.x,h.z,()=>{
    const {w,d,floors,glass,seed}=h,r=w/2,z=-d,f=h.look.flank,plain=!glass&&f!==2
    const tint=f===3&&!glass?0xe9dfd2:plain?raw:h.look.wall
    // The base of a tower already closes the back of its lowest storeys.
    const low=podium&&h.look.form!=='podium'?1:0
    if(!low)b.quad([r,y,z],[-r,y,z],[-r,bay,z],[r,bay,z],plain?0xcfc9bd:tint,'render',.82,.55)
    rear(b,h,low,tint)
    b.quad([-r,h.h,0],[r,h.h,0],[r,h.h,z],[-r,h.h,z],0xa49e90,'plaster')
    for(const s of [-1,1]){
      const from=h.from[(s+1)/2],x=r*s,A=s===1?0:z,B=s===1?z:0
      if(from>=floors)continue
      if(from<0)b.quad([x,y,A],[x,y,B],[x,bay,B],[x,bay,A],tint,'render',.95,.62)
      const tile=glass?'offices':flankTiles[f][(s+1)/2^seed&1],parts=d>13?2:1
      for(let k=Math.max(0,from);k<floors;k++)for(let j=0;j<parts;j++){
        const v=bay+k*step,p=A+(B-A)*j/parts,q=A+(B-A)*(j+1)/parts
        b.quad([x,v,p],[x,v,q],[x,v+step,q],[x,v+step,p],tint,tile,.93)
      }
    }
  })
}
// The cricket club advertises on the wall overlooking the practice ground.
function club(b,a,x,A,B,s,tint){
  const {h}=a,y=-.39,steel=0x403933
  b.quad([x,y,A],[x,y,B],[x,h,B],[x,h,A],tint,'concrete',.98,.67)
  const left=A*.909+B*.091,right=A*.091+B*.909
  const height=Math.min(Math.abs(left-right)*.625,h-.81),v=.57
  const board=(offset,bottom,top,tex,col)=>{
    const u=x+s*offset
    b.quad([u,bottom,left],[u,bottom,right],[u,top,right],[u,top,left],col,tex)
  }
  board(.039,v,v+height,'cricketClub',0xf7f2db)
  board(.045,v+height,v+height+.117,'trim',steel)
  board(.045,v-.141,v,'trim',steel)
  for(const q of [left,right])b.box(x+s*.079,v-.16,q,.097,height+.342,.105,steel)
  for(let u=bay+step*2;u+step<h+.1;u+=step)board(.026,u,u+step,'garment1',tint)
}

// Roofs carry most of the skyline: parapets, stair heads, tanks on stands,
// tin sheds and the starter bars of the storey somebody means to add.
export function roofscape(b,a,{front=.86,tint=a.look.wall,cap=white,stair}={}){
  if(a.look.roof===6)return hipped(b,a)
  const {w,h,d,look,seed}=a,rnd=random(seed^0x51ab3d),r=w/2,edge=front>.3?.82:.3
  for(const s of [-1,1]){
    const x=s*r,A=s===1?0:-d,B=s===1?-d:0
    b.quad([x,h,A],[x,h,B],[x,h+edge,B],[x,h+edge,A],raw,'render',.96)
    const u=x-s*.13
    b.quad([u,h,B],[u,h,A],[u,h+edge,A],[u,h+edge,B],raw,'render',.7)
    b.quad([Math.max(x,u),h+edge,0],[Math.max(x,u),h+edge,-d],[Math.min(x,u),h+edge,-d],[Math.min(x,u),h+edge,0],raw,'render')
  }
  b.quad([r,h,-d],[-r,h,-d],[-r,h+edge,-d],[r,h+edge,-d],raw,'render',.9)
  b.quad([-r,h,-d+.13],[r,h,-d+.13],[r,h+edge,-d+.13],[-r,h+edge,-d+.13],raw,'render',.7)
  if(front){
    const t=h+front
    b.panel(0,h-.1,.11,w,front+.1,skin(a),tint)
    b.quad([r,h,-.07],[-r,h,-.07],[-r,t,-.07],[r,t,-.07],tint,'render',.72)
    b.quad([-r,t,.17],[r,t,.17],[r,t+.09,.17],[-r,t+.09,.17],cap,'trim')
    b.quad([-r,t+.09,.17],[r,t+.09,.17],[r,t+.09,-.11],[-r,t+.09,-.11],cap,'trim')
    b.quad([-r,t,.11],[r,t,.11],[r,t,.17],[-r,t,.17],cap,'trim',.55)
    for(const s of [-1,1]){
      const x=s*r,A=s===1?.17:-.11,B=s===1?-.11:.17
      b.quad([x,h-.1,A],[x,h-.1,B],[x,t+.09,B],[x,t+.09,A],tint,'render',.86)
    }
  }
  if(look.roof===7)rooftopGarden(b,a,front)
  if(d<4.6)return
  const sw=Math.min(3.3,w*.46),inner=r-sw/2-.27
  // A stair in the end bay still keeps its roof slab inside the party wall.
  const side=Math.max(-inner,Math.min(inner,stair??look.turn*w*.24)),sd=Math.min(3.8,d*.42),sz=stair===undefined?-d*.56:-sd/2+.18
  if(look.roof!==4||stair!==undefined){
    // Stair head, with a thin overhanging slab and a metal door.
    crate(b,side,h,sz,sw,2.5,sd,look.roof%2?raw:tint,look.roof%2?'render':skin(a))
    b.box(side,h+2.5,sz,sw+.5,.13,sd+.5,raw,'render')
    b.panel(side,h+.04,sz+sd/2+.012,.86,2,'shopDoor',0x8b9a97)
  }
  const x=-Math.sign(side||1)*w*.24,z=-d*(.3+rnd()*.2)
  if(look.roof===1||look.roof===5){
    // Rectangular cast tank on short columns.
    for(const s of [-1,1])pillar(b,x+s*.82,h,z,.24,1,1.3,raw)
    b.box(x,h+1,z,2.2,1.35,1.7,raw,'render')
  }else if(look.roof!==3){
    crate(b,x,h,z,1.9,.55,1.9,0x8d877c,'concrete')
    b.lathe(x,h+.55,z,[[0,.8],[1.45,.8],[1.76,.012]],[0x2d3134,0x3c6f9c,0xdcdad0][look.fresh*3|0],'tank',6)
  }
  if(look.roof===2&&d>7){
    // Lean-to in corrugated tin over the washing lines.
    const l=-r+.3,q=r-.3,k=-d+.4,f=-d*.55
    b.quad([l,h+2.05,f],[q,h+2.05,f],[q,h+2.6,k],[l,h+2.6,k],0x9aa9a8,'sheet')
    b.quad([q,h+2.05,f],[l,h+2.05,f],[l,h+2.6,k],[q,h+2.6,k],0x9aa9a8,'sheet',.5)
    for(const s of [-1,1])pillar(b,s*(r-.5),h,f+.15,.09,2.06,.09,iron,'trim')
  }
  if(look.roof===4||look.roof===3)for(const [u,v] of stubs(a))crate(b,u,h,v,.32,.62,.32,concrete,'concrete')
}
// A hipped roof in clay tiles, its eaves a little outside the walls. The ribs
// of the tin sheet run down the slope like rows of tiles.
export const clay=seed=>[0xb5523e,0xa84a3b,0xbd6446,0xb5523e,0xc68f4c][seed%5]
export function hipped(b,a){
  const {w,d,h}=a,tint=clay(a.seed),r=w/2+.26,f=.46,k=-d-.2,y=h+.1,half=Math.min(r,(f-k)/2),t=y+half*.52
  const mix=(p,q,s)=>p.map((v,i)=>v+(q[i]-v)*s)
  // From p to q along the eaves, with v above p and u above q.
  const face=(p,q,u,v,shade)=>{
    const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/2.7))
    for(let i=0;i<n;i++)b.quad(mix(p,q,i/n),mix(p,q,(i+1)/n),mix(v,u,(i+1)/n),mix(v,u,i/n),tint,'sheet',shade)
  }
  const A=[-r,y,f],B=[r,y,f],C=[r,y,k],D=[-r,y,k]
  // The ridge follows the longer side of the house.
  if(f-k>2*r){
    const P=[0,t,f-half],Q=[0,t,k+half]
    face(A,B,P,P,1);face(B,C,Q,P,.92);face(C,D,Q,Q,.84);face(D,A,P,Q,.92)
  }else{
    const P=[-r+half,t,(f+k)/2],Q=[r-half,t,(f+k)/2]
    face(A,B,Q,P,1);face(B,C,Q,Q,.92);face(C,D,P,Q,.84);face(D,A,P,P,.92)
  }
  // From below only the edge of the tiles shows, over the white board along
  // the eaves, and the underside.
  const e=y-.16
  b.panel(0,e,f,r*2,.17,'trim',white)
  b.panel(0,y,f+.012,r*2,.11,'trim',tint)
  b.quad([r,y,f],[r,y,k],[r,y+.11,k],[r,y+.11,f],tint,'trim',.9)
  b.quad([-r,y,k],[-r,y,f],[-r,y+.11,f],[-r,y+.11,k],tint,'trim',.9)
  b.quad([r,e,f],[r,e,k],[r,y+.01,k],[r,y+.01,f],white,'trim',.9)
  b.quad([-r,e,k],[-r,e,f],[-r,y+.01,f],[-r,y+.01,k],white,'trim',.9)
  b.quad([-r,e,k],[r,e,k],[r,e,f],[-r,e,f],white,'trim',.6)
}
// Tubs along the parapet. From the street only the tops of the plants show.
// The leaves are painted for creepers that hang down, so here they stand on
// their head, like the hedges of the yards.
export function rooftopGarden(b,a,front){
  const {w,h,d,seed}=a,r=w/2-.3,n=w>6?3:2,y=h+Math.max(.05,front-.45),long=Math.min(3.4,d*.4)
  const green=i=>[0xa9c47e,0x8fb269,0xc3d89a][(seed>>>i)%3]
  for(let i=0;i<n;i++)if((seed>>>i+3)%4){
    const x=((i+.5)/n-.5)*r*2,p=r/n*1.06,z=-.32-.16*(i%2),t=y+1.15+.3*(seed>>>i+6&1)
    b.quad([x+p,t,z],[x-p,t,z],[x-p,y,z],[x+p,y,z],green(i),'leaves')
  }
  for(const s of [-1,1])if((seed>>>(s+9))%3){
    const x=s*r,A=s>0?-.2:-.2-long,B=s>0?-.2-long:-.2,t=y+1.15+.25*(seed>>>(s+12)&1)
    b.quad([x,t,B],[x,t,A],[x,y,A],[x,y,B],green(s+5),'leaves',.95)
  }
}
// Column stubs for a storey somebody means to add. Their steel is thinner than
// a pixel from afar, so it arrives with the close detail.
const stubs=({w,d})=>[-1,1].flatMap(s=>[.3,d-.4].map(t=>[s*(w/2-.32),-t]))
export function bars(b,x,y,z,high){
  for(const s of [-1,1])b.box(x+s*.1,y,z+s*.09,.03,high,.03,0x6d4734)
}
export function roofDetail(b,a,rnd){
  if(a.d>=4.6&&(a.look.roof===4||a.look.roof===3))
    for(const [u,v] of stubs(a))bars(b,u,a.h+.62,v,.9+rnd()*.5)
}
// Free-standing column without a top or bottom.
export function pillar(b,x,y,z,w,h,d,col,tex='render'){
  const l=x-w/2,r=x+w/2,k=z-d/2,f=z+d/2,t=y+h
  b.panel(x,y,f,w,h,tex,col)
  b.quad([r,y,k],[l,y,k],[l,t,k],[r,t,k],col,tex,.85)
  b.quad([l,y,k],[l,y,f],[l,t,f],[l,t,k],col,tex,.86)
  b.quad([r,y,f],[r,y,k],[r,t,k],[r,t,f],col,tex,.86)
}

// Condenser of a split air conditioner on its bracket.
export function condenser(b,x,y,z=.02){
  ledge(b,x,y,.86,.6,z+.36,0xd8d5c9,'trim',true,true,z)
  b.panel(x,y+.02,z+.382,.82,.56,'ac')
}
// Draw something with its own origin, moved along the footpath and back from
// it: one of several houses on a plot, or a tower behind its podium.
export function within(b,dx,dz,draw){
  const {x,z}=b
  b.x=x+dx*b.fz+dz*b.fx;b.z=z+dz*b.fz-dx*b.fx
  draw()
  b.x=x;b.z=z
}

// Creepers hang from planters, but stop above the shop signs.
export function foliage(b,x,y,z,w,h,tint=0xffffff){
  b.panel(x,Math.max(y,clear),z,w,h,'leaves',tint)
}
