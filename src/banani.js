// An original café and supper club on the north side of Banani Road 11.
// The eastbound OSM segment runs from (57,-3498) to (1132,-3334).
const pi=Math.PI,side=[-1,1],roof=23.4
const dark=0x162d32,teal=0x086459,bronze=0xb57936,cream=0xffedc9,stone=0xd5c8ac,
  light=0xffbd68,rose=0xd75e3c,timber=0x794632,green=0x426639,glass=0x477380
export const banani={
  id:'banani',name:'Banani Road 11 · Chondro Café',bn:'বনানী ১১ • চন্দ্র ক্যাফে',
  x:749,z:-3422,yaw:-.15139085,w:44,d:36,
  spawn:[0,16.4],meet:[2.48,12.65],lift:[-6,-9,roof],service:[5,-7],
  guests:[[-10,2],[1,5.8],[10,2]],build
}

function circularLight(b,x,y,z,r,width,col=light){
  for(let i=0;i<32;i++){
    const a=pi*(i+.5)/16
    b.beam(x+r*Math.cos(a-pi/32),y+r*Math.sin(a-pi/32),z,
      x+r*Math.cos(a+pi/32),y+r*Math.sin(a+pi/32),z,width,col)
  }
}
function planter(b,x,z,w=1.9){
  b.solid(x,.04,z,w,.47,.81,stone,'stone')
  b.box(x,.53,z,w+.07,.065,.86,bronze,'metal')
  b.box(x,.598,z,w-.06,.027,.72,timber,'wood')
  const count=Math.ceil(w/.37)
  for(let i=0;i<count;i++){
    const q=x+w*((i+.5)/count-.5)
    b.ball(q,.56,z+.11*Math.sin(i*13),.289,.25+.12*Math.cos(i*1.2),.315,
      [green,0x6b903f,0x52834b][i%3])
  }
}
function lantern(b,x,y,z,height,size=.31){
  b.cyl(x,y+size,z,.021,height-size,dark,.021,8,'metal')
  b.cyl(x,y+.07,z,size*.71,size*1.37,light,size*.71,8,'light')
  for(const d of [0,1])b.cyl(x,y+.052+d*size*1.36,z,size*.87,.068,bronze,size*.87,8,'metal')
  b.ball(x,y-.052,z,.095,.095,.095,cream)
}
function festoon(b,x,y,z,len,sag){
  const point=t=>[x+len*t,y-sag*4*t*(1-t),z]
  for(let i=0;i<19;i++){
    const [a,h,d]=point((i+.5)/19)
    b.beam(...point(i/19),...point((i+1)/19),.016,dark)
    b.cyl(a,h-.197,d,.029,.2,dark,.029,8)
    b.cyl(a,h-.34,d,.077,.153,i%3===0?0xff9356:cream,.077,8,'light')
  }
}
function table(b,x,z,rot=0){
  b.with(x,0,z,rot,()=>{
    b.block(0,0,0,3.1,1.03,1.48)
    b.cyl(0,.034,0,.37,.074,dark,.37,12,'metal')
    b.cyl(0,.096,0,.078,.69,bronze,.078,8,'metal')
    b.cyl(0,.748,0,.714,.096,0xad6d47,.714,16,'wood')
    b.cyl(0,.84,0,.714,.034,stone,.714,16,'tile')
    for(const s of side){
      const u=1.11*s
      b.box(u,.42,0,.495,.129,.594,teal,'wood')
      b.box(u+.232*s,.514,0,.077,.428,.62,teal,'wood')
      for(const f of side)b.beam(u-.19*s,0,.236*f,u+.277*s,.905,.236*f,.036,bronze)
      for(const f of side)b.beam(u+.238*s,0,.236*f,u-.188*s,.431,.236*f,.036,bronze)
      b.cyl(.435*s,.875,0,.133,.026,cream,.133,12)
      b.cyl(.435*s,.902,0,.063,.119,s<0?rose:teal,.063,8)
      b.cyl(.435*s,1.016,0,.054,.009,timber,.054,8)
    }
    b.cyl(0,.876,0,.045,.166,bronze,.045,8)
    b.cyl(0,1.038,0,.107,.128,light,.107,8,'light')
  })
}
function lift(b,up){
  b.solid(-6,0,-12.69,5.48,3.73,3.31,dark,'stone')
  b.box(-6,3.72,-12.59,5.69,.175,3.69,bronze,'metal')
  for(const s of side){
    b.box(-6+s*.647,.033,-10.98,1.276,2.68,.16,0x908577,'metal')
    b.box(-6+s*1.344,.039,-10.86,.078,2.74,.16,bronze,'metal')
    for(let i=0;i<6;i++)b.box(-6+s*(1.816+.147*i),.055,-10.919,.068,3.481,.174,timber,'wood')
  }
  b.box(-6,2.725,-10.842,2.77,.057,.11,light,'light')
  b.box(-4.429,1.061,-10.808,.21,.647,.086,bronze,'metal')
  b.box(-4.429,1.399,-10.757,.092,.116,.024,cream,'light')
  b.sign(-6,2.847,-10.787,4.08,.576,up?'G ↓  ক্যাফে  /  LIFT':'6 ↑  ছাদ  /  ROOFTOP',dark,cream)
  b.box(-6,.03,-9,3.87,.027,2.71,teal,'tile')
  for(const s of side)b.box(-6+1.886*s,.064,-9,.049,.01,2.72,bronze)
}
function kitchen(b,up){
  b.solid(5,0,-8.831,8.16,1.037,1.012,timber,'wood')
  b.box(5,1.013,-8.831,8.35,.123,1.125,cream,'stone')
  b.box(5,.904,-8.301,8.17,.051,.042,light,'light')
  for(let i=0;i<37;i++)b.box(1.12+i*.215,.038,-8.312,.106,.791,.089,bronze,'wood')
  b.box(5,.273,-8.18,3.9,.544,.135,teal)
  b.sign(5,.285,-8.107,3.86,.517,up?'অর্ডার  •  COLLECT':'চন্দ্র  •  CHONDRO',teal,cream)
  b.solid(5,0,-12.67,8.7,3.55,2.72,up?teal:0x9d5039,'brick')
  b.solid(5,0,-11.01,8.39,1.038,.706,dark,'wood')
  b.box(5,1.038,-10.99,8.45,.07,.746,stone,'stone')
  for(let i=0;i<3;i++){
    const x=2.28+2.73*i
    b.box(x,2.403,-11.204,2.611,.87,.19,dark)
    b.sign(x,2.445,-11.1,2.47,.742,['লেবু চা  •  লাচ্ছি','সিঙ্গারা','ফুচকা  •  ঝালমুড়ি'][i],dark,cream)
    lantern(b,x,2.942,-8.785,up?.61:1.52,.23)
    for(let j=0;j<5;j++){
      const a=x+(j-2)*.403
      b.cyl(a,1.108,-10.908,.149,.38+(i%2)*.091,[bronze,green,timber][(j+i)%3],.149,8)
      b.cyl(a,1.47+(i%2)*.091,-10.908,.166,.063,cream,.166,8)
    }
    b.box(x,1.697,-10.992,2.613,.064,.578,timber,'wood')
    for(let k=0;k<4;k++)b.cyl(x+(k-1.5)*.45,1.768,-10.962,.092,.188,cream,.092,8)
  }
  // Brass tea urn, handle, tap and shallow trays of fried pastries.
  b.cyl(1.851,1.127,-8.923,.26,.71,bronze,.26,12,'metal')
  b.cyl(1.851,1.837,-8.923,.29,.089,dark,.29,12)
  b.cyl(1.851,1.92,-8.923,.068,.051,bronze,.068,8)
  b.beam(1.85,1.369,-8.71,1.85,1.348,-8.472,.036,dark)
  for(const x of [6.75,7.51,8.27]){
    b.cyl(x,1.141,-8.8,.332,.057,cream,.332,12)
    for(let i=0;i<5;i++)b.ball(x+.177*Math.cos(i*1.257),1.188,-8.8+.177*Math.sin(i*1.257),.109,.092,.105,i%2?0xcc702e:0xf9b958)
  }
  b.person(5,-9.95)
}
function street(b){
  b.box(0,-.115,0,43.94,.144,35.94,0xa49b8b,'stone')
  b.box(0,-.03,-2,34.4,.071,26.52,0xd5bf9a,'tile')
  b.solid(0,0,-14.9,34,4.64,.53,teal,'brick')
  for(const s of side){
    b.solid(s*13.78,0,-2.119,6.405,4.59,25.541,0x935342,'brick')
    b.box(s*13.78,.326,10.701,5.789,3.515,.201,glass,'glass')
    for(let i=-2;i<=2;i++)b.box(s*13.78+1.1*i,.33,10.856,.085,3.34,.112,bronze,'metal')
    b.box(s*13.78,3.55,10.923,6.247,.747,.275,dark,'wood')
    b.sign(s*13.78,3.61,11.07,5.917,.625,s===-1?'নকশা • DESIGN':'বুনন • LINEN',dark,cream)
    b.box(s*10.48,1.18,-2,.23,2.724,24.85,timber,'wood')
    for(let i=0;i<12;i++)b.box(s*10.309,1.201,-12.75+i*1.91,.133,2.658,.069,bronze,'metal')
    b.solid(s*6.55,.016,9.96,8.109,.816,.473,teal,'tile')
    for(let k=0;k<5;k++)b.box(s*(2.57+k*1.974),.808,9.937,.104,3.329,.121,bronze,'metal')
    b.solid(s*2.47,0,10.15,.469,4.43,.867,timber,'wood')
    for(const z of [-3.3,1.15,5.93]){
      table(b,s*6.616,z,.22*s)
      lantern(b,s*6.616,2.511,z,2.15,.41)
    }
    planter(b,s*6.52,10.702,6.892)
    planter(b,s*14.5,11.551,4.91)
    for(const x of [13,16.1])table(b,s*x,14.412,pi/2)
    b.tree(s*19.213,14.2,7.85)
    b.tree(s*19.442,-3.46,9.23)
    b.tree(s*19.518,-12.36,8.57)
    // Forward-facing bilingual wayfinding at the street and inside the aisle.
    const title=s<0?'↖  লিফট  /  LIFT':'চা  /  TEA  ↗'
    b.box(s*3.989,1.821,10.429,2.794,.752,.188,teal)
    b.sign(s*3.989,1.859,10.531,2.71,.683,title,teal,cream)
    b.box(s*3.175,2.872,-4.78,3.62,.621,.14,teal)
    b.sign(s*3.175,2.88,-4.699,3.51,.591,title,teal,cream)
    for(const j of side)b.cyl(s*3.175+j*1.48,3.45,-4.78,.019,1.22,dark,.019,8)
  }
  kitchen(b,false);lift(b,false)
  b.box(0,4.21,11.167,21.13,.362,3.351,dark,'wood')
  for(let i=-12;i<=12;i++)b.box(i*.833,4.192,11.17,.092,.104,3.213,bronze,'metal')
  b.box(0,4.221,12.848,21.3,.725,.234,teal)
  b.sign(0,4.264,12.975,8.976,.638,'চন্দ্র ক্যাফে  •  CHONDRO',teal,cream)
  for(const z of [-6.438,3.132,8.378])for(const s of side)b.box(s*3.246,4.382,z,5.774,.088,.184,cream,'light')
  b.person(3.24,1.8,-1.13)
}
function offices(b){
  b.box(0,4.43,-2.241,34.18,.524,26.14,cream,'stone')
  b.box(0,4.922,-2.278,33.271,18.301,25.553,0x939290)
  for(let i=0;i<5;i++){
    const y=4.932+i*3.646
    b.box(0,y,-2.242,34.19,.273,26.132,stone,'stone')
    for(const s of side){
      b.box(s*10.31,y+.41,10.581,12.64,2.98,.177,glass,'glass')
      b.box(s*16.718,y+.41,-2.217,.245,2.98,25.24,glass,'glass')
      b.box(s*10.32,y+.221,10.875,12.681,.351,1.426,dark,'metal')
      for(let j=0;j<9;j++){
        const x=s*(4.161+1.482*j)
        b.box(x,y+.581,10.721,.089,3.079,.301,bronze,'metal')
        if((i+j)%3!==0)b.box(x,y+.581,11.01,.145,3.079,.75,0xa25539,'brick')
      }
      for(let k=0;k<4;k++)b.box(s*16.938,y+.089,-12+k*6.391,.484,3.619,.298,cream,'stone')
      b.box(s*9.389,y+.46,-15.176,13.88,2.962,.341,glass,'darkglass')
    }
  }
  b.box(0,4.957,10.734,7.922,18.171,.69,dark)
  for(let i=-8;i<=8;i++){
    const x=.456*i
    b.box(x,4.982,11.367,.221,18.161,.657,0xa95939,'brick',.285)
    for(let j=0;j<7;j++)b.box(x,5.714+j*2.425,11.754,.239,.409,.088,bronze,'metal')
  }
  b.box(0,7.278,11.944,5.653,6.058,.334,teal)
  circularLight(b,0,10.704,12.184,1.871,.087,cream)
  b.ball(.553,9.467,12.18,1.108,1.117,.061,light)
  b.sign(0,7.521,12.153,4.988,.891,'চন্দ্র  •  BANANI 11',teal,cream)
  b.box(0,23.042,-2.162,34.407,.358,26.45,cream,'stone')
}

