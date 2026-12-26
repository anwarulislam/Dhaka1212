// Approach-side parking and waiting gardens in the old terminals’ local
// axes. Leave three continuous pedestrian spines aligned with the doors,
// plus transverse clearings to the shuttle at both ends of each island.
const ivory=0xe1e1d5,blue=0x154e73,teal=0x0d7868,grey=0x8d999c,metal=0x495965,
  asphalt=0x60646a,ink=0x232931,paint=[0xf7f5ef,0x6e8c9d,0x21546b,0xdec37e,0x8e4145,0xa6adad]
const sides=[-1,1]
function quad(b,a,c,d,e,col){b.tri(a,c,d,col);b.tri(a,d,e,col)}

// Low-poly parked vehicles. An eight-sided silhouette and dark side glass
// keep these distant cars much cheaper than driveable models.
function parked(b,x,z,n){
  const hue=paint[n%paint.length],van=n%3===1
  b.with(x,0,z,n%2?0:Math.PI,()=>{
    b.block(0,0,0,1.91,1.42,4.57)
    b.box(0,.282,0,1.902,.583,4.562,hue,'metal')
    b.box(0,.205,0,1.855,.108,4.598,ink)
    const h=van?1.868:1.58,back=van?-2.11:-1.03
    b.box(0,h,(back+.706)*.5,1.664,.07,.706-back,hue,'metal')
    const p=(s,f)=>[s*.951,.86,f?1.337:back-.12],q=(s,f)=>[s*.83,h,f?.706:back]
    for(const k of [0,1])quad(b,p(-1,k),p(1,k),q(1,k),q(-1,k),0x263947)
    for(const s of sides){
      quad(b,p(s,0),p(s,1),q(s,1),q(s,0),0x24333b)
      b.box(s*.622,.564,2.285,.491,.139,.055,ivory,'light')
      b.box(s*.622,.539,-2.285,.497,.184,.051,0xbb3830)
      b.tri([s*.967,.862,.113],[s*.967,.862,.216],[s*.84,h,.111],hue)
      for(const k of sides){
        const point=i=>[s*.966,.351+.351*Math.cos(i*Math.PI/4),k*1.406+.351*Math.sin(i*Math.PI/4)]
        for(let i=0;i<8;i++)b.tri([s*.966,.351,k*1.406],point(i),point(i+1),ink)
        b.box(s*.966,.237,k*1.406,.015,.213,.212,grey,'metal')
      }
    }
  })
}

// Palms keep a clear view under the canopy. Each folded frond has a light
// ridge and a darker underside to keep the silhouette at street height.
function palm(b,x,z,h){
  b.block(x,0,z,.41,h,.41)
  b.cyl(x,0,z,.267,h,0x75604d,.151,8,'wood')
  const seed=x*.19+z*.571
  for(let j=0;j<14;j++){
    const a=j*2.4+seed,t=j/14
    const tip=(u,v,y)=>[x+Math.sin(a)*u+Math.cos(a)*v,h+y,z+Math.cos(a)*u-Math.sin(a)*v]
    const e=tip(1.05,0,1.233-t*.958),f=tip(3.37-t*1.49,0,-1.56+t*3.35)
    for(const s of sides){
      const c=tip(1.36,.421*s,.905-t*.691)
      b.tri([x,h,z],e,c,s<0?0x557039:0x47653c)
      b.tri(f,e,c,s<0?0x6e8f43:0x395b3d)
    }
  }
}

// Fabric shade structures with a shallow double curvature between columns.
function shade(b,x,z,w){
  const bay=w/3
  for(let i=0;i<3;i++){
    const left=x-w/2+i*bay
    const v=(u,t)=>[left+u*bay,3.26+.48*(u-.5)**2+.93*(t-.5)**2+.53*(u-.5)*(t-.5),z+(t-.5)*6.16]
    for(let p=0;p<4;p++)for(let q=0;q<3;q++){
      quad(b,v(p/4,q/3),v((p+1)/4,q/3),v((p+1)/4,(q+1)/3),v(p/4,(q+1)/3),i===1?0x739b9d:ivory)
    }
  }
  for(let i=0;i<=3;i++){
    const px=x-w/2+i*bay
    b.solid(px,0,z-2.659,.143,3.73,.144,metal,'metal')
    b.box(px,3.122,z,.126,.126,5.849,grey,'metal')
    b.beam(px,1.908,z-2.63,px,3.16,z+.194,.068,grey)
  }
}

