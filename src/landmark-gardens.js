// Extra grounds detail is seeded by plot, built when streamed, and packed
// into the same colour and triangle buffers as the rest of the building.
const layouts={
  curzon:{beds:[[13,12,17.8,1.2,.5],[13,34,17.8,1.2,.5],[35,10.5,21,.7,.04]],lawns:[[13,23,18,17],[10,41,13,9]],garlands:[7.3,29,12.8]},
  tsc:{lawns:[[13,-32,9,14,-1],[10,24,4,9]],garlands:[12,27,11]},  // the hall stands on the other side
  lalbagh:{beds:[[12,42,2.1,29,.065],[11,20,1.9,10,.05]],lawns:[[19,61,13,11],[33,32,37,6]]},
  charukala:{lawns:[[25,25,14,16]]}
}
export function garden(b,site,draw){
  const plan=layouts[site.id]
  if(!plan)return
  let seed=Math.round(site.x+13*site.z)
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(random()*a.length)]
  const greens=[0x45732e,0x597028,0x79883c,0x455f25,0x6a7826,0x969644]
  function tuft(x,z,y,h,n,q){
    for(let j=0;j<n;j++){
      const t=random()*6.283,dx=Math.sin(t),dz=Math.cos(t)
      const w=h*q*(.38+.62*random()),a=h*random()
      b.tri([x-dz*w,y,z+dx*w],[x+dz*w,y+.005,z-dx*w],
        [x+dx*a,y+h*(.32+.68*random()),z+dz*a],pick(greens))
    }
  }
  function leaf(x,z,y,col){
    const u=(random()-.5)*.21,v=(random()-.5)*.19
    b.tri([x-u,y,z-v],[x+.38*v,y+.03,z-.38*u],[x+u,y,z+v],col)
    b.tri([x+u,y,z+v],[x-.36*v,y+.018,z+.36*u],[x-u,y,z-v],col)
  }
  for(const s of [-1,1]){
    if(plan.garlands){
      const [x,z,h]=plan.garlands
      b.tree(s*(x+1.4*random()),z+2.5*random(),h+random()*2)
    }
    if(!draw)continue
    for(const [a,c,w,d,y] of plan.beds||[]){
      const petal=pick([0xffb316,0xe54b24,0xd2354c])
      for(let i=0;i<Math.min(210,w*d*9);i++){
        const x=s*a+w*(random()-.5),z=c+d*(random()-.5),h=.15+.17*random()
        tuft(x,z,y-.063,h,7,.24)
        if(random()<.48)continue
        const colour=random()<.8?petal:0xffca30
        for(let j=0;j<5;j++){
          const t=j*1.25664,dx=.086*Math.cos(t),dz=.086*Math.sin(t)
          b.tri([x,y+h*.72,z],[x+dx,y+h*.84,z+dz],[x-.79*dz,y+h*.89,z+.79*dx],colour)
        }
      }
    }
    for(const [a,c,w,d,only] of plan.lawns||[]){
      if(only&&only!==s)continue
      for(let i=0;i<500;i++){
        const x=s*a+w*(random()-.5),z=c+d*(random()-.5)
        tuft(x,z,-.009,.045+.097*random(),4,.097)
        if(i%13===0)leaf(x,z,.031,pick([0x946446,0xb29247,0x85763e]))
      }
    }
    if(['curzon','tsc'].includes(site.id)){
      const half=site.id==='curzon'?2.73:5.87
      for(let j=0;j<50;j++)leaf(s*(half-random()**2*2.2),9+random()*23,.036,pick([0x985d32,0xa98c45,0x926943,0x959149]))
    }
  }
}
