import {color,body,black,steel,chrome,nickel,rubber,bronze,carbon,sides,tau,v,between,smoothRows,sweep,pipe,band,arc,rounded,fastener,mirrored,strip,sheet,badge} from './vehicle-detail.js'
const glass=color(31,0x182331),shade=color(19,0x171b20),chromeEdge=color(16,0x969993)
const white=0xffffff,trim=color(20,0x33353a),rear=color(22,0x740911),front=color(19,0x27303c)
const sq=x=>x*x
const line=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const xAt=z=>.892+.028*Math.exp(-sq((Math.abs(z)-1.412)/.426))-.029*Math.max(0,Math.abs(z)-1.79)
const belt=z=>.883+.028*z-.045*sq(Math.max(0,Math.abs(z)-1.47))
const throat=z=>.922+.029*z-.225*sq(Math.min(0,z+1.533))-.238*sq(Math.max(0,z-1.791))
function outer(z){
  const pos=Math.abs(z)
  const radius=Math.max(0,pos-1.968)
  return xAt(z)-2.93*radius*radius
}
function shoulder(z){
  const w=outer(z),h=throat(z),d=Math.abs(Math.abs(z)-1.386)
  const arch=d<=.383?.334+Math.sqrt(.383*.383-d*d):Math.min(.329,.172+Math.max(0,.397-d)*10)
  const ridge=Math.max(arch+.013,h-.154)
  const low=Math.min(ridge-.017,arch+.089)
  return [[w-.11,arch,z],[w-.016,arch,z],[w-.006,arch+.016,z],[w-.004,low,z],[w-.014,(ridge+low)/2,z],[w,ridge,z],[w-.002,h-.125,z],[w-.008,h-.116,z],[w-.017,h-.112,z],[w-.021,h-.107,z],[w-.022,h-.083,z],[w-.044,h-.047,z],[w-.079,h-.023,z],[w-.146,h-.008,z],[w-.197,h-.006,z],[w-.236,h-.014,z],[w*.52,h-.002,z],[0,h,z]]
}
function hull(g,col) {
  const rows=[-1.275,-.98,.128,.986,1.639]
  for(let z=-2.27;z<=2.27;z+=.042)rows.push(z)
  for(let s of sides) {
    for(let d of [-.398,-.387,-.383,-.377,-.367,.367,.377,.383,.387,.398])rows.push(s*1.386+d)
    rows.push(s*2.273)
  }
  const rings=rows.sort((a,b)=>a-b).map(z=>{
    const profile=shoulder(z)
    return [...profile,...mirrored(profile.slice(0,-1).reverse(),-1)]
  })
  const base=g.indices.length,n=rings[0].length
  g.skin(rings,col,true)
  // A longitudinal ring has 17 edges from the sill to the centre line.
  // Separate at the shut lines, preserving common normals along each seam.
  for(let j=0;j<rings.length-1;j++){
    const z=(rows[j]+rows[j+1])*.5
    const at=edge=>base+6*(j*n+edge)
    if(z< -1.275)g.tag('bonnet',at(14),at(20))
    if(z>1.639)g.tag('boot',at(15),at(19))
    if(z>-.98&&z<.128){
      g.tag('right',at(0),at(14))
      g.tag('left',at(20),at(34))
    }
    if(z>-.98&&z<.986)g.tag('parcel',at(14),at(20))
  }
  g.box(0,.272,0,1.337,.201,3.984,black)
  for(let s of sides) {
    for(let q of sides) {
      const z=q*1.386
      g.rod([s*.574,.38,z],[s*.685,.38,z],.341,black,30)
      const edge=line(28,j=>{
        const a=j*Math.PI,zz=z-.38*Math.cos(a)
        return [s*(xAt(zz)-.001),.333+.38*Math.sin(a),zz]
      })
      pipe(g,edge,.01,trim,6)
      pipe(g,edge.map(([x,y,z])=>[x+s*.002,y+.012,z]),.012,col,6)
    }
    // Rocker sills, door shut lines and lower machined edge.
    g.loft('z',[-1,-.97,.75,.96,1].map((z,i)=>[s*.881,.208,z,.041,i===0||i===4?.027:.054]),col,12,.54)
    g.rod([s*.899,.167,-1],[s*.899,.167,1],.013,trim)
    for(let z of [-.98,.128,.986]){
      const profile=shoulder(z).slice(1,13)
      pipe(g,profile.map(([x,y,z],i)=>[s*(x+.004),y,z+(i>9?.017:0)]),.0056,black,5)
    }
    for(let z of [-.019,.861]) {
      const start=g.indices.length
      const x=xAt(z),y=throat(z)-.178
      g.oval(s*(x-.003),y,z,.011,.031,.084,carbon,14,8)
      rounded(g,'z',[[s*(x-.012),y,z-.087,.013,.007],[s*(x+.017),y,z-.064,.017,.014],[s*(x+.022),y,z+.048,.015,.013],[s*(x-.007),y,z+.087,.014,.009]],nickel,10,.783,2)
      if(z<0)g.tag(s>0?'right':'left',start)
    }
    pipe(g,line(14,u=>{const z=-2.026+.951*u;return [s*(outer(z)-.202),throat(z)-.006,z]}),.004,black,5)
  }
}
export function wind(u,t){
  const a=2*u-1
  return [a*(.833-.189*t),.884+t*.533+.05*Math.sin(t*Math.PI)-.044*a*a,-1.288+.695*t+.133*a*a*(1-t)]
}
function glazing(g,col,police){
  const roofLine=z=>1.456-.079*(z-.079)*(z-.079)
  const roof=(u,t)=>{
    const z=-.597+1.386*t,r=2*u-1
    return [r*(.654-.032*(t-.4)**2),roofLine(z)-.034*r*r-.015*Math.pow(r,8),z]
  }
  sheet(g,roof,24,19,police?0xf0f1e7:col)
  const rear=(u,t)=>{
    const a=2*u-1
    return [a*(.802-.165*t),.966+t*.444+.024*Math.sin(t*Math.PI)-.052*a*a,1.678-.889*t-.153*a*a*(1-t)]
  }
  cockpit(g)
  for(let j=0;j<10;j++){
    const y=.087+j*.083
    pipe(g,line(11,u=>{
      const [x,y0,z]=rear(.078+.844*u,y)
      return [x,y0-.005,z-.003]
    }),.00134,color(18,0x584235),4)
  }
  for(let screen of [wind,rear]){
    sheet(g.panes,screen,25,13,glass)
    for(let t of [0,1])pipe(g,line(28,u=>screen(u,t)),.0195,black,7)
    for(let s of [0,1])pipe(g,line(12,t=>screen(s,t)),.039,col,9)
  }
  for(let i=0;i<2;i++) {
    const start=.104+i*.431
    pipe(g,line(9,k=>{const [x,y,z]=wind(start+k*.331,.082+.045*k);return [x,y+.009,z-.007]}),.009,black)
    pipe(g,line(8,k=>{const [x,y,z]=wind(start+.19*k,k*.105);return [x,y+.011,z-.016]}),.009,trim)
  }
  for(let s of sides){
    const edge=s>0?1:0
    function side(u,t) {
      const a=wind(edge,t),b=rear(edge,t)
      const p=between(a,b,u)
      p[0]+=s*.025*Math.sin(u*Math.PI)
      p[1]+=Math.sin(u*Math.PI)*(.026*t+.017)
      return p
    }
    const door=s>0?'right':'left'
    g.panes.panel(door+'Glass',()=>sheet(g.panes,(u,t)=>side(.49*u,t),13,12,glass))
    g.panes.panel(door+'Rear',()=>sheet(g.panes,(u,t)=>side(.49+.51*u,t),13,12,glass))
    sheet(g,(u,t)=>between(side(u,1),roof(edge,u),t),18,4,col)
    const point=(u,t,r=.006)=>{
      const p=side(u,t)
      p[0]+=r*s;return p
    }
    // Dark weather strips and rubber quarter window surrounds.
    for(const [start,end] of [[0,.065],[.065,.482],[.482,1]]){
      const from=g.indices.length
      const lower=line(Math.ceil(30*(end-start)),u=>point(start+u*(end-start),0,.003))
      pipe(g,lower,.019,black,7)
      pipe(g,lower.map(([x,y,z])=>[x+s*.012,y+.018,z]),.008,nickel,7)
      if(start===.065)g.tag(door,from)
    }
    const upper=line(30,u=>point(u,1,.01))
    pipe(g,upper,.029,col,8)
    pipe(g,upper.map(([x,y,z])=>[x+s*.019,y-.031,z]),.009,chromeEdge,7)
    const pillars=[.49]
    for(const k of pillars) {
      const q=k===.49?.024:.01
      sheet(g,(u,t)=>point(k+(u-.5)*q*2,t,.009),3,12,shade)
      pipe(g,line(9,t=>point(k-q,t,.011)),.007,black,5)
    }
    sheet(g,(u,t)=>point(.872+u*.127-.099*t*(1-u),.014+t*.986,.013),9,11,col)
    pipe(g,line(11,t=>point(.874-.096*t,t,.014)),.012,black,6)
    pipe(g,line(11,t=>point(.027,t,.017)),.025,col,8)
    const from=g.indices.length
    const mirror=mirrored([[.773,.913,-.854],[.89,.915,-.861],[.954,.95,-.882]],s)
    pipe(g,mirror,.029,trim,10,6)
    rounded(g,'z',[[s*.945,.961,-.945,.057,.034],[s*.972,.956,-.886,.109,.065],[s*.971,.95,-.83,.103,.053]],col,20,.641)
    g.loft('z',[[s*.973,.948,-.839,.106,.055],[s*.975,.948,-.818,.105,.055]],trim,16,.634)
    g.loft('z',[[s*.975,.948,-.819,.1,.048],[s*.975,.948,-.815,.096,.044]],color(19,0x728694),18,.622)
    pipe(g,mirrored([[.979,.946,-.942],[1.038,.94,-.923],[1.077,.945,-.883]],s),.006,chrome)
    if(police){
      g.box(s*.907,.584,-.417,.014,.23,1.078,0x0b2d3e)
      g.box(s*.909,.722,-.417,.014,.026,1.078,0xd0a257)
      badge(g,s*.919,.583,-.417,.898,.206,5,s)
    }
    g.tag(door,from)
    if(police){
      g.box(s*.907,.584,.546,.014,.23,.828,0x0b2d3e)
      g.box(s*.909,.722,.546,.014,.026,.828,0xd0a257)
    }
  }
}
function bumpers(g,lights,brakes,col){
  // Headlamp lenses wrap around the pressed front corners.
  for(let s of sides) {
    const head=(u,t,r=0)=>{
      const x=.302+.563*u-.009*t
      const z=-Math.min(2.289,1.975+Math.sqrt((.902-x)/2.937))
      return [s*(x+r*u),.502+.116*u+(.155-.043*u)*t,z-r*(1-u*.77)]
    }
    const tail=(u,t,r=0)=>{
      const x=.293+.594*u-.009*t
      const z=Math.min(2.292,1.98+Math.sqrt((.903-x)/2.948))
      return [s*(x+r*u),.591+.09*u+(.191-.041*u)*t,z+r*(1-u*.77)]
    }
    sheet(g,head,22,5,front)
    sheet(g,tail,22,5,rear)
    for(let p of [head,tail])for(let t of [0,1]){
      pipe(g,line(18,u=>p(u,t,.003)),.0072,black,6)
    }
    pipe(lights,line(23,u=>head(.043+.925*u,.223+.059*Math.cos(u*4),.008)),.009,0xfff6db)
    pipe(lights,line(16,u=>head(.767+.21*u,.809,.009)),.007,0xff7d15)
    for(let u of [.2,.445]) {
      const [x,y,z]=head(u,.549,.016)
      g.rod([x,y,z+.026],[x,y,z-.011],.055,chromeEdge,18)
      g.rod([x,y,z-.011],[x,y,z-.013],.044,trim,18)
      lights.oval(x,y,z-.014,.033,.031,.01,0xfff8e4,14,6)
    }
    for(let j=0;j<3;j++)pipe(brakes,line(22,u=>tail(.027+u*.95,.537+j*.162,.007)),.009,white)
    pipe(g,line(20,u=>tail(.042+u*.643,.303,.009)),.013,silver,7)
    pipe(lights,line(8,u=>tail(.685+u*.193,.304,.012)),.008,0xff7818)
    for(let j=0;j<6;j++)g.rod(tail(.05+j*.047,.08,.013),tail(.05+j*.047,.247,.013),.007,chrome,4)
    // Lower fog-light recess and splitter.
    rounded(g,'z',[[s*.576,.326,-2.27,.133,.061],[s*.591,.326,-2.253,.151,.087],[s*.608,.335,-2.191,.178,.081]],trim,16,.415,2)
    g.rod([s*.578,.321,-2.251],[s*.578,.321,-2.273],.045,silver,16)
    lights.rod([s*.578,.321,-2.273],[s*.578,.321,-2.276],.032,0xffe2a3,14)
    for(let j=0;j<3;j++)g.box(s*.657,.282+j*.038,-2.272,.096,.011,.009,black)
    g.rod([s*.597,.228,2.114],[s*.597,.228,2.296],.059,chrome,20)
    g.rod([s*.597,.228,2.297],[s*.597,.228,2.298],.05,black,18)
    g.box(s*.618,.378,2.275,.196,.035,.017,rear)
    g.rod([s*.632,.814,2.067],[s*.642,.899,2.127],.039,col,6)
  }
  rounded(g,'z',[[0,.185,-2.307,.542,.027],[0,.183,-2.279,.683,.031],[0,.181,-2.145,.818,.03],[0,.202,-2.021,.846,.039]],trim,24,.4,2)
  rounded(g,'z',[[0,.201,2.104,.866,.046],[0,.197,2.25,.703,.044],[0,.211,2.29,.582,.059]],trim,20,.452,2)
  for(let i=-3;i<=3;i++)g.box(i*.122,.197,2.298,.016,.084,.033,black)
  const grille=[[-.308,.681,-2.288],[.308,.681,-2.288],[.435,.229,-2.288],[-.435,.229,-2.288]]
  g.quad(...grille,black)
  for(let i=0;i<13;i++)g.box(0,.253+i*.033,-2.29,.811-i*.017,.011,.015,i>=9?silver:steel)
  pipe(g,[...grille,grille[0]],.012,chromeEdge)
  g.oval(0,.602,-2.312,.071,.042,.011,silver,18,8)
  g.oval(0,.602,-2.317,.057,.033,.01,carbon,16,6)
  for(let i=-1;i<=1;i++)g.rod([i*.019-.009,.585,-2.329],[i*.019+.009,.619,-2.329],.004,silver,5)
  for(let s of sides){
    g.box(0,.448+s*.055,2.282*s,.427,.214,.031,black)
    g.decal(0,.448+s*.055,2.304*s,.399,.179,1,s)
  }
  g.box(0,.749,2.284,.629,.027,.021,silver)
  g.box(0,.689,2.284,.472,.007,.014,trim)
  g.panel('boot',()=>rounded(g,'z',[[0,.891,2.114,.71,.017],[0,.921,2.186,.782,.024],[0,.926,2.223,.691,.017]],col,24,.54))
  // Embossed trunk badge, seam around the boot lid, reversing sensors and high stop light.
  g.oval(0,.829,2.281,.069,.036,.009,nickel,20,6)
  g.oval(0,.829,2.29,.054,.028,.006,black,20,6)
  for(let j=-1;j<=1;j++)g.rod([j*.017-.008,.816,2.297],[j*.017+.008,.842,2.297],.0032,chrome,6)
  for(let s of sides){
    pipe(g,[[s*.417,.844,2.276],[s*.449,.596,2.276],[s*.498,.561,2.276],[s*.481,.433,2.276],[s*.432,.383,2.276],[0,.383,2.276]],.0047,trim,5)
    for(let j=0;j<2;j++)g.rod([s*(.282+j*.25),.304,2.272],[s*(.282+j*.25),.304,2.277],.015,trim,8)
    pipe(g,line(11,t=>{const z=1.491+.516*t;return [s*.568,throat(z)-.001,z]}),.0045,trim,6)
    g.box(s*.593,.512,2.279,.151,.016,.009,nickel)
    for(let j=0;j<4;j++)g.box(s*(.539+j*.036),.518,2.284,.019,.019,.009,chrome)
    g.box(s*.608,.404,2.282,.217,.011,.009,black)
  }
  g.oval(0,1.433,.553,.041,.057,.126,col,14,7)
  brakes.box(0,1.005,1.531,.359,.017,.043,white)
}
const silver=nickel
export function* sportsSedan(g,lights,brakes,col,police,flash,wheel) {
  for(let s of sides)for(let k of sides){wheel(g,s*.779,.332,k*1.386,.332,.212);yield}
  hull(g,col)
  yield
  glazing(g,col,police)
  yield
  bumpers(g,lights,brakes,col)
  if(police){
    g.box(0,1.49,0,.993,.071,.243,black)
    g.box(0,1.56,0,.394,.078,.227,chrome)
    for(let i=0;i<2;i++)flash[i].box(sides[i]*.339,1.563,0,.294,.113,.236,white)
  }
}

