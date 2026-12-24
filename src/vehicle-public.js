import {color,body,black,steel,chrome,nickel,rubber,bronze,carbon,sides,tau,smoothRows,sweep,pipe,band,rounded,fastener,mirrored,strip,sheet,badge} from './vehicle-detail.js'

const white=0xffffff,gold=color(22,0xeeae2e),burgundy=color(23,0x6f2324),canvas=color(25,0x1e1e21),
  brass=color(26,0xd6a348),green=color(22,0x0d6b4c),glass=color(19,0x21303a)
const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const awning=(q,h,x,z)=>[Math.cos(q)*x,h,z]
function ornament(g,x,y,z,size,s){
  for(let j=0;j<8;j++){
    const a=tau*j/8
    g.oval(x,y+size*Math.sin(a),z+size*Math.cos(a),.0067,size*.389,size*.389,j%2?gold:0xdf3644,6,4)
  }
  g.oval(x+s*.007,y,z,.009,size*.677,size*.677,0xeac492,9,5)
}
export function autoDetails(g,lamps,stop) {
  const col=g.hero?body:0x06844e
  // The wheel wells project past the body rather than cutting into the cabin.
  for(let s of sides) {
    const fender=(u,t)=>{
      const a=Math.PI*(u-.5)
      return [s*(.601+t*.081),.248+(.263-.024*t*t)*Math.cos(a),.772+.266*Math.sin(a)]
    }
    sheet(g,fender,g.hero?23:10,3,col)
    pipe(g,points(18,k=>fender(k,1)),.011,nickel,5)
    g.box(s*.615,.296,1.035,.102,.213,.029,rubber)
    g.box(s*.601,.559,.94,.089,.132,.61,col)
    const edge=mirrored([[.611,.43,.476],[.641,.44,.663],[.642,.48,.969],[.616,.508,1.198],[.53,.528,1.294],[.324,.523,1.313]],s)
    pipe(g,edge,.015,chrome,6,10)
    g.box(s*.465,.759,1.305,.159,.316,.047,black)
    for(let j=0;j<3;j++)g.box(s*.471,.666+j*.063,1.344,.121,.009,.009,0x821a1e)
    g.rod([s*.635,.867,.038],[s*.635,1.511,.038],.014,nickel)
  }
  if(!g.hero)return
  // Wraparound windshield and recessed perimeter seals.
  const screen=(u,t)=>{
    const q=u*2-1
    return [q*(.529-.036*t),.971+t*.573,-1.257+.157*t+.071*q*q]
  }
  sheet(g.panes,screen,22,11,glass)
  for(let i of [0,1]) {
    const p=points(18,t=>screen(t,i))
    pipe(g,p,.019,black,8);pipe(g,p.map(([x,y,z])=>[x,y-.009,z-.015]),.007,nickel)
    pipe(g,points(11,t=>screen(i,t)),.021,black,8)
  }
  const wiper=points(10,t=>screen(.258+t*.559,.081+.363*t))
  pipe(g,wiper.map(([x,y,z])=>[x,y,z-.008]),.012,carbon)
  pipe(g,[[.188,.962,-1.265],[-.017,1.122,-1.238]],.011,steel)
  // Stitched canopy edges, roof loops, door locks and rivets.
  for(let s of sides) {
    const p=mirrored([[.5,.95,-1.203],[.524,1.426,-1.088],[.534,1.536,-1.032],[.589,1.573,-.878],[.646,1.573,-.586],[.659,1.573,.495],[.621,1.569,1.017],[.58,1.549,1.183],[.494,1.543,1.272],[.305,1.545,1.316],[0,1.545,1.322]],s)
    pipe(g,p,.017,canvas,8,48)
    pipe(g,p.map(([x,y,z])=>[x*1.02,y+.023,z*1.004]),.006,steel,5,48)
    for(let z of [-.721,.662]){
      const arch=points(16,i=>[s*.648*Math.cos(i*Math.PI/2),1.556+.258*Math.pow(Math.sin(i*Math.PI/2),.62),z])
      pipe(g,arch,.013,carbon)
    }
    g.box(s*.65,.854,-.005,.026,.025,1.327,nickel)
    g.box(s*.657,.469,-.029,.026,.018,1.313,gold)
    g.box(s*.672,.751,-.023,.047,.063,.149,steel)
    g.rod([s*.696,.746,-.051],[s*.719,.746,-.051],.021,chrome,12)
    for(let j=0;j<7;j++)fastener(g,s*.649,.424,-.596+j*.164,s,.008,brass)
    for(let z of [-.651,.635])for(let t of [.552,.767,1.272]){
      g.rod([s*.661,t,z],[s*.661,t+.067,z],.014,chrome)
    }
    for(let j=0;j<7;j++)g.box(s*.662,.288,-.563+j*.144,.078,.015,.013,black)
    g.rod([s*.607,.296,-.799],[s*.608,.318,-.487],.032,steel)
    g.box(s*.572,.631,-.678,.092,.364,.176,col)
    rounded(g,'y',[[s*.552,.49,-.734,.054,.112],[s*.553,.591,-.747,.061,.156],[s*.554,.866,-.773,.063,.183],[s*.554,.931,-.786,.054,.161]],col,14,.54,2)
    pipe(g,mirrored([[.608,.93,-.736],[.579,.96,-.904],[.484,.959,-1.133],[.317,.959,-1.186],[0,.959,-1.211]],s),.011,gold,7,17)
    g.rod([s*.178,.868,-1.187],[s*.181,.868,-1.23],.021,nickel,9)
    g.rod([s*.063,.219,-1.081],[s*.083,.545,-.958],.019,steel,10)
    g.rod([s*.079,.231,-1.081],[s*.08,.426,-1.008],.027,col,10)
    g.rod([s*.432,.776,-1.129],[s*.432,.776,-1.177],.057,nickel,16)
    g.oval(s*.432,.774,-1.169,.053,.034,.025,0xca641d,16,7)
    g.rod([s*.598,.964,-.74],[s*.671,1.451,-.677],.027,col,8)
    g.oval(s*.746,1.156,-.918,.052,.071,.016,chrome,14,6)
    g.rod([s*.576,1.291,.136],[s*.576,1.29,.592],.012,chrome,7)
    g.rod([s*.522,.468,1.287],[s*.522,.301,1.312],.022,chrome,10)
    ornament(g,s*.655,.655,.392,.101,s)
    for(let j=0;j<4;j++) {
      const x=.217+j*.084
      g.rod([s*x,.621,1.315],[s*x,.621,1.326],.009,chrome,7)
    }
  }
  // Front projector housing and stepped rear grille.
  g.rod([0,.673,-1.21],[0,.673,-1.279],.148,black,36)
  g.rod([0,.673,-1.278],[0,.673,-1.296],.138,chrome,36)
  g.rod([0,.673,-1.295],[0,.673,-1.301],.116,carbon,32)
  lamps.rod([0,.673,-1.302],[0,.673,-1.307],.093,0xffedbd,28)
  g.box(0,.873,-1.226,.355,.177,.017,black)
  g.decal(0,.875,-1.237,.331,.155,3,-1)
  g.box(0,.689,1.321,.381,.208,.016,iron)
  g.decal(0,.689,1.338,.338,.177,3)
  g.box(0,.29,1.278,1.172,.047,.061,steel)
  g.box(0,.391,1.352,1.193,.015,.016,chrome)
  for(let j=0;j<4;j++)g.box(0,.482+.027*j,1.327,.645,.012,.02,nickel)
  g.rod([.402,.206,1.077],[.409,.209,1.34],.043,nickel,16)
  g.rod([.409,.209,1.34],[.41,.209,1.347],.031,black,12)
  const roof=(u,t)=>[(u-.5)*1.109,1.825-.062*(u*2-1)**4-.031*(t*2-1)**4,-.775+t*1.702]
  sheet(g,roof,20,12,canvas)
  g.box(0,.871,.488,1.159,.021,.039,steel)
}
const iron=color(20,0x2e3338)

