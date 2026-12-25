import {walk,run,sit,rise,meal,sip,strike} from './actor-curves.js'
import {mix,sat} from './human-geometry.js'

// Project the captured poses onto the local skeleton. Feet and hands keep
// using contact targets, so the same motion works at different limb lengths.
function sample(curve,col,t){
  const u=sat(t)*32,i=Math.min(31,Math.floor(u))
  return .001*mix(curve[i][col],curve[i+1][col],u-i)
}
// Only active while travelling. Reuse a row on the individual gait clock so
// a crowded crossing doesn't allocate an array per body on every frame.
export function gaitSample(buffer,phase,running){
  const at=((phase/(Math.PI*2))%1+1)%1*32,i=Math.floor(at),f=at-i
  for(let j=0;j<buffer.length;j++)buffer[j]=.001*mix(
    mix(walk[i][j],walk[i+1][j],f),mix(run[i][j],run[i+1][j],f),running)
  return buffer
}
export function seatSample(t,standing=false){
  const rows=standing?rise:sit,phase=standing?1-t:t
  const seat=standing?sat((.797-sample(rows,0,phase))/.319):sat((.799-sample(rows,0,t))/.32)
  const weight=Math.sin(t*Math.PI)
  return {seat,fold:weight*sample(rows,1,phase),head:weight*sample(rows,3,phase),
    reach:weight*sample(rows,7,phase),lean:weight*sample(rows,2,phase)}
}
export function spoonSample(t){
  const k=t/3,blend=Math.sin(Math.PI*k)
  return {bend:blend*sample(meal,1,k),roll:blend*(sample(meal,4,k)-.09),
    lift:sat((.398-sample(meal,8,k))/.076),head:blend*(sample(meal,3,k)-.5)}
}
export function glassSample(t){
  return {pitch:sample(sip,3,t)-.24,raise:sat((sample(sip,9,t)-.28)/.47)}
}
export function punchSample(t){
  const k=sat(t*.5),blend=Math.sin(k*Math.PI)
  return {extension:sat((sample(strike,7,k)-.088)/.418),shoulder:blend*sample(strike,4,k),
    turn:blend*sample(strike,6,k),lean:blend*sample(strike,1,k),arm:blend*(sample(strike,9,k)-.45)}
}
