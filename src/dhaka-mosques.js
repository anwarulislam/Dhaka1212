// Local +Z points through the main entrance towards the street. These are
// individual plots, independent of the decorative neighbourhood mosque kit.
import {baitul,star,satGambuj,baitUrRouf} from './dhaka-mosques-buildings.js'

export const sites=[
  {id:'baitul-mukarram',civic:'mosque',name:'Baitul Mukarram National Mosque',bn:'বায়তুল মোকাররম জাতীয় মসজিদ',
   x:1285,z:3398,yaw:3.197,w:96,d:108,spawn:[0,51],meet:[-5,46],build:baitul},
  {id:'tara-masjid',civic:'mosque',name:'Tara Masjid (Star Mosque)',bn:'তারা মসজিদ',
   x:167,z:4945,yaw:1.51,w:34,d:38,spawn:[0,17],meet:[-3.5,14],build:star},
  {id:'sat-gambuj',civic:'mosque',name:'Sat Gambuj Mosque',bn:'সাত গম্বুজ মসজিদ',
   x:-4166,z:255,yaw:1.54,w:33,d:44,spawn:[0,20],meet:[-3.2,18],build:satGambuj},
  {id:'bait-ur-rouf',civic:'mosque',name:'Bait Ur Rouf Mosque',bn:'বায়তুর রউফ মসজিদ',
   x:1496,z:-13483,yaw:-1.35,w:31,d:38,spawn:[0,17.5],meet:[-3,16],build:baitUrRouf}
]