export function busDetails(g,lamps,bodyPaint) {
  const w=g.hero?20:8
  for(let s of sides){
    for(let z of [-2.932,2.765]){
      pipe(g,points(w,t=>[s*1.213,.511+.554*Math.sin(t*Math.PI),z-.555*Math.cos(t*Math.PI)]),.032,iron,6)
      g.box(s*1.058,.278,z+.555,.315,.341,.033,rubber)
    }
    pipe(g,mirrored([[1.209,.449,4.584],[1.139,.449,4.798],[.764,.449,4.843],[0,.449,4.841]],s),.029,nickel)
    for(let k=0;k<3;k++)lamps.oval(s*(.49+k*.224),2.868,-4.758,.061,.022,.031,0xffc352,7,4)
  }
  if(!g.hero)return
  for(let s of sides){
    for(let j=0;j<9;j++) {
      const z=-4.012+j*1.003
      if(!(s===-1&&(j===0||j===8))){
        g.box(s*1.244,1.712,z,.021,.034,.972,nickel)
        g.box(s*1.237,1.82,z,.024,.019,.974,steel)
        g.box(s*1.238,2.534,z,.026,.025,.973,nickel)
        g.box(s*1.231,1.99,z-.48,.022,1.091,.033,rubber)
      }
      const h=.319+.17*(j%2)
      if(j===0||j===8||j>1&&j<7)g.box(s*1.208,.393,z,.04,.023,.977,nickel)
    }
    g.box(s*1.234,1.394,0,.021,.053,9.297,bronze)
    g.box(s*1.229,2.688,0,.024,.021,9.292,nickel)
    for(let i=0;i<29;i++)fastener(g,s*1.249,1.395,-4.398+i*.313,s,.013,nickel)
    for(let k=0;k<4;k++){
      const z=-1.564+k*1.041
      g.box(s*1.224,.47,z,.021,.039,.116,chrome)
      g.box(s*1.221,.484,z-.511,.011,.228,.012,black)
    }
    for(let j=0;j<2;j++){
      const x=s*(.784+j*.179)
      g.rod([x,.821,-4.788],[x,.821,-4.813],.09,chrome,18)
      g.rod([x,.821,-4.813],[x,.821,-4.819],.079,black,18)
      lamps.rod([x,.821,-4.819],[x,.821,-4.821],.066,0xfff5d1,18)
    }
    g.box(s*.887,.432,-4.791,.404,.174,.12,black)
    g.box(s*.887,.432,-4.855,.214,.077,.022,nickel)
    g.rod([s*1.123,.577,-4.795],[s*1.123,1.396,-4.793],.023,chrome,8)
    g.rod([s*1.106,2.658,-4.792],[s*1.109,2.748,-4.74],.033,steel)
    for(let i=0;i<13;i++)g.box(s*(.042+i*.064),1.336,-4.825,.04,.013,.013,gold)
    g.rod([s*.994,3.202,-3.891],[s*.994,3.202,3.896],.017,steel)
    for(let j=0;j<8;j++)g.rod([s*.994,3.017,-3.886+1.111*j],[s*.994,3.202,-3.886+1.111*j],.012,steel)
    for(let j=0;j<5;j++)g.box(s*.939,.681+j*.059,4.853,.171,.009,.017,0x931c22)
  }
  // Roof freight lashed to transverse rails in tarpaulins.
  const cargo=[[-3,.38,0x405a5b],[-1.922,.29,0x76614a],[-.963,.364,0x24434c],[.116,.401,0x795339],[1.219,.31,0x626b52]]
  for(let i=0;i<cargo.length;i++){
    const [z,h,c]=cargo[i]
    const w=.65+.15*Math.sin(i*3.96),d=.486
    const rows=smoothRows([[0,3.099,z,w*.941,d*.894],[0,3.142,z,w,d],[0,3.172+h*.63,z,w*.956,d*.96],[0,3.107+h,z,w*.871,d*.794],[0,3.119+h,z,w*.579,d*.632]],3)
    const rings=rows.map(([x,y,z,u,v],k)=>points(27,t=>{
      const a=t*tau*.965
      return [u*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.423,y+.011*Math.sin(7*a+k*.287),z+v*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.428]
    }))
    g.skin(rings,color(17,c),true,true)
    for(let s of sides){
      const z0=z+s*d*.44
      const path=[[-.97,3.082,z0],[-w*.88,3.116+h,z0],[0,3.144+h,z0],[w*.88,3.118+h,z0],[.972,3.083,z0]]
      pipe(g,path,.012,0x332b24)
    }
  }
  for(let i=0;i<9;i++)g.box(0,.603+i*.052,-4.82,1.124,.013,.017,nickel)
  g.decal(0,.817,-4.843,.412,.213,2,-1)
  for(let s of sides)g.box(s*1.059,2.071,4.823,.033,1.114,.019,nickel)
  g.box(0,.306,-4.786,1.797,.054,.072,nickel)
}