function terrace(b){
  b.floor(0,0,-2.162,34.4,26.44)
  b.box(0,-.031,-2.162,34.272,.044,26.372,0xbba488,'tile')
  // Perimeter railings frame the skyline but leave a clear view over Road 11.
  for(const s of side){
    const rail=len=>{
      b.solid(0,0,0,len,.462,.301,stone,'stone')
      b.block(0,0,0,len,1.12,.121)
      b.box(0,1.048,0,len,.088,.116,bronze,'metal')
      b.box(0,.73,0,len,.049,.061,dark,'metal')
      const n=Math.ceil(len/1.661)
      for(let i=0;i<=n;i++)b.box(len*(i/n-.5),.421,0,.068,.676,.076,dark,'metal')
    }
    b.with(0,0,-2.161+s*12.99,0,()=>rail(33.902))
    b.with(s*16.921,0,-2.161,pi/2,()=>rail(25.992))
    for(const z of [-11.52,-5.09,1.44,7.46]){
      table(b,s*13.74,z,.319*s)
      planter(b,s*16.183,z,1.185)
    }
    for(const z of [-4.718,8.142]){
      const x=s*12.114
      b.solid(x,0,z,.17,4.026,.17,bronze,'metal')
      b.cyl(x,4,z,.077,.391,dark,.077,8)
    }
    for(const z of [-11.93,4.42])b.tree(15.76*s,z,4.717)
    planter(b,s*9.91,9.826,4.66)
    planter(b,s*10.552,-10.837,1.472)
    table(b,s*9.381,7.33,.51*s)
    table(b,s*5.82,6.61,-.31*s)
    b.box(s*9.934,0,2.178,4.04,.024,4.417,teal,'tile')
    for(const j of side)b.box(s*9.934+j*1.822,.025,2.178,.056,.014,4.174,bronze)
  }
  for(const z of [-4.718,8.142])festoon(b,-12.111,4.026,z,24.222,.924)
  lift(b,true);kitchen(b,true)
  // Slatted canopy and three glowing globes over the service bar.
  b.box(5,3.541,-10.967,9.64,.238,7.123,dark,'wood')
  for(let i=0;i<=16;i++)b.box(.418+.573*i,3.718,-10.354,.161,.131,6.578,bronze,'wood')
  for(const s of side)b.solid(5+s*4.568,0,-7.823,.203,3.568,.203,bronze)
  b.box(5,3.118,-7.173,8.136,.73,.251,teal,'wood')
  b.sign(5,3.148,-7.032,7.84,.667,'চন্দ্র  •  SKY KITCHEN',teal,cream)
  // A luminous brass moon gate framing Banani at sunset.
  b.cyl(1,.021,6.014,2.024,.045,teal,2.024,24,'tile')
  circularLight(b,1,2.353,8.727,2.185,.103,bronze)
  for(let j=0;j<52;j++){
    const a=j*pi/26
    b.cyl(1+2.171*Math.cos(a),2.298+2.171*Math.sin(a),8.612,.063,.122,j%3?cream:rose,.063,8,'light')
  }
  b.solid(1,0,8.724,4.434,.453,.636,teal,'stone')
  for(let i=0;i<banani.guests.length;i++){
    const [x,z]=banani.guests[i]
    b.person(x,z,[1.14,0,-1.14][i])
    // Numbered high tables leave a direct route between all three patrons.
    b.with(x+(i===1?.76:i===0?-1:1),0,z+(i===1?.988:.37),pi,()=>{
      b.block(0,0,0,.975,1.05,.975)
      b.cyl(0,.067,0,.256,.069,dark,.256,12,'metal')
      b.cyl(0,.133,0,.053,.843,bronze,.053,8,'metal')
      b.cyl(0,.97,0,.491,.109,timber,.491,16,'wood')
      b.cyl(0,1.078,0,.475,.033,cream,.475,16,'tile')
      b.cyl(.271,1.109,.12,.069,.159,light,.069,8,'light')
      b.box(-.092,1.113,0,.524,.267,.072,teal)
      b.sign(-.092,1.116,.041,.507,.252,'TABLE '+(i+1),teal,cream)
    })
  }
}
function build(b){
  street(b)
  offices(b)
  b.with(0,roof,0,0,()=>terrace(b))
}
