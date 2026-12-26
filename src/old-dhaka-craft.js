// Shop houses adapted for two-way exploration. Workbenches and low stools
// follow the goldsmiths' workshops in The Daily Star (2014).
// https://www.thedailystar.net/all-that-is-gold-does-not-glitter-18971
// The shop names, commissions and arrangement of this block are fictional.
const brass=0xe2b155,iron=0x303635,cream=0xf7e9ce,walnut=0x72492e,red=0xa12437,teal=0x175454
const colors=[red,teal,0x2e5069,0xb16a28,0x5d2636,0x687349,0x5a4538]
const sides=[-1,1]
export function cable(b,a,c,sag,r=.019,tint=iron){
  const pt=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-4*sag*t*(1-t),a[2]+(c[2]-a[2])*t]
  for(let j=0;j<7;j++)b.beam(...pt(j/7),...pt((j+1)/7),r,tint)
  return pt
}

export function shade(b,x,y,z,w,d,color,striped){
  const p=(u,v)=>[x+w*(u-.5),y-.42*v-.11*Math.sin(v*Math.PI),z+v*d]
  for(let i=0;i<11;i++){
    const c=striped&&i%2?0xedd8b7:color
    for(let j=0;j<3;j++){
      const a=p(i/11,j/3),l=p(i/11,(j+1)/3),r=p((i+1)/11,(j+1)/3),h=p((i+1)/11,j/3)
      b.tri(l,r,h,c);b.tri(l,h,a,c)
    }
    b.box(x+w*((i+.5)/11-.5),y-.61,z+d,w/11,.19,.033,c,'plain')
  }
  for(const s of sides)b.beam(x+w*.48*s,y-1,z,x+w*.48*s,y-.42,z+d,.027,iron)
  b.box(x,y-.47,z+d-.02,w,.064,.042,iron,'metal')
}

export function plantedPot(b,x,y,z,scale=1){
  b.cyl(x,y,z,.184*scale,.41*scale,0x8e4833,.253*scale,8,'plaster')
  b.cyl(x,y+.37*scale,z,.273*scale,.065*scale,0x9b5a3b,.273*scale,8)
  b.cyl(x,y+.423*scale,z,.232*scale,.02*scale,0x433b30,.232*scale,8)
  for(let j=0;j<12;j++){
    const a=j*2.399,h=scale*(.47+(j%5)*.124),dx=Math.sin(a)*scale,dz=Math.cos(a)*scale
    const p=(t,k=0)=>[x+dx*t*.41+k*dz,y+.397*scale+h*(t*1.7-.8*t*t),z+dz*t*.41-k*dx]
    for(const s of sides){
      const col=s===1?0x607f38:0x496529
      b.tri(p(.03),p(.56),p(.46,s*.087),col)
      b.tri(p(.46,s*.087),p(.56),p(1),col)
    }
  }
}

function necklace(b,x,y,z,scale=1){
  b.box(x,y,z,.38*scale,.055*scale,.24*scale,0x342e2a,'wood')
  b.cyl(x,y+.055*scale,z,.21*scale,.36*scale,0x28363e,.084*scale,8,'plain')
  for(let i=0;i<9;i++){
    const a=(i-4)*.337
    b.box(x+scale*.122*Math.sin(a),y+scale*(.333-.121*Math.cos(a)),z+.144*scale*Math.cos(a),.047*scale,.051*scale,.042*scale,brass,'metal',a)
  }
  b.box(x,y+.144*scale,z+.163*scale,.061*scale,.081*scale,.046*scale,brass,'metal')
}

