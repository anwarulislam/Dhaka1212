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

// The shirt collar stands just clear of the neck, then folds down over
// the shoulders. Trace the button placket, pockets and topstitching along
// the actual shirt surface, including its creases and chest profile.
function dressShirt(b,{shirt,id,w,campus,wear,fit},at){
  const seam=(fn,r,c,n=15)=>b.path(Array.from({length:n+1},(_,i)=>fn(i/n)),r,c,4)
  const band=(u,v)=>{
    const a=.31+(TAU-.62)*u
    if(wear)return fit.stand(wear?.13+(TAU-.26)*u:a,v,{top:1.486})
    const lower=at(a,1.451,.004)
    const upper=[.078*w*sin(a),1.488-.009*cos(a),-.009-.076*cos(a)]
    return lower.map((p,i)=>mix(p,upper[i],v))
  }
  b.dye=campus?2:0
  const move=b.fit
  if(wear)b.fit=null
  b.grid(46,wear?4:8,(u,v)=>b.point(...band(u,v),shade(shirt,.78+.12*v)))
  seam(t=>band(t,1),wear?.0013:.002,shade(shirt,.84),46)
  for(const s of [-1,1]){
    // Folded all the way round, long at the points and short at the back.
    const flap=wear?(u,v)=>{
      const a=s*mix(.13,PI,u),top=fit.stand(a,1,{top:1.487,gap:.0095}),tip=Math.exp(-u*9),low=fit.fall(a+s*.24*tip,.010+.050*tip,.007),k=sin(v*PI)*.0055
      return [mix(top[0],low[0],v)+sin(a)*k,mix(top[1],low[1],v)+k*.7,mix(top[2],low[2],v)-cos(a)*k]
    }:(u,v)=>{
      const edge=band(s===1?u*.213:1-u*.213,1)
      const fold=at(s*(.222+u*.823),1.369+.086*Math.sqrt(u),.012)
      return [mix(edge[0],fold[0],v)+s*.008*sin(v*PI),mix(edge[1],fold[1],v),
        mix(edge[2],fold[2],v)-.017*sin(v*PI)]
    }
    b.grid(20,9,(u,v)=>b.point(...flap(u,v),shade(shirt,.982+.083*v+.056*sin(u*PI))),false,s<0)
    seam(t=>flap(.009,t),.0016,shade(shirt,.78))
    seam(t=>flap(t,.99),.0017,shade(shirt,.72),20)
    seam(t=>flap(t,.951),.00085,shade(shirt,1.24),20)
    b.fit=move
    seam(t=>at(.068*s,.933+t*.497,.007),.00114,shade(shirt,.87),24)
    if(wear)b.fit=null
  }
  b.fit=move
  const pocket=(u,v)=>at(.298+u*.511,1.191+.108*v-.014*(1-v)*sin(u*PI),.008+.004*sin(u*PI))
  b.grid(10,12,(u,v)=>b.point(...pocket(u,v),shade(shirt,.78+.186*v+.053*sin(u*PI))))
  seam(t=>pocket(t,1),.0026,shade(shirt,.85))
  seam(t=>pocket(t,.921),.00081,shade(shirt,1.1))
  for(const v of [0,1])seam(t=>pocket(v,t),.0014,shade(shirt,.73))
  b.dye=false
  b.kind=metal
  if(id===5||id===13){
    const [x,y,z]=pocket(.376,1)
    b.tube([x,y,z],[x+.002,y+.044,z],.004,0x253853,7)
    b.tube([x,y+.032,z],[x,y+.037,z],.0049,0xc7b16f,7)
  }
  for(let j=0;j<7;j++){
    const [x,y,z]=at(0,.984+j*.066,.011)
    b.oval(x,y,z,.0054,.0054,.0034,0xefe2ca,8)
    b.tube([x-.002,y,z-.003],[x+.002,y,z-.003],.0008,0x967955,4)
  }
  b.kind=cloth
}

// Small details make a repeated passer-by read as a different profession.
export function streetwear(b,look,at){
  const {id,woman,shirt}=look
  b.kind=cloth
  if(!woman){
    const buttonUp=[3,5,9,13].includes(id)
    if(buttonUp&&look.detail)dressShirt(b,look,at)
    else if(buttonUp){
      // Collar and pocket take the dye of the shirt, as they do up close.
      b.dye=look.campus?2:0
      for(const s of [-1,1]){
        b.grid(4,3,(u,v)=>{
          const x=s*mix(.04+.073*u,.018+.094*u,v)
          const y=mix(1.476-.025*u,1.36+.043*u,v)
          b.point(x,y,mix(-.083+.026*u,-.153+.047*u,v),shade(shirt,.92+v*.22))
        })
        const pocket=(u,v)=>at(s*(.325+u*.526),1.222+.071*v,.009)
        if(s>0&&id!==5)b.grid(3,2,(u,v)=>b.point(...pocket(u,v),shade(shirt,.72+.214*v)))
      }
      b.dye=false
      for(let i=0;i<5;i++)b.oval(...at(0,1.076+i*.057,.013),.0049,.005,.0034,0xf3e4d4,5)
    }else{
      if(look.wear){
        // A ribbed edge, sewn to the neck opening.
        const {fit}=b
        b.fit=null
        b.path(Array.from({length:41},(_,i)=>look.fit.stand(i/40*TAU,.12,{out:.001})),.0042,shade(shirt,.8),6)
        b.fit=fit
        return bag(b,look)
      }
      const top=Array.from({length:15},(_,i)=>at((i/14-.5)*2.45,1.448-.021*sin(i/14*PI),.007))
      b.path(top,.007,shade(shirt,.64),4)
    }
  }
  bag(b,look)
}
function bag(b,look){
  const {id,woman,tone}=look
  if([4,6,7,9,13].includes(id)){
    // Cross-body school/work bag. A low-poly version for the street LOD.
    const s=id%2?1:-1
    const line=[
      [.119*s,1.47,.006,1,0,0],[.126*s,1.42,-.139,1,0,0],[.082*s,1.323,-.208,1,0,0],
      [-.061*s,1.166,-.181,.961,-.341*s,0],[-.16*s,1.018,-.142,.9,-.294*s,.052],
      [-.182*s,.941,.011,1,0,-.12],[-.087*s,1.122,.159,1,0,0],[.091*s,1.372,.133,1,0,0],[.126*s,1.468,.006,1,0,0]
    ]
    if(look.detail){
      // Tuck the upper webbing under the orna. The strap becomes visible
      // again below its hem, where the clasp sits against the rib cage.
      if(woman){
        line[1][2]=-.082
        line[2][2]=-.192
        line[3][2]=-.15
      }
      const strap=sling(b,line,id===4?0x592f1e:0x2e231d,.032)
      b.kind=metal
      for(const v of [.388,.408,.432])b.tube(strap(-.046,v,.003),strap(1.046,v,.003),.0029,0x907654,6)
      for(const u of [-.046,1.046])b.tube(strap(u,.388,.003),strap(u,.432,.003),.0029,0x907654,6)
    }else b.grid(1,8,(u,t,i,j)=>{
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
