// Who waits where. Road anchors are measured lane points beside a kerb the
// person can really stand on, so the same kerb works for walking and routing.
import {day,ids,nextSlot} from './fare-state.js'

const place=(name,bn,road,kerb)=>({name,bn,road,kerb})
const library=place('DU Library','ঢাবি লাইব্রেরি',[-605.17,2990.84],[-603.28,2986.35])
export const people={
  jalil:{name:'Jalil',bn:'জলিল',job:'Retired launch master',jobBn:'অবসরপ্রাপ্ত লঞ্চ মাস্টার',need:'rickshaw',window:[14,18],fare:66,
    look:[12,3,0x3d5a78],prop:'bundle',
    from:place('Tatibazar','তাঁতীবাজার',[855.96,5328.46],[859.21,5328.24]),to:place('Sadarghat','সদরঘাট',[951.09,6001.54],[953.21,5998.07]),metres:911},
  oishi:{name:'Oishi',bn:'ঐশী',job:'Debater',jobBn:'বিতার্কিক',need:'rickshaw',window:[15,19],fare:70,
    look:[8,0,0xb8433a],prop:'files',
    from:place('New Market','নিউ মার্কেট',[-1642.30,3078.25],[-1642.55,3073.39]),to:library,metres:1053,
    final:{from:place('Bashundhara D Block','বসুন্ধরা ডি ব্লক',[3639.34,-6117.50],[3639.61,-6114.26]),
      to:place('Opposite NSU gate','এনএসইউ গেটের বিপরীতে',[2639.13,-6023.55],[2639.42,-6020.31]),fare:67,metres:1008}},
  rowshan:{name:'Rowshan',bn:'রওশন',job:'Retired teacher',jobBn:'অবসরপ্রাপ্ত শিক্ষক',need:'rickshaw',window:[10,14],fare:72,
    look:[4,2,0xe9e0cf],senior:true,prop:'umbrella',
    from:place('Alia Madrasa','আলিয়া মাদ্রাসা',[-578.91,4115.81],[-579.79,4118.94]),to:place('Lalbagh','লালবাগ',[-1222.98,4469.36],[-1223.38,4473.40]),metres:1074,
    via:{x:-1135.8,z:4208.9,name:'Polashi',bn:'পলাশী'}},
  shefali:{name:'Shefali',bn:'শেফালী',job:'Night ward aide',jobBn:'রাতের ওয়ার্ড আয়া',need:'cng',window:[6,10],fare:142,
    look:[11,0,0x6fa3a0],prop:'tiffin',
    from:place('Dhaka Medical','ঢাকা মেডিকেল',[-136.28,3755.76],[-132.58,3752.60]),to:place('Chawk Bazar','চকবাজার',[-410.09,4896.72],[-406.87,4897.13]),metres:1436},
  kuddus:{name:'Kuddus',bn:'কুদ্দুস',job:'Vegetable trader',jobBn:'সবজির ব্যাপারী',need:'cng',window:[5,9],fare:160,
    look:[5,0,0x7a5a2c],prop:'sacks',
    from:place('Kawran Bazar','কারওয়ান বাজার',[-578.28,844.92],[-579.07,848.07]),to:place('Indira Road','ইন্দিরা রোড',[-1145.56,304.14],[-1148.81,303.90]),metres:1695,
    friend:{name:'Moti',bn:'মতি',job:'Onion trader',jobBn:'পেঁয়াজের ব্যাপারী',look:[3,0,0x54704f],crop:0x9c4a6a}},
  gias:{name:'Gias',bn:'গিয়াস',job:'New to Dhaka',jobBn:'ঢাকায় নতুন',need:'cng',window:[8,12],fare:128,
    look:[6,0,0xd8dfe6],prop:'trunk',
    from:place('Kamalapur','কমলাপুর',[2589.68,3123.99],[2595.36,3123.99]),to:place('Motijheel','মতিঝিল',[2406.99,3773.85],[2403.02,3772.96]),metres:1254}
}
// What each step of a story asks for: a ride from one kerb, or a promise to
// be standing at the other one.
export function agenda(id,p){
  const c=people[id]
  if(id==='oishi'&&p.step===1||id==='jalil'&&p.step===2)return {kind:'meet',at:c.to,trip:c}
  if(id==='oishi'&&p.step===3)return {kind:'ride',at:c.final.from,trip:c.final}
  return {kind:'ride',at:c.from,trip:c,who:id==='kuddus'&&p.step===1?c.friend:undefined}
}
export function plan(id,p,now){
  return {...agenda(id,p),...nextSlot(people[id].window,now,p)}
}
// The kerb is always on the left of the lane, so the pair of anchors also
// says which way the traffic runs.
export function stopAt({name,bn,road:[x,z],kerb:[u,v]},metres=0){
  const d=Math.hypot(u-x,v-z),kx=(u-x)/d,kz=(v-z)/d,dx=-kz,dz=kx
  return {x,z,kerb:{x:u,z:v},name,bn,dx,dz,yaw:Math.atan2(-dx,-dz),transit:true,metres}
}
const kerbSafe=(city,x,z)=>!city.isWater(x,z)&&!city.surface(x,z,.1)&&!!city.surface(x,z,2.6)
// A stretch of pavement beside the stop that somebody can walk along.
export function pavement(city,stop,sign=1,limit=27){
  const {kerb,dx,dz}=stop,path=[]
  for(let s=1.5;s<=limit;s+=1.5){
    const x=kerb.x+dx*s*sign,z=kerb.z+dz*s*sign
    if(!kerbSafe(city,x,z))break
    path.push({x,z})
  }
  return path
}
// Room for one vehicle beside a person, close to where they are standing.
export function bay(city,stop,at,clear=()=>true){
  const along=(at.x-stop.kerb.x)*stop.dx+(at.z-stop.kerb.z)*stop.dz
  for(const s of [0,3,-3,6,-6,8.5,-8.5]){
    const x=stop.x+stop.dx*(along+s),z=stop.z+stop.dz*(along+s)
    if(city.surface(x,z,-.7)&&clear({x,z}))return {x,z,yaw:stop.yaw}
  }
  return null
}
export const dateOf=minute=>Math.floor(minute/day)
export {ids}