export function carvedCab(g,stop,shell){
  const n=g.hero?38:14
  const cloth=[shell,0xcc3926,0xdf9733,0x117080,shell,0xb12563,shell]
  const center=[.13,.292,.488,.732,.966,1.117,1.213,1.237]
  const crown=[1.942,2.007,2.039,2.023,1.924,1.742,1.518,1.236]
  const arc=(j,t)=>{
    const a=t*Math.PI
    return [.588*Math.cos(a),1.02+(crown[j]-1.02)*Math.sin(a),.964+(center[j]-.964)*Math.sin(a)]
  }
  for(let j=0;j<7;j++){
    const panel=(u,t)=>{
      const a=arc(j,u),b=arc(j+1,u),wave=Math.sin(t*Math.PI)*.013*Math.sin(Math.PI*u)
      return [a[0],a[1]+t*(b[1]-a[1])+wave,a[2]+t*(b[2]-a[2])+wave]
    }
    sheet(g,panel,n,g.hero?4:1,cloth[j])
    pipe(g,points(n,u=>arc(j,u)),.008,g.hero?brass:0xe4b93e,g.hero?6:3)
    if(g.hero){
      pipe(g,points(n,u=>panel(u,.188)),.0031,color(17,0x75231c),4)
      pipe(g,points(n,u=>panel(u,.874)),.0047,color(17,0xffce59),4)
    }
  }
  const segments=g.hero?26:12
  for(let j=0;j<segments;j++){
    const a=arc(0,j/segments),b=arc(0,(j+1)/segments)
    const [x,y,z]=arc(0,(j+.5)/segments)
    g.quad(a,b,[x+.008,y-.061,z-.022],[x-.008,y-.061,z-.022],gold)
    g.oval(x,y-.079,z-.023,.016,.026,.016,j%2?0xc02837:0xe4901e,6,4)
    if(g.hero){
      g.rod([x,y-.089,z-.02],[x,y-.157,z-.029],.006,j%2?scarf:green,7,.019)
    }
  }
  if(g.hero){
    for(let s of sides){
      const m=pts=>mirrored(pts,s)
      pipe(g,m([[.489,.663,.425],[.484,.774,.434],[.449,.829,.911],[.448,.973,.972],[.448,1.183,.987]]),.043,burgundy,10,16)
      pipe(g,m([[.507,.896,.145],[.505,.898,.971],[.495,1.172,1.128]]),.014,chrome,7,13)
      for(let j=0;j<5;j++){
        const z=.195+j*.181
        fastener(g,s*.539,.863,z,s,.012,brass)
        fastener(g,s*.539,.625,z,s,.012,brass)
      }
      for(let j=0;j<6;j++){
        const y=.722+j*.098
        g.oval(.492*s,y,1.168,.018,.025,.009,j%2?green:scarf,8,5)
      }
      g.rod([s*.33,.475,.935],[s*.508,.911,1.151],.012,nickel)
      g.rod([s*.103,.586,.768],[s*.459,.451,.686],.026,steel)
      g.rod([s*.548,.319,.669],[s*.497,.605,.396],.011,chrome)
      pipe(g,m([[.036,.831,-.751],[.084,.996,-.744],[.297,1.034,-.777]]),.006,black,6,10)
      g.rod([s*.237,1.038,-.77],[s*.347,1.032,-.764],.024,black,10)
      g.rod([s*.287,1.021,-.818],[s*.338,1.011,-.805],.008,chrome,8)
    }
    rounded(g,'y',[[0,.694,.732,.465,.321],[0,.757,.737,.47,.325],[0,.819,.761,.453,.312],[0,.837,.766,.417,.259]],burgundy,28,.442)
    rounded(g,'y',[[0,.758,.997,.47,.073],[0,.917,.985,.454,.072],[0,1.154,.998,.441,.092],[0,1.192,.996,.394,.061]],color(23,0x146950),24,.433)
    for(let i=0;i<7;i++)g.rod([-.354+.119*i,.824,.903],[-.354+.119*i,1.169,.911],.0041,gold,5)
    for(let j=0;j<8;j++)g.rod([-.446,.64,.061+j*.037],[.446,.64,.061+j*.037],.009,bronze,6)
    for(let i=0;i<9;i++)g.oval(-.396+i*.099,.296,1.046,.019,.038,.014,i%2?0xfb9724:scarf,7,4)
    g.rod([-.479,.323,1.041],[.479,.323,1.041],.014,chrome,8)
    g.rod([0,.853,-.783],[0,1.068,-.825],.021,nickel,10)
    g.oval(0,.891,-.834,.067,.067,.053,chrome,12,6)
    g.oval(0,.891,-.86,.054,.054,.036,0xffefbc,12,6)
    for(let j=0;j<2;j++)g.rod([.079,.259+j*.066,-.214],[.079,.292+j*.065,.664],.006,steel)
    g.rod([.074,.276,-.222],[.091,.276,-.222],.108,steel,24)
    g.rod([.091,.276,-.222],[.096,.276,-.222],.086,nickel,24)
  }
}
const scarf=color(17,0xb41a2a)

