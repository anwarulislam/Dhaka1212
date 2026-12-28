// Where everything is in the five places of Uttara and Nikunja. The builders,
// the people and the tests all read these numbers, so nobody sits beside a
// bench. Metres in the frame of each plot: u to the right, v towards the front.
//
// From the map (© OpenStreetMap contributors, ODbL): the plots, the roads and
// lakes beside them, the park and the school of Sector 7, the lane north of
// the Rajlaxmi complex, the link road and the lake of Nikunja 1, Road 13 of
// Nikunja 2. How a park, a market or a tea stall is laid out inside its plot is
// drawn for the game and is no survey.
const {PI,sin,cos,round}=Math

export const plots={
  park:{x:-284.6,z:-12293.2,yaw:-PI/2,w:50,d:100},
  houses:{x:-316,z:-12245,yaw:-1.565,w:43,d:38},
  market:{x:-42.79,z:-11613.04,yaw:1.5187,w:58,d:36},
  kitchen:{x:86.94,z:-12274.4,yaw:-1.6175,w:44,d:22},
  lake:{x:2038.69,z:-7393.79,yaw:-1.4079,w:84,d:30},
  corner:{x:1896.4,z:-8158.5,yaw:.1675,w:46,d:20}
}
export function frame({x,z,yaw}){
  const s=sin(yaw),c=cos(yaw)
  return {world:([u,v])=>[x+c*u+s*v,z-s*u+c*v],local:([a,b])=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]}
}
// Sector 7 is two plots, the park and the houses beside it. Its people live in
// the frame of the park; this brings a point of the houses into it.
const inPark=frame(plots.park),inHouses=frame(plots.houses)
export const home=(u,v)=>inPark.local(inHouses.world([u,v])).map(n=>round(n*100)/100)

// A rounded rectangle to walk round: half width, front, back, corner radius.
export function round4(w,front,back,r,n=4){
  const list=[]
  for(const [cu,cv,from] of [[w-r,front-r,0],[w-r,back+r,PI/2],[-w+r,back+r,PI],[-w+r,front-r,PI*1.5]])
    for(let i=0;i<=n;i++){const a=from+i/n*PI/2;list.push([cu+r*sin(a),cv+r*cos(a)])}
  return list
}

// ---- Sector 7: the park ------------------------------------------------------
// yaw of a bench points its sitters the other way: they look along its +v side.
export const facing=yaw=>yaw+PI
export const park={
  gate:{v:49.35,half:2.7},
  loop:round4(19,40,-43,6),half:1.15,
  // x, z, yaw. The first one is where the old men sit.
  benches:[[-6.3,45,PI/2],[21.3,23,-PI/2],[21.3,3,-PI/2],[21.3,-17,-PI/2],[-21.3,13,PI/2],[-21.3,-7,PI/2],[-21.3,-27,PI/2],[9,-45.3,0]],
  club:{at:[8.6,27],r:3.35,lead:[8.6,27]},
  shelter:{at:[-9.2,26.5],r:3.1,seat:2.25},
  // Short enough for children: 14 metres from wicket to wicket.
  cricket:{u:.6,bat:-2.6,bowl:11.4,field:[[-9.5,3.5],[10.2,6.5],[8.2,-7.5]],keep:-5.4},
  court:{at:[0,-22.6],w:13.4,d:6.1},
  play:{swing:[-8.5,-34.6],slide:[2.6,-35.2],seesaw:[10.4,-34]},
  trees:[[-22.6,43,9],[-13.5,46.8,8],[13.5,46.6,9.5],[22.6,42,8.5],[22.7,33,10],[22.7,13,8.2],[22.7,-7,9.6],[22.7,-28,8.8],[22.4,-41,9.4],[-22.7,31,9.8],[-22.7,3,8.6],[-22.7,-17,10],[-22.7,-38,9],[-14,-47,8.4],[0,-47.4,9.6],[17,-47,8.6],[-14.6,12,7.2],[14.8,-12.5,7.6],[-14.8,-31,8]],
  lamps:[[17.1,33],[17.1,10],[17.1,-14],[17.1,-37],[-17.1,21],[-17.1,-2],[-17.1,-25],[-4.6,42.2],[4.6,42.2]],
  board:[5.4,46.8],cat:[-4.05,48.95]
}
// ---- Sector 7: three houses and their yards, in the frame of that plot -------
export const houses={
  wall:17.75,gate:2.2,
  list:[
    {id:'a',x:-14.4,w:13.6,z:8.2,d:21,floors:6,ground:'wall',style:'brick',paint:0xe6dcc3,accent:0xa4553c,trim:0xf2ecdd,base:0x7b5142,seed:3},
    {id:'b',x:1.4,w:17.2,z:9,d:24,floors:6,ground:'open',style:'fins',paint:0xdfe0d8,accent:0x7f8b86,trim:0xf5f3ea,base:0x59625f,seed:8},
    {id:'c',x:15.9,w:10.4,z:7.4,d:20,floors:6,ground:'wall',style:'round',paint:0xdcc7a2,accent:0x6f7b4c,trim:0xf4ecd6,base:0x6f6350,seed:5}
  ],
  chair:[1.72,17.1],driver:[2.95,18.42],
  names:[['শিমুল',-9.6],['ছায়ানীড়',4.4],['নিরিবিলি',12.3]]
}
export const sector={
  // The pavement of Road 27, from the school past the park to the last house.
  street:[[-52,51.1],[26,51.15],[70,51.05]],half:.85,
  guard:home(...houses.chair),driver:home(...houses.driver),
  // Where the vegetable van stops and for how many seconds. At the houses two
  // women come down straight through the gate, round the driver, and wait beside it.
  van:{line:[[-46,50.35],[-4,50.35],[8,50.35],...[-12,-7,-3.4,4.6,8.4,13.6,20].map(u=>home(u,19.05))],
    stops:[{at:home(8.2,19.05),door:[home(.7,12.5),home(1.1,17.6),home(1.1,18.85),home(4.1,18.85)],wait:[home(6.6,18.15),home(7.9,18.2)],time:48},{at:[9.5,50.35],time:24}]}
}

