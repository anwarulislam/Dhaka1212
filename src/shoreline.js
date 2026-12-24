// Control stations in metres. The road mesh, traffic guide, GPS and both maps
// all sample these same curves. Endpoints are actual junction coordinates.
function sample(points){
  const take=(i,axis)=>points[Math.min(points.length-1,Math.max(0,i))][axis]
  const poly=[]
  for(let j=0;j<points.length-1;j++){
    const n=Math.max(4,Math.ceil(Math.hypot(take(j,0)-take(j+1,0),take(j,1)-take(j+1,1))/4))
    function value(coordinate,t){
      const a=take(j-1,coordinate),b=take(j,coordinate),c=take(j+1,coordinate),d=take(j+2,coordinate)
      return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
    }
    for(let i=0;i<n;i++)poly.push({x:value(0,i/n),z:value(1,i/n)})
  }
  poly.push({x:points.at(-1)[0],z:points.at(-1)[1]})
  return poly
}
export const northBank=sample([[160,-80],[192,-80],[221,-96],[244,-123],[272,-131],[309,-119],[342,-90],[359,-51],[362,-23],[362,0]])
export const southBank=sample([[362,0],[362,24],[351,59],[330,87],[303,93],[263,76],[238,71],[211,77],[188,80],[160,80]])
export const viaduct=sample([[160,0],[362,0]])
export const bank=[...northBank,...southBank.slice(1)]

export function normals(line){
  return line.map(({x,z},i)=>{
    const a=line[Math.max(i-1,0)],b=line[Math.min(i+1,line.length-1)]
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    return {x,z,nx:(a.z-b.z)/len,nz:(b.x-a.x)/len}
  })
}

// Two continuous circuits share the city's eastern boulevard. Round each
// right-angle junction before offsetting the centreline into left-hand lanes.
function circuit(path) {
  const poly=path.map(p=>({...p})),last=path.length-1
  let length=0
  for(let k=0;k<=last;k++){
    const prev=poly[(k+last)%(last+1)],p=poly[k],next=poly[(k+1)%(last+1)]
    p.yaw=Math.atan2(prev.x-next.x,prev.z-next.z)
    p.d=length
    length+=Math.hypot(next.x-p.x,next.z-p.z)
  }
  function sample(distance,direction=1){
    const d=((distance%length)+length)%length
    let a=0,b=last+1
    while(b-a>1){const k=(a+b)>>1;if(poly[k].d>d)b=k;else a=k}
    const start=poly[a],end=poly[b]??poly[0]
    const t=(d-start.d)/((poly[b]?.d??length)-start.d),turn=end.yaw-start.yaw
    const yaw=start.yaw+t*Math.atan2(Math.sin(turn),Math.cos(turn))+(direction<0?Math.PI:0)
    return {x:start.x+(end.x-start.x)*t-2.91*Math.cos(yaw),z:start.z+(end.z-start.z)*t+2.91*Math.sin(yaw),yaw}
  }
  return {length,sample}
}
export function lakeCircuits(){
  const path=arr=>arr.map(([x,z])=>({x,z}))
  const close=path([[166,80],[163,79],[161,77],[160,74],[160,55],[160,35],[160,17]])
  return [
    circuit([...bank.slice(3,-3),...close,...path([[160,-20],[160,-74],[161,-77],[163,-79],[166,-80]])]),
    circuit([...viaduct.slice(3,-3),...path([[356,0],[359,1],[361,3],[362,6]]),...southBank.slice(3,-3),...close,...path([[160,6],[161,3],[163,1],[166,0]])])
  ]
}
