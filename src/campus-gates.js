// Gates in the campus walls. Where a gate was photographed it gets its own
// shape, everywhere else two posts and leaves that stand open. Shapes and
// lettering follow the pictures listed in docs/du-campus-inventory.md, sizes
// are estimated from the people in them.
//
// Local z points out to the street, x runs along the wall. A gate is
// {x,z,n,w,lane?,mapped?,style?,label?,sub?}.
const {abs,atan2,cos,min,PI,round,sin}=Math
const white=0xece9df,brick=0xa9553d,grey=0x9da0a0,cream=0xe6d9b8,steel=0x2f4a42,black=0x1d1f20
// Half of a gate stands left and right of the opening, this wide.
const wide={mughal:1.5,ruqayyah:.8,portal:1.75,chhatri:1.1,tomb:.3,basunia:.95,funnel:.9}
export const postOf=m=>m.style?wide[m.style]??.9:m.mapped||m.lane?.62:.4
// Half the width of a whole gate. The campus wall ends there, so that it does
// not run through lodges and wings.
const reach={mughal:4.6,ruqayyah:4.3,portal:1.75,gable:2.35,chhatri:1.1,tomb:.3,basunia:.95}
export const halfOf=m=>m.w/2+(m.style?reach[m.style]??.9:postOf(m))

// Two leaves pushed back along the lane. They open inwards, so that neither
// the lane nor the pavement outside is blocked.
function leaves(p,m,col,high=1.96,grid){
  for(const k of [-1,1]){
    const leaf=min(m.w/2-.15,2.6)
    p.with(k*(m.w/2-.05),0,-.1,-k*1.42,()=>{
      const c=-k*leaf/2
      for(const y of [.08,high/2,high])p.box(c,y,0,leaf,.06,.05,col,'metal')
      for(const e of [0,-k*leaf])p.box(e,.06,0,.06,high,.06,col,'metal')
      p.fine(()=>{
        const n=round(leaf/.15);for(let i=1;i<n;i++)p.box(-k*i*leaf/n,.1,0,.022,high-.06,.022,col,'metal')
        if(grid)for(const y of [high*.25,high*.75])p.box(c,y,0,leaf,.035,.04,col,'metal')
      })
    })
  }
}
const both=(p,y,z,w,h,label,bg,fg)=>{p.sign(0,y,z,w,h,label,bg,fg);p.sign(0,y,-z,w,h,label,bg,fg,PI)}

function posts(p,m,col,tex,tall){
  const s=postOf(m),x=m.w/2+s/2
  for(const k of [-1,1]){p.box(k*x,-.06,0,s,tall+.06,s,col,tex);p.box(k*x,tall,0,s+.16,.12,s+.16,0xdcd5c4,'stone')}
  return {s,x,over:2*x+s}
}
// A small dome on eight sides, as on the gates and towers of SM Hall.
function lantern(p,x,y,z,r,col,top){
  p.cyl(x,y,z,r,r*.9,col,r,8,'plaster');p.cyl(x,y+r*.9,z,r*1.34,r*.2,col,r*1.34,8,'plaster')
  p.fine(()=>{for(let i=0;i<8;i++){const a=(i+.5)*PI/4;p.box(x+sin(a)*r*.94,y+r*.3,z+cos(a)*r*.94,r*.32,r*.36,.05,0x55585a,'plain',a)}})
  p.cyl(x,y+r*1.1,z,r*.92,r*.3,top,r*.86,12,'plaster');p.ball(x,y+r*.86,z,r*.86,r*.68,r*.86,top,'plaster')
  p.cyl(x,y+r*2.2,z,r*.07,r*.4,top,r*.02,6,'plaster')
}

