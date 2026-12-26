// Shop clothing is tailored to the same continuous torso function as each
// wearer's shirt. Keep the details in one skinned batch with the body.
import {cloth,leather,metal,khadi,PI,TAU,cos,sin,mix,smooth,shade} from './human-geometry.js'

const wardrobe={
  4:[0x22676c,0xf8d681],
  5:[0x1c2734,0xc6451e],
  6:[0xe7d6b5,0xa12628],
  7:[0xf0efe8,0x168891],
  8:[0x461f32,0xe6bf7c],
  9:[0x2c4256,0xdb502f],
  10:[0x393c40,0xbc7952],
  11:[0xf6bb5e,0x604284],
  12:[0xefe2bb,0xc79e61],
  13:[0x9a4742,0xf1d398]
}
export function dress(look){
  const colors=wardrobe[look.id]
  if(look.portrait&&colors){
    look.shirt=colors[0]
    look.scarf=colors[1]
    look.uniform=true
  }
  return look
}
const signs=[-1,1],gold=0xcda865,cream=0xefe0c5
export function uniform(b,look,body){
  const {id,shirt,scarf,w}=look
  const seam=(points,r,c)=>b.path(points,r,c,6,Math.max(9,points.length))
  const edge=(fn,r,c,n=18)=>seam(Array.from({length:n+1},(_,i)=>fn(i/n)),r,c)
  const button=(angle,y,col=gold,size=.0054)=>{
    b.kind=metal
    b.oval(...body(angle,y,.011),size,size,.004,col,8)
    b.kind=cloth
  }
  const pocket=(a,h,color)=>{
    b.kind=cloth
    const panel=(u,v)=>body(a+(u-.5)*.494,h+v*.088-.011*sin(u*PI)*(1-v),.0055)
    b.grid(8,7,(u,v)=>b.point(...panel(u,v),shade(color,.85+.19*sin(PI*u))))
    edge(t=>panel(t,.93),.0024,shade(color,1.2))
    edge(t=>panel(t,.86),.00076,shade(color,1.5))
  }
  const tab=(angle,height,color,ink,accent)=>{
    b.kind=cloth
    b.grid(7,3,(u,v)=>{
      const a=angle+(u-.5)*.384
      b.point(...body(a,height+v*.029,.013),v===0?accent:color)
    })
    for(let j=0;j<3;j++){
      edge(t=>body(angle-.123+t*(j===2?.176:.262),height+.009+j*.005,.014),j===2?.00091:.00137,ink)
    }
  }
  const tape=(points,width,colour,marks=false)=>{
    b.kind=cloth
    const line=(u,t)=>{
      const f=Math.min(points.length-1.00001,t*(points.length-1)),i=Math.floor(f)
      const [x,y,z]=points[i].map((el,j)=>mix(el,points[i+1][j],f-i))
      return [x+(u-.5)*width,y,z-.0019*sin(PI*u)]
    }
    b.grid(4,points.length-1,(u,v)=>b.point(...line(u,v),shade(colour,.83+.18*sin(PI*u))))
    if(marks)for(let j=0;j<57;j++){
      const t=.11+j*.01535
      b.tube(line(-.015,t),line(j%5===0?.72:.32,t),.00089,0x332517,4)
    }
  }
  const mandarin=(color,trim)=>{
    b.kind=cloth
    const move=b.fit,band=(a,t,r=0)=>look.wear?look.fit.stand(a,t,{out:r}):[sin(a)*(.085-.011*t+r),1.442+.046*t+.008*sin(a)**2,-.01-cos(a)*(.086-.016*t+r)]
    if(look.wear)b.fit=null
    b.grid(48,look.wear?4:7,(u,v)=>b.point(...band(.08+u*(TAU-.16),v),shade(color,.89+.1*v)))
    edge(t=>band(.08+t*(TAU-.16),1,.001),look.wear?.0014:.0021,trim,38)
    b.fit=move
    for(const s of signs)edge(t=>body(s*.073,1.451-t*.234,.006),.00158,trim)
    for(let i=0;i<4;i++)button(0,1.425-.059*i,trim)
  }
  const lapels=(color,trim)=>{
    for(const sign of signs){
      const lapel=(u,v)=>body(sign*(mix(.069,.409,v)+u*(.095+.512*v)),1.224+.233*v-.039*u,.011+sin(PI*v)*.008)
      b.grid(10,13,(u,v)=>b.point(...lapel(u,v),shade(color,.84+.293*u)))
      edge(t=>lapel(.994,t),.00189,trim)
    }
  }
  b.kind=cloth
  if(id!==12&&id!==6&&id!==10){
    // Bridge shoulder cloth to the neck with a sewn, rounded edge.
    const collar=(u,t)=>{
      const a=TAU*u
      if(look.wear)return look.fit.stand(a,t,{top:1.466,gap:.0100})
      const bottom=body(a,1.438,.002)
      const top=[.069*w*sin(a),1.469-.009*cos(a),-.012-.068*cos(a)]
      return bottom.map((v,i)=>mix(v,top[i],t))
    }
    const move=b.fit
    if(look.wear)b.fit=null
    b.grid(45,look.wear?3:5,(u,v)=>b.point(...collar(u,v),shade(shirt,.907+.064*cos(8*v))))
    edge(t=>collar(t,1),look.wear?.0017:.0025,shade(shirt,.83),40)
    b.fit=move
  }
  if(id===12){
    mandarin(shirt,gold)
    for(const s of signs){
      for(let j=0;j<15;j++){
        const y=1.221+j*.015
        edge(t=>body(s*(.109+.023*sin(t*TAU)),y+.014*t,.005),.00143,gold,8)
      }
    }
  }else if(id===9||id===6){
    const mechanic=id===9
    const denim=mechanic?0x202a31:0x862b24
    if(!mechanic)mandarin(shirt,0x923123)
    const at=(u,t)=>body((u-.5)*(1.24+.91*(1-t)**3),.91+t*.431,.012)
    b.grid(26,20,(u,t)=>b.point(...at(u,t),shade(denim,.88+.078*cos(u*41)+.068*sin(t*16))))
    for(const side of signs){
      if(mechanic){
        tape([[side*.135,1.449,.012],[side*.124,1.442,-.061],[side*.109,1.399,-.128],
          [side*.106,1.35,-.16],[side*.102,1.302,-.186]],.04,denim)
      }else{
        b.grid(8,20,(u,t)=>{
          const angle=.466+.093*t+1.72*t**6+(u-.5)*(.206+.13*t*t)
          b.point(...body(side*angle,1.308+.145*t-.036*t**18,.006+.009*(1-t)**3),shade(denim,.927+.064*sin(PI*u)))
        })
      }
      button(side*.467,1.315,0xb78357,.008)
    }
    edge(t=>at(t,.99),.0033,mechanic?0x747c81:0xc8a678)
    edge(t=>at(t,.958),.00126,cream)
    if(mechanic){
      tab(-.256,1.252,0xd64922,cream,gold)
      for(let j=0;j<3;j++){
        const [x,y,z]=body(.224+.06*j,1.212,.017)
        b.tube([x,y,z-.006],[x-.004*j,y+.059,z-.004],.0046,[0xd39f34,0xb6c0c5,0xa34328][j],6)
      }
      edge(t=>body(.086+t*.401,1.235,.026),.0081,denim)
    }else{
      b.kind=khadi
      b.grid(8,5,(u,v)=>b.point(...body((u-.5)*.79,1.178+.098*v,.016),0xffefcc,.2+.7*u,v))
      b.kind=cloth
      for(let j=0;j<3;j++)edge(t=>body((t-.5)*(.53-.06*j),1.207+.018*j,.021),.0043,denim)
    }
  }else if(id===10){
    // A salon tunic with a piped diagonal closure. Scissors and comb
    // are part of the pocket so they stay with the chest on a reach.
    mandarin(0x2a3039,scarf)
    for(const d of [0,.046])edge(t=>body(-.084-.62*(1-(1-t)**4)-d,1.415-.471*t,.006),d?.0012:.0027,d?scarf:0x13171e,32)
    for(let j=0;j<5;j++){
      const t=j*.178+.099
      button(-.084-.62*(1-(1-t)**4),1.415-.471*t,0xc58e58,.0043)
    }
    const [x,y,z]=body(.441,1.265,.012)
    b.kind=metal
    for(const s of signs){
      b.tube([x+s*.01,y-.014,z],[x-s*.014,y+.048,z],.0029,0xb3b5b3,7)
      edge(t=>[x-s*.017+.0096*sin(TAU*t),y+.055+.012*cos(TAU*t),z],.00255,0xc5c6bc)
    }
    b.box(x+.031,y+.027,z+.005,.006,.067,.004,0xd3ac75)
    for(let j=0;j<13;j++)b.box(x+.041,y+.006+j*.004,z+.005,.018,.002,.003,0xe4bb81)
    pocket(.526,1.185,0x181d23)
    edge(t=>body(.28+.492*t,1.267,.017),.0023,scarf)
    for(const sign of signs)edge(t=>body(sign*.8,1.042+.015*sin(t*PI)+.06*t,.009),.0025,scarf)
  }else if(id===13){
    lapels(shirt,0xb96850)
    pocket(.568,1.18,shirt)
    b.kind=metal
    const [x,y,z]=body(.465,1.253,.012)
    b.tube([x,y-.009,z],[x,y+.037,z],.004,0x304359,8)
    b.tube([x,y+.017,z],[x,y+.024,z],.00461,gold,8)
    for(let i=0;i<5;i++)button(0,1.385-i*.067,0xe7cda4)
  }else if(id===7){
    lapels(shirt,0xd5d4cd)
    b.grid(10,9,(u,v)=>b.point(...body((u-.5)*.634*v,1.248+.208*v,.008),0x197e80))
    pocket(.55,1.157,0xdddcd8)
    for(const [width,height] of [[.101,.047],[.257,.015]]){
      b.grid(7,4,(u,v)=>b.point(...body(.717+(u-.5)*width,1.285+(v-.5)*height,.011),0x188659))
    }
    for(let i=0;i<3;i++)button(0,1.226-i*.068,0xbdc3c1)
  }else if(id===8){
    lapels(shirt,0xaa875b)
    b.kind=khadi
    for(const sign of signs){
      tape([[sign*.06,1.474,-.061],[sign*.086,1.437,-.094],[sign*.063,1.392,-.142],[0,1.34,-.169]],.042,scarf)
    }
    b.oval(.002,1.347,-.173,.023,.02,.019,scarf,12)
    for(const sign of signs)tape([[0,1.341,-.17],[.038*sign,1.299,-.181],[.034*sign,1.24+sign*.016,-.189]],.039,scarf)
    b.kind=metal
    tab(.671,1.256,gold,0x684c32,cream)
    for(let i=0;i<3;i++)button(0,1.227-.077*i)
  }else if(id===5){
    for(const s of signs){
      edge(t=>body(s*(1.006-t*.33),1.401-t*.363,.007),.013,scarf)
      edge(t=>body(s*(1.104-t*.33),1.401-t*.363,.007),.0021,cream)
      seam([[s*.072,1.457,-.089],[s*.058,1.393,-.15],[s*.041,1.301,-.189],[0,1.199,-.178]],.0047,0x080a10)
    }
    b.kind=metal
    b.tube([-.013,1.186,-.178],[.014,1.186,-.178],.014,0xc2c4c5,12,.014,true)
    b.box(0,1.169,-.179,.026,.031,.015,0xa8aeaf)
  }else if(id===11||id===4){
    const tailoring=id===11
    b.kind=khadi
    const stole=(u,v)=>{
      const a=(u-.5)*PI,f=cos(a),s=sin(a)
      const folds=.007*sin(31*v+3*s)+.004*sin(19*v-4*s)
      return [s*(.091+.059*v+folds),1.47-.069*f-.069*v+.005*sin(PI*v),
        -.039-f*(.124+.026*v+folds)]
    }
    b.grid(56,15,(u,v)=>b.point(...stole(u,v),shade(scarf,.912+.11*sin(v*30+4*u)),u*2.2,v))
    b.kind=cloth
    for(const v of [.019,.954])edge(u=>stole(u,v),.0027,tailoring?gold:0xdca23a,40)
    for(const sign of signs){
      const t=tailoring?.115:.068
      tape([[sign*.088,1.443,.017],[sign*.109,1.447,-.11],[sign*.142,1.37,-.18],
        [sign*t,1.282,-.193],[sign*t*.8,1.233,-.179],[sign*(tailoring?t:0),1.113,-.165],
        [sign*(tailoring?t:0),tailoring?.948:1.094,-.152]],tailoring?.03:.011,tailoring?0xf2be4d:0x253949,tailoring)
    }
    if(id===4){
      b.box(0,1.085,-.167,.082,.1,.004,0xededdd)
      b.box(0,1.118,-.17,.076,.015,.004,0x2f6385)
      b.box(-.016,1.085,-.17,.026,.032,.004,0x8b6652)
      for(let j=0;j<3;j++)b.box(.019,1.094-j*.008,-.17,.024,.003,.003,0x2a3949)
    }
  }
}

