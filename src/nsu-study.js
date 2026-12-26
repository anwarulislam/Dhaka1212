// Coordinates relative to each reading table. The top of PROTO_table is
// 0.762 m above its anchor. Keep the short ends and the chair backs clear.
const paper=0xfff2cd,blue=0x1e405e,ink=0x202932,steel=0xa9b3bd

function laptop({box}){
  box(0,0,0,.344,.018,.238,steel)
  box(0,.018,-.028,.31,.002,.13,ink)
  for(let i=0;i<4;i++)box(0,.02,-.075+i*.029,.291,.001,.004,0x677181)
  box(0,.018,.076,.107,.002,.061,0x828c98)
  box(0,.018,-.11,.342,.228,.014,ink)
  box(0,.033,-.102,.326,.199,.002,0x1b334b,'light')
  // An editor with an amber gutter and short lines of code.
  box(-.139,.042,-.1,.006,.182,.002,0xe9b850,'light')
  for(let i=0;i<6;i++){
    const w=[.113,.156,.072,.144,.099,.057][i]
    box(-.118+w/2+(i%3)*.012,.19-i*.022,-.1,w,.008,.002,i%3?0x72c6b1:paper,'light')
  }
}

function textbook({box,beam}){
  box(0,0,0,.397,.008,.277,blue)
  for(const side of [-1,1]){
    box(.096*side,.008,0,.186,.023,.263,paper)
    box(.094*side,.031,-.092,.15,.0015,.015,side===1?0x9e504a:blue)
    for(let i=0;i<4;i++)box(.094*side,.031,-.052+.032*i,i===3?.083:.15,.0015,.007,0x9b9487)
  }
  box(.06,.031,.096,.061,.002,.085,0xffde5d)
  beam(-.218,.005,-.078,-.248,.005,.063,.005,blue)
}

function notebook({box,beam},cover){
  box(0,0,0,.215,.029,.277,paper)
  box(0,.029,0,.221,.005,.28,cover)
  box(-.095,.034,0,.009,.002,.269,0x392b27)
  box(.012,.034,-.069,.11,.002,.044,paper)
  beam(-.052,.042,-.046,.023,.042,.087,.005,ink)
}

function badge({box,beam}){
  box(0,0,0,.059,.004,.093,paper)
  box(0,.004,-.035,.059,.002,.02,blue)
  box(0,.004,-.004,.025,.002,.033,0x8e644a)
  box(0,.004,.024,.046,.002,.007,ink)
  for(const s of [-1,1]){
    beam(0,.004,-.044,s*.051,.004,-.13,.004,blue)
    beam(s*.051,.004,-.13,.006,.004,-.216,.004,blue)
  }
}

function bottle({beam}){
  beam(0,0,0,0,.172,0,.034,0x77bbc6)
  beam(0,.067,0,0,.119,0,.035,blue)
  beam(0,.172,0,0,.201,0,.018,0x77bbc6)
  beam(0,.201,0,0,.218,0,.021,0xf0eede)
}

export function study(b,plan){
  function place(id,u,v,turn,draw,tint){
    const [x,y,z,yaw,k]=plan.props.table[id]
    const a=yaw+turn,c=Math.cos(a),s=Math.sin(a)
    const ox=x+k*(u*Math.cos(yaw)+v*Math.sin(yaw)),oz=z+k*(v*Math.cos(yaw)-u*Math.sin(yaw))
    const p=(dx,h,dz)=>[ox+k*(dx*c+dz*s),y+k*(.762+h),oz+k*(dz*c-dx*s)]
    draw({
      box:(x,y,z,w,h,d,color,finish='plain')=>b.box(...p(x,y,z),w*k,h*k,d*k,color,finish,a),
      beam:(x,y,z,u,v,w,r,color)=>b.beam(...p(x,y,z),...p(u,v,w),r*k,color)
    },tint)
  }
  place(11,.02,-.26,3.04,laptop)
  place(14,-.72,.25,.08,laptop)
  place(20,.74,.24,.24,laptop)
  for(const [id,u,z,a] of [[11,-.76,-.29,3.31],[13,-.05,-.3,3.22],[24,.62,.28,-.12],[0,.65,.25,.16]])
    place(id,u,z,a,textbook)
  for(const [id,u,z,a,color] of [[11,.68,.24,-.12,0xc45137],[10,.65,-.21,3.4,0xdbaa42],
      [23,.65,.2,.1,blue],[17,-.77,-.27,3.1,0x497e68],[8,.05,.26,-.2,0x932f3d],
      [3,-.71,.27,.12,blue],[28,.63,-.21,3.28,0xc66032]])
    place(id,u,z,a,notebook,color)
  place(11,-.262,-.28,2.75,badge)
  place(24,.24,.23,-.34,badge)
  place(11,.34,-.14,0,bottle)
  place(15,-.66,-.2,0,bottle)
  place(22,.07,.19,0,bottle)
  for(const [x,z,yaw] of [[65.4,8.85,-1.1],[74,11.8,1.7],[59.6,16.9,.2],[54,9.8,2.9]])
    b.person(x,z,yaw,plan.levels.upper)
}