const shapes={
  // Salimullah Muslim Hall: grey plaster, two eight-sided towers, a cream
  // pointed arch, a bracket cornice, wings with barred pointed windows.
  mughal(p,m){
    const h=5.5,half=m.w/2,x=half+.75
    for(const k of [-1,1]){
      p.cyl(k*x,-.06,0,.98,h,grey,.92,8,'plaster');p.cyl(k*x,-.06,0,1.08,.7,0x86898a,1.04,8,'plaster')
      p.cyl(k*x,h-.12,0,1.45,.2,grey,1.45,8,'plaster');p.cyl(k*x,h+.08,0,1.38,.08,0x77756f,1.38,8,'stone')
      lantern(p,k*x,h+.16,0,.72,grey,0xa89a83)
      p.fine(()=>{for(let i=0;i<8;i++){const a=i*PI/4;p.box(k*x+sin(a)*1.12,h-.56,cos(a)*1.12,.13,.46,.34,grey,'plaster',a)}})
      // Wing with a window, then a small end tower.
      const u=half+2.75
      p.box(k*u,-.06,0,2.6,3.36,.46,grey,'plaster');p.box(k*u,3.3,0,2.9,.16,.86,grey,'plaster');p.box(k*u,3.46,0,2.7,.1,.7,0x77756f,'stone')
      for(const s of [-1,1]){p.box(k*u,.75,s*.24,1.75,2.2,.04,cream,'plaster');p.bay('pointed',k*u,.95,s*.27,1.6,1.8,.05,cream,'plaster');p.box(k*u,.98,s*.265,1.02,1.45,.02,0x4d5a50,'darkglass')}
      p.fine(()=>{
        for(let i=0;i<6;i++)p.box(k*u-.42+i*.168,.98,.31,.025,1.35,.025,black,'metal')
        for(let i=0;i<5;i++)p.box(k*u-1+i*.5,2.98,.36,.12,.32,.3,grey,'plaster')
      })
      p.cyl(k*(half+4.3),-.06,0,.42,3.8,grey,.4,8,'plaster');lantern(p,k*(half+4.3),3.74,0,.36,grey,0x8d8878)
      p.block?.(k*(half+3),0,3.1,.7)
    }
    // The gateway is a small room: an arch in front and one behind.
    for(const s of [-1,1]){
      p.bay('pointed',0,0,s*.55,m.w*1.5,4.75,.3,cream,'plaster')
      p.box(0,4.55,s*.6,m.w+1.2,.95,.36,grey,'plaster')
    }
    p.box(0,4.7,0,m.w+1.1,.16,1.2,cream,'plaster');p.box(0,h-.1,0,m.w+2.2,.18,2.3,grey,'plaster');p.box(0,h+.08,0,m.w+2.1,.09,2.1,0x77756f,'stone')
    p.fine(()=>{for(const s of [-1,1])for(let i=0;i<9;i++)p.box((i-4)*(m.w+.6)/9,h-.4,s*.9,.13,.32,.34,grey,'plaster')})
    both(p,4.62,.8,min(3.9,m.w),.44,m.label,'transparent',0x4a3415);if(m.sub)both(p,4.22,.79,1.9,.27,m.sub,'transparent',0x6b5220)
    p.sign(half+2.75,.32,.25,1.3,.44,'সলিমুল্লাহ মুসলিম হল\nএস এম হল · ১৯২১',0xf2f1ea,0x24272a);p.sign(-half-2.75,.32,.25,1.3,.44,'Salimullah Muslim Hall\nS.M. HALL · 1921',0xf2f1ea,0x24272a)
    leaves(p,m,black,2.3,true)
  },
  // Ruqayyah Hall: a white barrel over the drive, a band of brick tiles with
  // the name, a lodge under its own small barrel on either side.
  ruqayyah(p,m){
    const half=m.w/2,tile=0xc06a48
    const barrel=(x,y,r,rise,z,depth,thick,n,col=white)=>{
      for(let i=0;i<n;i++){
        const a=PI*(i+.5)/n,l=PI*r/n*1.06
        p.with(x-cos(a)*r,y+sin(a)*rise,z,0,()=>p.beam(-sin(a)*l/2,-cos(a)*l/2*rise/r,0,sin(a)*l/2,cos(a)*l/2*rise/r,0,thick,col,'plaster',depth))
      }
    }
    for(const k of [-1,1]){
      p.box(k*(half+.4),-.06,.1,.8,4.4,.8,tile,'brick')
      const u=k*(half+2.5)
      p.box(u,-.06,-.6,3.4,1.3,2.8,tile,'brick');p.box(u,1.24,-.6,3.4,1.9,2.8,white,'plaster')
      for(const y of [.55,.95])p.box(u,y,.81,3.4,.1,.04,white,'plaster')
      for(const s of [-1,1])p.box(u+s*.75,1.75,.8,1.1,.7,.06,0x35464c,'darkglass')
      p.box(k*(half+4),-.06,.95,.62,3.1,.62,tile,'brick');p.box(u,3.02,.1,4.3,.2,2.9,white,'plaster')
      p.with(u,3.12,.1,0,()=>{for(let i=0;i<8;i++){const a=PI*(i+.5)/8;p.with(-cos(a)*1.55,sin(a)*.85,0,0,()=>p.beam(-.33*sin(a),-.2*cos(a),0,.33*sin(a),.2*cos(a),0,.2,white,'plaster',2.9))};for(let i=0;i<5;i++)p.box((i-2)*.62,0,1.3,.64,.82-.17*abs(i-2)*abs(i-2)*.5,.12,white,'plaster')})
      p.fine(()=>{for(let i=0;i<14;i++)p.box(u-1.35+i*.21,.1,1.5,.035,1.15,.035,0xe0c65a,'metal');p.box(u,1.2,1.5,3,.05,.05,0xe0c65a,'metal')})
      p.block?.(u,-.2,4.4,3.6)
      p.box(k*(half+3.6),4.3,-.2,3,.55,3.4,white,'plaster')
    }
    barrel(0,4.3,half+2.6,4.1,-.2,3.4,.5,18)
    // The band of tiles between the two arches, with cut letters.
    for(const s of [-1,1])for(let i=0;i<17;i++){const a=PI*(i+.5)/17,r=half+1.55;p.with(-cos(a)*r,4.35+sin(a)*3.05,-.2+s*1.45,0,()=>p.beam(-sin(a)*.42,-cos(a)*.34,0,sin(a)*.42,cos(a)*.34,0,1.7,tile,'brick',.16))}
    barrel(0,4.3,half+.55,2.15,-.2,3.1,.22,14)
    both(p,6.75,1.36,4.2,.95,m.label,'transparent',0xfbf6ea)
    leaves(p,m,0x7f9494,2.4)
  },
  // Jagannath Hall, north gate: two weathered door frames filled with dark
  // pebbles, one with the name plate, one with a small iron door.
  portal(p,m){
    const x=m.w/2+.875
    p.old(()=>{for(const k of [-1,1]){
      for(const s of [-1,1])p.box(k*x+s*.74,-.06,0,.26,2.86,.56,0xd9d6c9,'plaster')
      p.box(k*x,2.72,0,1.74,.22,.56,0xd9d6c9,'plaster');p.box(k*x,-.06,0,1.3,2.8,.3,0x4c4b49,'stone')
      for(const s of [-1,1])p.box(k*x+s*.5,-.06,0,.14,2.4,.44,0xd9d6c9,'plaster')
      p.box(k*x,2.3,0,1.14,.14,.44,0xd9d6c9,'plaster')
      if(k>0)p.box(k*x,.05,0,.82,2.1,.36,0x59605f,'metal')
    }})
    for(const s of [1,-1])p.sign(-x,1.42,s*.17,.78,.42,m.label,0xf2f1ea,0x24272a,s<0?PI:0)
    leaves(p,m,0xdedcd2,2.2,true)
  },
  // Jagannath Hall, south gate: red posts in white frames, a low white gable
  // with red edges and the name in blue letters.
  gable(p,m){
    const s=postOf(m),x=m.w/2+s/2,over=2*x+s,red=0xa8362a,blue=0x2b5aa3,n=8
    for(const k of [-1,1]){
      p.box(k*x,-.06,0,s-.16,3.7,.6,red,'plaster')
      for(const q of [-1,1])p.box(k*x+q*(s/2-.08),-.06,0,.16,3.7,.72,white,'plaster')
      for(const y of [.02,1.75])p.box(k*x,y,0,s,.13,.72,white,'plaster')
      // A narrow door for people on foot stands beside each post.
      p.box(k*(x+1.35),-.06,0,.2,2.75,.4,white,'plaster');p.box(k*(x+.9),2.55,0,1.1,.2,.4,red,'plaster')
      p.box(k*(x+.88),.05,0,.86,2.3,.06,0xdedcd2,'metal');p.block?.(k*(x+.95),0,1.1,.4)
    }
    p.box(0,3.6,0,over+.5,.82,.5,white,'plaster')
    for(let i=0;i<n;i++)p.box(0,4.4+i*.15,0,(over+.5)*(1-(i+.5)/(n+.5)),.155,.5,white,'plaster')
    for(const k of [-1,1])p.beam(k*(over/2+.5),4.34,0,0,4.5+n*.15,0,.15,red,'plaster',.8)
    p.box(0,3.48,0,over+.5,.14,.62,red,'plaster')
    both(p,4.02,.27,min(over-.5,4.4),.72,m.label,'transparent',blue);if(m.sub)both(p,3.68,.27,2.2,.3,m.sub,'transparent',blue)
    leaves(p,m,0xdedcd2,2.2,true)
  },
  // Gurdwara Nanak Shahi: a round arch, a small pavilion on either post.
  chhatri(p,m){
    const {x}=posts(p,m,0xf4f2ea,'plaster',3.4)
    for(const k of [-1,1]){
      for(let i=0;i<4;i++){const a=(i+.5)*PI/2;p.cyl(k*x+sin(a)*.42,3.5,cos(a)*.42,.07,.95,0xf4f2ea,.07,8,'plaster')}
      p.cyl(k*x,4.42,0,.72,.12,0xf4f2ea,.72,12,'plaster');p.ball(k*x,4.4,0,.52,.46,.52,0xf4f2ea,'plaster');p.cyl(k*x,5.28,0,.05,.34,0xd9ae4d,.02,6,'metal')
    }
    p.bay('round',0,.4,0,m.w*1.42,3.5,.5,0xf4f2ea,'plaster');p.box(0,3.85,0,m.w+1.2,.62,.62,0xf4f2ea,'plaster');p.box(0,4.47,0,m.w+1.4,.12,.8,0xd9ae4d,'plaster')
    both(p,3.92,.33,min(m.w,4),.48,m.label,0xf4f2ea,0x1f4f7a);leaves(p,m,0x6f7d80)
  },
  // Way to Mohsin Hall and the Senate from Nilkhet Road: white posts under
  // small gables, and a few steps behind them a tall brick frame that carries
  // both names. The slabs of Basunia Toron stand beside it.
  basunia(p,m){
    const x=m.w/2+.475,red=0x7d3527,back=-5.2
    for(const k of [-1,1]){
      p.box(k*x,-.06,0,.95,2.5,.95,white,'plaster');for(let i=0;i<4;i++)p.box(k*x,2.4+i*.13,0,1.16*(1-i*.26),.15,1.16-i*.04,white,'plaster')
      p.box(k*x,2.02,0,.5,.2,.98,black,'plain')
      p.box(k*(x+.3),-.06,back,1.05,5.1,.9,red,'brick');p.box(k*(x+.3),5,back,1.2,.12,1.05,0x5d2a20,'plaster');p.block?.(k*(x+.3),back,1.05,.9)
    }
    p.box(0,4.5,back,2*x+1.6,.52,.5,red,'brick');p.box(0,3.1,back,2*x-.5,1.42,.14,0xe9eaea,'plaster')
    for(const s of [1,-1]){p.sign(0,4.53,back+s*.27,min(6,m.w),.48,m.label,'transparent',0x9ccbb4,s<0?PI:0);p.sign(0,3.4,back+s*.09,min(6,m.w-.4),.6,m.sub,'transparent',0xa8483f,s<0?PI:0)}
    leaves(p,m,0xc9cbc6,2.1,true)
  },
  // Way to Mokarram Bhaban and the science library: two round pillars that
  // open into wide discs, painted by students. Blue and white with birds on the
  // left, red and yellow with the flag and four words on the right.
  // Photograph of November 2024.
  funnel(p,m){
    const x=m.w/2+.45,red=0xc2342c,blue=0x2f82bd
    const pillar=(at,bands,rim)=>p.with(at,0,0,0,()=>{
      p.cyl(0,-.06,0,.46,.42,0x3c3e40,.46,18,'plaster')
      for(const [y,h,col] of bands)p.cyl(0,y,0,.42,h,col,.42,18,'plaster')
      p.cyl(0,2.62,0,.42,.42,rim,.88,18,'plaster');p.cyl(0,3.02,0,.9,.13,rim,.9,18,'plaster')
    })
    pillar(-x,[[.34,1.28,0xf0f0ea],[1.6,.5,0xa9d6ea],[2.08,.56,0x4fa3d1]],blue)
    pillar(x,[[.34,.86,0xe9c34a],[1.18,.72,0xe48b34],[1.88,.76,0xd5482f]],red)
    // A disc with the flag and its red sun faces the street, words stand above.
    p.with(x,0,0,-.25,()=>{
      p.box(0,1.02,.405,.56,.36,.03,0x1f6b45);p.beam(-.04,1.2,.42,-.04,1.2,.445,.1,0xc8352c,'plain',0,16);p.box(-.29,.6,.4,.025,.8,.03,0x4a3a2c,'wood')
      ;['সত্য','সাহস','সততা','শিক্ষা'].forEach((word,i)=>p.sign(0,2.26-i*.25,.4,.56,.27,word,'transparent',0xfbf6ea))
    })
    p.fine(()=>{for(const [a,y] of [[-.5,.75],[-.2,1],[.15,.86],[.4,1.16],[0,1.36],[.3,1.56]])for(const s of [-1,1])p.with(-x+sin(a)*.42,y,cos(a)*.42,a,()=>p.beam(0,0,.01,s*.1,.05,.02,.02,0x26282a,'plain',.03))})
    leaves(p,m,0xe4e5df,2,true)
  },
  // Tomb of Kazi Nazrul Islam: a plain white wall with a black plate beside a
  // gate of black bars. The three lines are the ones on the real plate.
  tomb(p,m){
    const x=m.w/2+3.1
    p.old(()=>p.box(x,-.06,.02,5.6,2,.3,0xe9e8e0,'plaster'))
    for(const s of [1,-1]){
      p.box(x,.98,s*.17,4.9,.76,.03,0x17191b,'stone')
      p.sign(x,1.3,s*.19,4.7,.4,m.label,'transparent',0xe8e8e2,s<0?PI:0);p.sign(x,1.02,s*.19,4.7,.24,m.sub,'transparent',0xd8d8d2,s<0?PI:0)
    }
    for(const k of [-1,1])p.box(k*(m.w/2+.1),-.06,0,.2,2.3,.2,black,'metal')
    leaves(p,m,black,2.1);p.block?.(x,.02,5.6,.3)
  }
}

export function gate(p,m){
  p.with(m.x,0,m.z,atan2(m.n[0],m.n[1]),()=>{
    if(shapes[m.style])return shapes[m.style](p,m)
    const st=m.style,col=st?{white,ochre:0xd9ab54,blue:0xb8d3dc}[st]??brick:brick,tall=st?3.4:m.mapped||m.lane?2.7:2.15
    const {x,over}=posts(p,m,col,col===brick?'brick':'plaster',tall)
    leaves(p,m,st?0xd9dad4:steel)
    if(!st)return p.fine(()=>{for(const k of [-1,1]){p.cyl(k*x,tall+.12,0,.05,.16,0x2f3a37,.05,8,'metal');p.ball(k*x,tall+.26,0,.15,.16,.15,0xfff0cc,'light')}})
    p.box(0,tall-.2,0,over,.9,.36,st==='white'?white:col,'plaster');p.box(0,tall+.7,0,over+.2,.1,.56,0xdcd5c4,'stone')
    if(m.label)both(p,tall-.08,.2,min(over-.4,3.2+m.label.length*.09),.62,m.label,st==='blue'?0xe9f1f2:0xf4f1e6,st==='blue'?0x1d4f63:0x8c1f1c)
  })
}
