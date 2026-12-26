// Smaller food bays face the pavement. Reuse the building batch and keep
// display geometry behind the sill so the footpath remains unobstructed.
export function counter(b,f,{x,sw:w,counter,code,board}){
  const cafe=counter==='cafe',metal=0xb8b6a9,dark=0x302624,wood=0x956444
  const side=code%2?1:-1,ink=parseInt(board.bg,16),warm=0xffcb81
  b.box(x,.05,-1,w,.14,2.3,0xaf9c88,'plaster')
  b.panel(x,.15,-2.11,w,3,cafe?'battens':'brick',cafe?0xba8a69:0xf2dcc3)
  for(const s of [-1,1]){
    b.box(x+s*(w*.5-.04),.19,-1.05,.08,3,2.1,0xb69170,'plaster')
    const u=x+s*w*.25
    b.box(u,2.94,-.65,w*.32,.06,.09,warm,'lamp')
  }
  const width=w*.65,u=x+w*.12*side
  b.box(u,.18,-.59,width,.85,.85,ink,cafe?'battens':'plaster')
  b.box(u,1.03,-.59,width+.07,.084,.9,cafe?wood:metal)
  b.box(u,.35,-.151,width*.93,.04,.045,warm)
  if(cafe){
    b.panel(x,1.06,-2.07,w*.78,1.53,'pantry')
    for(let k=0;k<3;k++){
      const v=x+w*.27*(k-1)
      b.box(v,2.13,-.91,.027,.85,.027,dark)
      b.lathe(v,1.95,-.91,[[0,.205],[.2,.1],[.25,.044]],0xb28242,'trim',8)
      b.box(v,1.94,-.91,.195,.045,.195,warm,'lamp')
    }
    f.box(u,1.114,-.72,.81,.57,.48,metal)
    f.box(u,1.27,-.46,.76,.27,.07,dark)
    for(let i=0;i<4;i++)f.lathe(u+(i-1.5)*.16,1.12,-.3,[[0,.048],[.16,.073],[.17,.065]],0xf3ebce,'trim',7)
    return
  }
  // Illuminated oven, ticket strip, and two stacks of flat takeaway boxes.
  const v=x-w*.18*side,span=w*.42
  b.box(v,.2,-1.67,span,2.09,.71,metal,'stripe')
  for(const y of [1.22,1.78]){
    b.box(v,y,-1.24,span*.9,.42,.16,dark)
    b.box(v,y+.07,-1.15,span*.79,.14,.04,0xfb8538,'lamp')
    b.box(v,y+.29,-1.12,span*.73,.045,.07,metal)
  }
  b.panel(x+w*.27*side,1.26,-2.06,w*.35,1.34,'restaurant')
  for(const s of [-1,1])for(let j=0;j<2+((code+s+3)%4);j++){
    const q=u+s*width*.27
    f.box(q,1.117+j*.09,-.53,.54,.08,.55,0xf3daa7)
    f.box(q,1.14+j*.09,-.248,.54,.033,.02,ink)
  }
}
