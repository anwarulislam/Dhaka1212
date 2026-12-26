import {Quaternion,Vector3 as V3} from 'three'
import {color,black,steel,chrome,nickel,rubber,bronze,sides,tau,v,between,superpow,smoothRows,sweep,pipe,band,rounded,fastener,strip,sheet} from './vehicle-detail.js'

const cowhide=color(23,0x242428), leather=color(23,0x18191c), seam=color(23,0x3c3b3b),
  piping=color(23,0x8a2324), milk=color(17,0xddd7c3), linen=color(17,0xd4cab1),
  bottle=color(17,0x10332c), scarf=color(17,0x9d1821), brass=color(26,0xd8ac59)
const mix=(a,b,t)=>a+(b-a)*t
function wrinkled(t,a,k){
  const base=Math.sin(t*45+1.5*Math.sin(a*3+t*4))+.48*Math.sin(t*86+Math.cos(a*4))
  const fine=.37*Math.cos(a*6+t*9)+.23*Math.cos(a*14+t*13)
  return base*k+fine*.004
}
function spline(rows,t){
  const i=Math.max(0,Math.min(rows.length-1.00001,t*(rows.length-1))),j=Math.floor(i)
  return between(rows[j],rows[j+1],i-j)
}
function sewn(g,points,width,thread=seam){
  pipe(g,points,width,thread,5)
}
function patch(g,point,code,n=12,m=8){
  const first=g.pos.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,t=j/m,k=first+j*(n+1)+i
    g.add(point(u,t),0xffffff,code,u,t)
    if(i&&j)g.indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
  }
}
function fabricBand(g,p,angleA,angleB,t0,t1,col,m=28){
  const a=[],b=[]
  for(let j=0;j<=m;j++){
    const q=mix(angleA,angleB,j/m)
    a.push(p(t0,q,.0016));b.push(p(t1,q,.0016))
  }
  strip(g,a,b,col)
}
export function helmet(g,persona){
  const shell=color(22,persona==='cholo'?0x087a67:persona==='nila'?0xe3dcd0:persona==='babu'?0x182024:0xab1518)
  const trim=persona==='babu'?bronze:chrome
  const rows=smoothRows([
    [1.428,-.236,.108,.157],[1.443,-.229,.124,.177],[1.466,-.221,.131,.196],
    [1.508,-.214,.137,.197],[1.569,-.212,.148,.185],[1.622,-.211,.148,.176],
    [1.661,-.208,.139,.161],[1.701,-.209,.114,.128],[1.725,-.212,.077,.091],
    [1.739,-.212,.036,.044],[1.744,-.212,.002,.003]
  ],3)
  function point(t,a,r=0) {
    const [y,z,w,d]=spline(rows,t)
    return [(w+r)*superpow(Math.cos(a),.86),y+Math.sin(a)*.015*(1-t),(d+r)*superpow(Math.sin(a),.89)+z]
  }
  const n=48
  const mesh=rows.map((row,j)=>Array.from({length:n},(_,i)=>point(j/(rows.length-1),tau*i/n)))
  g.skin(mesh,shell,true,true)
  fabricBand(g,point,0,tau,.003,.081,black,48)
  fabricBand(g,point,0,tau,.086,.094,nickel,48)
  // A wraparound smoked visor with rubber seals and moulded chin vents.
  const visor=color(19,0x182933)
  const path=(v,a)=>{
    const q=Math.sin(a)
    return point(mix(.12+.137*q,.438+.086*q,v),-a,.006+.008*q)
  }
  const screen=Array.from({length:7},(_,j)=>Array.from({length:37},(_,i)=>path(j/6,.105+2.93*i/36)))
  sheet(g,(u,v)=>path(v,.105+u*2.93),48,9,visor)
  for(let t of [0,1])pipe(g,screen[t?6:0],t?.0054:.0034,black)
  for(let s of sides){
    const side=(q,r,h)=>point(q,s>0?r:Math.PI-r,h)
    for(let i=0;i<3;i++){
      const stripe=k=>Array.from({length:20},(_,j)=>{
        const t=j/19
        return side(.216+.135*Math.pow(1-t,2)+.149*t*t+.059*i+k*.053,.09+t*1.39,.002)
      })
      strip(g,stripe(0),stripe(i===1?.33:1),i===1?trim:black)
    }
    const ax=[s*.143,1.561,-.223],bx=[s*.159,1.561,-.223]
    g.rod(ax,bx,.032,black,24)
    g.rod(bx,[s*.162,1.561,-.223],.024,steel,24)
    fastener(g,s*.161,1.561,-.223,s,.012,nickel)
    for(let i=0;i<4;i++){
      const a=.88+i*.124
      pipe(g,[side(.159,-a,.003),side(.217,-a-.085,.004)],.004,black)
    }
    pipe(g,[side(.53,-.91,.003),side(.591,-.782,.003),side(.645,-.625,.003)],.006,black,8,7)
    pipe(g,[side(.518,-.912,.004),side(.588,-.753,.004)],.002,trim)
  }
  for(let j=0;j<3;j++){
    const arc=Array.from({length:54},(_,k)=>{
      const f=k/53,phi=f<.5?Math.PI/2:-Math.PI/2
      return point((f<.5?.606+.78*f:1.495-f),phi,.002)
    })
    for(let i=0;i<arc.length;i++){
      const p=arc[i];p[0]=(j-1)*.012
      if(i>=22&&i<=31)p[1]+=.002
    }
    pipe(g,arc,j===1?.007:.0022,j===1?black:trim)
  }
  rounded(g,'y',[[0,1.442,-.224,.095,.137],[0,1.477,-.203,.116,.152]],leather,24)
  // Rear air channels, rubber diffuser and paired reflective face stripes.
  for(let s of sides){
    const rear=(a,t,d)=>point(t,Math.PI/2+a*s,d)
    for(let v=0;v<2;v++){
      const vents=Array.from({length:17},(_,i)=>rear(.23+.74*i/16,.189+.035*v+.065*(i/16)**2,.0035))
      pipe(g,vents,.0044,v?steel:leather,6)
    }
    sheet(g,(u,t)=>rear(.083+.404*u,.519+t*.057+.048*u,.005),13,4,leather)
    for(let v=0;v<3;v++)pipe(g,Array.from({length:12},(_,i)=>rear(.104+.373*i/11,.525+v*.018+.048*i/11,.0057)),.0016,steel,5)
    pipe(g,Array.from({length:19},(_,i)=>rear(.295+.627*i/18,.091+.012*i/18,.003)),.0032,color(25,0xfdd59b),6)
  }
  g.oval(0,1.602,-.024,.056,.024,.007,creamInk,20,8)
  g.oval(0,1.602,-.018,.049,.018,.006,black,20,8)
  for(let i=-1;i<=1;i++)g.rod([i*.019-.008,1.593,-.01],[i*.019+.005,1.609,-.01],.003,trim)
  g.loft('y',[[0,1.446,-.396,.038,.012],[0,1.476,-.411,.063,.011],[0,1.489,-.409,.054,.012]],black,12,.55)
  g.rod([-.042,1.478,-.423],[.042,1.478,-.423],.0031,steel)
}
const creamInk=color(22,0xdddbc7)
function sneaker(g,s,babu){
  const x=s*.207,col=babu?color(23,0x402822):leather
  rounded(g,'y',[[x,.287,.089,.054,.137],[x,.297,.089,.061,.142],[x,.32,.089,.061,.143],[x,.327,.089,.06,.141]],babu?black:milk,18,.59,2)
  rounded(g,'y',[[x,.314,.089,.062,.14],[x,.338,.09,.061,.14],[x,.35,.093,.059,.134],
    [x,.372,.128,.06,.098],[x,.394,.172,.062,.059],[x,.433,.185,.059,.046]],col,20,.73)
  for(let i=0;i<6;i++){
    const y=.361+i*.007,z=.026+i*.014
    g.rod([x-.039,y,z],[x+.039,y+.003,z+.013],.0038,babu?leather:seam)
    g.rod([x-.039,y+.003,z+.013],[x+.039,y,z],.0038,babu?leather:seam)
  }
  if(!babu) {
    for(let i=0;i<3;i++)g.rod([x+s*.061,.329,.04+i*.023],[x+s*.057,.361,.077+i*.023],.0051,seam,5)
    g.rod([x-.043,.333,.228],[x+.043,.333,.228],.0045,piping,6)
    g.rod([x,.346,.225],[x,.411,.241],.011,black)
  }
}
function trousers(g,s,nila,babu){
  const hip=s*(nila?.096:babu?.115:.103),leg=s*.208
  const jeans=color(24,nila?0x273132:babu?0x19191d:0x304660)
  const edge=nila||babu?seam:color(24,0x5c687a)
  const rows=smoothRows([
    [hip,.906,.19,.1,.083],[hip+s*.02,.881,.121,.102,.114],[s*.159,.836,.018,.095,.101],
    [s*.188,.763,-.105,.084,.09],[leg,.722,-.177,.078,.087],[leg,.675,-.215,.078,.087],
    [leg,.625,-.189,.074,.079],[leg,.568,-.113,.072,.078],[leg,.504,-.021,.074,.079],
    [leg,.455,.062,.064,.068],[leg,.413,.134,.058,.066],[leg,.39,.184,.061,.066],[leg,.383,.194,.057,.048]
  ],4)
  const rings=sweep(g,rows,jeans,26,[s,0,0],(t,a)=>{
    const cuff=Math.exp(-((t-.845)**2)/.016)
    const knee=Math.exp(-((t-.45)**2)/.012)
    return wrinkled(t,a,.0016+.0042*cuff+.0031*knee)
  })
  for(const j of [0,1,13]){
    const points=rings.slice(2,-2).map(loop=>loop[j])
    sewn(g,points,j===0?.0025:.0015,edge)
  }
  strip(g,rings.at(-3),rings.at(-2),edge)
  if(s<0){
    // Articulate each leg section about the knee instead of scaling the cloth.
    const planted=smoothRows([
      [hip,.906,.19],[hip-.02,.857,.119],[-.168,.774,.059],[-.214,.689,.001],
      [-.239,.596,-.049],[-.254,.48,-.085],[-.269,.406,-.064],[-.283,.335,-.016],
      [-.294,.265,.034],[-.307,.187,.098],[-.311,.137,.143],[-.315,.109,.158],[-.315,.101,.157]
    ],4)
    const tangent=(path,j)=>v(path[Math.min(path.length-1,j+1)]).sub(v(path[Math.max(0,j-1)])).normalize()
    const rotation=rows.map((_,j)=>new Quaternion().setFromUnitVectors(tangent(rows,j),tangent(planted,j)))
    const base=g.bootStart,n=26,bodySize=(rows.length+2)*n,seamSize=(rows.length-4)*5
    const top=g.pos.length
    g.plantOffset=i=>{
      if(i>=top)return [-.108,-.282,-.037]
      const k=(i-base)/3
      let j
      if(k<rows.length*n)j=Math.floor(k/n)
      else if(k<bodySize)j=k<bodySize-n?0:rows.length-1
      else if(k<bodySize+3*seamSize)j=2+Math.floor(((k-bodySize)%seamSize)/5)
      else j=rows.length-3
      const orig=v(g.pos.slice(i,i+3))
      return orig.clone().sub(v(rows[j])).applyQuaternion(rotation[j]).add(v(planted[j])).sub(orig).toArray()
    }
  }
  sneaker(g,s,babu)
}