export function display(b,i,w,name){
  const paint=colors[i%7],gold=i===1||i===5,food=i===2||i===7
  b.box(0,.14,.047,w-.32,3.31,.08,0x312b29,'wood')
  b.box(0,2.71,.18,w-.14,1.05,.24,walnut,'wood')
  b.sign(0,2.755,.305,w-.22,.96,name,paint,cream)
  if(b.distant)return
  for(const s of sides)b.box((w/2-.16)*s,0,.21,.168,2.95,.43,0x857968,'stone')
  shade(b,0,2.74,.13,w-.11,1.26,paint,i%3===1)
  b.solid(0,0,.427,w-.62,.98,.81,walnut,'wood')
  b.box(0,.96,.431,w-.48,.088,.93,0xb69d7d,'stone')
  b.box(0,2.61,.285,w*.79,.04,.119,0xffe2a9,'light')
  for(let row=0;row<3;row++){
    const y=1.07+.484*row,z=row?.258:.66
    if(row)b.box(0,y-.065,z,w-.61,.057,.34,brass,'metal')
    const n=Math.max(4,Math.floor((w-.78)/.53))
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*(w-.78),c=colors[(i+j+row*2)%7]
      if(gold)necklace(b,x,y,z,.85)
      else if(food){
        b.cyl(x,y,z,.18,.077,cream,.201,8)
        b.cyl(x,y+.077,z,.19,.239,[0xc7852f,0xb34925,0xd8a455][(j+row)%3],.057,8)
      }else{
        b.box(x,y,z,.407,.39,.224,c,'plain')
        b.box(x,y+.15,z+.116,.412,.137,.019,0xdeb879,'plain')
      }
    }
  }
}

export function workshop(b){
  b.room(-2.8,0,7.05,11.6,3.8,8.5,3.2,.71)
  b.box(-2.8,.066,7.05,11.6,.038,8.53,0xcbb797,'tile')
  for(const s of sides){
    const x=-2.8+5.66*s
    b.solid(x,0,7.05,.28,3.8,8.5,0xcdb294)
    b.solid(-2.8+3.54*s,0,11.15,4.52,3.74,.3,0x803026,'brick')
    b.with(-2.8+3.54*s,0,11.31,0,()=>display(b,s<0?1:5,4.46,s<0?'রূপালী জুয়েলার্স':'নকশা ঘর'))
    b.solid(x-.32*s,0,7,.44,2.75,5.72,walnut,'wood')
    for(let k=0;k<6;k++)for(let j=0;j<5;j++){
      const z=4.69+k*.932,y=.16+j*.5
      b.box(x-.595*s,y,z,.21,.429,.87,j%3?0x693e25:0x855330,'wood')
      b.box(x-.71*s,y+.146,z,.05,.123,.225,brass,'metal')
    }
    const u=-2.8+3.27*s
    for(let k=s>0?1:0;k<3;k++){
      const z=4.81+2.02*k
      b.solid(u,.01,z,1.64,.52,.823,walnut,'wood')
      b.box(u,.52,z,1.691,.067,.867,0xb6804f,'wood')
      b.box(u,.586,z,.63,.013,.42,0xf4e1b8,'plain')
      b.cyl(u-.569,.59,z,.17,.067,iron,.17,8,'metal')
      for(let t=0;t<5;t++)b.cyl(u-.17+t*.092,.598,z,.029,.022,brass,.029,8,'metal')
      b.box(u-.47,.09,z+.62,.655,.245,.42,0x654330,'wood')
      b.beam(u+.66,.58,z-.33,u+.66,1.27,z-.33,.023,iron)
      b.beam(u+.66,1.265,z-.33,u+.13,1.38,z,.02,iron)
      b.cyl(u+.13,1.226,z,.163,.147,teal,.057,8,'metal')
      b.cyl(u+.13,1.207,z,.145,.024,0xffd391,.145,8,'light')
    }
    for(const z of [5.4,8.6])b.box(-2.8+1.61*s,3.652,z,1.36,.064,.148,cream,'light')
  }
  b.solid(-5.1,0,2.93,7,3.8,.26,0xdac9ac)
  b.solid(2.37,0,2.93,1.26,3.8,.26,0xdac9ac)
  b.solid(-3.38,0,3.85,3.98,.94,.81,0x754c32,'wood')
  b.box(-3.38,.93,3.85,4.06,.09,.85,brass,'metal')
  for(let k=0;k<6;k++)necklace(b,-5+k*.63,1.023,3.88)
  b.sign(-3.38,1.78,3.076,3.84,.76,'কারিগরের ঘর  •  রূপার কাজ',teal,cream)
  b.sign(.055,2.54,3.074,2.73,.46,'ছাদে যেতে সোজা ↑',teal,cream)
  b.sign(-2.8,2.88,11.37,2.62,.61,'রূপার কারখানা',teal,cream)
  b.person(-.73,5.13,1.2);b.person(-4.96,7.86,-1)
}

