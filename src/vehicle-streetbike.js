import {color,body,black,steel,chrome,nickel,rubber,bronze,carbon,sides,tau,v,between,smoothRows,sweep,pipe,band,arc,rounded,fastener,mirrored,strip,sheet} from './vehicle-detail.js'

const blackMetal=color(20,0x26282c),rim=color(20,0x363a42),rotor=color(28,0xb1ada1),
  groove=color(18,0x060809),silver=color(28,0xbfc1bf),amber=color(22,0xd15d09)
const polar=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)]
function spoke(g,x,inner,outer,a,taper,turn,paint,width){
  const path=[[inner,a-.26],[outer*.52,a-.136],[outer*.94,a+turn-taper],[outer,a+turn-taper*.84],
    [outer,a+turn+taper],[outer*.86,a+turn+taper*.8],[outer*.6,a+.097],[inner,a+.243]]
  const q=path.map(([r,u])=>polar(x,r,u)),b=q.map(([x,y,z])=>[x+width,y,z])
  g.skin([q,b],paint,true,width<0)
}
function tread(g,r,w,count,car){
  // Grooves are projected onto the wall curve. The centre rib remains clear.
  const edge=(x,a,s)=>{
    const t=Math.abs(x)
    const loss=car?Math.max(0,t-.7)*.112:t<.42?t*.014:.00588+(t-.42)*.105
    return polar(s*x*w,r*(1.0048-loss),a)
  }
  for(let i=0;i<count;i++)for(let s of sides){
    const a=i*tau/count+(s>0?0:.027)
    const path=car?[[.09,a],[.29,a-.01],[.74,a+.016],[.96,a+.019]]:[[.081,a],[.412,a+.048],[.667,a+.077],[.894,a+.092]]
    strip(g,path.map(([t,q])=>edge(t,q,s)),path.map(([t,q])=>edge(t,q+.018,s)),groove)
    if(car||i%2===0)strip(g,[edge(.48,a+.12,s),edge(.828,a+.14,s)],[edge(.48,a+.131,s),edge(.828,a+.155,s)],groove)
  }
}
export function alloy(g,r,w,side=0,big=false){
  const car=side!==0,n=car?48:52
  const p=(x,h)=>[x*w,0,0,r*h,r*h]
  const tire=car?[[-.99,.633],[-1,.785],[-.976,.963],[-.874,.992],[-.72,1],[.72,1],[.874,.992],[.976,.963],[1,.785],[.99,.633]]:
    [[-.72,.702],[-.882,.74],[-.996,.839],[-1,.869],[-.93,.936],[-.71,.966],[-.42,.994],[0,1],[.42,.994],[.71,.966],[.93,.936],[1,.869],[.996,.839],[.882,.74],[.72,.702]]
  g.loft('x',tire.map(([x,h])=>p(x,h)),rubber,n,1,false)
  tread(g,r,w,car?45:32,car)
  const lip=car?.657:.736,outer=car?1.043:.798
  g.loft('x',[p(-outer,lip-.082),p(-outer,lip-.021),p(-outer+.05,lip),p(outer-.05,lip),p(outer,lip-.021),p(outer,lip-.082),p(-outer,lip-.082)],rim,n,1,false)
  for(const s of car?[side]:sides) {
    const x=s*w*outer
    arc(g,x*1.004, (lip-.04)*r,(lip-.022)*r,car?silver:bronze,n)
    arc(g,s*w*1.004,r*.836,r*.844,color(18,0x393a3b),n)
    for(let i=0;i<4;i++)arc(g,s*w*1.005,.854*r,.872*r,carbon,7,i*tau/4,i*tau/4+.64)
  }
  const offset=car?side*w*.9:0
  const spokes=car?big?8:7:5
  for(let i=0;i<spokes;i++){
    const a=i*tau/spokes
    if(car) {
      spoke(g,offset,.111*r,lip*r,a,.085,.125,steel,side*.013)
      spoke(g,offset+side*.012,.138*r,lip*r,a,.041,.186,silver,side*.004)
      spoke(g,offset+side*.012,.185*r,lip*r,a,.03,-.039,nickel,side*.004)
    }else{
      spoke(g,-.013,.103*r,lip*r,a,.062,.295,rim,.026)
      spoke(g,-.013,.103*r,lip*r,a,.051,-.289,blackMetal,.026)
      for(let s of sides)g.rod(polar(s*.014,.04,a),polar(s*.014,r*.484,a+.08),.0027,nickel,4)
    }
  }
  g.rod([-w*.72,0,0],[w*.72,0,0],r*(car?.154:.119),rim,16)
  if(car){
    const x=side*w*1.044
    g.rod([offset,0,0],[x,0,0],r*.148,silver,18)
    g.rod([x,0,0],[x+side*.004,0,0],r*.063,blackMetal,12)
    const disc=side*w*.652
    g.rod([disc,0,0],[disc+side*.01,0,0],r*.478,color(28,0x777775),24)
    for(let k=0;k<5;k++){
      const [_,y,z]=polar(x,.109*r,tau*k/5)
      g.rod([x,y,z],[x+side*.004,y,z],r*.023,iron,6)
    }
    if(big)for(let k=0;k<8;k++){
      const [,y,z]=polar(x,r*.406,tau*k/8)
      g.rod([offset,y,z],[x+.004*side,y,z],r*.072,blackMetal,8)
    }
    return
  }
  const x=w*.786,o=(w<.074?.469:.386)*r
  arc(g,x,o*.643,o,rotor,52)
  arc(g,x+.0006,o*.933,o*.946,steel,52)
  arc(g,x+.0006,o*.666,o*.693,steel,52)
  for(let k=0;k<28;k++){
    const a=tau*k/28
    const [,y,z]=polar(x,o*(k%2?.77:.881),a)
    g.rod([x,y,z],[x+.001,y,z],.004,groove,6)
    if(k%4===0) {
      spoke(g,x-.006,.023,o*.693,a,.102,.217,rim,.008)
      const [,y,z]=polar(x,o*.612,a+.185)
      fastener(g,x+.002,y,z,1,.008,bronze)
    }
  }
}
const iron=blackMetal
function runningGear(g){
  // Twin inverted forks, upper and lower yokes, brake line and caliper.
  for(const s of sides) {
    const a=[s*.103,.314,-.708],b=[s*.103,1.012,-.445]
    g.rod(a,b,.0184,chrome,16)
    band(g,a,b,0,.199,.026,blackMetal,14)
    band(g,a,b,.372,.573,.0271,bronze,16)
    for(const t of [.361,.397,.878,.947])band(g,a,b,t,.024,.031,blackMetal,12)
    for(const t of [.405,.867])band(g,a,b,t,.007,.03,chrome,12)
    g.rod([s*.101,.315,-.707],[s*.131,.315,-.707],.034,rim,15)
    fastener(g,s*.13,.315,-.707,s,.016,nickel)
    g.rod([s*.097,.502,-.638],[s*.092,.59,-.618],.022,blackMetal,8)
    g.rod([s*.106,.494,-.649],[s*.106,.56,-.621],.014,amber,7)
    const path=[[.087,.561,-.838],[.103,.37,-.691],[.094,.589,-.578],[.097,.645,-.704]]
    g.quad(...mirrored(path,s),carbon)
    fastener(g,s*.104,.495,-.689,s,.01)
  }
  g.rod([-.13,.309,-.708],[.13,.309,-.708],.017,nickel)
  for(let y of [.752,.96]){
    const z=-.704+(y-.316)*.372
    g.rod([-.137,y,z],[.137,y,z],.034,blackMetal,8)
  }
  const fender=Array.from({length:16},(_,i)=>{
    const a=i/15*1.73-.978
    return [0,.309+.344*Math.cos(a),-.708+.344*Math.sin(a),.055+.043*Math.sin(i*Math.PI/15),.014]
  })
  sweep(g,fender,body,20,[1,0,0],null,true,.68)
  for(let s of sides){
    const p=fender.map(([x,y,z,r])=>[s*r*.927,y-.01,z])
    pipe(g,p,.0046,blackMetal,6)
  }
  pipe(g,[[.069,.361,-.599],[.109,.447,-.568],[.123,.74,-.458],[.128,.911,-.439],[.16,.997,-.391]],.0051,carbon,6,24)
  rounded(g,'y',[[.061,.277,-.596,.023,.027],[.061,.29,-.591,.026,.045],[.061,.357,-.591,.028,.044],[.061,.401,-.62,.021,.031]],color(20,0x593a31),12,.49,2)
  for(const y of [.304,.348])fastener(g,.087,y,-.587,1,.008)
}
function steering(g,lights){
  const visor=color(19,0x17212b)
  // The fairing carries an inset visor, projector lenses and split running lights.
  rounded(g,'y',[[0,.65,-.723,.038,.061],[0,.697,-.697,.086,.111],[0,.797,-.69,.171,.121],[0,.852,-.657,.182,.126],[0,.936,-.614,.165,.121],[0,.993,-.571,.105,.054]],blackMetal,22,.63)
  rounded(g,'y',[[0,.833,-.748,.144,.033],[0,.898,-.722,.163,.045],[0,.956,-.688,.151,.055],[0,1.074,-.589,.122,.035],[0,1.109,-.554,.091,.018]],visor,24,.72)
  g.loft('y',[[0,.688,-.803,.03,.028],[0,.744,-.805,.089,.035],[0,.825,-.788,.059,.022]],black,14)
  for(const s of sides) {
    g.oval(s*.054,.758,-.82,.046,.046,.027,steel,16,8)
    lights.oval(s*.054,.758,-.841,.034,.034,.015,0xfff6dc,14,7)
    const a=mirrored([[.008,.786,-.846],[.083,.816,-.833],[.143,.855,-.773],[.178,.878,-.686]],s)
    const b=mirrored([[.015,.81,-.842],[.093,.855,-.822],[.154,.892,-.766],[.182,.9,-.683]],s)
    strip(g,a,b,body);pipe(lights,a,.0073,0xfff4cc,7)
    const c=mirrored([[.012,.672,-.804],[.081,.688,-.811],[.155,.773,-.767],[.176,.796,-.685]],s)
    const d=mirrored([[.018,.693,-.817],[.082,.706,-.817],[.149,.777,-.775],[.169,.799,-.712]],s)
    strip(g,c,d,body)
    pipe(g,c,.005,blackMetal)
    g.rod([s*.142,.864,-.609],[s*.218,.874,-.677],.012,black)
    g.oval(s*.224,.88,-.683,.054,.021,.023,blackMetal,12,6)
    lights.oval(s*.226,.88,-.697,.043,.013,.012,0xffb148,12,5)
    const lines=mirrored([[.232,.967,-.454],[.19,.961,-.518],[.089,.944,-.536],[.048,.887,-.459],[.127,.582,-.356]],s)
    pipe(g,lines,.0071,black,6,24)
  }
  rounded(g,'z',[[0,.972,-.633,.097,.051],[0,.98,-.563,.111,.05],[0,.977,-.549,.095,.042]],rubber,16,.39)
  g.box(0,.984,-.548,.163,.061,.004,0x2f3c38)
  for(let k=0;k<10;k++)g.box(-.065+.012*k,.994,-.544,.006,.01,.004,k>6?0xbf311f:0x9ec599)
}
// Keep mirrors, levers and grips on a steering stem, separate from the
// spring-mounted fairing. The rider's wrist targets use this same pivot.
export const stem=-.452
function handlebars(g){
  for(const s of sides){
    const bar=mirrored([[0,.947,-.452],[.143,.948,-.449],[.226,.986,-.448],[.388,.992,-.41]],s)
    pipe(g,bar,.0148,steel,10,14)
    const grip=[s*.253,.987,-.441],edge=[s*.396,.989,-.407]
    g.rod(grip,edge,.021,black,14)
    for(let i=0;i<17;i++)band(g,grip,edge,i/18,.031,.022,rubber,9)
    band(g,grip,edge,.944,.062,.022,chrome,12)
    band(g,grip,edge,-.166,.21,.039,carbon,12)
    g.box(.232*s,1.029,-.442,.035,.021,.024,s>0?0x982922:iron)
    pipe(g,mirrored([[.21,.991,-.453],[.243,.991,-.503],[.34,.986,-.504],[.396,.981,-.486]],s),.0069,nickel,8,12)
    g.oval(s*.391,.981,-.488,.014,.014,.014,chrome,10,5)
    pipe(g,mirrored([[.209,.979,-.448],[.227,1.091,-.489],[.343,1.195,-.506],[.398,1.204,-.502]],s),.009,iron,7,12)
    g.rod([s*.212,.987,-.448],[s*.218,1.04,-.461],.019,black)
    rounded(g,'z',[[s*.397,1.212,-.531,.055,.03],[s*.413,1.21,-.504,.079,.049],[s*.414,1.21,-.482,.076,.046]],blackMetal,16,.68,2)
    g.loft('z',[[s*.414,1.21,-.481,.07,.04],[s*.415,1.211,-.478,.067,.038]],color(19,0x667780),22,.66)
  }
}
function powertrain(g){
  // A compact twin with cooling fins, crankcase covers, header and radiator.
  rounded(g,'y',[[0,.174,-.106,.107,.153],[0,.206,-.105,.153,.184],[0,.337,-.08,.157,.172],[0,.439,-.108,.131,.171],[0,.517,-.135,.097,.103]],blackMetal,18,.64)
  rounded(g,'y',[[0,.329,-.151,.102,.076],[0,.42,-.183,.139,.114],[0,.543,-.233,.143,.093],[0,.562,-.247,.134,.087]],steel,14,.62)
  for(let i=0;i<8;i++){
    const y=.409+.016*i
    g.loft('y',[[0,y,-.182-.007*i,.147,.11],[0,y+.007,-.182-.007*i,.147,.11]],blackMetal,12,.55)
  }
  g.box(0,.576,-.393,.289,.22,.042,black)
  for(let i=0;i<17;i++)g.box(0,.481+i*.012,-.415,.298,.003,.005,steel)
  for(let s of sides) {
    const x=.159*s
    g.rod([0,.336,-.093],[x,.336,-.093],.126,iron,28)
    g.rod([x,.336,-.093],[s*.171,.336,-.093],.115,steel,28)
    g.rod([s*.171,.336,-.093],[s*.181,.336,-.093],.103,blackMetal,28)
    g.rod([s*.181,.336,-.093],[s*.184,.336,-.093],.068,carbon,28)
    for(let i=0;i<9;i++)fastener(g,s*.177,.336+.104*Math.cos(tau*i/9),-.093+.104*Math.sin(tau*i/9),s,.0079,nickel)
    for(let i=0;i<3;i++)g.rod([s*.186,.318+.016*i,-.131],[s*.186,.343+.016*i,-.069],.0032,nickel,4)
    const header=[[s*.074,.445,-.269],[s*.083,.406,-.39],[s*.086,.265,-.399],[s*.081,.183,-.321],[s*.069,.165,-.113],[.116,.188,.109],[.201,.228,.23]]
    pipe(g,header,.029,color(20,0x9f8461),12,24)
    for(let j=0;j<4;j++)band(g,header[2],header[3],j*.22,.039,.03,steel)
    pipe(g,mirrored([[.101,.462,-.333],[.141,.497,-.33],[.151,.57,-.348],[.095,.634,-.269]],s),.011,carbon,6,14)
    g.rod([s*.139,.214,-.167],[s*.141,.242,.121],.009,chrome,8)
    // Steel trellis, swingarm, and foot controls.
    for(const [a,b] of [
      [[.08,.809,-.443],[.153,.436,.126]],[[.137,.637,-.143],[.148,.729,.371]],
      [[.154,.43,.117],[.112,.806,.568]],[[.139,.418,.121],[.134,.626,.178]],
      [[.142,.63,.178],[.151,.497,-.011]]
    ])g.rod(...mirrored([a,b],s),.022,blackMetal,10)
    rounded(g,'z',[[s*.141,.406,.071,.028,.051],[s*.125,.369,.299,.035,.056],[s*.131,.309,.679,.031,.039],[s*.131,.316,.734,.021,.024]],rim,10,.57,2)
    g.rod([s*.087,.314,.709],[s*.16,.314,.709],.031,steel,12)
    fastener(g,s*.159,.314,.709,s,.018,chrome)
    g.rod([s*.111,.302,.137],[s*.242,.302,.137],.017,steel,10)
    for(let j=0;j<8;j++)g.rod([s*(.174+j*.008),.302,.137],[s*(.178+j*.008),.302,.137],.02,black,8)
    g.quad(...mirrored([[.148,.301,.187],[.145,.317,.093],[.145,.507,.114],[.149,.364,.189]],s),steel)
    g.rod([s*.121,.555,.367],[s*.179,.376,.353],.013,nickel,8)
    g.rod([s*.175,.376,.353],[s*.283,.376,.353],.019,rubber,10)
    const a=[s*.132,.338,.613],b=[s*.132,.754,.365]
    g.rod(a,b,.018,chrome,12)
    band(g,a,b,.232,.752,.023,black,12)
    const spring=Array.from({length:94},(_,j)=>{
      const t=j/93,a=t*7*tau
      return [s*.132+.034*Math.cos(a),.443+.282*t+.017*Math.sin(a),.551-.169*t+.029*Math.sin(a)]
    })
    pipe(g,spring,.0069,color(22,0xa81716),6)
    for(let t of [.208,.241,.901,.942])band(g,a,b,t,.027,.039,blackMetal,12)
  }
  // Faceted muffler with perforated heat shield, end lip and soot-black bore.
  const A=[.202,.211,.194],B=[.227,.484,.869]
  g.rod(A,B,.049,steel,18,.073)
  band(g,A,B,.12,.801,.076,color(20,0x393c42),14)
  for(let t of [.12,.167,.751,.913,.961])band(g,A,B,t,.022,.078,nickel,14)
  g.quad([.285,.282,.315],[.304,.435,.715],[.298,.479,.687],[.288,.369,.385],steel)
  for(let j=0;j<5;j++)g.rod([.291+.003*j,.331+j*.026,.39+j*.061],[.293+.003*j,.367+j*.026,.413+j*.061],.005,black)
  band(g,A,B,.981,.031,.067,black,18)
  band(g,A,B,1.01,.012,.051,chrome,22)
  band(g,A,B,1.019,.009,.045,groove,22)
  const x=-.094
  g.rod([-.08,.315,.708],[x,.315,.708],.101,steel,32)
  for(let i=0;i<8;i++){
    const a=tau*i/8,y=.315+.069*Math.cos(a),z=.708+.069*Math.sin(a)
    g.rod([x,y,z],[x-.001,y,z],.019,black,8)
  }
  for(let s of sides) {
    const a=[x,.379+s*.049,.086],b=[x,.315+s*.102,.708]
    g.rod(a,b,.006,iron,6)
    for(let k=0;k<29;k++)band(g,a,b,k/29,.019,.0087,nickel,5)
  }
  g.rod([-.131,.417,.738],[-.131,.479,.223],.013,carbon)
}
function panels(g,lights,stop){
  // Pressed tank, gasket, lower shrouds and two-piece saddle.
  rounded(g,'z',[[0,.764,-.555,.072,.075],[0,.781,-.491,.133,.122],[0,.805,-.421,.182,.154],[0,.817,-.316,.203,.165],[0,.814,-.202,.194,.147],[0,.784,-.071,.151,.113],[0,.74,.066,.117,.086]],body,30,.766)
  g.rod([0,.978,-.314],[0,.987,-.314],.064,black,24)
  g.rod([0,.987,-.314],[0,.991,-.314],.055,nickel,24)
  g.rod([0,.991,-.314],[0,.993,-.314],.037,steel,24)
  g.box(0,.994,-.314,.005,.003,.029,black)
  rounded(g,'z',[[0,.693,-.072,.109,.062],[0,.7,.13,.139,.081],[0,.746,.308,.168,.093],[0,.787,.511,.166,.098],[0,.822,.684,.13,.064],[0,.832,.778,.084,.031]],blackMetal,22,.61)
  rounded(g,'z',[[0,.78,-.075,.103,.032],[0,.766,.032,.116,.048],[0,.764,.139,.139,.045],[0,.788,.252,.155,.058],[0,.84,.349,.143,.061],[0,.856,.379,.131,.038]],carbon,24,.653)
  rounded(g,'z',[[0,.842,.31,.136,.033],[0,.877,.392,.159,.055],[0,.889,.527,.139,.061],[0,.877,.649,.112,.046],[0,.864,.681,.084,.032]],carbon,22,.716)
  rounded(g,'z',[[0,.695,.176,.081,.037],[0,.737,.298,.157,.054],[0,.79,.476,.179,.063],[0,.832,.684,.157,.041],[0,.849,.794,.094,.027]],body,24,.56)
  rounded(g,'z',[[0,.795,.668,.14,.046],[0,.815,.778,.143,.052],[0,.818,.813,.091,.046]],black,18,.59)
  for(let s of sides) {
    const m=p=>mirrored(p,s)
    const tucked=m([[.079,.756,-.544],[.187,.78,-.446],[.207,.791,-.331],[.197,.747,-.191],[.143,.704,-.03]])
    const belt=m([[.118,.653,-.531],[.18,.633,-.453],[.194,.632,-.334],[.178,.648,-.192],[.137,.669,-.061]])
    const low=m([[.13,.487,-.432],[.169,.528,-.38],[.174,.562,-.311],[.15,.577,-.18],[.108,.597,-.076]])
    const smoothTop=smoothRows(tucked,5),smoothBelt=smoothRows(belt,5),smoothLow=smoothRows(low,5)
    sheet(g,(u,v)=>between(smoothTop[Math.round(u*20)],smoothBelt[Math.round(u*20)],v),20,3,body)
    sheet(g,(u,v)=>between(smoothBelt[Math.round(u*20)],smoothLow[Math.round(u*20)],v),20,2,blackMetal)
    pipe(g,tucked,.0037,black,5)
    for(let j=0;j<3;j++)g.rod([s*(.169+j*.006),.57+j*.019,-.37],[s*(.192+j*.004),.616+j*.008,-.252],.005,nickel,5)
    pipe(g,m([[.192,.771,-.428],[.205,.776,-.354],[.201,.754,-.217],[.144,.7,-.051]]),.007,black,6)
    pipe(g,m([[.192,.782,-.428],[.207,.787,-.354],[.202,.765,-.217],[.144,.71,-.051]]),.0039,silver,5)
    for(let j=0;j<3;j++)g.rod([s*.205,.826+j*.003,-.366+j*.025],[s*.202,.86+j*.003,-.338+j*.025],.005,chrome,5)
    pipe(g,m([[.119,.769,.038],[.141,.774,.139],[.153,.807,.246],[.137,.862,.348]]),.0024,nickel,5,12)
    pipe(g,m([[.141,.89,.37],[.15,.915,.424],[.125,.928,.536],[.095,.907,.621]]),.002,seam,5,12)
    pipe(g,m([[.149,.795,.37],[.179,.851,.422],[.17,.88,.569],[.141,.891,.665],[.106,.851,.711]]),.011,iron,10,16)
    pipe(g,m([[.151,.751,.299],[.182,.79,.477],[.155,.831,.659],[.093,.843,.779]]),.005,blackMetal,5,10)
    // Tail lamp and wraparound LED strips.
    stop.quad(...m([[.004,.787,.834],[.126,.811,.824],[.14,.849,.822],[.006,.833,.834]]),0xffffff)
    for(let j=0;j<2;j++)pipe(lights,m([[.011,.799+.018*j,.838],[.078,.813+.018*j,.834],[.131,.82+.018*j,.828]]),.0036,0xff8751,5)
    g.rod([s*.01,.72,.826],[s*.171,.716,.828],.012,black,10)
    g.oval(s*.173,.717,.824,.041,.019,.024,blackMetal,14,6)
    g.oval(s*.178,.717,.835,.036,.014,.017,amber,14,6)
    lights.rod([s*.152,.717,.851],[s*.193,.717,.851],.004,0xff932b,6)
  }
  pipe(g,[[0,.762,.685],[0,.716,.817],[0,.669,.916],[0,.599,.956]],.024,black,8)
  g.box(0,.605,.955,.265,.168,.024,black)
  g.decal(0,.606,.971,.241,.143,0)
  for(let s of sides)g.rod([s*.103,.661,.97],[s*.103,.661,.979],.0069,steel,8)
  g.box(0,.7,.958,.107,.021,.023,iron)
  g.box(0,.501,.946,.105,.031,.024,color(22,0x86141c))
  rounded(g,'z',[[0,.576,.805,.094,.013],[0,.556,.889,.105,.022],[0,.503,.951,.102,.019],[0,.437,.966,.077,.011]],rubber,12,.46,2)
}
const seam=color(25,0x535357)
export function* sportBike(g,lights,stop,wheels){
  const Parts=g.constructor
  for(const z of [.709,-.708]){
    const wheel=new Parts(true)
    alloy(wheel,.315,z>0?.092:.063)
    yield
    wheels.push({z,y:.315,r:.315,geom:wheel.finish()})
    yield
  }
  const fork=new Parts(true)
  runningGear(fork)
  yield
  powertrain(g)
  yield
  panels(g,lights,stop)
  yield
  steering(g,lights)
  yield
  const bar=new Parts(true)
  handlebars(bar)
  yield
  return {fork:fork.finish(),bar:bar.finish().translate(0,0,-stem)}
}
