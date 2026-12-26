// Original, compressed street models. Refer to docs/dhaka-mosques.md for the
// exterior studies. All four use the same streamed landmark materials.
const pi=Math.PI, sides=[-1,1],white=0xfaf6ed,stone=0xd4c9b7,cream=0xefe3cf,
  graphite=0x303538,bronze=0xb88740,brass=0xdab75e,ink=0x253639,light=0xffdb92,
  jade=0x18584c,blue=0x175489,cobalt=0x213d77,green=0x327464,
  clay=0xc86f49,peach=0xe59e6f,terra=0x9e492e,umber=0x693525

function quad(b,a,c,d,e,color){
  b.tri(a,c,d,color);b.tri(a,d,e,color)
}
function nameplate(b,a,x,z,width,base=jade){
  b.solid(x,0,z,width+.14,1.51,.33,base,'stone')
  b.box(x,1.51,z,width+.3,.1,.5,stone,'stone')
  b.sign(x,.38,z+.171,width,1.05,a.bn+'\n'+a.name,base,white)
}
function paving(b,w,d,col){
  b.box(0,-.14,0,w,.169,d,col,'tile')
  if(!b.distant)for(const s of sides){
    b.box(s*(w/2-1.33),.029,0,.12,.008,d,stone,'stone')
    b.box(s*(w/2-1.1),.029,0,.05,.008,d,graphite)
  }
}
function lantern(b,x,y,z){
  b.cyl(x,y,z,.063,.56,bronze,.063,8,'metal')
  b.ball(x,y-.26,z,.18,.16,.18,light)
  b.cyl(x,y+.02,z,.24,.12,brass,.08,8,'metal')
}

// Build a real aperture, including the underside and both spandrels. A
// double-centred point on the national mosque becomes a cusped Mughal arch
// by changing the number of lobes. Each bay includes its two solid jambs.
function portal(b,x,y,z,w,h,clear,apex,depth,col,line,lobes=0){
  const half=clear/2,rise=Math.min(apex*.58,clear*(lobes?.59:.72)),spring=apex-rise
  const n=b.distant?8:lobes?lobes*6:20
  const edge=(i,d,trim=0)=>{
    const t=i/n,a=(t-.5)*pi,k=1-(lobes?.058*Math.abs(Math.sin(t*lobes*pi)):0)
    return [x+Math.sin(a)*(half+trim)*k,y+spring+Math.cos(a)*(rise+trim)*k*(1-.28*Math.abs(a)),z+d]
  }
  for(const s of sides){
    b.solid(x+s*(w+clear)/4,y,z,(w-clear)/2,h,depth,col)
    b.box(x+s*(half+.055),y,z+depth*.5+.024,.11,spring,.055,line)
  }
  for(let i=0;i<n;i++){
    const l=edge(i,-depth/2),r=edge(i+1,-depth/2),a=edge(i,depth/2),c=edge(i+1,depth/2)
    quad(b,l,r,c,a,line)
    for(const [u,v] of [[a,c],[r,l]])quad(b,u,v,[v[0],y+h,v[2]],[u[0],y+h,u[2]],col)
    const near=depth/2+.027
    if(!b.distant)quad(b,edge(i,near),edge(i+1,near),edge(i+1,near,.11),edge(i,near,.11),line)
  }
  b.box(x,y+h-.04,z,w,.08,depth,col)
  b.block(x,y+spring,z,clear,h-spring,depth)
}

