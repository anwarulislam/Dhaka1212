// The university's public life between Shahbag and Nilkhet. The three
// separate plots share the campus scale, but each has its own street exit.
import {madhur} from './madhur-hall.js'
import {place as canteen} from './madhur-plan.js'
import {charukala} from './campus-west-charukala.js'
import {hakim} from './campus-west-hakim.js'

export const publicSites=[
  {id:'charukala',name:'DU Charukala',bn:'চারুকলা অনুষদ',x:-522,z:2700,w:94,d:92,yaw:Math.PI/2,spawn:[0,44],meet:[2.7,41],build:charukala},
  {id:'modhu',name:'Modhur Canteen',bn:'মধুর ক্যান্টিন',...canteen,build:modhu},
  {id:'hakim',name:'Hakim Chattar',bn:'হাকিম চত্বর',x:-506,z:3000,w:48,d:38,yaw:0,spawn:[0,17],meet:[2.4,15],build:hakim}
]
// The hall at its mapped place, see madhur-plan.js and madhur-hall.js.
function modhu(b){madhur(b)}