function glove(g,s,babu,nila){
  const x=.316*s,y=.984,z=-.427,col=babu||nila?color(17,babu?0x8a4e2d:0xac694a):leather
  g.oval(x,y+.013,z,.054,.043,.069,col,14,8)
  for(let k=0;k<4;k++) {
    const u=x+(.034-k*.022)*s
    pipe(g,[[u,y+.039,z+.02],[u,y+.047,z-.019],[u,y+.028,z-.047],[u,y-.008,z-.047],[u,y-.025,z-.028]],.0125,col,8,7)
    if(!nila&&!babu)g.oval(u,y+.048,z-.011,.012,.008,.018,black,8,5)
  }
  pipe(g,[[x-.032*s,y+.01,z+.01],[x-.05*s,y-.012,z],[x-.052*s,y-.022,z-.014]],.015,col,8,5)
}
function trim(g,rings,start,end,paint){
  const band=rings.slice(start,end+1).map(row=>{
    const ctr=row.reduce((vec,p)=>vec.add(v(p)),v([0,0,0])).divideScalar(row.length)
    return row.map(q=>v(q).sub(ctr).multiplyScalar(1.031).add(ctr).toArray())
  })
  g.skin(band,paint,false)
}
function sleeve(g,s,nila,babu){
  const x=(nila?.184:babu?.217:.198)*s
  const col=nila?linen:babu?bottle:cowhide
  const rows=smoothRows([
    [x,1.411,-.104,.048,.042],[x+s*.005,1.369,-.091,.083,.084],
    [x+s*.022,1.32,-.072,.088,.092],[x+s*.045,1.259,-.033,.078,.079],
    [s*.278,1.187,-.016,.071,.076],[s*.295,1.151,-.036,.072,.072],
    [s*.311,1.119,-.102,.07,.068],[s*.32,1.094,-.173,.068,.071],
    [s*.324,1.065,-.237,.059,.056],[s*.322,1.037,-.315,.052,.054],
    [s*.319,1.023,-.349,.048,.049],[s*.317,1.01,-.381,.042,.042]
  ],4)
  if(nila)for(const r of rows){r[3]*=.88;r[4]*=.875}
  const rings=sweep(g,babu?rows.slice(0,15):rows,col,22,[s,0,0],(t,a)=>{
    const elbow=Math.exp(-((t-.475)**2)/.016)
    return wrinkled(t,a,.0026+.0035*elbow)
  })
  if(babu) {
    sweep(g,rows.slice(13).map((r,i)=>[r[0],r[1],r[2],r[3]*.812,r[4]*.802]),color(17,0x874d31),18,[s,0,0])
    trim(g,rings,12,14,brass)
    if(s===-1){
      const a=rows.at(-7),b=rows.at(-4)
      g.rod(a,b,.048,brass,16)
      g.oval(a[0]-.042,a[1]+.007,a[2]-.02,.016,.026,.027,brass,12,8)
      g.oval(a[0]-.05,a[1]+.007,a[2]-.02,.012,.02,.021,black,12,8)
    }
  }else{
    trim(g,rings,40,41,nila?scarf:seam)
    trim(g,rings,41,43,nila?brass:leather)
    for(const k of [0,4,17])sewn(g,rings.slice(3,-4).map(loop=>loop[k]),.0017,nila?milk:seam)
    if(!nila){
      trim(g,rings,10,12,piping)
      trim(g,rings,12,13,color(23,0x6a2927))
      trim(g,rings,31,32,seam)
      for(let i=0;i<5;i++)sewn(g,rings[3+i].slice(0,10),.0028,leather)
    }
  }
  glove(g,s,babu,nila)
}