// A ring profile provides a continuous silhouette, including an overhanging
// shoulder. Tile stars are placed directly on the curved surface below.
function dome(b,x,y,z,r,h,col,trim,tiled=false){
  const n=b.distant?12:24
  const profile=[[.00,.86],[.13,.94],[.32,1],[.54,.94],[.72,.77],[.89,.43],[.96,.2],[1,.054]]
  function at(angle,t,lift=0){
    let i=1
    while(i<profile.length-1&&profile[i][0]<t)i++
    const [lo,v]=profile[i-1],[hi,w]=profile[i],q=r*(v+(w-v)*(t-lo)/(hi-lo))+lift
    return [x+Math.sin(angle)*q,y+h*t,z+Math.cos(angle)*q]
  }
  for(let j=0;j<n;j++){
    const a=2*pi*j/n,c=2*pi*(j+1)/n
    for(let i=1;i<profile.length;i++){
      const t=profile[i-1][0],u=profile[i][0]
      quad(b,at(a,t),at(c,t),at(c,u),at(a,u),i===1?trim:col)
    }
  }
  b.cyl(x,y-.12,z,r*.91,.19,trim,r*.91,16,'stone')
  b.cyl(x,y+h-.08,z,r*.2,h*.11,trim,r*.074,12,'metal')
  b.cyl(x,y+h,z,r*.051,h*.37,bronze,.012,8,'metal')
  for(const t of [.08,.17,.25]){
    const q=r*(.14-t*.3)
    b.ball(x,y+h*(1+t)-q,z,q,q*1.16,q,brass)
  }
  if(tiled&&!b.distant)for(const [level,num] of [[.28,13],[.53,12],[.76,9]]){
    for(let i=0;i<num;i++){
      const angle=pi*2*(i/num+level*.3)
      rosette(b,(u,v)=>at(angle+u/r,level+v/h,.035),r*.129,blue)
    }
  }
}
function rosette(b,point,r,col){
  const vertex=i=>{const t=i*pi/5,d=i%2?r*.395:r;return point(d*Math.sin(t),d*Math.cos(t))}
  for(let i=0;i<10;i++)b.tri(point(0,0),vertex(i),vertex(i+1),col)
}

