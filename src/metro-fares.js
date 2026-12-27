// Single journey fares in taka between all sixteen stations.
// Source: Dhaka Transport Coordination Authority, memo
// 35.02.0000.016.47.001.19-371 of 8 September 2022, as published by the
// operator (dmtcl.gov.bd, "ভাড়ার তালিকা", page updated 3 June 2026, read on
// 27 December 2026): 5 taka a kilometre, 20 at least, 100 at most, the same in
// both directions. The table is copied, not calculated, because the official
// steps do not follow from the distances in the game.
import {stationInfo} from './metro-stations.js'
const table=[
  [0,20,20,30,30,40,40,50,60,60,70,80,80,90,90,100],
  [20,0,20,20,30,30,40,40,50,60,60,70,80,80,90,90],
  [20,20,0,20,20,30,30,40,40,50,60,60,70,70,80,90],
  [30,20,20,0,20,20,20,30,30,40,50,50,60,60,70,80],
  [30,30,20,20,0,20,20,20,30,40,40,50,50,60,70,70],
  [40,30,30,20,20,0,20,20,20,30,30,40,50,50,60,60],
  [40,40,30,20,20,20,0,20,20,20,30,40,40,50,50,60],
  [50,40,40,30,20,20,20,0,20,20,20,30,40,40,50,50],
  [60,50,40,30,30,20,20,20,0,20,20,20,30,30,40,50],
  [60,60,50,40,40,30,20,20,20,0,20,20,20,30,40,40],
  [70,60,60,50,40,30,30,20,20,20,0,20,20,20,30,30],
  [80,70,60,50,50,40,40,30,20,20,20,0,20,20,20,30],
  [80,80,70,60,50,50,40,40,30,20,20,20,0,20,20,20],
  [90,80,70,60,60,50,50,40,30,30,20,20,20,0,20,20],
  [90,90,80,70,70,60,50,50,40,40,30,20,20,20,0,20],
  [100,90,90,80,70,60,60,50,50,40,30,30,20,20,20,0]
]
export function ticketFare(a,b){
  const from=stationInfo(a),to=stationInfo(b)
  if(!from||!to)throw Error('No such metro station')
  return table[from.index][to.index]
}
