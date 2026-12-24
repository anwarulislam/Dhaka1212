// Metres in the market's local scene. A yaw of zero faces the stairs (north).
export const BIPONI_SPAWN = {x:0, y:0, z:9, yaw:0}
export const GALLERY = 3.8
export const STAIR_RUN = 7.4
export const STAIR_HALF = 1.9
export const WELL_HALF = 4.1
export const WELL_END = 5
export const BIPONI_COUNTERS = [
  {id:'fabric', name:'Jamdani Ghar', bn:'জামদানি ঘর', x:-6.6, y:0, z:3, yaw:Math.PI/2},
  {id:'phone', name:'Dhaka Mobile Care', bn:'ঢাকা মোবাইল কেয়ার', x:-6.6, y:0, z:-4, yaw:Math.PI/2},
  {id:'fuchka', name:'Mamar Fuchka', bn:'মামার ফুচকা', x:6.6, y:0, z:3, yaw:-Math.PI/2},
  {id:'books', name:'Puthighar', bn:'পুঁথিঘর', x:-6.6, y:GALLERY, z:-2, yaw:Math.PI/2},
  {id:'salon', name:'Shapla Salon', bn:'শাপলা সেলুন', x:6.6, y:GALLERY, z:-2, yaw:-Math.PI/2},
  {id:'cinema', name:'Rupali Cinema', bn:'রূপালী সিনেমা', x:0, y:GALLERY, z:8.35, yaw:Math.PI}
]

// The ramp under the treads, the ground under the landing and the gallery
// overlap in plan. Only accept a continuous step from the previous level.
export function biponiHeight(x,z,prevY=0,radius=.26) {
  const a=Math.abs(x)
  if(a+radius>7.55 || Math.abs(z)+radius>10.7) return null
  const inStairs = a+radius<STAIR_HALF && z<=0 && z>=-STAIR_RUN
  if(inStairs) {
    const y=-z*GALLERY/STAIR_RUN
    return Math.abs(prevY-y)>.38 ? null : y
  }
  if(prevY>GALLERY/2) {
    if(z>10.33-radius || (z>9.35-radius && a<3.24+radius)) return null
    if(a+radius<STAIR_HALF && z<=-STAIR_RUN) return GALLERY
    if(a<WELL_HALF+radius && z<WELL_END+radius && z>-STAIR_RUN-radius) return null
    return GALLERY
  }
  if(a<STAIR_HALF+radius && z<radius && z>-STAIR_RUN-radius) {
    if(z<=0 || a+radius>=STAIR_HALF) return null
  }
  return 0
}