// Baitul Mukarram. A square, flat-topped prayer hall, a broad north flight
// and smaller domed entrance porches. The eastern court is on local -X.
function minaret(b){
  b.solid(0,0,0,5.4,9,5.4,cream,'stone')
  b.cyl(0,9,0,2.16,34,white,1.73,12)
  for(let i=0;i<12;i++)b.with(0,9,0,i*pi/6,()=>{
    b.box(0,0,2.07,.34,23,.24,white)
    b.box(0,23,1.82,.26,11,.22,white)
    if(!b.distant)b.box(.49,.15,1.93,.18,21,.037,stone)
  })
  for(const [y,r] of [[8.7,3.06],[31,2.86],[42.7,2.5]]){
    b.cyl(0,y,0,r*.7,1.32,cream,r,12)
    b.cyl(0,y+1.32,0,r,.23,graphite,r,12)
    b.cyl(0,y+1.55,0,r,.72,white,r,12)
  }
  b.cyl(0,44.9,0,1.37,4.8,ink,1.37,12)
  for(let i=0;i<12;i++)b.with(0,44.9,0,pi*i/6,()=>b.box(0,0,1.48,.26,4.88,.36,white))
  b.cyl(0,49.5,0,1.91,.5,white,1.91,12)
  b.cyl(0,50,0,1.9,3.3,stone,.21,12,'metal')
  b.cyl(0,53,0,.16,3.6,brass,.05,8,'metal')
}
function screen(b,x,y,z,w,h){
  b.box(x,y,z,w,h,.26,cream)
  b.box(x,y+.25,z+.14,w-.5,h-.5,.08,graphite,'darkglass')
  if(b.distant)return
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    const u=x+(i-1)*(w-.53)/3,v=y+.25+(j+.5)*(h-.5)/5
    // The shallow screen sits against glass. Flat strips avoid thousands
    // of small cylinder faces and retain the diamond pattern at street scale.
    for(const s of sides){
      const d=z+.231+s*.002,r=(w-.53)/6,h2=(h-.5)/10
      quad(b,[u-r,v+s*(h2-.074),d],[u+r,v-s*(h2+.074),d],
        [u+r,v-s*(h2-.074),d],[u-r,v+s*(h2+.074),d],white)
    }
  }
}
function porch(b){
  b.box(0,14.31,0,26.4,.46,9.48,cream,'stone')
  b.cyl(0,14.77,0,4.29,.22,white,4.29,24)
  b.ball(0,13.02,0,4.05,1.99,4.05,0xd9cabf)
  b.cyl(0,16.9,0,.093,1.4,bronze,.03,8,'metal')
  portal(b,0,0,4,10,14.32,8.5,12.7,1.22,white,stone)
  for(const s of sides){
    portal(b,s*7.7,0,4,5.4,14.32,4.62,9.4,1.22,white,stone)
    b.solid(s*11.7,0,4,2.6,14.32,1.22,white)
    b.with(s*12.4,0,-.42,s*pi/2,()=>portal(b,0,0,0,8,14.32,6.24,9.4,1.2,white,cream))
    b.box(s*7.7,9.83,4.64,4.26,.72,.08,cream)
    for(let i=-4;i<=4;i++)b.box(s*7.7+i*.45,9.94,4.69,.19,.5,.05,stone)
  }
  if(!b.distant)for(const x of [-7.75,0,7.75])lantern(b,x,13.76,0)
}
export function baitul(b,a){
  paving(b,96,108,0xc7bca7)
  b.solid(-4,0,-13,79,3.2,66,cream,'stone')
  b.floor(-4,3.2,-13,79,66)
  // Keep walkers away from the exposed drop at the edge of the platform.
  // The 28-metre opening above the staircase remains clear.
  for(const [x,z,w,d] of [[-28.75,19.8,29.5,.4],[24.75,19.8,21.5,.4],
    [-4,-45.8,79,.4],[-43.3,-13,.4,65.2],[35.3,-13,.4,65.2]]){
    b.solid(x,3.2,z,w,.87,d,cream)
    b.box(x,4.07,z,w+.1,.13,d+.1,white,'stone')
  }
  b.stairs(0,0,27,28,3.2,14,0xe6e0d4)
  for(const s of sides){
    b.solid(s*14.43,0,26.7,.76,1.04,14.72,cream,'stone')
    b.beam(s*14.4,1.02,34,s*14.4,4.18,20,.1,bronze)
    b.box(s*13.9,0,31,.16,1.05,.16,bronze)
    b.solid(s*23.3,.018,35,10.2,.48,18.5,stone,'stone')
    b.box(s*23.3,.5,35,9.9,.12,18.2,0x759454,'grass')
    for(let i=0;i<3;i++)b.tree(s*23,28.5+i*6,8+i)
    for(let i=0;i<4;i++)screen(b,s*(17.4+i*4.33),.1,20.18,4.25,3.07)
  }
  b.with(-36,0,31,0,()=>minaret(b))
  nameplate(b,a,-15.4,40,7.15)
  b.person(6,40,-.3);b.person(-7,36,2.1)
  b.with(0,3.2,-11,0,()=>{
    // The core is domeless. Only the porches have shallow caps.
    b.solid(0,0,0,36.6,27,36.6,white)
    b.box(0,27,0,37.13,.4,37.13,cream,'stone')
    for(const y of [19.9,20.83,22.9,24.19]){
      b.box(0,y,0,36.84,y===20.83?1.65:.45,36.84,graphite,'darkglass')
    }
    for(let i=0;i<4;i++)b.with(0,0,0,i*pi/2,()=>{
      if(i%2===0){
        b.box(0,0,18.43,2.34,7.9,.3,ink,'darkglass')
        b.box(0,0,18.61,.12,7.93,.15,bronze,'metal')
      }
      for(const s of sides){
        b.box(s*17.96,0,18.35,.71,27,.46,white)
        for(const x of [12,15.71])for(const y of [.3,6.54,12.78])screen(b,x*s,y,18.45,3.67,6.2)
        if(i%2===0)for(let j=1;j<=4;j++){
          b.box(j*s*2.28,0,18.43,2.11,7.9,.3,ink,'darkglass')
          b.box(j*s*2.28,0,18.61,.12,7.93,.15,bronze,'metal')
        }
      }
      if(i%2===0)b.with(0,0,22.35,0,()=>porch(b))
      else for(let j=-2;j<=2;j++){
        b.box(j*3.96,0,18.42,3.56,11.6,.24,ink,'darkglass')
        b.arch(j*3.96,0,18.59,3.87,12,.21,.4,cream)
        b.box(j*3.96,11.74,18.39,3.39,6.45,.22,cream)
      }
    })
  })
  // Edge of the open east court, with a sheltered walkway facing the hall.
  b.with(-41,3.2,-11,pi/2,()=>{
    for(let j=-4;j<=4;j++)portal(b,j*6,0,1.8,6,5.8,5,5.19,.59,white,stone)
    b.solid(0,0,-1.82,54,5.8,.5,cream)
    b.box(0,5.8,0,54.5,.39,4.63,white)
  })
  b.person(-7,18,.3,3.2);b.person(-27,-1,-.61,3.2)
}