// The cap, peaked visor and baker's scarf follow head rotation instead of
// the chest, even when the character inclines towards the visitor.
export function headwear(b,id){
  b.kind=cloth
  if(id===9){
    const red=0x963224,navy=0x1e252d
    b.loft(0,0,-.019,[[1.666,.09,.117],[1.694,.096,.117],[1.72,.088,.104],[1.745,.057,.073],[1.751,.005,.005]],navy,44)
    b.loft(0,0,-.019,[[1.668,.091,.117],[1.678,.094,.12]],red,44)
    b.grid(24,7,(u,v)=>{
      const f=sin(u*PI),x=(u-.5)*.18
      b.point(x,1.664+.015*f-.008*v,-.063-.063*f-.076*f*v,v<.11?red:navy)
    })
    for(let k=0;k<3;k++){
      const x=k*.015-.018
      b.tube([x,1.687,-.137],[x+.011,1.709,-.135],.0044,k===2?red:cream,6)
    }
    b.oval(0,1.751,-.019,.009,.005,.009,navy,10)
  }else if(id===6){
    // Sumi tucks her hair under a woven scarf with a double gold selvedge.
    const drape=(u,t)=>{
      const a=u*TAU,s=sin(a),c=cos(a)
      const hem=1.677-.037*s*s-.092*smooth(.82,.38,c)-.115*smooth(.49,-.38,c)
      const y=mix(hem,1.752,t)
      const taper=Math.sqrt(Math.max(0,1-(Math.max(0,y-1.61)/.142)**2.8))
      const flare=smooth(1.607,1.44,y)
      const ripple=(.0031+.004*flare)*sin(14*a+5*t)+.0022*sin(8*a-7*t)
      return [s*(.096+ripple+.021*flare)*taper,y,-.015-c*(.115+ripple+.008*flare)*taper]
    }
    b.kind=khadi
    b.grid(96,30,(u,t)=>b.point(...drape(u,t),shade(0x932632,.873+.101*sin(14*TAU*u+5*t)),u*3,t*1.5))
    b.kind=cloth
    for(const t of [0,.039]){
      b.path(Array.from({length:97},(_,i)=>drape(i/96,t)),t?.00096:.0021,gold,6)
    }
  }else if(id===12){
    b.kind=khadi
    b.grid(48,12,(u,v)=>{
      const a=TAU*u
      b.point((.093-v*.004)*sin(a),1.696+v*.055,-.022+(.116-v*.003)*cos(a),0xf6eed6,u*4,v)
    })
    b.kind=cloth
    b.loft(0,0,-.022,[[1.704,.093,.116],[1.708,.094,.117]],gold,40)
  }
}