function clothing(g,nila,babu,service){
  const w=nila?.861:babu?1.102:1
  const rows=smoothRows([
    [.926,.165,.164,.146],[.942,.16,.18,.147],[.965,.159,.178,.143],
    [.983,.16,.184,.154],[1.038,.137,.18,.151],[1.104,.088,.166,.149],
    [1.208,.005,.187,.151],[1.293,-.053,.213,.152],[1.345,-.081,.216,.146],
    [1.385,-.104,.217,.131],[1.409,-.122,.179,.119],[1.434,-.134,.113,.092],
    [1.448,-.138,.069,.074]
  ],4)
  const point=(t,a,r=0)=>{
    const [y,z,rx,rz]=spline(rows,t)
    const dr=wrinkled(t,a,.0038+.006*Math.exp(-((t-.344)**2)/.011))+.002*Math.sin(a*19+t*14)
    return [superpow(Math.cos(a),.84)*(rx*w+dr+r),y,z+superpow(Math.sin(a),.84)*(rz+dr+r)]
  }
  const n=48
  const loops=rows.map((_,j)=>Array.from({length:n},(_,k)=>point(j/(rows.length-1),k*tau/n)))
  g.skin(loops,service?color(17,0x147866):nila?linen:babu?bottle:cowhide,true,true)
  if(!babu){
    fabricBand(g,point,0,tau,.045,.151,nila?linen:leather,48)
    for(let t of [.041,.11,.145,.87]){
      const path=Array.from({length:n+1},(_,i)=>point(t,tau*i/n,.002))
      sewn(g,path,.0024,nila?milk:seam)
    }
  }
  for(let s of sides) {
    if(!babu){
      for(let a of [.716,.759,2.428]){
        const pts=Array.from({length:30},(_,k)=>{
          const t=.163+k*.0211
          return point(t,Math.PI/2+s*(a+.063*Math.cos(t*tau)),.003)
        })
        sewn(g,pts,.0018,nila?milk:seam)
      }
    }
    if(!nila&&!babu) {
      for(let f=0;f<3;f++) {
        const p=Array.from({length:20},(_,k)=>point(.712+.02*f-.069*Math.sin(k/19*Math.PI),Math.PI/2+s*k*.074,.004))
        sewn(g,p,f===1?.005:.002,f===1?piping:seam)
      }
      const pocket=[.291,.325,.39,.45,.5].map((t,i)=>point(t,Math.PI/2+s*(2.254-.066*i),.006))
      sewn(g,pocket,.005,leather)
      g.oval(...pocket.at(-1),.005,.012,.005,nickel,7,4)
      const collar=Array.from({length:16},(_,i)=>point(.753+i*.0119,-Math.PI/2+s*(.05+i*.027),.008))
      sewn(g,collar,.012,leather)
    }
  }
  // Small embroidered wing patch pressed to the jacket instead of a floating panel.
  if(!nila&&!babu) {
    const zip=Array.from({length:37},(_,j)=>point(.059+.022*j,-Math.PI/2,.006))
    pipe(g,zip,.005,steel)
    for(let j=1;j<zip.length;j+=2)g.rod([-.007,zip[j][1],zip[j][2]],[.007,zip[j][1],zip[j][2]],.0014,nickel,4)
    patch(g,(u,t)=>point(.498+t*.129,Math.PI/2+(.32-u)*.684,.009),4)
    if(service){
      fabricBand(g,point,0,tau,.352,.394,color(17,0xe0e2b9))
      fabricBand(g,point,0,tau,.318,.332,color(17,0xbbcf61))
    }else courierKit(g,point)
    fabricBand(g,point,0,tau,.862,.93,leather,42)
    for(let i=0;i<4;i++) {
      const a=Array.from({length:24},(_,j)=>point(.252+i*.016+.013*Math.cos(j*.174),.508+j*.092,.002))
      sewn(g,a,.0016,leather)
    }
  }
  if(babu){
    // Staggered sprays of gold leaves follow the shirt around the back.
    for(let row=0;row<5;row++)for(let j=0;j<12;j++){
      const a=(j+.36*(row%2))*tau/12,t=.081+row*.163
      for(let k=0;k<5;k++){
        const s=k%2?-1:1,u=t+.013*k
        g.quad(point(u,a,.005),point(u+.034,a+s*.067,.006),point(u+.047,a+s*.133,.005),point(u+.016,a+s*.075,.006),color(17,0x97703a))
      }
    }
    const chain=Array.from({length:27},(_,i)=>point(.863-.217*Math.sin(Math.PI*i/26),-Math.PI/2+(i-13)*.063,.009))
    sewn(g,chain,.0033,brass)
  }
  if(nila) {
    g.loft('y',[[0,.834,.195,.174,.126],[0,.917,.156,.177,.162],[0,.966,.143,.161,.139]],linen,24)
    const strap=Array.from({length:34},(_,i)=>point(.038+.824*i/33,Math.PI/2+.985-i*.057,.01))
    pipe(g,strap,.014,leather)
    const bag=color(23,0x6d3f24)
    rounded(g,'y',[[-.117,.889,.272,.097,.044],[-.119,.907,.268,.13,.059],[-.118,1.035,.238,.127,.058],[-.118,1.061,.235,.101,.048]],bag,18,.44)
    g.box(-.119,.981,.312,.223,.081,.012,color(23,0x935932))
    g.box(-.119,.95,.322,.027,.035,.008,brass)
    windScarf(g)
    g.oval(.021,1.439,-.003,.056,.059,.067,color(23,0x191614),16,8)
  }
}
export function* buildRider(g,persona){
  const nila=persona==='nila',babu=persona==='babu'
  const jeans=color(24,nila?0x212c2b:babu?0x1b1b20:0x314761)
  rounded(g,'y',[[0,.792,.162,.127,.091],[0,.855,.181,.17,.137],[0,.927,.166,.172,.151],[0,.992,.129,.152,.132]],jeans,24,.74)
  g.bootStart=g.pos.length
  trousers(g,-1,nila,babu)
  g.bootEnd=g.pos.length
  trousers(g,1,nila,babu)
  yield
  clothing(g,nila,babu,persona==='cholo')
  yield
  for(let s of sides)sleeve(g,s,nila,babu)
  yield
  g.rod([0,1.376,-.152],[0,1.494,-.181],.078,leather,18)
  helmet(g,persona)
}