export function steeringWheel(g,x,y,z,r,tilt){
  g.panel('wheel',()=>{
    const at=(u,v,w=0)=>[x+u*r,y+r*(v*Math.cos(tilt)-w*Math.sin(tilt)),z+r*(v*Math.sin(tilt)+w*Math.cos(tilt))]
    const rim=(a,k=1)=>at(k*Math.cos(a),k*Math.sin(a))
    const leather=color(23,0x29282a)
    pipe(g,line(48,t=>rim(t*tau)),r*.105,leather,10)
    pipe(g,line(44,t=>rim(t*tau,.915)),r*.012,bronze,4)
    pipe(g,line(5,t=>rim(Math.PI*(.476+.048*t))),r*.109,color(23,0xe19636),8)
    for(const a of [0,Math.PI,1.5*Math.PI]){
      const polar=(u,v,w)=>at(u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),w)
      g.rod(polar(.12,0,-.09),polar(.93,0,-.018),r*.21,black,8,r*.105)
      for(const s of sides)g.rod(polar(.247,s*.167,.011),polar(.912,s*.089,.057),r*.026,nickel,6)
      if(a!==1.5*Math.PI)for(let i=0;i<3;i++)g.rod(polar(.49+i*.112,0,.056),polar(.49+i*.112,0,.083),r*.036,i===1?nickel:steel,6)
    }
    g.rod(at(0,0,-.36),at(0,0,.109),r*.312,leather,22,r*.421)
    g.rod(at(0,0,.11),at(0,0,.148),r*.423,carbon,22,r*.381)
    g.rod(at(0,0,.148),at(0,0,.164),r*.17,nickel,20)
    g.rod(at(0,0,.165),at(0,0,.169),r*.135,black,20)
    for(const n of [-1,0,1])g.rod(at(n*.069-.025,-.072,.175),at(n*.069+.025,.072,.175),r*.016,bronze)
  })
}