// ---- Rajlaxmi ----------------------------------------------------------------
const row=(from,to,n)=>Array.from({length:n},(_,i)=>({x:from+(to-from)*(i+.5)/n,w:(to-from)/n}))
export const market={
  left:-28,right:21.6,front:7.4,arcade:10.1,back:-6.2,recess:2.3,
  first:3.75,rise:3.6,floors:6,
  // Through the building, with the stair to the gallery on one side of it.
  passage:{from:-3.7,to:.3,stair:-2.75,walk:-.75,stairW:1.65,foot:6.4,run:6.9},
  shops:[...row(-27.6,-3.9,7),...row(.5,21.4,6)],
  behind:[...row(-27.6,-3.9,5),...row(.5,21.4,4)],
  // Vans on the pavement strip: middle, what they sell. Sellers stand towards
  // the road, customers towards the shops.
  vans:[[-24.4,'tees'],[-18.6,'bangles'],[-12.6,'trousers'],[5.2,'winter'],[11.2,'shoes'],[17,'tees']],vanV:14.3,
  yard:[[-23,'saris'],[-14.5,'tees'],[-7.4,'kids'],[5.6,'trousers'],[12.8,'winter']],yardV:-12.7,
  muri:[-7.2,16.2],stop:[-10.4,17.1],
  // The lane beside it: rickshaws for the metro, the first one ready to leave.
  lane:{from:22.4,to:28.7,rank:26.9,cars:[3.4,7,10.6,14.2],board:[25.1,4.1],out:[[26.9,3.4],[26.5,-1],[25.6,-6],[25.4,-17.4]]},
  ways:{front:[[-28,12.05],[21,12.05],[24.2,13.2],[24.2,19]],arcade:[[-27,8.9],[21,8.9]],through:[[-.75,12],[-.75,-9.6]],yard:[[-27.4,-9.7],[21.6,-9.7],[24.1,-6],[24.1,11.5]],kerb:[[-29,18.7],[29,18.7]],gallery:[[-26.6,9.05],[20.4,9.05]]},
  signs:['রূপসী শাড়ি ঘর','মোবাইল কর্নার','শিশুমেলা','জুতার বাড়ি','চুড়ি-ফিতা','দর্জি বাড়ি','কসমেটিকস','গয়না ঘর','নকশা জুয়েলার্স','থান কাপড়','প্যান্ট প্যালেস','ব্যাগ বাজার','গিফট কর্নার'],
  upper:['লেহেঙ্গা হাউস','চশমা ঘর','বোরকা কর্নার','টি-শার্ট মেলা','পাঞ্জাবি ঘর','ফটো স্টুডিও','কম্পিউটার','পার্লার','ট্রাভেলস','শাল-চাদর','ইলেকট্রনিকস','খেলনা','বইঘর']
}
export const trades=['cloth','jewel','toys','boxes','bangles','thread','perfume','jewel','jewel','cloth','cloth','boxes','toys']

// ---- Azampur -----------------------------------------------------------------
export const kitchen={
  aisle:[[-21.4,1.1],[7.6,1.1],[9.6,4.6],[9.8,11.4]],half:1.25,
  // Low platforms under tin and tarpaulin on both sides of the aisle.
  back:[[-18.6,'roots'],[-13.6,'greens'],[-8.6,'fish'],[-3.6,'fish'],[1.5,'spice'],[5.7,'eggs']],backV:-3.4,
  front:[[-19,'fruit'],[-13.9,'greens'],[-5.4,'roots'],[-.2,'gourds']],frontV:6.4,
  field:{at:[15.6,-2],wicket:[15.2,3.2],bowler:[15.6,-5.6],deep:[19.4,-1.2]},
  nap:[-12.3,-2.62]
}

