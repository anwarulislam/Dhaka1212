// What the campus sites of landmark-du*.js share: paths, lawns, benches, a flag,
// a pierced wall and a stone figure.
const pi=Math.PI, sides=[-1,1]
export const brick=0xb65336, terracotta=0x963b28,clay=0xcc7953,stone=0xe0cdb9,ivory=0xffedcf
export const charcoal=0x25292b, bronze=0x65492d,steel=0x535351,glass=0x293738,paving=0xb8a28c,shade=0x62392b

export function quad(b,a,c,d,e,col){
  b.tri(a,c,d,col); b.tri(a,d,e,col)
}

export function path(b,x,z,w,d,yaw=0){
  b.box(x,.005+(yaw*.009)+(w>30?.008:0),z,w,.035,d,paving,'tile',yaw)
}

export function lawn(b,x,z,w,d){
  b.box(x,-.05,z,w,.07,d,0x799349,'grass')
}

export function bench(b,x,z,yaw=0,y=0){
  b.with(x,y,z,yaw,()=>{
    for(const s of sides)b.box(.89*s,0,0,.18,.42,.55,0x918a7e,'stone')
    b.box(0,.42,0,2.48,.09,.6,0xd4c0a3,'stone')
    b.block(0,0,0,2.5,.5,.58)
  })
}

export function crowd(b,rows){
  for(const [x,z,yaw,y] of rows)b.person(x,z,yaw,y||0)
}

export function flag(b,x,z,h){
  b.cyl(x,0,z,.083,h,steel,.038)
  b.ball(x,h-.02,z,.09,.17,.09,0xe6ba68)
  const p=(u,v)=>[x+u,h-.24-v+.08*Math.sin(u*2.6),z+.27*Math.sin(u*2.1)]
  for(let i=0;i<8;i++){
    const a=i*.37,c=(i+1)*.37
    quad(b,p(a,0),p(a,1.78),p(c,1.78),p(c,0),0x07694b)
    const at=t=>p(1.32+.59*Math.cos(t),.89+.59*Math.sin(t))
    for(const off of sides){
      const q=t=>{const v=at(t);v[2]+=off*.065;return v}
      const m=p(1.32,.89);m[2]+=off*.05
      b.tri(m,q(i*pi/4),q((i+1)*pi/4),0xdf333e)
    }
  }
}

export function lattice(b,x,y,z,w,h){
  for(let j=0;j<=4;j++)b.box(x,y+j*(h-.109)/4,z,w,.109,.23,stone)
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const dx=w/8
    b.box(x-w/2+(i+.29+(j%2)*.35)*dx,y+j*(h-.109)/4,z,.132,h/4,.24,stone)
  }
}

export function statue(b,s,index,linked=false){
  const col=index%2?0xb8ab96:0xc6b49a,lean=Math.sin(index*1.74)*.065
  const p=(x,y,z)=>[s*(x+lean*y),s*y,s*z]
  const arm=(a,c,r)=>b.beam(...a,...c,r*s,col)
  const joint=(a,w,h,d)=>b.ball(a[0],a[1]-h*s,a[2],w*s,h*s,d*s,col)
  joint(p(0,1.2,0),.242,.411,.151)
  joint(p(0,1.45,0),.285,.173,.16)
  joint(p(0,1.723,.034),.125,.168,.134)
  joint(p(0,1.727,.15),.036,.066,.046)
  arm(p(0,1.44,.01),p(0,1.67,.021),.092)
  for(const k of sides){
    const knee=p(k*.14,.49,k*.187),foot=p(k*.17,.076,k*.202)
    arm(p(k*.112,.99,0),knee,.127)
    arm(knee,foot,.102)
    joint(p(k*.17,.061,k*.202+.047),.112,.081,.167)
    const elbow=p(k*.323,1.14,.084),hand=linked?p(k*.35,1.19,.169):p(k*.135,1.03,.255)
    arm(p(k*.225,1.446,0),elbow,.093)
    arm(elbow,hand,.069)
    joint(hand,.068,.089,.08)
  }
  if(!linked&&index!==0){
    arm(p(-.38,.65,.29),p(.62,1.68,.27),.042)
    arm(p(-.43,.62,.29),p(-.23,.87,.29),.081)
  }
}