function cockpit(g){
  const hide=color(23,0x342e2d),rim=color(23,0x665349),dash=color(25,0x18191c)
  g.loft('z',[[0,.863,-1.21,.789,.021],[0,.909,-1.014,.744,.037],[0,.922,-.766,.76,.044],
    [0,.87,-.674,.752,.078],[0,.794,-.63,.731,.079]],dash,16,.247)
  g.loft('z',[[0,.96,.886,.742,.046],[0,.96,1.384,.751,.035],[0,.967,1.598,.695,.017]],dash,16,.247)
  // Stitched dash, recessed vents, pod and quarter-turn climate controls.
  g.box(0,.779,-.692,1.47,.174,.149,dash)
  g.rod([-.712,.887,-.628],[.701,.887,-.628],.006,bronze)
  for(const x of [-.622,-.077,.077,.649]){
    g.box(x,.846,-.619,.139,.064,.023,steel)
    g.box(x,.846,-.612,.133,.058,.022,black)
    for(let i=-2;i<=2;i++)g.box(x,.846+i*.01,-.598,.117,.003,.01,carbon)
    g.box(x,.846,-.592,.028,.006,.009,nickel)
  }
  for(const x of [-.098,0,.098]){
    g.rod([x,.749,-.634],[x,.749,-.585],.032,nickel,16)
    g.rod([x,.749,-.587],[x,.749,-.574],.029,carbon,18)
    g.box(x,.769,-.573,.003,.011,.003,white)
  }
  g.box(0,.964,1.187,1.364,.091,.398,hide)
  for(const s of sides){
    const x=.377*s
    rounded(g,'y',[[x,.871,-.106,.25,.073],[x,.997,-.027,.252,.08],[x,1.057,.013,.219,.072],[x,1.09,.031,.151,.05]],hide,16,.534,2)
    for(let f of sides){
      pipe(g,[[x+f*.183,.926,-.18],[x+f*.165,1.034,-.088],[x+f*.118,1.081,-.014]],.009,rim)
      g.rod([x+f*.072,1.053,.027],[x+f*.072,1.171,.034],.008,nickel)
    }
    for(let row of [0,1]){
      const z=row?.954:.021,top=row?1.177:1.26,w=row?.131:.141,bottom=top-.161
      rounded(g,'y',[[x,bottom,z,w*.84,.055],[x,bottom+.024,z,w,.069],[x,top-.034,z+.009,w*.984,.061],
        [x,top,z+.018,w*.79,.039]],hide,14,.52,2)
      for(let k of sides)pipe(g,line(10,t=>[x+k*w*.917,bottom+.106+.067*Math.cos(t*tau),z+.046*Math.sin(t*tau)]),.0034,rim,4)
    }
    g.box(s*.75,.914,.607,.059,.104,.953,dash)
    g.panel(s>0?'right':'left',()=>{
      g.box(s*.822,.542,-.418,.091,.638,1.063,dash)
      g.box(s*.802,.862,-.422,.099,.084,1.076,dash)
      g.box(s*.776,.711,-.42,.034,.224,1.037,hide)
      g.box(s*.754,.793,-.427,.014,.008,1.03,bronze)
      g.box(s*.73,.571,-.381,.114,.069,.59,rim)
      g.box(s*.748,.721,-.637,.036,.034,.114,nickel)
      g.rod([s*.785,.403,-.739],[s*.759,.403,-.739],.107,black,20)
    })
    g.rod([s*.697,.927,.199],[s*.621,1.288,.155],.021,black)
  }
  g.loft('z',[[.388,.949,-.968,.165,.034],[.388,.985,-.825,.197,.104],[.388,.997,-.714,.187,.097],[.388,.974,-.692,.18,.068]],dash,24,.36)
  g.rod([.388,.902,-.69],[.388,.991,-.531],.043,black,12)
  for(const s of sides)g.rod([.388,.95,-.619],[.388+s*.199,.996,-.628],.009,black,7,.014)
  steeringWheel(g,.388,.996,-.511,.153,-.309)
  g.rod([0,1.356,-.63],[0,1.272,-.603],.013,black)
  rounded(g,'z',[[0,1.267,-.626,.132,.034],[0,1.267,-.602,.144,.04],[0,1.267,-.584,.132,.036]],dash,12,.542,2)
  g.box(0,1.268,-.581,.252,.058,.008,nickel)
  g.rod([0,1.247,-.606],[0,1.122,-.602],.0023,bronze)
  g.oval(0,1.118,-.602,.019,.034,.01,bronze,8,4)
  for(let i=-1;i<2;i++)g.rod([i*.009,1.1,-.601],[i*.018,1.066,-.604],.004,color(24,0x9e2724),5,.007)
}

