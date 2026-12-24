import {TAU,PI,cos,sin,shade,mix,leather,metal,patch,cloth} from './human-geometry.js'

// Ribbed two-ply nylon tape. Each node controls the centreline and normal
// across the webbing so it rolls over the shoulder and under the other arm.
function sling(b,pts,colour,wide){
  const point=(u,t,r=0)=>{
    const f=Math.min(t,.9999999)*(pts.length-1),i=Math.floor(f)
    const [x,y,z,dx,dy,dz]=pts[i].map((a,j)=>mix(a,pts[i+1][j],f-i))
    const v=(u-.5)*wide
    return [x+dx*v,y+dy*v,z+dz*v+Math.sign(z)*(r+sin(u*PI)*.0017)]
  }
  b.kind=cloth
  b.grid(5,pts.length-1,(u,t)=>b.point(...point(u,t),shade(colour,.78+.29*sin(PI*u))))
  for(const edge of [0,1]){
    b.path(pts.map((_,i)=>point(edge,i/(pts.length-1))),.0016,0x141414,4)
    b.path(pts.map((_,i)=>point(.089+edge*.822,i/(pts.length-1),.0007)),.00072,0x8c7853,4)
  }
  return point
}

export function courier(b){
  b.kind=cloth
  const olive=0x383b2e,hem=0x191c19,zip=0x403d35,rust=0xba481b
  const strap=sling(b,[
    [.056,1.166,.17,1,-.4,0],[.082,1.241,.168,.94,-.31,-.38],
    [.102,1.318,.143,.856,-.267,-.32],[.125,1.391,.101,.932,-.18,-.27],
    [.14,1.446,.042,1,-.26,-.12],[.139,1.45,-.026,1,-.23,.086],
    [.113,1.422,-.099,.93,-.386,-.03],[.079,1.374,-.148,.79,-.57,.02],
    [.034,1.318,-.177,.74,-.64,.003],[-.027,1.244,-.173,.743,-.662,-.017],
    [-.094,1.168,-.127,.79,-.62,.22],[-.152,1.105,-.085,.61,-.76,.34],
    [-.183,1.059,-.039,.286,-.91,.221],[-.192,1.031,.004,.12,-1,.08],
    [-.178,1.002,.074,-.19,-1,.11],[-.147,.984,.164,-.35,-.93,0]
  ],0x282923,.043)
  b.kind=leather
  b.grid(4,8,(u,t)=>b.point(...strap(-.115+1.23*u,.097+t*.32,.003+sin(t*PI)*.003),shade(0x3c3e33,.79+.25*sin(PI*u))))
  b.kind=metal
  for(const t of [.46,.477,.5,.593]){
    b.tube(strap(-.103,t,.004),strap(1.103,t,.004),.0039,0x74644b,7)
  }
  for(const u of [-.11,1.11])b.tube(strap(u,.46,.004),strap(u,.5,.004),.0045,0x8f7c5c,7)
  b.kind=cloth
  b.grid(4,4,(u,t)=>b.point(...strap(.14+u*.72,.118+t*.059,.009),rust))

  // Curved canvas courier satchel, pitched up at the strap end. The back
  // follows the lumbar curve, while the gusset holds its shape at the zip.
  const turn=.36,a=cos(turn),d=sin(turn)
  const place=(x,y,z)=>[a*x-d*y-.022,1.077+d*x+a*y,.187+z-.029*(x/.154)**2]
  const power=(a,n=.4)=>Math.sign(a)*Math.abs(a)**n
  const section=(u,t)=>{
    const angle=u*TAU,y=.104*power(sin(angle),.52),x=.156*power(cos(angle),.47)
    const shrink=.946+.063*sin(t*PI)
    return place(x*shrink,y*shrink+.004*cos(x*57+t*6)*sin(t*PI),mix(-.079,.041,t))
  }
  b.kind=cloth
  b.grid(44,8,(u,t)=>b.point(...section(u,t),shade(olive,.719+.358*sin(PI*t))),true)
  for(const side of [0,1]){
    b.grid(44,6,(u,t)=>{
      const angle=u*TAU,y=.098*power(sin(angle),.52)*t,x=.148*power(cos(angle),.47)*t
      b.point(...place(x,y,side?.041+.006*(1-t*t):-.079),shade(olive,.86+.085*cos(x*51+y*32)))
    },true,!!side)
    b.path(Array.from({length:45},(_,i)=>section(i/44,side)),.0031,hem,5)
  }
  // Oilskin flap wraps over the top. Contrasting piping and reflective tape.
  b.kind=leather
  const flap=(u,t,r=0)=>{
    const x=(u-.5)*.296*(1-.061*t**4)
    const y=.091-.136*t+.007*(u-.48)+.016*Math.abs(u-.5)**2*t**4
    return place(x,y,.043+.017*sin(t*PI*.683)+.0011*sin(12*u+6*t)+r)
  }
  b.grid(24,14,(u,t)=>b.point(...flap(u,t),shade(0x454837,.84+.109*sin(PI*u)+.036*sin(31*u-7*t))))
  for(const [h,r,color] of [[.168,.0043,hem],[.19,.00126,zip],[.77,.0071,rust],[.828,.0034,0xe0d4b4],[.98,.0037,hem]]){
    b.path(Array.from({length:25},(_,j)=>flap(j/24,h,.0018)),r,color,5)
  }
  b.kind=patch
  b.grid(6,4,(u,v)=>b.point(...flap(.464+u*.267,.665-v*.351,.002),0xf6f2db,u,v))
  b.kind=metal
  const tab=flap(.24,.18,.006)
  b.box(...tab,.013,.008,.01,0xb09d72)
  b.tube(tab,[tab[0]-.004,tab[1]-.027,tab[2]+.01],.0049,0x8b7d5f,6)
  for(const x of [-.102,.102]){
    b.kind=cloth
    b.grid(4,12,(u,t)=>b.point(...place(x+(u-.5)*.028,.136*t-.094,.055+.009*sin(PI*t)),shade(0x2a2b22,.913+.193*sin(PI*u))))
    b.kind=leather
    const [X,Y,Z]=place(x,-.052,.065)
    b.box(X,Y,Z,.041,.051,.016,0x1b1c1a)
    b.box(X,Y,Z+.01,.034,.032,.012,0x292a25)
    b.kind=metal
    b.tube(place(x-.017,-.054,.082),place(x+.017,-.054,.082),.002,0x888274,6)
  }
}

