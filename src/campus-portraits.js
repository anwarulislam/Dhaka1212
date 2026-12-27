// Single buildings of the University of Dhaka that a photograph shows well
// enough to draw them one by one: the Senate Bhaban, the Science Annexe, the
// Science Library, the departments of Geology, Zoology and Computer Science,
// the institutes of Statistics, of Information Technology and of Social
// Welfare, the gate of Bijoy Ekattor Hall, the way into Mohsin Hall, the twin
// blocks with red drums.
// The photographs are listed in docs/living-dhaka/campus-evidence.json.
// Outlines come from the map. Heights and parts are read from storeys and
// people in the pictures, so they are estimates.
//
// `p` draws, see campus-pen.js. `kit` holds the general parts of
// campus-facades.js: walls, grid, gallery, style, rooftop, entrance, storey,
// and `edges`, the sides of an outline.
import {outlines} from './campus-pen.js'

const {abs,atan2,hypot,max,min,PI,round}=Math
const glass=0x35464c,shadow=0x24292b
// Where a door stands along an edge, seen in the frame of that edge.
const along=(d,e)=>(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
const faces=(e,d)=>!!d&&e.nx*d.nx+e.nz*d.nz>.9
// A flat disc on a wall, for round windows.
const disc=(p,x,y,z,r,col,tex='plaster',thick=.06)=>p.beam(x,y,z,x,y,z+thick,r,col,tex,0,24)

// Cast lattice as on the galleries of the Science Annexe: upright bars, long
// and short in turn, across one rail. The other rails are long bars of the
// whole wall. Stretched and dark it also serves as an iron grille.
outlines.fret=()=>{
  const low=[],high=[],h=.02
  for(let i=0;i<9;i++){
    const x=(i-4)*.113,a=i%2?.09:0,b=i%2?.84:1
    low.push([x-h,.24],[x-h,a],[x+h,a],[x+h,.24]);high.unshift([x+h,.34],[x+h,b],[x-h,b],[x-h,.34])
  }
  return [[-.5,.24],...low,[.5,.24],[.5,.34],...high,[-.5,.34]]
}
outlines.fret.flat=true
const near=(e,x,z)=>abs(e.x-x)+abs(e.z-z)<2.5

// The stair drums stand where the mapped outline is rounded between two
// wings. The two halls are twins of the same years.
const drums={padma:[-785.2,2486.4,0,1],jamuna:[-747.8,2434.2,0,-1],'zia-south':[-880,2494.2,0,1],'zia-north':[-875.6,2432.2,0,-1]}

export const portraits={
  // Nawab Nawab Ali Chowdhury Senate Bhaban, photograph of 25 March 2009:
  // a portico of tall columns between two closed ends, eleven round-arched
  // windows over it, a round window above a tall slot in each end, the name
  // in letters on the side wall.
  senate(p,b,{walls,grid,style,rooftop,storey}){
    const white=0xefede4,line=0xdad7cb,top=b.l*storey
    const st={...style({f:'modern',i:b.i},0),wall:white,band:0xe9e6dc,trim:0xe2dfd4,parapet:white,pier:.9,shade:.3,plinth:0xa9a497}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0
      if(!faces(e,b.d)||l<30){
        // Only the corner beside the front is known. It is closed.
        const side=b.d?Math.sign(along(b.d,e)):0,shut=abs(e.nx*(b.d?.nx||0)+e.nz*(b.d?.nz||0))<.3?8:0
        if(shut)q.box(side*(l/2-shut/2),0,-.15,shut,top,.3,white,'plaster')
        grid(q,s,side<0?x0+shut:x0,side>0?x1-shut:x1,from,to)
        if(shut&&side<0&&b.b)q.sign(x0+6.4,5.4,.04,8.6,.8,b.b,'transparent',0x35322c)
        return
      }
      const half=l*.3,end=l/2-half
      for(const u of [-1,1]){
        const x=u*(half+end/2)
        q.box(x,0,-.15,end,top,.3,white,'plaster')
        disc(q,x,8.05,-.04,1.52,line);disc(q,x,8.05,.02,1.3,glass,'darkglass')
        q.box(x,3.2,.02,1.34,3.7,.06,line,'plaster');q.box(x,3.32,.05,1.02,3.7,.06,glass,'darkglass')
        q.box(x,7.2,.08,2.56,.36,.08,white,'plaster')
        q.box(x,1.1,.02,1.3,1.3,.06,glass,'darkglass')
      }
      q.box(0,6.2,-.15,2*half,top-6.2,.3,white,'plaster')
      for(let i=0;i<11;i++){
        const x=(i-5)*2*half/11
        q.box(x,7.1,.01,1.36,1.36,.06,line,'plaster');disc(q,x,8.45,-.02,.68,line)
        q.box(x,7.22,.04,1.1,1.24,.06,glass,'darkglass');disc(q,x,8.45,.02,.55,glass,'darkglass')
      }
      // Steps rise between the pedestals, inside the mapped outline.
      for(let i=0;i<6;i++)q.box(0,-.05,-.14-i*.28,2*half,.05+.19*(i+1),.28,0xcfcbbf,'stone')
      q.box(0,-.05,-3.25,2*half,1.2,3.14,0xc9c5b9,'stone')
      q.box(0,1.1,-4.75,2*half,5.1,.2,0xe2dfd4,'plaster');q.box(0,6.08,-2.4,2*half,.16,4.7,line,'plaster')
      for(const u of [-1,1])q.box(u*half,-.05,-2.4,.3,6.3,4.7,white,'plaster')
      for(let i=0;i<8;i++){
        const x=(i-3.5)*2*half/8.2
        q.box(x,-.05,-.5,.86,1.35,.86,white,'plaster');q.cyl(x,1.3,-.5,.34,4.6,white,.3,14,'plaster');q.box(x,5.84,-.5,.86,.3,.86,white,'plaster')
      }
      for(const x of [-half*.55,0,half*.55]){q.box(x,1.15,-4.62,1.9,2.5,.06,0x4a382b,'wood');disc(q,x,3.65,-4.64,.95,glass,'darkglass')}
      q.box(0,top-.35,.1,l+.3,.3,.5,0xe2dfd4,'plaster');q.box(0,top+.44,.14,l+.5,.3,.62,0xe2dfd4,'plaster')
      q.fine(()=>{
        for(const u of [-1,1])for(const a of [.5,1.05,1.57,2.1,2.64])q.beam(u*(half+end/2),8.05,.1,u*(half+end/2)+1.26*Math.cos(a),8.05+1.26*Math.sin(a),.1,.03,white,'plaster')
        for(let i=0;i<4;i++)q.cyl((i-1.5)*4.2,1.15,-2.9,.3,4.95,white,.28,14,'plaster')
      })
    })
    rooftop(p,b,st,2)
  },

  // Institute of Information Technology: red brick, barred round arches at
  // the ground, a closed storey, then tall round-arched recesses over two
  // floors with white panels in them. The white tower of the research centre
  // right behind it in the photograph tells which side it shows.
  iit(p,b,{walls,grid,style,rooftop,storey}){
    const brick=0x9b3d2a,white=0xe8e5db
    const st={...style({f:'brick',i:b.i},0),wall:brick,band:brick,parapet:brick,trim:0xb9a58f,plinth:0x6f2f22}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,m=(x0+x1)/2,h=to*storey,front=faces(e,b.d)
      if(l<20){grid(q,s,x0,x1,from,to);return}
      // This height makes the arch of a bay a half circle.
      const n=max(1,round(l/3.15)),w=l/n,a=w*1.138,up=6.7
      q.box(m,0,-.66,l-.3,h-.1,.08,glass,'darkglass')
      q.box(m,0,-.5,l-.3,.95,.14,white,'plaster');q.box(m,up-.15,-.45,l-.3,.25,.3,white,'plaster');q.box(m,8.75,-.5,l-.3,1.25,.14,white,'plaster')
      for(let i=0;i<n;i++){
        const x=x0+(i+.5)*w,plain=front&&i<2
        q.bay('round',x,0,-.2,w,a,.4,brick,'brick')
        if(front&&i>n-4)q.bay('round',x,a,-.2,w,up-a,.4,brick,'brick');else q.box(x,a,-.2,w,up-a,.4,brick,'brick')
        if(plain)q.box(x,h-1.1,-.2,w,1.1,.4,brick,'brick');else q.bay('round',x,h-a,-.2,w,a,.4,brick,'brick')
      }
      for(let i=0;i<=n;i++){const u=i&&i<n?.34*w:.17*w,x=i===0?x0+u/2:i===n?x1-u/2:x0+i*w;q.box(x,up,-.2,u,(front&&i<2?h-1.1:h-a)-up,.4,brick,'brick')}
      q.fine(()=>{
        for(let i=0;i<n;i++){
          const x=x0+(i+.5)*w
          for(let j=0;j<6;j++)q.box(x-w*.29+j*w*.116,.95,-.4,.03,1.9,.03,0xe2e2da,'metal')
          for(let j=0;j<4;j++)q.box(x,1.2+j*.42,-.4,w*.64,.03,.03,0xe2e2da,'metal')
          if(i%3!==1)q.box(x+.2,i%2?9.9:7,-.2,.74,.5,.5,0xb9b6ac,'metal')
          for(const y of [up+1,h-2.2])q.box(x,y,-.6,.05,1.6,.05,0x8b8f8d,'metal')
        }
      })
    })
    if(b.d)p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
      // A white slab on brick piers over the steps.
      p.box(0,0,.04,3.6,2.6,.12,shadow,'darkglass');p.box(0,2.95,2.3,7.2,.85,4.8,white,'plaster')
      for(let i=0;i<3;i++)p.box(0,-.05,1.9-i*.4,5.4,.2+i*.15,.9-(i>1?.1:0),0xb9b2a2,'stone')
      for(const s of [-1,1])for(const z of [1.1,4.3]){p.box(s*3.1,-.05,z,.52,3.02,.52,brick,'brick');p.block?.(s*3.1,z,.52,.52)}
      if(b.b)p.sign(0,3.08,4.72,6.4,.58,b.b,white,0x6d2118)
    })
    rooftop(p,b,st,1)
  },

  // Institute of Social Welfare and Research: white, three floors of open
  // galleries, a stair tower one floor higher in the middle with strip
  // windows, the name and a lattice, a low canopy on posts.
  iswr(p,b,{walls,gallery,grid,style,rooftop,storey}){
    const white=0xe5eaeb,st={...style({f:'gallery',i:b.i},0),wall:white,band:white,rail:0xe9eded,trim:0xd9e0e1,shutter:0x5d4633,parapet:white,plinth:0x8f9596}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      if(!faces(e,b.d)||x1-x0<30){grid(q,{...s,pier:1.3,shade:.4},x0,x1,from,to);return}
      const x=along(b.d,e),w=3.4,h=(b.l+1)*storey
      gallery(q,s,x0,x-w,from,to);gallery(q,s,x+w,x1,from,to)
      q.box(x,0,-1.1,2*w,h,3.1,white,'plaster');q.box(x,h,-1.1,2*w+.5,.22,3.6,0xd9e0e1,'plaster')
      for(const y of [9.7,12.25])q.box(x,y,.46,5.9,.62,.08,glass,'darkglass')
      q.box(x,10.6,.5,5.7,1.36,.1,0x15181a,'plain')
      if(b.b){q.sign(x,11.2,.57,5.4,.62,b.b,'transparent',0xf2f2ee);q.sign(x,10.72,.57,3,.4,'ঢাকা বিশ্ববিদ্যালয়','transparent',0xf2f2ee)}
      q.box(x,5.4,.44,5.8,2.9,.06,0x7f9096,'darkglass')
      q.box(x,0,.47,4.6,2.7,.08,shadow,'darkglass');q.box(x,2.98,2.4,9.6,.26,4.4,0xc4cccd,'plaster');q.box(x,-.05,2.3,8.8,.14,4.2,0xb4b2a8,'stone')
      for(const u of [-1,1])for(const z of [2,4.3]){q.box(x+u*3.5,-.05,z,.26,3.1,.26,white,'plaster');q.block?.(x+u*3.5,z,.26,.26)}
      q.fine(()=>{
        for(let i=0;i<=12;i++)q.box(x-2.9+i*5.8/12,5.4,.5,.1,2.9,.1,white,'plaster')
        for(let i=0;i<=7;i++)q.box(x,5.4+i*2.8/7,.5,5.8,.1,.1,white,'plaster')
        for(const y of [9.7,12.25])for(let i=1;i<9;i++)q.box(x-2.95+i*5.9/9,y,.51,.05,.62,.04,0x39454a,'metal')
      })
    })
    rooftop(p,b,st,1)
  },

  // Haji Muhammad Mohsin Hall: a pale grid with a small gable over every
  // window. Before the way in stands a yellow name board under a pointed top,
  // between two grey-blue posts that lean together.
  mohsin(p,b,{walls,grid,style,rooftop}){
    const pale=0xdde4e8,blue=0xa9bac6,yellow=0xd9a93c
    const st={...style({f:'modern',i:b.i},0),wall:pale,band:0xe6eaeb,trim:0xc2ced6,pier:.34,proud:.34,shade:0,sill:1.05,head:.85,peaks:true,parapet:pale}
    walls(p,b,st,(q,s,x0,x1,from,to)=>grid(q,x1-x0>12?s:{...s,peaks:false,pier:1.4,proud:.04,shade:.4},x0,x1,from,to))
    rooftop(p,b,st,1)
    if(b.d)p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
      p.box(0,0,.04,3.2,2.7,.12,shadow,'darkglass');p.box(0,2.86,1.8,3.9,.2,3.6,pale,'plaster');p.box(0,-.05,1.9,4,.1,3.8,0xb1aa9b,'stone')
      for(const s of [-1,1]){
        p.box(s*2.7,-.05,3.5,1.1,2.95,1.2,blue,'plaster');p.block?.(s*2.7,3.5,1.1,1.2)
        p.beam(s*3.5,2.5,3.5,s*1.9,3.75,3.5,.34,blue,'plaster',1.3)
        p.box(s*1.95,-.05,3.6,.5,2.9,.5,0xa8603f,'brick')
        // Low walls with a pointed top on both sides.
        for(let k=0;k<4;k++)p.box(s*4.6,1.3+k*.17,3.5,2.7*(1-k*.24),.19,.26,k<3?0xd08c34:blue,'plaster')
        p.box(s*4.6,-.05,3.5,2.7,1.4,.26,0xd08c34,'plaster');p.block?.(s*4.6,3.5,2.7,.4)
      }
      p.box(0,2.9,3.56,4.4,1.02,.24,yellow,'plaster')
      for(let k=0;k<5;k++)p.box(0,3.9+k*.15,3.56,1.8*(1-k*.2),.17,.24,yellow,'plaster')
      if(b.b){p.sign(0,3.3,3.7,3.4,.56,b.b,'transparent',0x201c16);p.sign(0,3,3.7,1.7,.26,'স্থাপিত: ১৯৬৭','transparent',0x201c16)}
      p.fine(()=>{for(let i=0;i<7;i++)p.box(-1.6-.1,.1,3.8+i*.2,.04,2.2,.08,i%2?0x6b3b28:0xb98b3a,'metal')})
    })
  },

  // The blocks of Bangabandhu Hall, and of Ziaur Rahman Hall built like them:
  // pale galleries between red ends, and a closed red stair drum where the
  // two wings meet.
  drums(p,b,{walls,gallery,grid,style,rooftop,entrance,storey}){
    const red=0xb0352f,pale=0xe2dfd6,at=drums[b.i],top=b.l*storey
    const st={...style({f:'gallery',i:b.i},0),wall:pale,band:pale,rail:0xe9e6dc,trim:0xd3d0c6,parapet:0xcfccc2}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,m=(x0+x1)/2
      if(l>17){if(!at||e.nx*at[2]+e.nz*at[3]>.8)gallery(q,s,x0,x1,from,to,true);else grid(q,{...s,pier:1.42},x0,x1,from,to);return}
      q.box(m,from*storey,-.15,l,(to-from)*storey,.3,red,'plaster')
      // One column of windows with pale panels under them.
      if(l>4)for(let k=from;k<to;k++){q.box(m,k*storey+1,.02,1.9,1.8,.06,glass,'darkglass');q.box(m,k*storey+.12,.03,1.9,.84,.1,0xd9d6cb,'plaster')}
    })
    if(at){p.cyl(at[0],-.05,at[1],2.3,top+1.6,red,2.3,20,'plaster');p.cyl(at[0],top+1.5,at[1],2.42,.16,0x8d2a26,2.42,20,'plaster');p.block?.(at[0],at[1],3.8,3.8)}
    rooftop(p,b,st,1);entrance(p,b,st,1)
  },

  // The three wings of Bijoy Ekattor Hall: blue-white frames, open galleries
  // with orange rails on some bays towards the court, closed ends of orange
  // brick with a column of slits and thin joints.
  sun(p,b,{walls,gallery,grid,style,rooftop,entrance,storey}){
    const orange=0xb9694a,court=[-928,2560]
    const st={...style({f:'modern',i:b.i},0),wall:0xdce3e7,band:0xd3dade,trim:0xc9d2d7,rail:0xe3e8ea,parapet:0xd3dade,pier:.42,proud:.16,shade:.55,panel:0xd99a45}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,m=(x0+x1)/2,y=from*storey,h=(to-from)*storey
      if(l>17){if(e.nx*(court[0]-e.x)+e.nz*(court[1]-e.z)>4)gallery(q,s,x0,x1,from,to,true);else grid(q,s,x0,x1,from,to);return}
      q.box(m,y,-.15,l,h,.3,orange,'brick')
      for(let k=from+1;k<=to;k+=2)q.box(m,k*storey-.04,.01,l,.05,.04,0xd9b9a4,'plaster')
      if(l>5){q.box(m+l*.24,y,.02,1.5,h,.14,0x9da8ae,'plaster');for(let k=from;k<to;k++)q.box(m-l*.14,k*storey+.8,.01,.42,1.9,.05,glass,'darkglass')}
    })
    rooftop(p,b,st,1);entrance(p,b,st,1)
  },

  // The science section of the library: two tall storeys of dark brick, one
  // strip of windows and white panel in every bay, and in front of them a row
  // of slender white posts that carry a wide flat roof. The mapped outline is
  // the edge of that roof. Photograph of one corner, undated.
  scilib(p,b,{edges}){
    const brick=0x74402f,white=0xe9e6dc,back=2.4,top=8.5
    for(const e of edges(b.r[0]))p.with(e.x,0,e.z,e.yaw,()=>{
      const l=e.l,n=max(2,round((l-1.2)/4.1)),w=(l-1.2)/n,at=i=>i*w-l/2+.6,door=faces(e,b.d)?min(n-2,max(1,round((along(b.d,e)+l/2-.6)/w-.5))):-9
      p.box(0,-.05,-back-.15,l-2*back,top+.05,.3,brick,'brick')
      p.box(0,top-.08,-back/2,l,.14,back,0xd3cfc2,'plaster');p.box(0,top-.02,-.16,l,.52,.32,white,'plaster')
      for(let i=0;i<=n;i++){p.box(at(i),-.05,-.6,.4,top+.05,.4,white,'plaster');if(i&&i<n)p.box(at(i),top-.36,-back/2-.1,.24,.32,back-.3,0xdedacd,'plaster')}
      // Low planters close the strip under the roof.
      for(let i=0;i<n;i++)if(i!==door){p.box(at(i+.5),-.05,-.75,w-.5,.55,.9,0xd9d5c9,'plaster');p.box(at(i+.5),.44,-.75,w-.8,.1,.62,0x4d6b38,'grass')}
      for(let i=0;i<n;i++){
        const x=at(i+.36),t=w*.36
        if(abs(x)+t/2>l/2-back-.2||i===door)continue
        p.box(x,-.05,-back+.02,t,top+.05,.06,white,'plaster')
        for(const [y,h] of [[.6,2],[4.7,2.2]])p.box(x,y,-back+.05,t-.06,h,.06,0x2b3b36,'darkglass')
        p.fine(()=>{for(const [y,h] of [[.6,2],[4.7,2.2]]){for(const u of [-.25,.25])p.box(x+u*t,y,-back+.09,.05,h,.04,0x1f2c28,'metal');for(const v of [.33,.67])p.box(x,y+v*h,-back+.09,t-.06,.05,.04,0x1f2c28,'metal')}})
      }
      if(door<0)return
      const x=at(door+.5)
      p.box(x,0,-back+.03,w-.6,3,.1,0x243029,'darkglass');p.box(x,-.05,-back/2+.4,w-.5,.12,back+.8,0xb4ae9f,'stone')
      p.box(x,3.1,-.62,w+.4,.75,.16,white,'plaster');p.box(x,3,-back/2-.2,w-.4,.12,back-.4,white,'plaster')
      if(b.b)p.sign(x,3.16,-.52,w+.1,.62,b.b,'transparent',0x23406e)
    })
    p.roof(b.r,top+.46,'roof')
  },

  // Science Annexe with Qazi Motahar Hossain Bhaban: four floors of open
  // galleries in pale blue, a strip of cast lattice under every opening, iron
  // grilles on the ground floor. Six photographs of 2022 show the west court
  // and the porch of the Law department. The plates hang where they hung then.
  // The porch stands where the map names the department, that is our reading.
  annexe(p,b,{walls,style,rooftop,entrance,storey}){
    const pale=0xd2dce1,edge=0xa9b1b2,inner=0xc6bab0,wood=0x5a2f24,lattice=0xeceeea,iron=0x5b5e5f
    const st={...style({f:'modern',i:b.i},0),wall:pale,band:pale,trim:edge,parapet:pale,plinth:0x53595c}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,m=(x0+x1)/2,top=to*storey,back=1.9
      // Thin ledges go round the whole house, the roof stands out further.
      for(let k=1;k<to;k++)q.box(m,k*storey-1.13,.1,l+.2,.09,.52,edge,'plaster')
      q.box(m,top+.78,.12,l+.5,.15,1.05,edge,'plaster')
      if(l<5.5){q.box(m,0,-.15,l,top,.3,pale,'plaster');return}
      const n=max(2,round((l-.6)/3.15)),w=l/n
      q.box(m,0,-back-.1,l-.3,top,.2,inner,'plaster')
      for(const u of [-1,1])q.box(m+u*(l/2-.14),0,-back/2-.1,.24,top,back+.2,pale,'plaster')
      for(let k=0;k<to;k++){
        const f=k*storey
        if(k){q.box(m,f-1.05,-.14,l-.04,1.35,.28,pale,'plaster');q.box(m,f-.22,-back/2-.12,l-.3,.2,back,0xa29e95,'plaster')}
        else q.box(m,-.05,-.12,l-.04,.55,.24,0x53595c,'plaster')
        q.box(m,f+(k?.3:.5),-.2,l-.3,.75,.06,0x868f91,'plaster')
        q.box(m,f+1.1,-back+.03,l-.6,1.2,.05,glass,'darkglass')
      }
      q.box(m,top-.75,-.14,l-.04,.75,.28,pale,'plaster');q.box(m,top-.22,-back/2-.12,l-.3,.2,back,0xa29e95,'plaster')
      for(let i=0;i<=n;i++)q.box(min(x1-.2,max(x0+.2,x0+i*w)),0,-.13,i%n?.36:.4,top,.34,pale,'plaster')
      q.fine(()=>{
        for(const y of [1.26,1.62,1.98,2.32])q.box(m,y,-.13,l-.3,.03,.03,iron,'metal')
        for(let k=0;k<to;k++){
          const y=k*storey+(k?.3:.5)
          for(const u of [.5,.7])q.box(m,y+u,-.1,l-.3,.05,.05,lattice,'plaster')
          for(let i=0;i<n;i++){
            const x=x0+(i+.5)*w,c=(i*7+k*11)%9
            q.bay('fret',x,y,-.08,w-.36,.75,1,lattice,'plaster')
            if(!k)q.bay('fret',x,1.25,-.12,w-.36,1.1,1,iron,'metal')
            if((i*5+k*3)%3)q.box(x+.3,k*storey+.02,-back+.07,1.05,2.2,.08,wood,'wood')
            if(k&&c===4)q.box(x-.4,k*storey-.86,.22,.8,.56,.32,0xdedfda,'metal')
          }
        }
      })
      const plate=(x,y,a,h,text,bg,fg)=>q.sign(x,y,.12,a,h,text,bg,fg),mint=0xdde8dd,red=0x9b2a25,blue=0x323f92,paper=0xf4f6f8
      if(near(e,-229.8,3569.3)){
        plate(x0+w/2,2.74,2.9,.74,'আইন অনুষদ',mint,red);plate(x0+w/2,3.7,2.8,.78,'ভূগোল ও\nপরিবেশ বিভাগ',mint,red)
        plate(x0+w/2,7.08,3,.8,'গণিত বিভাগ\nস্থাপিত: ১৯২১',blue,paper);plate(x1-w/2,7.08,2.7,.8,'সমুদ্রবিজ্ঞান বিভাগ\nঢাকা বিশ্ববিদ্যালয়',blue,paper)
      }
      if(near(e,-233.3,3493.8)){
        plate(x1-8.1,7,6.2,1,'Robotics and Mechatronics Engineering\nUniversity of Dhaka',blue,paper)
        plate(x1-19,7.02,3.4,.95,'নিউক্লিয়ার ইঞ্জিনিয়ারিং বিভাগ\nঢাকা বিশ্ববিদ্যালয়',0x2b87bd,paper)
      }
      if(near(e,-210.3,3523.3))plate(x0+9.5,6.98,4.2,.8,'Department of Oceanography',0xe0dacd,0x2b5c86)
      if(near(e,-204.8,3508.3))lawPorch(q)
    })
    rooftop(p,b,st,1);entrance(p,b,st,1)
  },

  // Institute of Statistics between the annexe and the information
  // institute: four floors, pairs of upright posts, a black board over the
  // door and two round beds before it. Photograph of 2014.
  isrt(p,b,{walls,grid,style,rooftop,entrance}){
    const st={...style({...b,k:'fins'},0),board:[0x17191b,0xf2f2ee]}
    walls(p,b,st,grid);rooftop(p,b,st,1);entrance(p,b,st,1)
    if(b.d)p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
      for(const s of [-1,1])p.with(s*5.4,0,2.9,0,()=>{
        p.cyl(0,-.05,0,1.8,.2,0x6b5a42,1.8,18,'grass')
        for(let i=0;i<16;i++){const a=i*PI/8;p.box(Math.sin(a)*1.85,-.05,Math.cos(a)*1.85,.76,.34,.16,0xa1563f,'brick',a)}
        p.fine(()=>{for(let i=0;i<9;i++){const a=i*2.4,r=.35+i*.13;p.ball(Math.sin(a)*r,.1,Math.cos(a)*r,.34,.3+.05*(i%3),.34,[0x3f6b3a,0x5b7d3c,0x8d3f3a][i%3])}})
        p.block?.(0,0,3.3,3.3)
      })
    })
  },

  // Computer Science with genetic engineering and microbiology: white, in
  // steps, wide dark windows in pairs between broad upright slabs, grooved
  // bands over the ground floor and round the top. The photographs show it
  // with five, with six and, in 2024, with about as many floors as the map.
  terraces(p,b,{walls,style,rooftop,entrance,storey}){
    const white=0xebe8e0,line=0xd3cfc3
    const st={...style({f:'tile',i:b.i},0),wall:white,band:white,trim:line,parapet:white,tex:'plaster',plinth:0x8f8c85}
    walls(p,b,st,(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,m=(x0+x1)/2,top=to*storey
      for(const y of [storey-.32,top+.34])for(let k=0;k<4;k++)q.box(m,y+k*.14,.02+k*.05,l+.1+k*.1,.1,.3+k*.1,k%2?line:white,'plaster')
      if(l<2.9){q.box(m,0,-.15,l,top,.3,white,'plaster');return}
      const n=max(1,round(l/5.4)),w=l/n,slab=min(1.15,w*.24)
      q.box(m,0,-.25,l-.1,top,.1,glass,'darkglass')
      for(let k=0;k<=to;k++){const a=k?k*storey-.85:0,c=k<to?k*storey+1.1:top;q.box(m,a,-.17,l-.16,c-a,.28,white,'plaster')}
      for(let i=0;i<=n;i++){const u=i&&i<n?slab:slab*.6;q.box(i?i<n?x0+i*w:x1-u/2:x0+u/2,0,.05,u,top,.5,white,'plaster')}
      for(let i=0;i<n;i++)q.box(x0+(i+.5)*w,0,-.14,.17,top,.26,white,'plaster')
      q.fine(()=>{
        for(let k=0;k<to;k++)for(let i=0;i<2*n;i++){
          const x=x0+(i+.5)*w/2,c=(i*7+k*5)%8,z=w/2-slab/2-.1
          q.box(x+(i%2?-1:1)*slab*.2,k*storey+1.1,-.18,.05,1.45,.05,0x3b3f3f,'metal')
          // Three grooves lead into the windows of the lower floors.
          if(k<4)for(let j=0;j<3;j++)q.box(x+(i%2?-1:1)*slab*.2,(k+1)*storey-.8+j*.11,.02+j*.035,z+j*.08,.06,.12,line,'plaster')
          if(c<3)q.box(x,k*storey+.42,.2,.8,.56,.34,0xd8d8d2,'metal')
        }
      })
    })
    rooftop(p,b,st,1);entrance(p,b,st,1)
  },

  // Department of Geology: dark red brick, eaves on wooden brackets at every
  // floor, single windows with ochre frames and a small awning, a porch of
  // three arches, one floor more over the southern end. The photograph of
  // 2020 shows the western front of the east arm. Nothing is known of the
  // north arm but its outline and five storeys, so it stays plain.
  geology(p,b,{walls,grid,style,rooftop}){
    const brick=0x8f4535,wood=0x4f2a20,frame=0xaa6a44,tin=0xc9b9a0,tile=0xa65a40,high=3.9
    const north=[[98.3,3657.2],[142.4,3660.4],[142,3676.6],[127,3676.2],[97.7,3675.4]]
    const low=[[142,3676.6],[141.1,3709.2],[127.9,3709],[127,3676.2]],end=[[141.1,3709.2],[140.8,3722.8],[128.2,3722.6],[127.9,3709]]
    const plain={...style({f:'brick',i:b.i},0),wall:0xa9563f,band:0xa9563f}
    walls(p,{...b,r:[north],l:5,p:[]},plain,grid);rooftop(p,{...b,r:[north],l:5},plain,1)
    const st={...plain,wall:brick,band:brick,parapet:brick,trim:tile,plinth:0x6b382b,tall:high}
    const front=(q,s,x0,x1,from,to,e)=>{
      const l=x1-x0,top=to*high,west=e.nx<-.9,at=z=>along({x:e.x,z},e),porch=west&&to<3?at(3694.3):null
      const wall=(a,c)=>q.box((a+c)/2,0,-.15,c-a,top,.3,brick,'brick')
      if(porch===null)wall(x0,x1);else{wall(x0,porch-2.7);wall(porch+2.7,x1)}
      for(let k=1;k<=to;k++){
        q.box(0,k*high-.04,.2,l+.3,.09,.66,0x6f5b4b,'plaster')
        q.fine(()=>{for(let i=0,n=round(l/.62);i<=n;i++)q.box(x0+i*l/n,k*high-.3,.17,.07,.27,.4,wood,'wood')})
      }
      q.box(0,top+.93,-.05,l+.16,.13,.5,tile,'tile')
      const door=west&&to>2?at(3711.5):null
      const windows=west?to>2?[3711.5,3714.8,3717.5,3720.3].map(at):[3678.9,3681.6,3684.3,3687,3689.7,3699.6,3702.2,3704.8,3707.4].map(at)
        :l>5?Array.from({length:round((l-1)/2.7)},(_,i,n=round((l-1)/2.7))=>x0+(i+.5)*l/n):[]
      for(let k=0;k<to;k++)for(const x of windows){
        const y=k*high+(k?1.05:1.2)
        if(!k&&x===door)continue
        q.box(x,y,.01,1.06,1.42,.06,0x272321,'darkglass');q.box(x,y-.13,.06,1.42,.13,.2,frame,'plaster')
        q.beam(x,y+1.66,.02,x,y+1.44,.52,.05,tin,'metal',1.62)
        q.fine(()=>{for(const u of [-1,1])q.box(x+u*.6,y,.04,.13,1.5,.12,frame,'plaster');for(let j=0;j<3;j++)q.box(x-.3+j*.3,y,.05,.03,1.42,.03,0x4a3a30,'metal')})
      }
      if(door!==null){
        q.box(door,.5,.02,1.2,2.5,.1,0x1f1a18,'plain');q.beam(door,3.3,.02,door,3.08,.55,.05,tin,'metal',1.8)
        for(let i=0;i<3;i++)q.box(door,-.05,.95-i*.3,2,.22+i*.17,.32,0xb79a8c,'stone')
      }
      if(porch===null)return
      // Three arches below, three with a lattice rail above, a verandah behind.
      q.box(porch,0,-2.4,5.4,top,.2,0x7d3d2f,'brick');for(const u of [-1,1])q.box(porch+u*2.8,0,-1.3,.2,top,2.3,brick,'brick')
      q.box(porch,-.05,-1.2,5.4,.5,2.4,0xa9917f,'stone');for(let k=1;k<=to;k++){q.box(porch,k*high-.25,-1.25,5.4,.25,2.3,0x9a8572,'plaster');q.box(porch,k*high-.32,-.13,5.4,.34,.3,brick,'brick')}
      for(let k=0;k<to;k++)for(let i=-1;i<2;i++){
        const y=k*high+(k?0:.4),w=i?1.7:2
        q.bay('round',porch+i*1.85,y,-.12,w,high-(k?.3:.7),.36,brick,'brick')
        for(const u of [-1,1])q.box(porch+i*1.85+u*w*.42,y+1.55,.08,.3,.12,.14,frame,'plaster')
        if(k)q.box(porch+i*1.85,y,-.12,w,.85,.2,0x9c5240,'brick')
        q.box(porch+i*1.85,y,-2.28,1.1,2.3,.08,i&&k?glass:0x2a1f1a,i&&k?'darkglass':'plain')
      }
      for(let i=0;i<3;i++)q.box(porch,-.05,.98-i*.3,3.1,.2+i*.14,.34,0xb79a8c,'stone')
      if(b.b)q.sign(porch,high-.85,.18,3.2,.5,b.b,0xefe6d0,0x5b2016)
    }
    walls(p,{...b,r:[low],l:2,p:[]},st,front);walls(p,{...b,r:[end],l:3,p:[]},st,front)
  },

  // Zoology: a white house of two storeys with a third one over its middle.
  // Pairs of columns on both sides of a deep opening mark the way in, and a
  // row of royal palms stands between it and the pond. Photograph over the
  // water, January 2015.
  zoology(p,b,{walls,grid,style,storey}){
    const white=0xe6e4da,two=2*storey,three=3*storey
    const st={...style({f:'plain',i:b.i},0),wall:white,band:white,trim:0xcdc9bb,parapet:white,plinth:0x9b968a,pier:1.35,shade:.3,sill:.95,head:.75}
    walls(p,{...b,l:2},st,(q,s,x0,x1,from,to)=>grid(q,s,x0,x1,from,to))
    if(!b.d)return
    p.with(b.d.x,0,b.d.z,atan2(b.d.nx,b.d.nz),()=>{
      // The top floor, flush with the front and as deep as the middle.
      const w=30,d=15
      p.box(0,two,-d/2-.1,w-.6,storey,d-.8,white,'plaster')
      for(const [x,z,yaw,l] of [[0,0,0,w],[0,-d,PI,w],[w/2,-d/2,PI/2,d],[-w/2,-d/2,-PI/2,d]])p.with(x,0,z,yaw,()=>{
        grid(p,st,-l/2,l/2,2,3);p.box(0,three,-.11,l,.8,.22,white,'plaster');p.box(0,three+.78,-.08,l+.12,.12,.4,st.trim,'plaster')
      })
      p.roof([[[-w/2,-d],[w/2,-d],[w/2,0],[-w/2,0]]],three+.02,'roof')
      p.box(0,two-.12,.12,45,.2,.5,st.trim,'plaster')
      p.box(4.6,three+.8,-.9,1.7,.9,1.4,0xc7a67a,'plaster')
      // Portico over two floors.
      const h=two-.1
      p.box(0,h,.6,9.6,.36,1.8,white,'plaster');p.box(0,-.05,.7,9.4,.32,2,0xb8b3a5,'stone')
      for(const [y,t] of [[.27,3.0],[storey+.3,2.6]])p.box(0,y,.08,5.2,t,.16,shadow,'darkglass')
      for(const s of [-1,1])for(const x of [3.05,3.95]){p.box(s*x,.27,1.2,.5,h-.25,.5,white,'plaster');p.block?.(s*x,1.2,.5,.5)}
      p.box(0,storey-.1,.5,5.7,.3,1.2,white,'plaster');p.box(0,storey+.2,1.02,5.6,.8,.1,0xd9d6ca,'plaster')
      if(b.b)p.sign(0,storey+.28,1.09,5,.62,b.b,'transparent',0x22395c)
      p.fine(()=>{for(let i=0;i<5;i++)p.box((i-2)*1.02,storey+1,.17,.08,2,.1,0xd9d6ca,'plaster');p.box(0,.27,.18,.1,2.7,.08,0x6a5a48,'wood')})
    })
  },

  // Gate of Bijoy Ekattor Hall, photograph of 2021: a red wall whose top falls
  // to both sides, yellow under the slopes, a wide opening, a small gable on
  // top. White posts and beams lead from it to both wings of the hall, as a
  // second photograph shows from inside.
  redgate(p,b){
    const q=b.p[0];if(!q)return
    const l=hypot(q.b[0]-q.a[0],q.b[1]-q.a[1]),red=0x9c2f2a,yellow=0xd9a23c,pale=0xe4e6e2,half=8.2,gap=q.w/2+.1,deep=2.4
    // Local +z points out of the court. The rest of the hall lies west.
    const out=q.a[0]>q.b[0]?1:-1,yaw=atan2((q.a[0]-q.b[0])*out,(q.a[1]-q.b[1])*out)
    const rise=x=>x<3.4?7.1:7.1-(x-3.4)*.66
    p.with((q.a[0]+q.b[0])/2,0,(q.a[1]+q.b[1])/2,yaw,()=>{
      // Two layers: red with yellow outside, white beams towards the court.
      for(const [z,skin] of [[deep/4,red],[-deep/4,pale]]){
        const d=deep/2,out=skin===red
        p.box(0,4.9,z,6.8,2.2,d,skin,'brick')
        for(const s of [-1,1]){
          p.box(s*(gap+(half-gap)/2),-.05,z,half-gap,3.45,d,skin,'brick');p.box(s*(gap+.3),3.3,z,.6,3.8,d,skin,'brick')
          p.beam(s*3.2,6.96,z,s*(half+.3),rise(half+.3)-.2,z,.4,skin,'plaster',d)
          p.box(s*(gap+2.7),1.25,z*2+(out?.02:-.02),2.3,1.25,.06,glass,'darkglass')
        }
      }
      for(const s of [-1,1]){
        for(let i=0;i<6;i++){const x=3.6+i*.72,h=rise(x+.4)-3.4;if(h>.1)p.box(s*x,3.38,.1,.74,h,deep-1,yellow,'plaster')}
        p.beam(s*2,7.08,0,0,8.85,0,.16,0x9cbfce,'plaster',deep-.2)
        p.fine(()=>{for(let i=0;i<8;i++)p.box(s*(gap-.06),.1,deep/2+.1+i*.28,.04,2.3,.05,0x2f3a36,'metal');for(const y of [.3,2.2])p.box(s*(gap-.06),y,deep/2+1.1,.04,.06,2.1,0x2f3a36,'metal')})
      }
      for(let k=0;k<6;k++)p.box(0,7.05+k*.29,.3,3.7*(1-k/6),.3,deep-1.4,yellow,'plaster')
      p.box(0,4.72,0,2*gap+.3,.24,deep+.1,yellow,'plaster')
      if(b.b){p.sign(0,5.9,deep/2+.03,5.6,.86,b.b,'transparent',0xf1efe8);p.sign(0,5.32,deep/2+.03,3.4,.42,'স্থাপিত ২০১৩ খ্রিস্টাব্দ','transparent',0xf1efe8)}
      // Open walks lead to the wings on both sides.
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const x=s*(half+1.6+i*3.3)
        for(const z of [-1.1,1.1])p.box(x,-.05,z,.34,3.3,.34,pale,'plaster')
        p.block?.(x,0,.34,2.5)
        p.box(x,3.2,0,.26,.3,3,pale,'plaster')
        if(i)for(const z of [-1.1,1.1])p.box(x-s*1.65,3.05,z,3.3,.26,.26,pale,'plaster')
      }
    })
  }
}