export function cabinDriver(g,persona){
  const skin=color(24,[0x91553b,0x9f6348,0x784531,0x935231][persona]),hair=color(24,persona===3?0x403634:0x181616)
  const coat=color(24,[0x26272b,0xceb693,0x123b35,0x238480][persona])
  const x=.389,w=persona===1?.907:persona===2?1.073:1
  g.loft('y',[[x,.881,-.215,.182*w,.119],[x,1.032,-.211,.217*w,.111],[x,1.101,-.207,.226*w,.095],
    [x,1.143,-.21,.126,.076],[x,1.164,-.217,.082,.069]],coat,14,.72)
  g.rod([x,1.093,-.221],[x,1.228,-.25],.074,skin,10)
  g.loft('y',[[x,1.132,-.291,.041,.056],[x,1.174,-.266,.078,.089],[x,1.23,-.254,.088,.103],
    [x,1.28,-.255,.091,.105],[x,1.321,-.248,.082,.088],[x,1.347,-.235,.038,.049]],skin,14,.87)
  g.oval(x,1.293,-.228,.103,.094,.126,hair,14,8)
  g.oval(x+.021,1.325,-.287,.094,.043,.072,hair,14,6)
  g.oval(x,1.22,-.351,.017,.026,.018,skin)
  if(persona===3){
    g.oval(x,1.334,-.254,.103,.049,.119,color(24,0xd8ded3),14,8)
    g.oval(x,1.317,-.363,.084,.008,.069,color(24,0x164f41),12,6)
    g.rod([x-.168,1.12,-.318],[x+.146,.868,-.341],.019,black)
  }
  if(persona===1){
    g.oval(x,1.184,-.137,.094,.136,.066,hair,14,6)
    g.rod([x-.081,1.143,-.236],[x+.116,1.132,-.243],.039,color(17,0xb3302f),10)
  } else {
    g.oval(x,1.169,-.316,.076,.042,.042,hair,12,5)
  }
  for(let s of sides){
    g.oval(x+s*.084,1.218,-.233,.016,.031,.026,skin,8,4)
    g.rod([x+s*.017,1.258,-.362],[x+s*.061,1.265,-.34],.006,hair)
    g.oval(x+s*.042,1.236,-.35,.023,.009,.006,hair,7,4)
    g.rod([x+s*.178,1.057,-.208],[x+s*.243,.939,-.373],.071,coat,9,.052)
    g.rod([x+s*.243,.939,-.373],[x+s*.157,1.044,-.529],.052,coat,9,.037)
    g.oval(x+s*.149,1.064,-.542,.039,.036,.045,skin,9,5)
  }
}

