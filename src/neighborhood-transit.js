export {kamalapur as station} from './airport-rail-kamalapur.js'
import {ink,green,red,white,cream,steel,lamp,sides,cab} from './neighborhood-kit.js'

// Original short-haul jet, drawn only beyond the observation gallery.
// Profile stations are [x, centre height, radius Y, radius Z]. Swept
// wings and the cockpit use the same local coordinates as the fuselage.
export function airliner(b){
  const dark=0x222c30,paint=0xf1f0e7,lower=0xbcbeb6,teal=0x096855
  const quad=(a,c,d,e,color)=>{b.tri(a,c,d,color);b.tri(a,d,e,color)}
  function nacelle(rows,z,color,metal=false){
    const n=b.distant?10:24
    const point=([x,y,h,w],i)=>[x,y+h*Math.sin(i*2*Math.PI/n),z+w*Math.cos(i*2*Math.PI/n)]
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
      const a=rows[j-1],c=rows[j]
      const shade=metal?color:i>n*.5?lower:color
      quad(point(a,i),point(c,i),point(c,i+1),point(a,i+1),shade)
    }
  }
  b.with(11,0,-36,0,()=>{
    nacelle([[-14.92,4.432,.103,.12],[-13,4.045,.696,.636],[-10.25,3.64,1.183,1.173],[-7.63,3.229,1.641,1.58],
      [8.94,3.229,1.641,1.58],[10,3.211,1.625,1.55],[11.74,3.12,1.45,1.432],[12.69,2.96,1.149,1.287],
      [13.81,2.866,.782,.896],[14.57,2.842,.402,.517],[14.89,2.841,.044,.061]],0,paint)
    for(const s of sides){
      const p=(x,y,z)=>[x,y,z*s]
      // Wings, flaps, winglets, stabilisers and a swept tail fin.
      const wing=(a,c,d,e,col)=>{
        quad(a,c,d,e,col)
        const down=([x,y,z])=>[x,y-.14,z]
        quad(down(a),down(c),down(d),down(e),lower)
        quad(a,down(a),down(c),c,0x737f85)
        quad(d,down(d),down(e),e,0xa6b2b5)
      }
      wing(p(3.19,2.605,1.34),p(-3.95,3.3,13.59),p(-5.45,3.28,13.57),p(-3.67,2.48,1.13),0xb2bfbd)
      wing(p(-9.77,4.31,.19),p(-13.33,4.8,5.09),p(-14.5,4.8,5.09),p(-13.86,4.31,.2),paint)
      quad(p(-3.95,3.3,13.57),p(-4.92,4.74,13.934),p(-5.48,4.68,13.944),p(-5.45,3.28,13.57),teal)
      quad(p(-8.04,4.39,.192),p(-12.48,9.67,.05),p(-14.42,9.67,.05),p(-13.83,4.4,.14),teal)
      b.tri(p(-10.261,5.24,.204),p(-12.64,8.94,.155),p(-12.45,6.08,.204),red)
      for(let i=0;i<8;i++){
        const z=5.52*s
        b.beam(1.836,1.39,z,1.839,1.39+.603*Math.sin(i*.785),z+.603*Math.cos(i*.785),.066,steel)
      }
      const z=s*5.52
      b.box(-.014,1.99,z,1.412,.935,.238,steel,'metal')
      nacelle([[-1.663,1.389,.52,.52],[-1.32,1.389,.78,.79],[1.58,1.389,.92,.92],[1.79,1.389,.842,.843]],z,paint)
      nacelle([[1.79,1.389,.842,.843],[1.846,1.389,.68,.68]],z,0x919899,true)
      b.ball(1.749,.701,z,.063,.689,.688,dark)
      b.ball(1.82,1.27,z,.26,.12,.12,0x888b87)
      b.box(.42,2.704,1.579*s,16.92,.148,.031,teal)
      b.box(.42,2.556,1.518*s,16.92,.048,.032,red)
      b.box(.17,2.786,1.569*s,16.49,.053,.044,teal)
      for(let i=0;i<19;i++){
        const x=-7.06+.848*i
        b.ball(x,3.258,1.547*s,.148,.204,.051,dark)
      }
      for(const x of [-6.91,9.47]){
        b.box(x,2.631,1.567*s,.81,1.219,.08,lower)
        b.box(x,2.681,1.633*s,.709,1.148,.043,paint)
        b.ball(x,3.38,1.651*s,.11,.14,.041,dark)
        b.box(x-.214,3.108,1.659*s,.16,.043,.047,red)
      }
      // Forward-facing cockpit panes wrap into a shallower side window.
      quad(p(11.31,3.86,1.341),p(12.331,3.77,1.232),p(12.802,3.332,1.177),p(11.31,3.373,1.491),dark)
      quad(p(12.402,3.807,1.132),p(12.893,4.014,.062),p(13.592,3.509,.049),p(12.868,3.359,1.11),dark)
      for(const x of [-1.439,10.81]){
        const t=s*(x<0?2.321:.237)
        b.beam(x,2.24,t,x,.49,t,.109,steel)
        b.beam(x+.644,1.99,t,x,.81,t,.069,steel)
        b.ball(x,.007,t,.493,.49,.216,dark)
        b.ball(x,.239,t+.129*s,.254,.259,.137,0xa3a7aa)
      }
    }
    b.sign(7.28,3.82,1.476,4.84,.54,'মেঘনা   /   MEGHNA',paint,teal)
    b.sign(-5.11,3.819,1.474,1.967,.242,'S2 • 1212',paint,dark)
  })
}