// ---- Nikunja 1 ---------------------------------------------------------------
// The shore as the map has it, in the frame of the plot.
export const shore=[[-19.7,-4.6],[-19.6,.5],[-14.1,4.5],[-7.4,6.6],[8.4,9.2],[24,10.35],[42,11]]
export const lake={
  shore,far:-9.6,
  path:[[-41,12.75],[-20,12.75],[42,12.75]],half:1,
  ring:[[-35.9,11.7],[-36.2,4],[-36.6,-6.5],[-31,-11.6],[-24.5,-7.6],[-24.6,3],[-21,11.4]],
  deck:{u:3,w:3,from:10.6,to:-1.4,y:.34,head:{u:[-3,9],v:[-1.4,-4.4]}},
  // Two anglers on the edge of the deck, one seat for whoever feeds the fish.
  anglers:[[-1.6,-4.2,0],[7.4,-4.2,0]],old:[8.2,-2.5,PI/2],feed:[5.4,-3.4],fish:[4.6,-7.1],
  benches:[[-13,9.9,PI],[-3,10.7,PI],[13.8,11.05,PI],[-31,-2,0]],
  trees:[[-39.4,-1,9.4],[-40.6,6.4,8.6],[-31,2.8,11],[-26.8,-12.6,8.8],[-37.6,-12.6,9.6],[-20.2,5.6,7.8],[-16.2,8.4,8.4],[-8.2,9.6,7.4],[9.2,11.05,7]],
  gate:{road:[-60.4,-50.4],v:7.4,box:[-39.6,10.2]},
  guard:[-38.1,10.9],lamps:[[-34,14.1],[-20,14.1],[-6,14.1],[10,14.1],[26,14.1],[40,14.1]]
}

// ---- Nikunja 2 ---------------------------------------------------------------
export const corner={
  houses:[
    {id:'a',x:-17.5,w:11,z:7.2,d:15.5,floors:6,ground:'shop',style:'grille',paint:0xd9b48a,accent:0x8a4b36,trim:0xefe2c6,base:0x70503f,seed:4},
    {id:'b',x:1.45,w:10.9,z:7.2,d:15.5,floors:7,ground:'shop',style:'grille',paint:0x9fb9b4,accent:0x4f6f6c,trim:0xe6ece4,base:0x4c5f5d,seed:9},
    {id:'c',x:11.9,w:9.8,z:7.5,d:15.8,floors:5,ground:'gate',style:'grille',paint:0xd8cfc0,accent:0xb4583f,trim:0xf3ecdd,base:0x77665a,seed:6},
    {id:'d',x:19.95,w:6,z:7.2,d:15.5,floors:6,ground:'shop',style:'grille',paint:0xc7c98d,accent:0x5d6b3f,trim:0xf0eed4,base:0x5d6046,seed:2}
  ],
  // Shop fronts: middle, width, name, trade.
  shops:[{id:'store',x:-14.7,w:4.9,name:'মায়ের দোয়া স্টোর',trade:'grocer',board:0x9d2b22},{id:'phone',x:-20,w:5.1,name:'রিচার্জ • সিম • কভার',trade:'boxes',board:0xb02a63},
    {id:'laundry',x:-1.25,w:5,name:'ধোপাখানা • ইস্ত্রি',trade:'laundry',board:0x1f5d6b},{id:'copy',x:4.15,w:5,name:'ফটোকপি • প্রিন্ট • সিভি',trade:'cartons',board:0x274b7a},{id:'salon',x:19.95,w:5.4,name:'নিউ হেয়ার কাট',trade:'perfume',board:0x3d3a3a}],
  // The gap between two houses, with a tree, a tarpaulin and a bulb.
  gap:[-12,-4,-2.6],
  tea:{stall:[-10.7,4.3],keeper:[-11.52,4.3,-PI/2],bench:[-9.1,7.35,0],seat:[-8.5,7.3],rise:[-8.5,8.6],regulars:[[-9.7,7.3,PI],[-6.95,7.5,PI/2]],stools:[[-6.95,7.5],[-9.2,5.5]]},
  // A board as in every such corner: 74 cm of play on a drum.
  carrom:{at:[-6,3.2],h:.8,half:.37,players:[[-6,2.3,PI],[-5.05,3.2,PI/2]],watch:[[-6.95,3.3,-PI/2],[-5.2,2.35,2.45]],you:[-6,4.25]},
  tree:[-8.4,.2,8.4],notice:[8.1,8.4],pitha:[-3.2,8.55],
  street:[[-25,10.5],[-8.5,10.5],[-5,11.05],[-1.8,11.05],[1.7,10.5],[25,10.5]],half:.95,store:[-14.6,8],guard:[13.2,8.3]
}

// ---- The footbridge at Rajlaxmi, see uttara-bridge.js -----------------------
// Ground no house, pole or tree of the city may take: the island between the
// carriageways, and the place where the eastern stair comes down. Houses ask
// with their size, footprints of whole blocks with a larger one, and those stay
// where the map has them.
const kept=[[-34,43.4,45,51.6],[26.4,74.9,42,78.4]]
export const bridgeGround=(u,v,r=0)=>{r=Math.min(r,8.5);return kept.some(([a,b,c,d])=>u>a-r&&u<c+r&&v>b-r&&v<d+r)}