// The five-point basin in the eastern court repeats the blue stars on the
// plaster. Use a low rim and five radial colliders, leaving the corners open.
function basin(b){
  const at=(i,y,q=1)=>{
    const t=i*pi/5,r=(i%2?1.89:3.85)*q
    return [r*Math.sin(t),y,r*Math.cos(t)]
  }
  for(let i=0;i<10;i++){
    quad(b,at(i,0),at(i+1,0),at(i+1,.51),at(i,.51),white)
    quad(b,at(i,.51),at(i+1,.51),at(i+1,.51,.87),at(i,.51,.87),stone)
    quad(b,at(i,.38,.87),at(i+1,.38,.87),at(i+1,.51,.87),at(i,.51,.87),blue)
    b.tri([0,.38,0],at(i,.38,.87),at(i+1,.38,.87),0x679eaa)
    const a=at(i,0),c=at(i+1,0),dx=c[0]-a[0],dz=c[2]-a[2]
    b.with((a[0]+c[0])/2,0,(a[2]+c[2])/2,Math.atan2(-dz,dx),()=>{
      b.block(0,0,0,Math.hypot(dx,dz),.51,.11)
      if(!b.distant)for(const x of [-.85,-.42,0,.42,.85])rosette(b,(u,v)=>[x+u,.265+v,.012],.154,blue)
    })
  }
  b.cyl(0,.38,0,.49,.32,white,.38,16,'tile')
  b.cyl(0,.7,0,.23,.59,blue,.13,16,'tile')
  b.cyl(0,1.29,0,.19,.18,white,.61,16,'tile')
  b.ball(0,1.44,0,.11,.14,.11,brass)
}
function palm(b,x,z,h){
  b.block(x,0,z,.37,h,.37)
  b.cyl(x,0,z,.24,h,0x795b40,.12,8,'wood')
  for(let i=0;i<10;i++)b.with(x,h,z,i*pi*.765,()=>{
    const y=(i%3)*.37
    const p=[0,y+.63,1.05],end=[0,y-.41,2.74],col=i%2?0x628342:0x365c30
    b.tri([0,0,0],[.3,p[1],p[2]],[-.3,p[1],p[2]],col)
    b.tri(end,[.3,p[1],p[2]],[-.3,p[1],p[2]],col)
    if(!b.distant)for(let j=0;j<6;j++)for(const s of sides){
      const step=t=>[0,y+.63-t*1.04,1.05+t*1.69]
      b.tri(step(j/6),step((j+.89)/6),[s*(.61-j*.072),y-.05-j*.145,1.49+j*.266],col)
    }
  })
}
export function star(b,a){
  paving(b,34,38,0xe2d9cf)
  for(const s of sides){
    b.solid(s*16.8,0,-3,.39,1.51,31,white)
    b.box(s*16.8,1.5,-3,.4,.1,31,blue)
    for(const z of [-14,-3,9])palm(b,s*14,z,7.8+z*.057)
  }
  b.with(0,0,6.9,0,()=>basin(b))
  nameplate(b,a,-9.3,12,5.05,cobalt)
  b.person(-5.1,3.8,.72);b.person(7.22,9,-2.35)
  b.solid(0,0,-10.6,22.54,5.25,7.69,white,'tile')
  b.box(0,5.22,-8.57,23.03,.37,12.1,cream,'stone')
  for(const y of [4.91,5.12,5.56])b.box(0,y,-8.56,23.26,.075,12.21,blue,'tile')
  // Blue mosaic stars extend from the gallery spandrels to the roofline.
  for(let i=-3;i<=3;i++){
    const x=i*3.22
    portal(b,x,0,-2.91,3.22,5.12,2.72,4.15,.59,white,blue,9)
    b.box(x,.07,-6.65,1.94,3.47,.26,i%2?jade:ink,'darkglass')
    b.arch(x,0,-6.41,2.35,3.92,.18,.23,blue)
    for(const s of sides){
      b.cyl(x+s*1.42,.1,-2.54,.162,2.54,white,.162,8,'tile')
      for(const h of [.12,.35,2.36,2.54])b.cyl(x+s*1.42,h,-2.54,.19,.1,blue,.19,8,'tile')
    }
    if(!b.distant){
      rosette(b,(u,v)=>[x+u,4.58+v,-2.59],.24,blue)
      for(const s of sides)for(const y of [3.57,4.17,4.69]){
        rosette(b,(u,v)=>[x+s*1.18+u,y+v,-2.59],.216,cobalt)
        rosette(b,(u,v)=>[x+s*.81+u,4.32+v,-2.59],.112,green)
      }
      for(let j=0;j<8;j++)b.box(x-1.41+j*.402,5.31,-2.45,.23,.19,.06,j%2?blue:green,'tile')
      lantern(b,x,4.67,-4.72)
    }
  }
  for(const s of sides){
    b.with(s*11.12,0,-4.97,s*pi/2,()=>portal(b,0,0,0,3.94,5.2,3.13,4.33,.54,white,blue,9))
    for(const z of [-14.19,-2.78]){
      b.cyl(s*11.25,0,z,.41,6.3,white,.41,8,'tile')
      for(const y of [4.8,5.54,6.24])b.cyl(s*11.25,y,z,.45,.15,blue,.45,8,'tile')
      b.ball(s*11.25,6.35,z,.33,.46,.33,white)
      b.cyl(s*11.25,7.23,z,.069,.59,brass,.02,8,'metal')
    }
    for(let i=-1;i<=1;i++){
      b.box(s*11.3,.56,-10.48+i*2.48,.16,3.13,1.62,jade,'darkglass')
      b.arch(s*11.42,.34,-10.48+i*2.48,2.04,3.84,.12,.19,blue,s*pi/2)
    }
  }
  for(let i=-2;i<=2;i++){
    const r=i?2.04:2.46
    b.cyl(i*4.55,5.56,-10.21,r*.9,.61,white,r*.9,16)
    dome(b,i*4.55,6.14,-10.21,r,i?2.64:3.01,white,cream,true)
  }
  for(let i=-10;i<=10;i++){
    b.cyl(i*1.07,5.53,-2.72,.15,.41,white,.14,8)
    b.ball(i*1.07,5.91,-2.72,.125,.16,.125,blue)
    if(!b.distant)for(const y of [.93,2.05,3.17,4.29])rosette(b,(u,v)=>[i*1.07+u,y+v,-14.461],.29,blue)
  }
  b.room(0,.04,-4.68,22.01,5.12,4.35,3.22)
  b.person(5.12,-4.72,-.63)
}