// Perfume and rose-water counter in one of the arched Chawk shop houses.
export function attar(b){
  b.room(0,0,-3.8,7.44,3.63,7.61,3.14,.9)
  b.solid(0,0,-7.44,7.42,3.6,.32,0xbd8b57,'brick')
  b.box(0,.063,-3.8,7.42,.071,7.61,0xb0956b,'tile')
  b.sign(0,2.934,.44,7,.638,'মুক্তা আতর ঘর  •  গোলাপের শরবত',teal,cream)
  b.box(0,2.88,.278,7.16,.731,.288,walnut,'wood')
  b.arch(0,.116,.042,3.64,3.03,.153,.281,0xd3b883)
  b.box(0,.183,-7.218,6.4,3.134,.21,walnut,'wood')
  b.solid(0,0,-4.978,6.35,1.052,.951,walnut,'wood')
  b.box(0,1.05,-4.978,6.47,.089,1.045,0xd4af75,'stone')
  for(const s of sides){
    b.solid(3.561*s,0,-3.8,.301,3.6,7.59,0xc9986f)
    b.solid(2.781*s,0,-.11,1.871,3.6,.24,0xb76539,'brick')
    b.solid(2.893*s,.13,-2.18,.862,.898,3.88,walnut,'wood')
    b.box(2.893*s,1.03,-2.18,.932,.059,3.94,brass,'metal')
    b.box(2.79*s,1.01,.071,1.4,1.51,.126,teal,'wood')
    b.sign(2.79*s,1.27,.154,1.35,.858,s<0?'খাঁটি\nগোলাপজল':'শরবত\n৪০ টাকা',teal,cream)
  }
  shade(b,0,2.905,.252,7.33,1.526,teal,true)
  b.person(.5,-6.21)
  if(b.distant)return
  for(let i=0;i<4;i++){
    const y=.62+i*.612
    b.box(0,y,-6.927,6.311,.071,.39,brass,'metal')
    b.box(0,y-.043,-6.837,6.045,.035,.045,0xffdb9c,'light')
    for(let j=0;j<14;j++){
      const x=(j-6.5)*.427
      b.cyl(x,y+.065,-6.95,.135,.359,colors[(i+j)%7],.135,8,'glass')
      b.cyl(x,y+.421,-6.95,.078,.112,brass,.078,8,'metal')
      b.box(x,y+.147,-6.814,.141,.121,.021,cream,'plain')
    }
  }
  b.sign(0,.37,-4.481,3.46,.488,'গোলাপের শরবত  •  ৪০ টাকা',red,cream)
  for(const s of sides){
    const x=2.27*s
    b.cyl(x,1.132,-4.948,.329,.773,0x902332,.329,12,'glass')
    b.cyl(x,1.899,-4.948,.356,.119,brass,.217,12,'metal')
    b.cyl(x,1.306,-4.578,.042,.101,iron,.042,8,'metal')
    b.beam(x,1.41,-4.589,x,1.415,-4.769,.025,iron)
    b.beam(x,3.47,-3.08,x,2.73,-3.08,.017,iron)
    b.cyl(x,2.566,-3.08,.221,.182,red,.061,8,'metal')
    b.ball(x,2.43,-3.08,.135,.118,.135,0xffce87)
    for(let j=0;j<14;j++){
      const z=-.58-j*.25
      b.cyl(s*2.75,1.106,z,.086,.36,colors[j%7],.086,8,'glass')
      b.cyl(s*2.75,1.463,z,.05,.094,brass,.05,8,'metal')
    }
  }
  for(let j=0;j<9;j++){
    const x=(j-4)*.275
    b.cyl(x,1.127,-4.846,.079,.219,0xdca8aa,.086,8,'glass')
    b.cyl(x,1.342,-4.846,.079,.01,0xda6071,.079,8)
  }
}

