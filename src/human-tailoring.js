import {kantha,alpana,brocade,jamdani,khadi,cloth,metal,smooth,mix,cos,sin,PI,TAU,shade} from './human-geometry.js'

const gold=0xeab96b,cream=0xfff1cc,red=0xac2023
const cuts=[
  null,
  {fabric:kantha,trim:0x6dabbc,edge:cream,band:0x152744,pants:0xdad2ba,scarf:khadi,hem:.58},
  {fabric:alpana,trim:red,edge:gold,band:0x8c1c24,pants:0xffedd4,scarf:jamdani,hem:.67},
  {fabric:brocade,trim:gold,edge:cream,band:0x092e27,pants:0x192522,scarf:khadi,hem:.485}
]

export function cutCloth(look){
  const piece=cuts[look.cut]
  const formal=look.cut===3
  return {...look,...piece,formal,shirt:piece.band,hem:piece.hem-(look.woman?.04:0),
    cuff:look.cut===2?.976:.817,
    sleeve:formal&&!look.woman?cloth:piece.fabric}
}

// Mandarin collar, covered placket and piping share the torso surface
// function, so the same tailoring works on both builds and in every pose.
export function panjabi(b,{trim,band,edge,formal,woman,w,wear,fit},at){
  b.joint=1
  b.kind=cloth
  const stitch=(fn,col,r=.0018,n=20)=>b.path(Array.from({length:n+1},(_,i)=>fn(i/n)),r,col,4)
  const collar=(u,v)=>{
    const a=.08+u*(TAU-.16),f=cos(a)
    if(wear)return fit.stand(a,v)
    return [sin(a)*mix(.102*w,.078*w,v),1.452+.046*v-.009*f,-.009-f*mix(.083,.077,v)]
  }
  const move=b.fit
  if(wear)b.fit=null
  b.grid(48,4,(u,v)=>b.point(...collar(u,v),shade(band,.87+.19*v)))
  for(const h of [.15,.85,.99])stitch(u=>collar(u,h),h===.85?edge:trim,wear?.0013:.0017,44)
  b.fit=move
  const end=formal?.951:1.158
  const placket=(u,v)=>{
    const y=mix(end,wear?fit.neck(0)[1]+.003:1.459,v)
    const a=(u-.5)*(.295+.23*smooth(1.416,1.464,y))
    return at(a,y,.009)
  }
  b.blend=(x,y)=>[0,smooth(1.07,.942,y)]
  if(formal){
    // Raised sleeveless koti over the long shirt, with a curved lower edge.
    const sewn=wear?.some(p=>p.part==='koti')
    b.kind=brocade;b.dye=true
    if(!sewn)b.grid(66,29,(u,v)=>{
      const y=mix(.944+.029*cos(TAU*u*2),1.455,v)
      b.point(...at(TAU*u,y,.008),0xd4d2bf,u*3.5,y*2.81)
    })
    b.dye=false;b.kind=cloth
    stitch(u=>at(TAU*u,.944+.029*cos(TAU*u*2),.009),trim,.003,66)
    for(const side of [-1,1])stitch(t=>at(side*(1.053-.51*t),.95+.45*t,.012),trim,.0014)
  }
  b.grid(8,37,(u,v)=>b.point(...placket(u,v),band))
  for(const u of [.01,.11,.89,.99])stitch(t=>placket(u,t),u===.01||u===.99?trim:edge,.0016,33)
  if(!woman){
    // Slanted chest pocket with a folded handkerchief on the wedding set.
    const pocket=(u,v)=>at(.35+.54*u,1.267+.012*u+.017*v,formal?.016:.008)
    b.grid(10,3,(u,v)=>b.point(...pocket(u,v),band))
    stitch(t=>pocket(t,.9),trim)
    if(formal)b.grid(16,5,(u,v)=>b.point(...pocket(.08+.83*u,1+v*(1.48-.67*cos(PI*4*u))),edge))
  }
  const count=formal?7:5
  b.kind=metal
  for(let i=0;i<count;i++){
    const [x,y,z]=placket(.5,(i+.48)/count)
    b.oval(x,y,z-.005,.008,.008,.0036,trim,12)
    b.oval(x,y,z-.008,.004,.004,.0021,edge,8)
  }
  b.blend=null;b.kind=cloth
}