// Small details make a repeated passer-by read as a different profession.
export function streetwear(b,look,at){
  const {id,woman,tone,shirt}=look
  b.kind=cloth
  if(!woman){
    if([3,5,9,13].includes(id)){
      for(const s of [-1,1]){
        b.grid(4,3,(u,v)=>{
          const x=s*mix(.04+.073*u,.018+.094*u,v)
          const y=mix(1.476-.025*u,1.36+.043*u,v)
          b.point(x,y,mix(-.083+.026*u,-.153+.047*u,v),shade(shirt,.92+v*.22))
        })
        const pocket=(u,v)=>at(s*(.325+u*.526),1.222+.071*v,.009)
        if(s>0&&id!==5)b.grid(3,2,(u,v)=>b.point(...pocket(u,v),shade(shirt,.72+.214*v)))
      }
      for(let i=0;i<5;i++)b.oval(...at(0,1.076+i*.057,.013),.0049,.005,.0034,0xf3e4d4,5)
    }else{
      const top=Array.from({length:15},(_,i)=>at((i/14-.5)*2.45,1.448-.021*sin(i/14*PI),.007))
      b.path(top,.007,shade(shirt,.64),4)
    }
  }
  if([4,6,7,9,13].includes(id)){
    // Cross-body school/work bag. A low-poly version for the street LOD.
    const s=id%2?1:-1
    const line=[
      [.119*s,1.47,.006,1,0,0],[.126*s,1.42,-.139,1,0,0],[.082*s,1.323,-.208,1,0,0],
      [-.061*s,1.166,-.181,.961,-.341*s,0],[-.16*s,1.018,-.142,.9,-.294*s,.052],
      [-.182*s,.941,.011,1,0,-.12],[-.087*s,1.122,.159,1,0,0],[.091*s,1.372,.133,1,0,0],[.126*s,1.468,.006,1,0,0]
    ]
    b.grid(1,8,(u,t,i,j)=>{
      const [x,y,z]=line[j]
      b.point(x+.033*(u-.5),y-.027*s*(u-.5),z,0x2e231d)
    })
    b.kind=leather
    b.box(-.153*s,.958,.114,.167,.167,.084,id===4?0x502a1a:0x36332e)
    b.box(-.153*s,.98,.161,.166,.089,.014,id===4?0x6e432d:0x4c5149)
    b.box(-.157*s,.937,.171,.028,.046,.01,0x9c7c48)
  }
  if(id===5||id===13){
    b.kind=cloth
    for(const s of [-1,1])b.path([[s*.074,1.461,-.071],[s*.053,1.387,-.152],[s*.042,1.341,-.18],[0,1.211,-.192]],.0053,id===5?0x24485e:0x871914,4)
    b.box(0,1.178,-.189,.062,.089,.004,0xe8e4d4)
    b.box(0,1.188,-.193,.031,.032,.002,tone)
    b.box(0,1.149,-.193,.048,.009,.002,0x24485e)
  }
}