// The courier's pouch follows the torso's tuck morph. Strap depth is sampled
// from the jacket so the webbing conforms to the shoulders through the bend.
function courierKit(g,point){
  const canvas=color(24,0x343829),webbing=color(24,0x1c211d),piping=color(23,0x39382e)
  const orange=color(17,0xd65723),reflector=color(25,0xede4bf)
  function tape(t,u,d=.015){
    const a=Math.PI*.5+.946-1.78*t+.291*u
    return point(.218+t*.627,a,d)
  }
  sheet(g,(u,t)=>tape(t,u-.5),5,37,webbing)
  for(let u of [-.45,.45]){
    const cord=Array.from({length:37},(_,i)=>tape(i/36,u,.017))
    pipe(g,cord,.003,u>0?orange:piping,5)
  }
  for(let k=0;k<3;k++)sheet(g,(u,t)=>tape(.632+t*.022+k*.041,u*.54-.275,.019),3,2,k===1?reflector:orange)
  const pack=(x,y,z=0)=>[
    -.045+x*.969-y*.241,
    1.043+y*.948+x*.242+z*.46,
    .301+x*-.116-y*.524+z+.017*Math.cos(x*11)
  ]
  const slices=[[.098,.056,-.028],[.137,.076,-.012],[.152,.084,.009],[.148,.079,.037],[.129,.063,.056],[.086,.047,.061]]
  const ring=(w,h,z,a)=>pack(w*superpow(Math.cos(a),.475),h*superpow(Math.sin(a),.475),z)
  const loops=smoothRows(slices,3).map(d=>Array.from({length:32},(_,k)=>ring(...d,tau*k/32)))
  g.skin(loops,canvas,true)
  for(let i of [2,8,11])pipe(g,[...loops[i],loops[i][0]],.0022,i===11?piping:webbing,6)
  const flap=(x,y,z)=>pack(x,y,z+.002*Math.sin(x*84))
  sheet(g,(u,v)=>flap(.242*(u-.5),.003+v*.059-.011*Math.sin(u*Math.PI),.065-v*.005),24,7,orange)
  for(let i of [0,1])pipe(g,Array.from({length:17},(_,j)=>flap(.242*(j/16-.5),.004+i*.058-.011*Math.sin(j*Math.PI/16),.066-i*.005)),.0025,webbing)
  for(let u of [-.082,.082]){
    sheet(g,(t,v)=>pack(u+(t-.5)*.019,-.051+.121*v,.067),3,3,webbing)
    for(let v of [-.021,.002])pipe(g,[pack(u-.013,v,.069),pack(u+.013,v,.069)],.0036,nickel)
    for(let s of sides)pipe(g,[pack(u+s*.013,-.021,.069),pack(u+s*.013,.002,.069)],.0025,nickel)
  }
  sheet(g,(t,v)=>pack((t-.5)*.122,.012+.011*v,.071),8,3,reflector)
  for(let j=0;j<5;j++)pipe(g,[pack(-.047+.025*j,-.021,.064),pack(-.034+.025*j,-.021,.064)],.0013,color(17,0xb1a584),4)
  for(let s of sides){
    const rail=[pack(s*.116,.046,.054),pack(s*.141,.053,.032),pack(s*.147,.035,.017)]
    pipe(g,rail,.007,webbing,7,7)
    g.rod(rail[0],pack(s*.114,.027,.067),.004,bronze,6)
  }
}

