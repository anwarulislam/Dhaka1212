// Furniture is in real metres, +Z toward the open face. Placed inside the
// local transform of each apartment floor by home-buildings.js.
export const pine=0xa2693d,teak=0x63391f,ebony=0x362922,iron=0x2d3739,
  brass=0xcb9b54,clay=0xbf5939,chalk=0xf5ebd3,gray=0xa8a497,green=0x236559,
  petrol=0x16445a,red=0xa7352e,linen=0xf4e8ca,glass=0x467280
export const sides=[-1,1],half=Math.PI/2
export function bedside(b,x,z,tone,large){
  const w=large?2.25:1.68
  b.solid(x,.12,z,w,.27,2.35,teak,'wood')
  b.box(x,.39,z,w-.08,.25,2.23,linen)
  b.box(x,.64,z+.39,w-.06,.061,1.36,tone)
  b.box(x,.69,z-.25,w,.05,.19,0xe2c89f)
  for(const s of sides){
    b.box(x+s*(w/2-.014),.29,z+.39,.032,.397,1.36,tone)
    b.box(x+s*(w/2-.14),0,z+.92,.14,.22,.14,teak,'wood')
    b.box(x+s*(w/2-.14),0,z-.92,.14,.22,.14,teak,'wood')
    b.ball(x+s*w*.232,.63,z-.72,w*.22,.132,.257,chalk)
  }
  b.solid(x,.08,z-1.21,w+.21,1.21,.128,teak,'wood')
  for(let i=-4;i<=4;i++)b.box(x+i*w*.104,.7,z-1.13,.065,.49,.07,brass,'metal')
  for(let i=-3;i<=3;i++)b.box(x,.702,z+.73+i*.033,w-.04,.013,.016,i%2?linen:brass)
  b.solid(x+w*.5+.5,.08,z-.79,.69,.48,.64,teak,'wood')
  b.box(x+w*.5+.5,.56,z-.79,.76,.072,.67,pine,'wood')
  lamp(b,x+w*.5+.58,.632,z-.86)
}
export function lamp(b,x,y,z){
  b.cyl(x,y,z,.139,.063,brass,.14,10,'metal')
  b.cyl(x,y+.063,z,.037,.315,brass)
  b.cyl(x,y+.29,z,.212,.252,0xffb668,.14,12,'light')
  b.cyl(x,y+.535,z,.047,.061,brass)
}
export function pot(b,x,z,size=.75,y=0){
  b.cyl(x,y,z,size*.19,size*.37,clay,size*.26,10,'stone')
  b.cyl(x,y+.34*size,z,size*.28,.065*size,0xd48c5e)
  b.cyl(x,y+.396*size,z,size*.218,.017*size,0x614028,size*.218,10,'plain')
  // Fold a pair of tapering surfaces around the midrib of each broad leaf.
  // Alternate tall new growth with the drooping older outer leaves.
  for(let i=0;i<13;i++){
    const a=i*2.4+x+z,c=Math.cos(a),s=Math.sin(a),r=.17+(i%4)*.081
    const h=.99-.46*r+.14*Math.sin(i*1.41)
    const v=(u,j,k=0)=>[x+size*(u*c-k*s),y+size*j,z+size*(u*s+k*c)]
    const base=v(r*.21,h-.176),mid=v(r*.7,h),tip=v(r,h+.26-r*.66)
    b.beam(x,y+.41*size,z,...base,.009*size,0x5d803c)
    const tone=[0x254f25,0x4b7230,0x315926,0x567733][i%4]
    for(const side of sides){
      const flank=v(r*.57,h-.078,.081*side)
      b.tri(base,mid,flank,tone)
      b.tri(flank,mid,tip,i%2?0x64813d:0x3c6627)
    }
  }
}
export function pendant(b,x,y,z){
  b.cyl(x,y+.34,z,.024,.57,iron)
  b.cyl(x,y+.12,z,.305,.236,brass,.11,10,'metal')
  b.ball(x,y,z,.14,.14,.14,0xffdf97)
  b.cyl(x,y+.09,z,.298,.044,0xffc783,.308,10,'light')
}
export function rug(b,x,z,w,d,tone){
  b.box(x,.013,z,w,.024,d,tone)
  for(const s of sides){
    b.box(x+s*(w/2-.17),.036,z,.065,.01,d-.18,brass)
    b.box(x,.036,z+s*(d/2-.17),w-.18,.01,.065,brass)
    for(let j=-8;j<=8;j++)b.box(x+j*w/19,.02,z+s*d*.5,.035,.012,.22,linen)
  }
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    const xx=x+i*w/6,zz=z+j*d/4
    const r=(i===0&&j===0?.82:.48)*Math.min(w/5,d/3)
    b.box(xx,.043,zz,r,.011,r,brass,'plain',Math.PI*.25)
    b.box(xx,.054,zz,r*.76,.01,r*.76,tone,'plain',Math.PI*.25)
    b.box(xx,.064,zz,r*.28,.01,r*.28,linen,'plain',Math.PI*.25)
  }
}
export function sofa(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.solid(0,.17,0,3.25,.31,1,teak,'wood')
    b.solid(0,.45,-.41,3.25,.48,.14,teak,'wood')
    for(let k=-7;k<=7;k++)b.box(k*.198,.52,-.33,.08,.33,.041,pine,'wood')
    for(const s of sides){
      b.box(s*1.49,.36,0,.21,.29,1,pine,'wood')
      for(const t of sides)b.box(s*1.43,0,.43*t,.108,.18,.108,teak,'wood')
    }
  })
}
export function upholstery(b,x,z,yaw,tone){
  b.with(x,0,z,yaw,()=>{
    for(let j=-1;j<=1;j++){
      b.box(j*.94,.486,.06,.916,.16,.86,tone)
      b.box(j*.94,.611,-.221,.91,.49,.216,tone)
    }
    for(const s of sides){
      b.box(s*1.46,.36,0,.36,.438,1.055,tone)
      b.box(s*1.05,.65,.09,.49,.427,.24,s===1?brass:clay,'plaster',s*.25)
      b.box(s*1.05,.807,.236,.4,.056,.022,linen,'plaster',s*.25)
    }
  })
}
export function shelves(b,x,z,w=2.9){
  b.solid(x,0,z,w,2.34,.38,teak,'wood')
  const colors=[petrol,brass,clay,green,0x5f4359,red,0xecd39c]
  for(let h=0;h<5;h++){
    const y=.24+h*.407
    b.box(x,y-.05,z+.159,w,.069,.24,pine,'wood')
    for(let k=0;k<Math.floor(w/.111)-2;k++){
      const t=(k*37+h*13)%17,a=x-w/2+.17+k*.111
      if(t===1)continue
      b.box(a,y,z+.244,.105,.225+t*.008,.15,colors[(t+h)%colors.length],'plain')
      b.box(a,y+.039+t*.006,z+.323,.086,.024,.017,linen,'plain')
    }
  }
}
export function teaTray(b,x,y,z){
  b.box(x,y,z,.72,.036,.45,teak,'wood')
  for(const s of sides){
    const cx=x+s*.176
    b.cyl(cx,y+.033,z,.13,.026,chalk,.13,12,'plain')
    b.cyl(cx,y+.06,z,.068,.126,linen,.086,12,'plain')
    b.cyl(cx,y+.181,z,.076,.006,0x663722,.076,12,'plain')
    b.cyl(cx,y+.087,z,.075,.022,green,.079,12,'plain')
    for(let i=0;i<6;i++){
      const arc=a=>[cx+s*(.071+.056*Math.sin(a)),y+.119+.041*Math.cos(a),z]
      b.beam(...arc(i*Math.PI/6),...arc((i+1)*Math.PI/6),.012,chalk)
    }
  }
}
export function kitchen(b,x,z,w=4.4){
  b.solid(x,0,z,w,.87,.85,green,'wood')
  b.box(x,.87,z,w+.12,.093,.97,gray,'stone')
  b.box(x,1.67,z-.15,w,.94,.46,teak,'wood')
  const n=Math.max(3,Math.round(w/.76))
  for(let i=0;i<n;i++){
    const a=x+(i-(n-1)/2)*w/n
    for(const y of [.09,1.73]){
      const c=z+(y<1?.44:.11)
      b.box(a,y,c,w/n-.045,.747,.052,y<1?green:pine,'wood')
      b.box(a,y+.594,c+.04,.19,.037,.045,brass,'metal')
    }
  }
  b.box(x+w*.21,.964,z+.06,1.03,.055,.62,iron,'metal')
  for(const s of sides){
    b.cyl(x+w*.21+s*.24,1.02,z+.07,.173,.04,gray)
    b.cyl(x+w*.21+s*.24,1.06,z+.07,.128,.025,iron)
  }
  b.box(x-w*.31,.964,z,.96,.051,.61,iron,'metal')
  const px=x+w*.21+.24
  b.cyl(px,1.085,z+.07,.155,.216,gray,.155,12,'metal')
  b.cyl(px,1.301,z+.07,.164,.04,iron,.164,12,'metal')
  b.cyl(px,1.341,z+.07,.041,.048,iron)
  for(const s of sides)b.box(px+s*.18,1.235,z+.07,.088,.044,.092,iron,'metal')
  b.box(x-w*.31,1.016,z,.85,.021,.54,0x75858a,'metal')
  b.beam(x-w*.31,.96,z-.22,x-w*.31,1.37,z-.22,.035,gray)
  b.beam(x-w*.31,1.37,z-.22,x-w*.31,1.37,z+.08,.035,gray)
}
export function skyline(b,x,y,z,w){
  b.box(x,y,z,w,w*.47,.093,teak,'wood')
  b.box(x,y+.041,z+.06,w-.082,w*.47-.082,.03,0xefaf77)
  b.ball(x+w*.22,y+w*.19,z+.09,w*.088,w*.088,.03,0xc34d35)
  for(let k=-8;k<=8;k++){
    const h=.062+((k+8)*7%13)*.014
    b.box(x+k*w/18.5,y+.06,z+.097,w*.057,w*h,.05,k%2?0x41556a:0x303e4b)
  }
}