// Curved quarter glass and punched steel side framing. The powered tricycle
// has a real seated driver visible through the screen and the open cage.
export function threeWheelerCab(g){
  const shade=color(24,0x171b1e)
  for(let s of sides){
    const quarter=(u,t)=>{
      const a=.529-.036*t
      const x=a+.088*u+.021*Math.sin(Math.PI*u)
      const z=-1.186+.157*t+u*(.47-.132*t)
      return [s*x,.971+t*.573,z]
    }
    sheet(g.panes,quarter,8,6,glass)
    for(let u of [0,.94])pipe(g,points(8,i=>quarter(u,i)),.016,shade,6)
    for(let t of [0,1])pipe(g,points(12,i=>quarter(i,t)),.022,body,6)
    const shadeLoop=mirrored([[.52,.899,-1.22],[.461,.815,-1.244],[.22,.773,-1.245]],s)
    pipe(g,shadeLoop,.009,bronze,6,8)
    for(let j=0;j<6;j++)g.box(s*.584,.717+j*.039,.959,.123,.012,.362,steel)
    for(let t of [0,1]){
      const x=.589-.099*t,z=1.186+.095*t
      g.rod([s*x,.988,z],[s*(x-.027),1.556,z+.005],.008,shade)
      g.rod([s*(x-.012),1.018,z+.005],[s*(x-.037),1.513,z+.013],.0035,color(24,0x625749))
    }
    const seam=mirrored([[.616,1.52,-.504],[.592,1.688,-.455],[.523,1.782,-.405],[.417,1.814,-.392],[0,1.824,-.392]],s)
    pipe(g,seam,.008,shade,6,13)
    for(let j=0;j<9;j++){
      const z=-.68+.164*j
      g.rod([s*.643,1.536,z],[s*.678,1.538,z],.008,chrome,6)
    }
    for(let j=0;j<4;j++)g.rod([s*(.363+.053*j),.982,1.326],[s*(.363+.053*j),.982,1.334],.0075,black,6)
    g.box(s*.46,.602,1.339,.146,.044,.017,nickel)
    pipe(g,mirrored([[.618,.507,1.112],[.604,.441,1.277],[.561,.371,1.357],[.032,.371,1.357]],s),.018,chrome,7,14)
    g.rod([s*.528,.341,1.346],[s*.528,.462,1.311],.016,steel)
    for(let j=0;j<4;j++)g.box(s*.349,.614+j*.051,1.316,.042,.019,.015,black)
    for(let j=0;j<2;j++){
      const x=s*(.044+j*.213)
      g.rod([x,.432,1.335],[x,.448,1.359],.009,chrome,6)
    }
    g.rod([s*.45,.344,1.319],[s*.45,.183,1.315],.014,steel)
    g.box(s*.452,.215,1.329,.247,.143,.014,rubber)
    g.box(s*.452,.196,1.34,.201,.017,.011,color(22,0xa62f21))
  }
  g.decal(0,.472,1.341,.62,.112,38)
  // Hood piping and rope tie points border the stitched sign panel.
  const hem=[[-.433,1.046,1.331],[-.433,1.496,1.331],[.433,1.496,1.331],[.433,1.046,1.331],[-.433,1.046,1.331]]
  pipe(g,hem,.006,shade,5)
  for(let s of sides)for(let i=0;i<9;i++){
    const x=-.37+i*.093
    g.rod([x,1.277+s*.224,1.317],[x,1.277+s*.224,1.337],.0076,nickel,7)
  }
  // Three small marigold garlands hang by the mirror.
  g.box(0,1.479,-1.017,.217,.056,.029,carbon)
  for(let k=0;k<3;k++)for(let i=0;i<7-k;i++)g.oval(-.031+.031*k,1.458-.019*i,-.993,.012,.016,.011,i%2?gold:burgundy,6,4)
}

