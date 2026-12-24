import * as T from 'three'

// An art-directed centreline between carriageways on Begum Rokeya Sharani.
// One arc-length parameter keeps the gap between railcars stable on curves.
export const corridor=[
  [-2379,-3150],[-2450,-3330],[-2523,-3510],[-2615,-3750],[-2684,-3930],
  [-2724,-4041],[-2833,-4320],[-2978,-4690],[-3063,-4898],[-3190,-5202],
  [-3255,-5450],[-3326,-5730],[-3368,-5900],[-3425,-6140],[-3472,-6323],
  [-3543,-6606],[-3606,-6846],[-3630,-7041],[-3640,-7283],[-3646,-7510],
  [-3679,-7756],[-3690,-7983],[-3694,-8205],[-3710,-8540]
]
const spline=new T.CatmullRomCurve3(corridor.map(([x,z])=>new T.Vector3(x,0,z)))
spline.arcLengthDivisions=2136
export const trackLength=spline.getLength()
export function alongTrack(metres){
  const t=Math.max(0,Math.min(1,metres/trackLength))
  const {x,z}=spline.getPointAt(t),dir=spline.getTangentAt(t)
  return {x,z,dx:dir.x,dz:dir.z,yaw:Math.atan2(dir.x,dir.z)}
}
const count=Math.ceil(trackLength/32)
export const spacing=trackLength/count
export const supports=Array.from({length:count+1},(_,i)=>alongTrack(i*spacing))
// Platform centres follow the five OSM rail stops on the portion of Line 6
// modelled here. The renderer and the ticket desk must share one chainage.
export const metroStations=[
  ['Shewrapara','শেওড়াপাড়া',-3447],
  ['Kazipara','কাজীপাড়া',-4369],
  ['Mirpur 10','মিরপুর ১০',-5385],
  ['Mirpur 11','মিরপুর ১১',-6580],
  ['Pallabi','পল্লবী',-7367]
].map(([name,bn,z],index)=>{
  const p=supports.reduce((a,p)=>Math.abs(p.z-z)<Math.abs(a.z-z)?p:a)
  return {...p,index,name,bn,at:supports.indexOf(p)*spacing}
})
export function closestPier(x,z,range=3){
  if(x>supports[0].x+range||x<supports.at(-1).x-range||z>supports[0].z+range||z<supports.at(-1).z-range)return
  let lo=0,hi=supports.length-1
  while(lo<hi){const i=(lo+hi)>>1;if(supports[i].z>z)lo=i+1;else hi=i}
  for(let i=Math.max(0,lo-1);i<=lo;i++){
    const p=supports[i]
    if((p.x-x)**2+(p.z-z)**2<range*range)return p
  }
}
