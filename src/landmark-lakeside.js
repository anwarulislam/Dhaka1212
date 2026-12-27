// Places in Gulshan and Banani: the side lane at Gulshan 2 where people eat, a
// small school on Road 45, a row of fronts on Banani Road 11 and the footpath on
// the lake. The plots are from the map (© OpenStreetMap contributors, ODbL) and
// checked against the roads and the water of the game; how they are laid out is
// told in gulshan-plan.js. The tower of Gulshan 2 is the older site `gulshan`,
// see landmark-districts.js. Who is there and what happens: gulshan-banani.js.
import {roadEleven} from './banani-eleven.js'
import {lakePath} from './banani-lakeside.js'
import {littleSchool,sideLane} from './gulshan-buildings.js'
import {plots} from './gulshan-plan.js'

const place=(id,plot,name,bn,spawn,meet,build,rest)=>({id,name,bn,...plots[plot],spawn,meet,build,...rest})
export const sites=[
  place('gulshan-lane','lane','Gulshan 2 · Road 46','গুলশান ২ • রোড ৪৬',[-1,23.4],[1.6,17.6],sideLane,{district:'Gulshan'}),
  place('gulshan-school','school','Rodela School, Road 45','রোদেলা বিদ্যানিকেতন • রোড ৪৫',[1.6,10.4],[-1.4,7.4],littleSchool,{district:'Gulshan'}),
  place('banani-11','eleven','Banani Road 11 · Cafés','বনানী ১১ • ক্যাফে পাড়া',[0,10.6],[4.9,8.4],roadEleven,{district:'Banani'}),
  place('banani-lake','lake','Banani Lakeside','বনানী লেকপাড়',[0,20.8],[0,-8.8],lakePath,{sound:'lake',district:'Banani'})
]