export function busCab(g,lamps,paint){
  // Passenger service has a low partition, overhead parcel tray and a right-hand driving position.
  g.box(0,1.166,-4.171,2.354,.411,1.185,paint)
  g.box(0,1.389,-4.524,2.173,.138,.486,carbon)
  g.box(0,2.693,-4.196,2.294,.162,.99,canvas)
  g.box(0,2.014,-3.746,2.214,1.458,.079,carbon)
  g.decal(0,1.98,-3.798,2.053,1.162,34,-1)
  g.box(0,2.027,-4.764,.063,1.328,.081,black)
  g.box(0,1.375,-4.777,2.241,.058,.085,black)
  g.box(0,2.657,-4.776,2.241,.085,.085,black)
  g.box(0,2.767,-4.649,2.251,.212,.198,paint)
  g.box(.566,1.658,-3.804,.541,.646,.174,color(23,0x352622))
  g.rod([.565,1.311,-4.492],[.565,1.614,-4.317],.059,steel,9)
  pipe(g,points(22,t=>[.565+.197*Math.cos(t*tau),1.617+.145*Math.sin(t*tau),-4.332-.138*Math.sin(t*tau)]),.019,black,8)
  for(let s of sides){
    const wind=(u,t)=>[s*(.022+1.043*u),1.393+t*1.231,-4.803+u*u*.02+.018*t*t]
    sheet(g.panes,wind,11,8,glass)
    pipe(g,points(11,t=>wind(1,t)),.042,black,8)
    pipe(g,points(11,t=>wind(1,t)).map(([x,y,z])=>[x+s*.033,y,z+.053]),.049,paint,7)
    g.box(s*1.151,2.012,-4.661,.119,1.364,.213,paint)
    g.rod([s*.069,1.766,-4.831],[s*.063,2.103,-4.831],.011,black,6)
    g.box(s*.538,2.621,-4.822,1.081,.039,.051,carbon)
    for(let j=0;j<10;j++){
      const x=s*(.112+j*.098)
      g.oval(x,2.193+.128*(j/9-.5)**2,-4.729,.033,.037,.029,j%2?gold:burgundy,6,4)
    }
    // Swept route ribbons, stainless rubbing rails and red reflective tape.
    const stripe=(p,q)=>{
      const z=-4.577+9.18*p
      const h=1.047-.092*p+.29*Math.sin(1.19*Math.PI*p+.508)+.092*Math.cos(3.2*Math.PI*p)+q
      return [s*1.241,h,z]
    }
    for(const [lo,h,col] of [[0,.083,burgundy],[.09,.041,chrome],[.142,.09,gold],[.242,.014,burgundy]]){
      sheet(g,(u,v)=>stripe(u,lo+h*v),52,1,col)
    }
    for(let j=0;j<18;j++){
      const z=-4.273+j*.496
      g.box(s*1.222,2.828,z,.021,.052,.35,j%2?color(22,0xc42c17):color(22,0xffde73))
      if(j%2)g.box(s*1.244,1.489,z,.024,.022,.149,nickel)
    }
    g.rod([s*1.213,2.791,-4.456],[s*1.213,2.791,4.415],.025,paint,7)
    for(let j=0;j<9;j++)g.box(s*1.191,2.846,-4+j,.054,.253,.014,steel)
    for(let i=0;i<3;i++)lamps.box(s*(.497+i*.221),2.891,4.767,.106,.041,.057,0xf09727)
    g.rod([s*1.029,.606,4.858],[s*1.029,1.249,4.858],.016,nickel,7)
    for(let j=0;j<5;j++){
      const y=.677+.086*j
      g.box(s*.947,y,4.858,.161,.012,.008,carbon)
    }
    g.box(s*.923,.329,4.759,.396,.165,.019,rubber)
    g.box(s*.923,.285,4.77,.354,.028,.015,burgundy)
    g.rod([s*1.04,1.367,4.855],[s*.034,1.367,4.855],.019,chrome)
  }
  // Access ladder curves over the luggage rack. The rungs sit away from the glass.
  for(let x of [.666,.986]){
    const path=[[x,.761,4.784],[x,.828,4.947],[x,2.871,4.946],[x,3.039,4.873],[x,3.149,4.659],[x,3.149,4.452],[x,2.967,4.408]]
    pipe(g,path,.023,nickel,7)
    for(let y of [1.351,2.672])g.rod([x,y,4.819],[x,y,4.939],.018,steel,7)
  }
  for(let j=0;j<8;j++)g.rod([.663,.928+j*.281,4.946],[.994,.928+j*.281,4.946],.019,nickel,7)
  g.rod([-.666,.331,4.662],[-.668,.312,4.878],.074,steel,14)
  g.rod([-.668,.312,4.878],[-.668,.312,4.886],.059,black,14)
  for(let i=0;i<8;i++)g.box(-.731,.849+.049*i,4.824,.148,.017,.021,black)
}