export function terminalCab(b,x,z,yaw,col){
  if(b.distant)return cab(b,x,z,yaw,col)
  const dark=0x17202a,chrome=0xb6c0bf
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,1.8,1.54,4.48)
    b.box(0,.242,0,1.733,.163,4.33,dark,'metal')
    b.box(0,.368,0,1.797,.409,4.402,col,'metal')
    const sections=[[-2.204,.76,.843],[-1.991,.819,.89],[-1.446,.84,.881],[-.892,1.436,.784],
      [.247,1.466,.754],[1.143,.849,.879],[1.723,.807,.865],[2.185,.743,.816]]
    for(let i=0;i<sections.length-1;i++){
      const point=(k,s)=>[s*sections[k][2],sections[k][1],sections[k][0]]
      const a=point(i,-1),c=point(i,1),d=point(i+1,1),e=point(i+1,-1)
      const tone=i===2||i===4?dark:col
      b.tri(a,c,d,tone);b.tri(a,d,e,tone)
      for(const s of sides){
        const u=point(i,s),v=point(i+1,s)
        const bottom=p=>[s*.887,.777,p[2]]
        const hue=i>=2&&i<=4?0x263946:col
        b.tri(u,v,bottom(u),hue);b.tri(v,bottom(u),bottom(v),hue)
        b.beam(...u,...v,.037,col)
      }
    }
    for(const s of sides){
      b.box(s*.89,.758,0,.023,.067,3.98,chrome,'metal')
      b.beam(.881*s,.811,-.328,.769*s,1.448,-.328,.046,dark)
      b.beam(.876*s,.794,-1.12,.794*s,1.309,-.954,.039,col)
      b.box(.941*s,.84,.912,.192,.091,.16,col,'metal')
      b.box(.569*s,.551,2.203,.53,.152,.047,white,'light')
      b.box(.559*s,.522,-2.203,.551,.158,.026,red)
      for(const dir of sides){
        b.box(.901*s,.672,.381*dir-.374,.03,.042,.226,chrome,'metal')
        b.ball(.848*s,.002,1.367*dir,.131,.34,.341,0x151617)
        b.ball(.956*s,.143,1.367*dir,.042,.195,.198,chrome)
        b.ball(.996*s,.199,1.367*dir,.015,.142,.141,steel)
      }
    }
    b.box(0,.381,2.211,.739,.241,.043,ink)
    b.box(0,.439,2.236,.511,.138,.021,green)
    b.sign(0,.451,2.25,.496,.121,'ঢাকা  •  ১২১২',green,white)
    b.box(0,1.469,-.375,.646,.192,.179,lamp,'light')
    b.sign(0,1.482,-.278,.597,.169,'T A X I',cream,ink)
  })
}
