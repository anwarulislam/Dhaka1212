// Mapped landmarks rebuilt for free roam. Sizes and entrances are adapted to
// the game road widths. Shop tenants, building interiors and jobs are fictional.
import {nilkhet,newmarket,kawran,farmgate,gulshan} from './other-street.js'
import {lalbagh,ahsan} from './other-heritage.js'
import {sadar,mirpur} from './other-river-park.js'

export const sites=[
  {id:'nilkhet',name:'Nilkhet Book Market',bn:'নীলক্ষেত বই মার্কেট',
   x:-1515,z:2943,yaw:-1.33,w:52,d:34,spawn:[0,15.8],meet:[2.25,11],build:nilkhet},
  {id:'newmarket',name:'Dhaka New Market',bn:'ঢাকা নিউ মার্কেট',
   x:-1650,z:3011,yaw:.038,w:110,d:122,spawn:[0,57.5],meet:[-2.8,49],build:newmarket},
  {id:'lalbagh',name:'Lalbagh Fort',bn:'লালবাগ কেল্লা',
   x:-1235,z:4565,yaw:3.085,w:226,d:175,spawn:[0,82.5],meet:[2.55,75],build:lalbagh},
  {id:'sadar',name:'Sadarghat Launch Terminal',bn:'সদরঘাট লঞ্চ টার্মিনাল',
   x:922,z:6062,yaw:2.63,w:119,d:97,spawn:[0,44],meet:[2.45,39],build:sadar},
  {id:'ahsan',name:'Ahsan Manzil',bn:'আহসান মঞ্জিল',
   x:605,z:5732,yaw:-.25,w:107,d:78,spawn:[0,36],meet:[-3,30],build:ahsan},
  {id:'kawran',name:'Kawran Bazar',bn:'কারওয়ান বাজার',
   x:-566,z:818,yaw:-.264,w:48,d:41,spawn:[0,19],meet:[2.4,14],build:kawran},
  {id:'farmgate',name:'Farmgate · Ananda Cinema',bn:'ফার্মগেট • আনন্দ সিনেমা',
   x:-1001,z:374,yaw:-1.943,w:48,d:48,spawn:[0,21],meet:[-2,16],build:farmgate},
  {id:'gulshan',name:'Gulshan 2',bn:'গুলশান ২',
   x:1414,z:-3794,yaw:-2.75,w:72,d:82,spawn:[0,37],meet:[2.5,29],build:gulshan},
  {id:'mirpur',name:'Sher-e-Bangla National Cricket Stadium',bn:'শের-ই-বাংলা জাতীয় ক্রিকেট স্টেডিয়াম',
   x:-3702,z:-5228,yaw:-.57,w:165,d:186,spawn:[0,90],meet:[-3,84],build:mirpur}
]
