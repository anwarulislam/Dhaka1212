import {ink,green,red,white,brass,cream,tile,glass,steel,wood,lamp,brick,sides,paving,bench,shop,cab,portal} from './neighborhood-kit.js'

function desk(b,x,z,name,accent=green){
  b.with(x,0,z,0,()=>{
    b.solid(0,0,0,6,1.1,1.08,accent,'tile')
    b.box(0,1.1,0,6.14,.08,1.21,white,'stone')
    for(const s of [-1,0,1]){
      b.box(1.9*s,1.18,-.2,.7,.46,.08,steel,'darkglass')
      b.box(1.9*s,1.19,.39,.5,.08,.24,cream)
    }
    for(const s of sides)b.solid(s*2.98,0,0,.11,3.25,.83,steel,'metal')
    b.box(0,2.65,0,6.14,.7,.3,accent)
    b.sign(0,2.7,.166,6,.6,name,accent,white)
    b.person(1.8,-1.06,Math.PI)
  })
}

// Kamalapur's repeated concrete shells are curved in two directions.
// Each patch has a column at its crown and a curved perimeter fascia.
function shell(b,x,z,r){
  const n=b.distant?4:10
  const point=(i,j)=>{
    const u=i*2/n-1,v=j*2/n-1
    return [x+u*r,13.85-2.05*(u*u+v*v),z+v*r]
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=point(i,j),c=point(i+1,j+1)
    b.tri(a,point(i,j+1),c,white)
    b.tri(a,c,point(i+1,j),white)
    if(j===0||j===n-1){
      const v=j?j+1:0,p=point(i,v),q=point(i+1,v)
      b.beam(...p,...q,.162,cream)
    }
  }
  b.cyl(x,0,z,.31,10.68,white,.59)
  b.cyl(x,10.68,z,.59,2.94,white,1.84)
  b.block(x,0,z,.7,10,.7)
  b.cyl(x,4.68,z,.46,.12,lamp,.46,12,'light')
}
function express(b){
  b.moving('express',()=>{
    for(let i=-1;i<=1;i++)b.with(i*14,0,-31.6,0,()=>{
      b.box(0,.42,0,13.87,3.12,3.36,green,'metal')
      b.box(0,3.53,0,13.91,.24,3.49,white,'metal')
      b.box(0,1.18,0,13.88,.52,3.42,white)
      b.box(0,1.43,0,13.91,.29,3.43,red)
      b.box(0,.18,0,11.8,.4,2.9,ink,'metal')
      for(const s of sides){
        b.box(5.97*s,.82,1.72,1.15,2.46,.12,cream)
        b.box(5.97*s,2.1,1.79,.89,.78,.08,ink,'darkglass')
        b.box(s*4.7,.13,1.49,2.58,.56,.2,steel)
      }
      for(let k=-4;k<=4;k++){
        b.box(k*1.13,1.93,1.74,1.05,1.06,.07,steel,'metal')
        b.box(k*1.13,2,1.79,.96,.91,.07,0x325160,'darkglass')
        if(k%3)b.box(k*1.13,2.71,1.84,.82,.045,.04,lamp,'light')
      }
    })
  })
}
export function station(b,a){
  paving(b,a)
  b.box(0,-.058,2,103,.07,53,cream,'tile')
  for(let i=-2.5;i<3;i++)for(let j=-1.5;j<2;j++)shell(b,i*14,j*14,7)
  b.room(0,0,0,84,10,55,7,.53)
  for(const s of sides){
    b.solid(22*s,0,23,26,6,.68,brick,'brick')
    b.box(22*s,3,23.36,25,.62,.14,cream)
    for(let i=0;i<15;i++)b.box(s*(10+i*1.68),.34,23.4,.28,5.43,.55,0xcc8056,'brick')
    b.box(0,7.08,s*24,72,.33,4.82,tile,'stone')
    b.box(0,6.84,s*26.43,72,.56,.2,red)
    for(let i=0;i<4;i++){
      bench(b,s*(12+5*i),-13.2)
      bench(b,s*(12+5*i),-15,Math.PI)
      b.person(s*(12+5*i),-17.2,Math.PI)
    }
    shop(b,s*36,7,0,-s*Math.PI/2,'চা ও পানি',green)
    desk(b,s*13,11,s===1?'টিকিট  /  COX’S BAZAR':'তথ্য  /  INFORMATION',s===1?green:ink)
    b.person(s*14.7,13.92,.13)
    b.person(s*3,7.27,1.2)
    b.tree(s*39,33,8.5)
  }
  b.sign(0,5.52,26.58,12.8,1.23,'ঢাকা  /  DHAKA',red,white)
  b.box(0,5.44,26.46,13.03,1.39,.19,red)
  b.sign(0,3.94,22,12.1,1.06,'কমলাপুর রেলওয়ে স্টেশন',green,white)
  b.box(0,3.9,21.88,12.3,1.19,.19,green)
  b.sign(0,3.55,4,9.34,1.39,'প্ল্যাটফর্ম  ১     ↑\nCOX’S BAZAR   •   EVERY HOUR',ink,cream)
  b.box(0,3.48,3.92,9.52,1.54,.14,ink)
  for(const s of sides)b.box(4.25*s,5,4,.062,7,.062,steel)
  b.box(0,.018,-26.19,104,.01,.36,0xf2c33b,'tile')
  b.block(0,0,-33.22,105,4,11.68)
  b.box(0,.018,-31.6,104,.04,7.4,0x484440,'stone')
  for(const s of sides)b.box(0,.076,-31.6+s*.8,104,.09,.11,steel,'metal')
  for(let i=-50;i<=50;i++)b.box(i,.058,-31.6,.19,.055,2.89,wood,'wood')
  express(b)
}