// Sat Gambuj. Each two-storey octagon has its own roof and lotus finial.
// The three larger domes cover the central hall, well behind the front pair.
function pavilion(b){
  b.block(0,0,0,3.5,7.45,3.5)
  b.block(0,0,0,3.5,7.45,3.5,pi/4)
  b.cyl(0,0,0,1.85,7.44,clay,1.85,8)
  for(const h of [.2,3.56,6.91,7.4]){
    b.cyl(0,h,0,1.94,.19,peach,1.94,8)
    b.cyl(0,h+.19,0,1.905,.088,terra,1.905,8)
  }
  if(!b.distant)for(let i=0;i<8;i++)b.with(0,0,0,(i+.5)*pi/4,()=>{
    for(const y of [.66,4.07]){
      b.box(0,y,1.719,.97,1.85,.049,terra)
      b.box(0,y+.18,1.749,.72,1.41,.045,y>3?ink:umber)
      b.arch(0,y,1.81,1.19,2.42,.111,.16,peach)
      b.box(0,y-.12,1.81,1.26,.12,.25,peach)
    }
  })
  dome(b,0,7.68,0,1.65,1.87,0xe4b48d,peach)
}
export function satGambuj(b,a){
  paving(b,33,44,0xd4b69a)
  b.solid(0,0,-11,18.62,6.82,9.78,clay)
  b.box(0,6.81,-11,19.1,.21,10.08,peach)
  for(const s of sides){
    for(const k of sides)b.with(s*9.34,0,-11+k*4.91,pi/8,()=>pavilion(b))
    b.box(s*9.37,.61,-11,.22,4.26,2.85,terra)
    b.arch(s*9.49,.53,-11,3.57,5.27,.19,.21,peach,s*pi/2)
    b.solid(s*16.22,0,-3,.5,1.13,35,clay)
    b.box(s*16.22,1.13,-3,.55,.13,35,peach)
    b.solid(s*9.53,0,13.85,13.43,1.16,.53,clay)
    b.box(s*9.53,1.15,13.85,13.5,.12,.61,peach)
    for(let i=0;i<6;i++)b.box(s*(3.61+i*2.42),0,13.85,.52,1.63,.69,peach)
    b.tree(s*13.89,9.8,6.28)
    b.solid(s*13.13,0,3.58,3.17,.34,7.5,peach,'stone')
    b.box(s*13.13,.34,3.58,3,.05,7.36,0x758243,'grass')
    for(let j=0;j<12;j++)b.box(s*(.36+j*.75),.49,-15.96,.61,4.76,.18,terra)
  }
  for(let i=-1;i<=1;i++){
    const x=i*5.41,r=i?2.28:2.96
    b.solid(x,0,-5.91,4.98,i?6.92:7.62,.82,clay)
    b.box(x,i?6.53:7.23,-5.77,5.14,.29,1.39,peach)
    b.box(x,i?6.85:7.55,-5.77,5.18,.16,1.41,terra)
    b.box(x,.02,-5.44,i?2.21:2.91,i?4.48:5.38,.21,ink,'darkglass')
    portal(b,x,0,-5.09,4.68,i?6.45:7.17,i?2.18:2.88,i?4.43:5.31,.7,clay,peach,9)
    for(const s of sides){
      const u=x+2.28*s
      b.cyl(u,0,-4.68,.18,i?6.8:7.6,peach,.18,8)
      for(const v of [.49,.95,5.64,6.24])b.cyl(u,v,-4.68,.229,.154,terra,.229,8)
      b.ball(u,i?6.79:7.59,-4.68,.21,.26,.21,peach)
      if(!b.distant)for(let j=0;j<3;j++){
        b.box(x+s*1.89,.73+1.73*j,-4.723,.49,1.12,.072,terra)
        b.arch(x+s*1.89,.58+1.73*j,-4.669,.63,1.64,.066,.11,peach)
      }
    }
    if(!b.distant){
      // Above each door a band of recessed clay panels and a stepped cornice.
      for(let j=-2;j<=2;j++){
        const u=x+j*.73,v=i?4.96:5.91
        b.box(u,v,-4.727,.63,.62,.044,terra)
        b.box(u,v+.095,-4.699,.472,.431,.035,clay)
      }
      b.box(x,i?6.28:7.02,-4.69,4.84,.12,.27,peach)
      b.box(x,i?6.08:6.82,-4.71,4.84,.053,.16,terra)
    }
    b.cyl(x,7.01,-11,r*.86,.68,clay,r*.86,16)
    dome(b,x,7.67,-11,r,i?2.7:3.34,0xe4b48d,peach)
  }
  portal(b,0,0,13.85,5.78,5.23,3.91,4.66,.98,clay,peach,9)
  b.box(0,5.2,13.85,6.04,.29,1.23,peach)
  for(const s of sides)b.cyl(s*2.58,.02,14.42,.19,5.7,peach,.19,8)
  nameplate(b,a,-7.1,14.46,4.63,umber)
  b.person(5,6,-2.68);b.person(-9,1.62,.81)
}

