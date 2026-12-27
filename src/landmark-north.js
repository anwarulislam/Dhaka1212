// Places in Uttara and in Nikunja 1 and 2: the park of Sector 7, the market at
// Rajlaxmi, the kitchen market at Azampur, the lake of Nikunja 1 and a corner
// of Nikunja 2. The plots are from the map (© OpenStreetMap contributors,
// ODbL) and checked against the roads and the water of the game; how they are
// laid out is told in uttara-plan.js. The family street beside the park is the
// older site `uttara-sector`, see neighborhoods.js and uttara-houses.js.
// Who is there and what happens is in uttara-nikunja.js.
import {lakeEnd} from './nikunja-lake.js'
import {roadThirteen} from './nikunja-corner.js'
import {azampur,rajlaxmi} from './uttara-market.js'
import {sectorPark} from './uttara-park.js'
import {plots} from './uttara-plan.js'

const place=(id,plot,name,bn,spawn,meet,build,rest)=>({id,name,bn,...plots[plot],spawn,meet,build,...rest})
// The badminton net of the park is a part that moves. The scene that takes it
// away for the warm months has to reach the model that is loaded at the moment.
function prepare(chunk){
  const end=chunk.dispose
  this.chunk=chunk;chunk.dispose=()=>{if(this.chunk===chunk)this.chunk=null;end.call(chunk)}
}
export const sites=[
  place('uttara-park','park','Uttara Sector 7 Park','উত্তরা সেক্টর ৭ পার্ক',[0,48.3],[2.6,43.2],sectorPark,{sound:'park',district:'Uttara',prepare}),
  place('rajlaxmi','market','Rajlaxmi Complex','রাজলক্ষ্মী কমপ্লেক্স',[1.6,17.2],[2.6,12.4],rajlaxmi,{district:'Uttara'}),
  place('azampur','kitchen','Azampur Kitchen Market','আজমপুর কাঁচাবাজার',[9.8,10],[8.2,3.4],azampur,{sound:'bazar',district:'Uttara'}),
  place('nikunja-1','lake','Nikunja 1 Lake','নিকুঞ্জ ১ লেক',[-26,13.6],[-23.6,12.2],lakeEnd,{sound:'lake',district:'Nikunja'}),
  place('nikunja-2','corner','Nikunja 2 · Road 13','নিকুঞ্জ ২ • রোড ১৩',[-7,9.4],[-10.6,8.9],roadThirteen,{district:'Nikunja'})
]
