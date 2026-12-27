// Index only footprints actually drawn in the loaded cells. Generated street
// fronts replace some imported plots and must replace their collision too.
export function pedestrianSpace(city){
  const grid=new Map()
  const cell=(x,z)=>Math.floor(x/12)*10000+Math.floor(z/12)
  const [west,north,east,south]=city.data.bounds
  function register(lots,rings){
    const dirty=[]
    function insert(test,x,z,u,v){
      for(let i=Math.floor((x-.6)/12);i<=Math.floor((u+.6)/12);i++)
      for(let j=Math.floor((z-.6)/12);j<=Math.floor((v+.6)/12);j++){
        const id=i*10000+j
        if(!grid.has(id))grid.set(id,new Set())
        grid.get(id).add(test);dirty.push([id,test])
      }
    }
    for(const {x,z,w,d,fx,fz} of lots){
      const cx=x-fx*d*.5,cz=z-fz*d*.5,dx=(Math.abs(fx)*d+Math.abs(fz)*w)*.5,dz=(Math.abs(fx)*w+Math.abs(fz)*d)*.5
      insert((u,v,r=.24)=>Math.abs((u-cx)*fx+(v-cz)*fz)<d*.5+r&&Math.abs((u-cx)*fz-(v-cz)*fx)<w*.5+r,cx-dx,cz-dz,cx+dx,cz+dz)
    }
    for(const points of rings){
      let x=Infinity,z=Infinity,u=-Infinity,v=-Infinity
      for(const p of points){
        x=Math.min(x,p.x);z=Math.min(z,p.y);u=Math.max(u,p.x);v=Math.max(v,p.y)
      }
      insert((a,b,radius)=>{
        const margin=radius??.25
        if(a<x-margin||a>u+margin||b<z-margin||b>v+margin)return false
        const clearanceSq=radius==null?.055:radius*radius
        let inside=false
        for(let j=0,i=points.length-1;j<points.length;i=j++){
          const l=points[i],r=points[j],dx=r.x-l.x,dz=r.y-l.y
          if((l.y>b)!==(r.y>b)&&a<l.x+dx*(b-l.y)/dz)inside=!inside
          const t=Math.max(0,Math.min(1,((a-l.x)*dx+(b-l.y)*dz)/(dx*dx+dz*dz||1)))
          if((l.x+dx*t-a)**2+(l.y+dz*t-b)**2<clearanceSq)return true
        }
        return inside
      },x,z,u,v)
    }
    return ()=>{
      for(const [id,test] of dirty){
        const set=grid.get(id);set?.delete(test)
        if(!set?.size)grid.delete(id)
      }
    }
  }
  function solid(x,z,r){
    if(x<west+5||x>east-5||z<north+5||z>south-5)return true
    const tests=grid.get(cell(x,z))
    if(tests)for(const test of tests)if(test(x,z,r))return true
    return false
  }
  const canStand=(x,z)=>!city.isWater(x,z)&&!solid(x,z)
  return {register,canStand,solid}
}
