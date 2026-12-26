// The free starter and a purchased vehicle of the same model have different
// histories. A temporary borrowed ride never changes either garage record.
const fraction=value=>Number.isFinite(value)?Math.min(1,Math.max(0,value)):0
const rgb=value=>Number.isInteger(value)&&value>=0&&value<=0xffffff?value:undefined
export function condition(car){
  return {paint:rgb(car.paint),tune:!!car.tune,tyres:!!car.tyres,damage:fraction(car.damage),dirt:fraction(car.dirt),used:car.used===true}
}
export function rideStorage(state,car){
  if(car?.owned)return state.garage
  if(car?.starter)return state.starters
}
export function startingRide(state,type,choice){
  const owned=choice?.owned===true&&state.rides.includes(type)
  const saved=(owned?state.garage:state.starters)[type]||{}
  const status=condition(saved)
  if(owned)return {...status,owned:true}
  // A new showroom swatch overrides a respray. Re-entering with the same
  // swatch keeps the most recent workshop finish.
  const swatch=rgb(choice?.color)??rgb(saved.swatch)??0xd21f16
  if(swatch!==saved.swatch||status.paint===undefined)status.paint=swatch
  return {...status,swatch,starter:true}
}
export function streetDust(amount,speed,dt,wet){
  if(!Number.isFinite(speed)||!Number.isFinite(dt)||dt<0)return fraction(amount)
  return fraction(fraction(amount)+Math.abs(speed)*dt*(1+2*fraction(wet))/5400)
}