function bay(b,x,w,n){
  b.box(x,-.051,127,w,.071,72,asphalt,'plain')
  for(const k of sides){
    const edge=x+k*(w/2-1.52)
    b.box(edge,0,127,3,.155,72,ivory,'stone')
    b.box(edge,.146,127,2.552,.067,71.38,0x6e8c47,'grass')
    for(const z of [101,128,158])palm(b,edge,z,5.75+1.36*Math.sin(k+z))
    for(const z of [106,139]){
      b.solid(edge,.159,z,.132,6.07,.132,grey,'metal')
      b.box(edge-.716*k,6.203,z,1.65,.114,.49,metal,'metal')
      b.box(edge-1.03*k,6.152,z,.813,.067,.382,0xffe3b5,'light')
    }
  }
  const sign=x-w/2+2.3
  b.solid(sign,.024,92,.164,3.2,.161,metal,'metal')
  b.box(sign,2.441,92,3.51,1.463,.219,blue,'metal')
  for(const k of sides)b.sign(sign,2.491,92+k*.115,3.37,1.37,'P '+String.fromCharCode(65+n)+'\nগাড়ি পার্কিং',blue,ivory,k>0?0:Math.PI)
  const count=9
  for(const z of [102,128,154]){
    if(z!==128)shade(b,x,z,25.92)
    for(let j=0;j<=count;j++)b.box(x+(j-count/2)*2.88,.028,z,.092,.013,5.375,ivory)
    for(let j=0;j<count;j++){
      const seed=Math.floor(z/6)+j*5+n*3
      if(seed%7<3)parked(b,x+(j-4)*2.88,z,seed)
    }
  }
  b.box(x,-.04,86.5,7.11,.053,9.01,asphalt)
  for(const z of [115,141]){
    b.box(x,0,z,w-6,.082,4.1,ivory,'stone')
    b.box(x,.072,z,w-6.5,.069,3.661,0x87a654,'grass')
  }
}

export function parkingGardens(b){
  b.with(512,0,-9760,2.22,()=>{
    for(const [i,x] of [-87,-27,27,87].entries())bay(b,x,36,i)
    for(const s of sides)for(const x of [6.25,48,60,108.5])b.box(x*s,-.029,126,4.6,.038,78,0x7a9347,'grass')
    for(const x of [-54,0,54]){
      const end=x===-54?245:287
      b.box(x,-.035,(end+80)/2,6.8,.06,end-80,0xcebda5,'tile')
      for(const k of sides)b.box(x+k*3.274,.017,(end+80)/2,.172,.021,end-80,ivory,'stone')
    }
    for(const z of [86,168])b.box(0,-.036,z,222,.055,4.32,0xbcae9b,'stone')
    // The left-hand lawn ends early, before the road veers east. The
    // wider northern plots extend past the footpath to the mosque.
    for(const [x,width,start,end] of [[-85,44,174,204],[-77,28,206,227],[-27,40,174,251],
        [27,40,174,285],[99,72,174,285],[113,104,287,323],[138,33,103,168]]){
      b.box(x,-.047,(start+end)/2,width,.065,end-start,0x749343,'grass')
      for(const k of sides){
        const edge=x+k*(width/2-1.26)
        b.box(edge,.013,(start+end)/2,1.35,.093,end-start,0x58763d,'grass')
        for(let z=start+6;z<end-4;z+=18)palm(b,edge,z,5.52+2.4*Math.cos(z*.36+x))
      }
    }
    for(const x of [-87,-27,27,87])b.tree(x,176,8.95)
    for(const s of sides){
      b.solid(s*26,0,188,.279,.94,4.11,metal,'metal')
      b.box(s*26,.92,188,.465,.11,4.41,ivory,'stone')
      b.solid(s*26,0,188,1.056,.425,4.15,0xc68155,'wood')
    }
  })
}