// The engine, boot lining and lower cabin can only be seen through a
// released panel. They are generated once when someone first opens one.
export function lowerCabin(g){
  const lining=color(24,0x363336),hide=color(23,0x403631)
  g.box(0,.367,.075,1.569,.084,2.14,lining)
  g.box(0,.568,-.968,1.614,.392,.064,black)
  g.box(0,.665,.988,1.508,.51,.08,hide)
  g.box(0,.535,.735,1.499,.197,.456,hide)
  for(const s of sides){
    const x=.377*s
    rounded(g,'y',[[x,.389,-.315,.208,.207],[x,.513,-.315,.246,.232],[x,.592,-.315,.219,.223]],hide,12,.45)
    rounded(g,'y',[[x,.491,-.214,.239,.081],[x,.72,-.162,.261,.092],[x,.892,-.109,.246,.079]],hide,12,.48)
    for(let i=-2;i<3;i++)g.rod([x+i*.066,.568,-.283],[x+i*.066,.886,-.193],.012,lining)
    g.box(s*.792,.268,-.422,.118,.135,1.093,carbon)
    g.box(s*.8,.337,-.422,.068,.008,.69,nickel)
    g.box(s*.786,.557,.159,.093,.639,.074,black)
  }
  g.box(0,.509,-.174,.232,.276,.865,carbon)
  g.rod([0,.632,-.388],[0,.787,-.355],.018,steel,10)
  g.oval(0,.78,-.355,.039,.047,.048,black)
  // Felt-lined luggage well, spare wheel cover and release strap.
  g.box(0,.515,1.948,1.382,.074,.635,lining)
  for(const s of sides){
    g.box(s*.627,.708,1.947,.089,.377,.649,black)
    g.box(0,.724,1.947+s*.302,1.21,.36,.041,black)
  }
  g.rod([0,.546,1.949],[0,.57,1.949],.258,black,32)
  g.box(0,.573,2.158,.16,.014,.035,steel)
  // Twin cam cover, plenum, induction hose, leads, battery and filler cap.
  g.box(0,.484,-1.789,1.387,.161,.997,black)
  g.box(0,.71,-1.757,.629,.249,.418,steel)
  g.box(0,.835,-1.706,.672,.071,.345,carbon)
  for(let i=-1;i<3;i++){
    const x=.133*i-.07
    g.box(x,.874,-1.714,.086,.009,.194,nickel)
    pipe(g,[[x,.737,-1.865],[x,.743,-2.018],[x,.647,-2.08],[x,.575,-2.082]],.043,nickel,8,8)
    pipe(g,[[x,.868,-1.562],[x,.867,-1.476],[x*.48,.718,-1.396]],.012,rubber,6,6)
  }
  g.box(-.482,.689,-1.735,.266,.195,.374,carbon)
  for(let i=0;i<7;i++)g.box(-.483,.793,-1.862+.042*i,.22,.016,.014,rubber)
  g.rod([-.391,.748,-1.69],[-.26,.781,-1.69],.057,rubber,12)
  g.box(.475,.702,-1.722,.236,.207,.35,black)
  for(const s of sides)g.box(.475+s*.071,.824,-1.835,.048,.037,.052,s>0?0xb9271b:nickel)
  g.rod([.492,.559,-2.057],[.492,.744,-2.057],.078,0xb2b196,12)
  g.rod([.492,.744,-2.057],[.492,.778,-2.057],.042,0xefaa27,12)
  for(const s of sides)g.box(s*.638,.691,-1.773,.079,.267,.901,black)
}