// Original short-haul jet, drawn only beyond the observation gallery.
// Profile stations are [x, centre height, radius Y, radius Z]. Swept
// wings and the cockpit use the same local coordinates as the fuselage.
function airliner(b){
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

function arrivalHall(b){
  const tint=0x345767,alum=0xdadcd8
  // Repeated glazed upper bays between the sloping roof ribs, set above
  // the existing low arrivals canopy. The public curb is unchanged.
  for(let i=-6;i<=6;i++){
    const x=i*8.36
    b.box(x,8.86,4.52,8.39,3.32,13.149,tint,'glass')
    b.box(x,12.19,4.879,8.376,.326,14.672,alum,'metal')
    for(const u of [-2.686,0,2.686]){
      b.box(x+u,8.86,11.168,.085,3.327,.241,alum,'metal')
      b.box(x+u,6.338,9.86,.078,1.96,.116,steel,'metal')
    }
    b.beam(x,8.86,9.989,x-4.18,12.225,11.948,.149,alum)
    b.beam(x,8.86,9.989,x+4.18,12.225,11.948,.149,alum)
    b.box(x,12.123,12.229,8.34,.132,.051,lamp,'light')
    b.box(x,7.995,10.914,8.34,.259,.211,tealTrim(i),'metal')
    if(!b.distant){
      b.box(x,7.932,-5.1,.277,.368,30.18,alum,'metal')
      for(let q=-1;q<=1;q++){
        b.box(x+q*2.369,8.138,-5.1,.092,.091,29.78,0x7b8585,'metal')
        for(let j=0;j<4;j++)b.box(x+q*2.369,8.021,-16+7.11*j,.155,.089,3.668,lamp,'light')
      }
      b.box(x,4.28,-20.61,8.37,.116,.139,steel,'metal')
      b.box(x,7.69,-20.61,8.37,.115,.146,steel,'metal')
      b.box(x,1.364,-20.624,8.37,.139,.145,steel,'metal')
    }
  }
  function tealTrim(i){return Math.abs(i)>2?0x156f69:0x103b4c}
  b.sign(0,9.287,11.351,33.57,1.93,'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর',0x113b50,white)
  for(const s of sides){
    for(let i=0;i<6;i++){
      const x=s*(7.7+8.9*i)
      b.box(x,1.668,17.427,.898,.921,.125,tint)
      b.sign(x,1.724,17.495,.859,.763,'A'+(s<0?6-i:7+i),tint,white)
      b.box(x,3.71,17.393,.737,.082,.131,brass,'metal')
      b.box(x,3.836,17.378,.741,.113,.127,green)
    }
    b.box(s*38.561,6.17,18.77,15.334,1.87,.421,ink,'metal')
    b.sign(s*38.561,6.294,19.01,15.05,1.596,s<0?'←   গাড়ি পার্কিং   /   PARKING':'ট্যাক্সি   /   TAXI   →',ink,cream)
    b.box(s*8.55,4.23,.49,10.015,1.167,.127,tint)
    b.sign(s*8.55,4.35,.567,9.751,.912,s<0?'←  লাগেজ  /  BAGGAGE':'ঘরোয়া ফ্লাইট  /  DOMESTIC  →',tint,white)
    for(const x of [-4,4])b.box(s*8.55+x,5.36,.49,.056,2.9,.07,steel)
  }
  // A fictional flight display attached above the existing domestic desk.
  b.box(0,4.17,-11.97,10.259,2.819,.229,ink,'metal')
  b.sign(0,6.21,-11.837,9.984,.652,'ফ্লাইট   /   DEPARTURES',tint,white)
  for(const [i,name] of ['MG 212   COX’S BAZAR','MG 308   SYLHET','MG 417   JASHORE'].entries()){
    const y=5.506-i*.651
    b.sign(-1.387,y,-11.837,7.147,.553,name,ink,white)
    b.sign(3.653,y,-11.837,2.646,.553,['BOARDING','ON TIME','ON TIME'][i],ink,i?0x83ecba:0xffbe4a)
  }
  for(const x of [-4.879,4.879])b.box(x,6.97,-11.97,.068,1.31,.079,steel,'metal')
  if(b.distant)return
  // Concentric rubber slats and chrome lip on the baggage return.
  b.cyl(-17,.681,-11,2.712,.284,ink,2.712,24,'metal')
  b.cyl(-17,.966,-11,2.566,.088,tile,2.566,24,'tile')
  for(let i=0;i<56;i++){
    const t=i*Math.PI/28
    b.box(-17+3.555*Math.sin(t),.673,-11+3.555*Math.cos(t),.06,.024,1.619,ink,'metal',t)
  }
  b.sign(-17,1.977,-11,3.359,.625,'০১   /   BELT  01',ink,cream)
  for(const s of sides)b.box(-17+1.552*s,1.042,-11.06,.084,1.54,.091,steel)
}

export function airport(b,a){
  paving(b,a)
  const end=a.local&&a.road?a.local(a.road.x,a.road.z)[1]:86
  // Link the terminal to the nearest public street on the real road graph.
  // The OSM street subset deliberately omits the restricted airside roads.
  b.box(0,-.055,(end+29)/2,9,.045,end-29,0x454546,'stone')
  for(let j=36;j<end-4;j+=9)b.box(0,.008,j,.102,.015,4,white)
  for(const s of sides){
    for(let i=42;i<end-5;i+=27){
      b.box(s*4.36,0,i,.12,5.74,.12,steel,'metal')
      b.box(s*3.89,5.68,i,1.19,.09,.3,lamp,'light')
    }
    b.solid(s*29.5,0,9.6,50.4,8.7,.4,0x749ea7,'glass')
    b.solid(s*54.51,0,-6,.41,8.6,31.4,white,'tile')
    b.sign(s*19,5.66,10.03,18,1.31,s<0?'আন্তর্জাতিক আগমন':'ঢাকা • আগমন',ink,white)
    for(let i=0;i<6;i++){
      const x=s*(7.7+8.9*i)
      b.solid(x,0,17,.66,5.4,.77,tile,'stone')
      b.beam(x,4.07,17,x+2.36,5.71,17,.155,steel)
      b.beam(x,4.07,17,x-2.36,5.71,17,.155,steel)
      b.box(x,5.43,14,3.08,.19,.27,lamp,'light')
      b.box(x,0,9.89,.21,8.23,.18,white,'metal')
      b.box(x,.016,25,.12,.016,6.12,white)
      if(i<4)terminalCab(b,x+3*s,25.3,.03,i===0?0xf3ad38:i%2?white:steel)
      bench(b,x,-6.47)
      if(i%2===0)b.person(x,3.45,.08)
    }
    for(let j=0;j<16;j++)b.box((6+3*j)*s,0,-20.56,.106,8.17,.15,white)
  }
  b.room(0,0,-5.5,109,8.43,30,5,.47)
  b.solid(0,0,-20.69,109,1.21,.21,white)
  b.block(0,0,-20.69,109,8,.4)
  b.box(0,8.31,-5.5,111,.56,33.42,white)
  b.box(0,5.65,14,106,.39,10.52,white)
  b.box(0,5.57,19.3,106,.62,.17,green)
  b.sign(-6.76,6.36,16.74,13.54,1.54,'HAZRAT SHAHJALAL',ink,white)
  b.sign(6.8,6.36,16.74,13.54,1.54,'INTERNATIONAL AIRPORT',ink,white)
  b.box(0,6.22,16.59,27.58,1.86,.26,ink)
  for(const s of sides){
    terminalCab(b,s*7.8,22.8,-s*.46,0xeab441)
    b.person(5.82*s,20.55,-1.28*s)
    b.solid(6.11*s,0,19.24,.59,.78,.31,s>0?red:ink)
    b.box(6.11*s,.74,19.24,.06,.38,.06,steel,'metal')
    b.box(6.11*s,1.11,19.24,.34,.05,.07,steel,'metal')
  }
  b.box(0,4.39,9.63,8.5,3.98,.28,glass,'glass')
  portal(b,9.6,'ARRIVALS  /  আগমন')
  desk(b,0,-12,'কক্সবাজার  /  DOMESTIC FLIGHTS')
  desk(b,18,-12,'ট্যাক্সি  /  TAXI')
  b.cyl(-17,0,-11,4.4,.67,steel,4.4,24,'metal')
  b.block(-17,0,-11,8.8,.72,8.8)
  for(let i=0;i<5;i++){
    b.box(-17+Math.cos(1.26*i)*3.5,.69,-11+Math.sin(1.26*i)*3.5,.72,.53,.51,i%2?red:ink,'plain',i*1.26)
  }
  for(let i=0;i<4;i++)b.person(-10+i*1.15,-10+i*.75,.2)
  aircraftStand(b)
  arrivalHall(b)
  airliner(b)
}

// The observation glazing looks onto the apron. The stand and lights are
// scenery only, with all activity on the public side of the terminal.
function aircraftStand(b){
  const asphalt=0x655e54,offwhite=0xe6dcbb,amber=0xf9b634
  b.box(0,-.116,-43.38,107.9,.111,22.84,asphalt,'stone')
  for(let i=0;i<3;i++)b.box(0,.001,-36.68+i*.32,72,.006,.105,i===1?amber:offwhite)
  for(const z of [-51.48,-22.23])for(let x=-30;x<40;x+=4)
    b.box(x,.002,z,2.13,.006,.084,offwhite)
  for(const x of [-28,-7,28,45]){
    b.box(x,0,-51.4,.212,11.68,.236,steel,'metal')
    b.box(x,11.54,-51.4,2.23,.72,.327,ink)
    for(let i=-2;i<=2;i++)b.box(x+i*.412,11.581,-51.193,.33,.566,.091,lamp,'light')
  }
  for(const s of sides){
    b.box(10+17.43*s,.002,-36,.125,.006,30.87,red)
    b.box(10+17.81*s,.002,-36,.092,.006,30.84,offwhite)
    for(const n of [0,1,2]){
      const x=10+s*(21.1+3.18*n)
      b.box(x,.315,-28.6,2.74,.184,1.79,steel,'metal')
      b.box(x,1.69,-28.6,2.74,.103,1.79,0xb9b2a9,'metal')
      for(const side of sides){
        b.box(x+side*1.23,.51,-27.76,.079,1.19,.07,ink)
        b.ball(x+side*.97,.004,-27.75,.259,.261,.098,ink)
        for(const j of [0,1])b.box(x+side*.571,.519+j*.421,-28.436,.981,.406,1.39,[ink,red,green][(n+j)%3])
      }
    }
  }
}

// The same public taxi footprint as the generic distant cab. Close up,
// facet the bonnet and roof, then recess the glass and mark the pickup ID.
function terminalCab(b,x,z,yaw,col){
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