// Keep the edge of every canopy above eye level and the iftar counters,
// procession queue and existing mosque approach clear at pavement height.
export function marketLane(b){
  b.box(-3.87,.081,34.17,37.4,.019,5.916,0x92775b,'stone')
  b.box(11.63,.08,28.08,4.76,.018,17.53,0xae8367,'brick')
  for(const z of [31.55,36.84]){
    b.box(-4.051,.103,z,37.2,.028,.253,0x403e39,'metal')
    for(let k=0;k<110;k++)b.box(-22.47+.337*k,.129,z,.062,.011,.26,0x8f8371,'metal')
  }
  if(b.distant)return
  // Suspended patched tarps follow a catenary between market poles.
  const tarps=[[-20.6,-12.3,-.34,teal],[-12.2,-4.9,.33,0xbd6b2d],[-4.07,1.38,-.29,red],[1.43,6.45,.26,teal]]
  for(const [u,v,shift,c] of tarps){
    for(const x of [u,v]){
      b.cyl(x,0,28.09,.054,5.1+shift,walnut,.054,8,'wood')
      b.beam(x,5.01+shift,28.09,x,5.871-shift,38.28,.038,walnut)
    }
    const p=(t,q)=>[u+(v-u)*t,4.93+shift+q*(.92-2*shift)-2.27*q*(1-q)-1.91*t*(1-t)+.062*Math.sin(t*27+q*4),28.09+q*9.11]
    for(let i=0;i<16;i++)for(let j=0;j<5;j++){
      const a=p(i/16,j/5),d=p((i+1)/16,j/5),e=p((i+1)/16,(j+1)/5),f=p(i/16,(j+1)/5)
      const col=i===0||i===15||i===3||i===12?0xccb077:i%3===1?c:((c&0xfefefe)>>1)+0x241912
      b.tri(a,d,e,col);b.tri(a,e,f,col)
    }
    for(const k of [.25,.5,.75]){
      const [x,y,z]=p(k,.46)
      b.beam(x,y,z,x,y-.331,z,.015,iron)
      b.cyl(x,y-.439,z,.173,.113,iron,.048,8)
      b.cyl(x,y-.513,z,.09,.087,0xffd286,.09,8,'light')
    }
  }
  for(const z of [30.62,32.74,36.27]){
    cable(b,[-20.6,4.09,z],[6.45,4.19,z],.884,.025)
  }
  // Jute sacks, stacked cartons and printed wrappers outside the old shops.
  for(const [x,z] of [[-11.802,28.73],[-16.31,28.61],[-6.58,29],[-1.32,38.67],[13.627,23.5],[13.627,32.85]]){
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.419
      b.cyl(u,.06,z,.184,.661,0xa68a66,.184,8)
      b.cyl(u,.712,z,.212,.326,[0xa8381e,0xc58c32,0x937041][j],.057,8)
      b.cyl(u,.48,z,.187,.041,teal,.187,8)
    }
    for(let k=0;k<2;k++){
      b.box(x,.087+k*.46,z-.676,.831,.461,.511,0x936436,'wood',k*.14)
      b.box(x,.097+k*.46,z-.675,.099,.468,.516,0xd1a669,'plain',k*.14)
    }
  }
  for(let j=0;j<55;j++){
    const x=-20+(j*17.53)%32,z=31.53+(j*11.25)%5.7
    if(j%3)b.box(x,.129,z,.053+(j%4)*.022,.005,.081,j%4?0xd8bf9f:0x9b2f21,'plain',j*1.3)
  }
}