// Department of Law: three small gables with lattice in them on four round
// columns, steps to two barred doors. Photograph of 2022.
function lawPorch(q){
  const grey=0xc4c6ba,rose=0xcba898,stone=0xb3ab9b
  q.box(0,-.05,1.65,9.9,.2,3.3,stone,'stone');q.box(0,0,.04,7.3,3,.22,rose,'plaster')
  for(let i=0;i<4;i++){
    const x=(i-1.5)*3
    q.cyl(x,.1,2.75,.24,2.8,grey,.22,14,'plaster');q.block?.(x,2.75,.44,.44)
    q.box(x,2.86,1.5,.5,.6,2.95,grey,'plaster')
  }
  for(let i=-1;i<2;i++){
    q.box(i*3,3,2.76,3,.44,.2,grey,'plaster')
    for(let k=0;k<5;k++)q.box(i*3,3.43+k*.22,2.6,2.7*(1-k*.2),.22,.07,0x8b8074,'plaster')
    for(const u of [-1,1])q.beam(i*3+u*1.62,3.36,1.55,i*3,4.74,1.55,.15,grey,'plaster',3.2)
    q.box(i*2.3,i?.62:.75,.16,1.7,i?2.2:2.05,.06,0x26211f,'darkglass')
    if(i)for(let k=0;k<3;k++)q.box(i*2.3,-.05,.95-k*.28,1.9,.24+k*.17,.3,stone,'stone')
    q.fine(()=>{for(let k=0;k<8;k++)q.box(i*2.3-.75+k*.215,i?.62:.75,.21,.03,i?2.2:2.05,.03,0x4b4a48,'metal');q.box(i*2.3,1.7,.22,1.7,.05,.03,0x4b4a48,'metal')})
  }
  q.sign(0,3.05,2.88,2.8,.34,'DEPARTMENT OF LAW','transparent',0x2b2320)
}