// Bait Ur Rouf. Staggered headers leave open slots between the courses.
// At street distance keep just the recessed plane behind the brick screen.
function lattice(b,x){
  b.box(x,0,11.28,5.4,7.2,.29,0x512920,'brick')
  if(b.distant)return
  const fired=[0xb55a37,0xa34c32,0xba603e,0xad5033]
  for(let row=0;row<24;row++){
    const y=row*.3
    b.box(x,y,11.78,5.4,.115,.4,0xba5c3c,'brick')
    for(let j=0;j<11;j++){
      const u=x+(j-5)*.49+(row%2?.055:-.055)
      b.box(u,y+.115,11.78,.304,.185,.39,fired[(row+3*j)%4],'brick')
    }
  }
}
export function baitUrRouf(b,a){
  const brick=0xaf5334
  paving(b,31,38,0xbfa590)
  b.solid(0,0,-4,28,1.2,28,brick,'brick')
  b.floor(0,1.2,-4,28,28)
  b.stairs(0,0,12,23,1.2,4,clay)
  b.with(0,1.2,-4,0,()=>{
    b.block(0,0,0,24,8.8,24)
    b.cyl(0,0,0,10.62,8.56,0x91442d,10.62,40,'brick')
    b.cyl(0,8.56,0,10.62,.16,0x562c21,10.62,40,'stone')
    // The prayer hall turns thirteen degrees inside the cylinder.
    b.with(0,8.72,0,13*pi/180,()=>{
      b.box(0,0,0,14.95,.24,14.95,0xb8977e,'stone')
      if(!b.distant)for(let i=0;i<59;i++){
        const t=i*2.4,r=.85*Math.sqrt(i)
        b.cyl(Math.cos(t)*r,.24,Math.sin(t)*r,.14,.021,ink,.14,8)
      }
    })
    for(let i=0;i<4;i++)b.with(0,0,0,i*pi/2,()=>{
      for(const s of sides){
        b.box(s*9.99,0,11.75,4.02,8.24,.5,brick,'brick')
        b.box(s*1.86,0,11.75,1.44,8.24,.5,brick,'brick')
        b.box(s*1.29,0,11.07,.3,7.2,1.21,terra,'brick')
        lattice(b,s*5.28)
        b.box(s*8.77,8,8.77,6.46,.24,6.46,brick,'brick')
      }
      b.box(0,7.2,11.75,15.96,1.04,.5,brick,'brick')
      b.box(0,0,10.78,2.33,7.2,.1,0x312225,'wood')
      b.box(0,8.24,11.75,24,.12,.54,terra,'brick')
    })
  })
  nameplate(b,a,-12.31,14.65,4.59,umber)
  b.tree(13,13.9,7)
  b.person(-6.9,8.91,1.67,1.2)
}