function windScarf(g){
  // A folded cotton weave. A double-curved path winds around the neck and
  // opens into a wider trailing panel with selvedges and individual tassels.
  const rows=smoothRows([
    [-.117,1.403,.04,.09],[-.084,1.425,-.192,.082],[.053,1.406,-.254,.071],
    [.127,1.424,-.082,.074],[.116,1.411,.021,.078],[.02,1.383,.079,.081],
    [-.108,1.388,.067,.073],[-.165,1.36,.082,.054],[-.114,1.284,.159,.054],
    [-.038,1.216,.227,.063],[.044,1.125,.277,.079],[.102,1.028,.338,.071],
    [.13,.954,.395,.068],[.144,.875,.447,.082]
  ],4)
  function shawl(u,v,z=0){
    const [x,y,w,width]=spline(rows,v),k=2*u-1
    const [ax,ay,az]=spline(rows,Math.max(0,v-.012))
    const [bx,by,bz]=spline(rows,Math.min(1,v+.012))
    const along=new V3(bx-ax,by-ay,bz-az).normalize()
    const a=Math.min(1,Math.max(0,(v-.48)/.15))
    const roll=.32*Math.cos(17*v)+.14*Math.sin(k*5+v*6)
    const cross=new V3(a,1-a,.02).cross(along).normalize()
    const side=along.clone().cross(cross).normalize().applyAxisAngle(along,roll)
    const normal=along.clone().cross(side)
    const pleat=.007*Math.cos(k*7+v*4)+.005*Math.sin(k*12+v*12)+z
    return new V3(x,y,w).addScaledVector(side,k*width).addScaledVector(normal,pleat).toArray()
  }
  sheet(g,shawl,21,64,scarf)
  for(let s of sides){
    const border=(a,b)=>sheet(g,(u,v)=>shawl(.5+s*(a+b*u),v,.0015),3,64,b<.02?color(17,0xf29d41):color(17,0x5b1119))
    border(.419,.037);border(.461,.019)
  }
  for(let j=0;j<3;j++)sheet(g,(u,v)=>shawl(u,.936+.018*j+v*.006,.002),21,3,j===1?milk:brass)
  for(let i=0;i<15;i++){
    const p=shawl(i/14,1)
    g.rod(p,[p[0]+.004*Math.cos(i),p[1]-.029-.011*Math.sin(i*4),p[2]+.019],.0027,i%3?scarf:brass,5,.0012)
  }
}
