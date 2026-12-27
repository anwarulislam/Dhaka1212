// Three places in Old Dhaka as numbers, without anything that is drawn: where
// the houses stand, how wide the way between them is, where people walk, sit
// and work. The builders, the life in the lanes, the map overlay and the tests
// all read this one plan. Everything is in the frame of its plot: metres,
// u to the right and v towards the street in front.
//
// What is measured and what is not: both lanes follow real gaps between mapped
// houses, with their bends and with the places where they widen and close up
// (scripts/compile-old-lanes.mjs, public/dhaka/overlay/old-lanes.json). Which
// workshop is behind which door, every name on a board and the exact place of
// each step are invented. Neither lane has a name on the map, so neither has
// one here.
const {PI,cos,sin,hypot,atan2}=Math

// Houses side by side along one front. They start at the left end of the row
// as somebody in front of it sees it. `yaw` is the way the front looks: 0
// towards +v, PI/2 towards +u.
export function row(at,yaw,houses){
  const x=cos(yaw),z=-sin(yaw);let run=0
  return houses.map(h=>{
    const s=run+h.w/2;run+=h.w
    return {d:4.2,floors:3,style:'plain',...h,u:at[0]+x*s,v:at[1]+z*s,yaw}
  })
}
// The same between two points, for a front that stands at an angle.
export function slant([a,b],[c,d],houses){
  const l=hypot(c-a,d-b),sum=houses.reduce((n,h)=>n+h.w,0)
  return row([a,b],atan2(-(d-b),c-a),houses.map(h=>({...h,w:h.w*l/sum})))
}
// A point in front of a house: x along its front, z out into the street.
export const before=(h,x,z)=>[h.u+x*cos(h.yaw)+z*sin(h.yaw),h.v-x*sin(h.yaw)+z*cos(h.yaw)]

// Opening of a shop in its house: free width, floor and the edge of the door.
export const opening=h=>({w:h.w-(h.pier??.34)*2,y:h.plinth??.14,h:h.lintel??2.5})
export const shopsOf=place=>place.houses.filter(h=>h.trade&&!h.open).map(h=>({...h,bay:opening(h)}))

// Beside Tatibazar Road, a metre and more from the yard of Lane 12. West is
// +v. The map has no name for this lane, so it stays a side lane. The way comes
// in straight, turns north round old brick houses, is 1.9 m wide for two metres
// and opens again where the tea stall has always been.
const silver={
  plot:{id:'tatibazar-lane',name:'Tatibazar · Side lane',bn:'তাঁতীবাজার • পাশের গলি',
    x:881.65,z:5281.68,yaw:-1.505562,w:19.5,d:50.8,spawn:[4.7,24.9],meet:[6.35,21.55],weathered:true},
  // Middle of the way with its clear width.
  lane:[[3.15,25.4,3.2],[3.15,6.95,3.2],[2.1,5.06,2.7],[.5,2.25,2.7],[-.25,.5,2.1],[-.25,-.2,1.9],[-.25,-2.1,1.9],[-.25,-2.7,2.8],[-.25,-19.4,2.8],[-.25,-25.4,2.8]],
  pinch:[-.2,-2.1],
  houses:[
    ...row([-9.75,20.6],0,[
      {id:'t2',w:3.75,d:13.6,floors:4,style:'gallery',paint:0xc98f58,trim:0x2f6059,trade:'scales',name:'নিক্তি ঘর',en:'Scales and tools',sign:0x1f4d58},
      {id:'t3',w:3.6,d:13.6,floors:3,style:'stucco',paint:0xd9c08c,trim:0x7b2f2a,trade:'jewel',name:'রূপসাগর অলংকার',en:'Jewellers',sign:0x7a1f2e},
      {id:'t4',w:3.95,d:5,floors:4,style:'plain',paint:0x9fb0a2,trim:0x35524e,trade:'boxes',name:'গয়নার বাক্স • পাইকারি',en:'Jewel boxes, wholesale',sign:0x25415e}]),
    ...row([4.75,20.6],0,[
      {id:'t5',w:5,d:5,floors:3,style:'wood',paint:0xb9755a,trim:0x3c5a48,trade:'grocer',name:'মায়াকানন স্টোর',en:'Corner grocer',sign:0x8a3b1f}]),
    ...row([1.55,15.6],PI/2,[
      {id:'l1',w:4.2,d:4.3,floors:4,style:'plain',paint:0xb7ab96,trim:0x47605c,trade:'smith',name:'কানন নকশা ঘর',en:'Chasing and engraving',sign:0x1d4f4d},
      {id:'l2',w:4.1,d:4.3,floors:3,style:'brick',paint:0x9c5a44,trim:0x33564f,trade:'die',name:'ডাই ও ছাঁচ',en:'Dies and moulds',sign:0x3a3a3e}]),
    ...slant([1.55,6.9],[-1.2,1.97],[
      {id:'o1',w:5.6,d:3.6,floors:3,style:'brick',paint:0xa5604a,trim:0x6b4a32,ruin:true}]),
    ...row([-1.2,1.97],PI/2,[
      {id:'p1',w:4.07,d:5,floors:4,style:'plain',paint:0xa8a08d,trim:0x4d4a44,grille:true}]),
    ...row([-3.75,-2.1],PI/2,[
      {id:'n1',w:5.3,d:6,floors:3,style:'stucco',paint:0xc0a487,trim:0x31564f}]),
    ...row([-1.65,-7.4],PI/2,[
      {id:'n2',w:4.2,d:8.1,floors:4,style:'plain',paint:0xa9b3b0,trim:0x5a3a34,trade:'polish',name:'আয়না পালিশ',en:'Polishing',sign:0x5b2540},
      {id:'n3',w:4.1,d:8.1,floors:3,style:'gallery',paint:0xcf9f63,trim:0x33584f,trade:'thread',name:'সুতা ও পুঁতি',en:'Thread and beads',sign:0x7d4a17},
      {id:'n4',w:3.9,d:8.1,floors:4,style:'brick',paint:0x9a5846,trim:0x36524c,door:true}]),
    ...row([-1.65,-24.6],PI,[
      {id:'n5',w:4.1,d:5,floors:3,style:'wood',paint:0xc6b28f,trim:0x6f2f2b,trade:'cloth',name:'ওড়না মহল',en:'Scarves',sign:0x6b2350},
      {id:'n6',w:4,d:5,floors:4,style:'plain',paint:0xb0a18b,trim:0x3e5560,trade:'boxes',name:'কাগজের ডালা',en:'Boxes and paper',sign:0x24505a}]),
    ...row([1.15,-15.2],-PI/2,[
      {id:'s3',w:4,d:8.6,floors:3,style:'brick',paint:0xa66450,trim:0x2d5450,trade:'smith',name:'তারের ফুল',en:'Wire work',sign:0x254b2f},
      {id:'s2',w:4.2,d:8.6,floors:4,style:'gallery',paint:0xc3a07a,trim:0x7a372c,trade:'melt',name:'গলাই ঘর',en:'Melting room',sign:0x4a2a22},
      {id:'s1',w:4.9,d:8.6,floors:3,style:'stucco',paint:0xd2b887,trim:0x2f5a56,trade:'smith',name:'টুংটাং কারখানা',en:'The ting-tang workshop',sign:0x7f2a22,pier:.3}]),
    ...row([.7,-2.1],-PI/2,[
      {id:'p2',w:1.93,d:5,floors:4,style:'plain',paint:0xb49f86,trim:0x4d4a44,blank:true}]),
    ...slant([.7,-.17],[4.75,7.09],[
      {id:'o3',w:4.1,d:4.6,floors:4,style:'plain',paint:0xaea08e,trim:0x5c3b33,door:true},
      {id:'o2',w:4.2,d:4.6,floors:3,style:'brick',paint:0x9e5b45,trim:0x335850,trade:'jewel',name:'কানের দুল • নাকফুল',en:'Earrings and nose pins',sign:0x7a2148}]),
    ...row([4.75,7.09],-PI/2,[
      {id:'r2',w:4.2,d:5,floors:3,style:'plain',paint:0xb8b1a1,trim:0x3f5a57,trade:'polish',name:'ঝকমকে ফিনিশিং',en:'Finishing',sign:0x29405e},
      {id:'r1',w:4.31,d:5,floors:4,style:'stucco',paint:0xc98d6a,trim:0x2f544f,trade:'smith',name:'ছেনি হাতুড়ি',en:'Chisel and hammer',sign:0x5e3416}]),
    ...row([9.75,-19.4],PI,[
      {id:'e2',w:4.3,d:4.2,floors:3,style:'gallery',paint:0xbf8a5e,trim:0x30584f,trade:'grocer',name:'সদাই পাতি',en:'Groceries',sign:0x2a5b3a},
      {id:'e1',w:4.3,d:4.2,floors:4,style:'plain',paint:0xc9b796,trim:0x6d3a2c,trade:'bakery',name:'গরম বাকরখানি',en:'Bakarkhani, hot',sign:0x9a3a1a}])
  ],
  // Masses behind the fronts, so nobody looks into a gap: u, v, w, d, floors.
  behind:[[-6.2,2.6,7.1,9.3,3],[8.15,3.2,3.2,10.6,3],[6.15,-.7,1.1,2.8,3]],
  // Two chinks between slanting houses: u, v, w, d.
  fill:[[-2.35,2.35,.6,.6],[6.15,6.75,.8,.6]],
  // Houses drawn beyond the plot, where nobody can walk anyway.
  beside:[
    ...row([-14.45,24.25],0,[{id:'t1',w:4.65,d:16,floors:3,style:'gallery',paint:0xbd7f52,trim:0x31564f,trade:'jewel',name:'চাঁদের ফোঁটা',en:'Jewellers',sign:0x204a5a}]),
    ...row([14.5,-22.4],PI,[{id:'e3',w:4.7,d:7,floors:3,style:'plain',paint:0xb3a48c,trim:0x47524f,trade:'cloth',name:'রঙিন ফিতা',en:'Ribbons',sign:0x7b2b55}])],
  // Where people sit for tea. The wall is behind them, the way in front.
  tea:{stall:[-2.95,-6.55],yaw:PI/2,keeper:[-3.35,-6.6,-PI/2],
    bench:{u:-3.36,v:-3.95,l:2.9,h:.44,yaw:-PI/2},
    regulars:[[-3.34,-2.85,-PI/2,'sit'],[-3.34,-3.45,-PI/2,'sit'],[-2.05,-3.2,PI/2,'stool'],[-3.34,-5.15,-PI/2,'sit']],
    seat:[-3.34,-4.3],rise:[-2.5,-4.3]},
  // Meter boxes with a tube lamp over them: u, height, v and the way they look.
  tubes:[[1.56,2.05,11.35,PI/2],[4.74,2.2,11.35,-PI/2],[.69,2.4,-.6,-PI/2],[1.14,2.2,-7,-PI/2],[-1.64,2.3,-15.7,PI/2]],
  // The way of everybody who only passes through, from pavement to pavement.
  // Outside it keeps 1.3 m from the kerb: that is where the city has its poles
  // and stalls, and a pile of fruit crates at -2, 26.4.
  way:{at:[[-15,25.5],[-8.9,25.4],[-5.4,24.6],[.8,24.5],[3.15,22.2],[3.15,6.95],[.45,2.15],[-.25,.2],[-.25,-2.1],[-.25,-3],[-.25,-19.2],[-.05,-22.6],[-.3,-25],[-1.8,-26.2],[-5,-26.55],[-15,-28]],
    half:[.85,.8,1.05,1.05,1.4,1.3,1.15,.9,.9,1.25,1.25,1.2,.95,.85,.85,.72],
    // The corner of the house that hides either end of it from the lane, and
    // the side on which people disappear behind that corner.
    corners:[[1.55,20.6,-1],[-1.65,-24.6,-1]]}
}

// Along the west edge of Chawk. North is -v. Godowns behind iron doors, a bay
// where the handcart is unloaded, and a rope to the upper floor.
const market={
  plot:{id:'chawk-lane',name:'Chawk Bazar · Side lane',bn:'চকবাজার • পাশের গলি',
    x:-510.46,z:4877.72,yaw:-.1045,w:20.4,d:52.6,spawn:[7.7,-24.6],arrivalYaw:PI,meet:[7.9,-22.9],weathered:true},
  lane:[[4.3,-26.3,3.2],[4.3,-12,3.2],[1.9,-5.5,2.65],[1.9,9.3,2.65],[1.9,9.5,1.9],[1.9,11.3,1.9],[1.9,11.5,3],[1.5,14,3],[.4,18.2,2.8],[.4,26.3,2.8]],
  pinch:[9.4,11.4],
  houses:[
    ...row([10.2,-21.9],PI,[
      {id:'b1',w:4.3,d:4.4,floors:3,style:'stucco',paint:0xd0b17f,trim:0x71302b,trade:'perfume',name:'বেলি আতর',en:'Attar and perfume',sign:0x23514a}]),
    ...row([2.7,-21.9],PI,[
      {id:'a1',w:4.4,d:4.4,floors:4,style:'plain',paint:0xb2b6ac,trim:0x35545f,trade:'toys',name:'খেলনা জগৎ • পাইকারি',en:'Toys, wholesale',sign:0x1f5a8a},
      {id:'a2',w:4.3,d:9.9,floors:3,style:'gallery',paint:0xc29a68,trim:0x32584e,trade:'bangles',name:'রেশমি চুড়ি ঘর',en:'Glass bangles',sign:0x8a1f55},
      {id:'a3',w:4.2,d:9.9,floors:4,style:'plain',paint:0xa99f8e,trim:0x5e3a33,trade:'plastic',name:'বালতি বদনা',en:'Plastic ware',sign:0x1c6b57}]),
    // West side of the way.
    ...row([2.7,-12],PI/2,[
      {id:'c1',w:5.5,d:4.7,floors:3,style:'brick',paint:0x9d5b46,trim:0x2f544c,trade:'cartons',name:'মালের গুদাম',en:'Store room',sign:0x3b3f45}]),
    ...row([-1.2,-5.5],PI/2,[
      {id:'c2',w:6.5,d:9,floors:3,style:'brick',paint:0xa06049,trim:0x35564e,trade:'sacks',name:'বস্তা ঘর',en:'Sacks and bales',sign:0x4e3a20,hoist:true}]),
    ...row([.55,9.4],PI/2,[
      {id:'c5',w:4.6,d:10.7,floors:4,style:'plain',paint:0xb9b3a4,trim:0x3f5962,trade:'toys',name:'পুতুল বাড়ি',en:'Dolls',sign:0x95321f},
      {id:'c4',w:5.3,d:10.7,floors:3,style:'gallery',paint:0xc48f60,trim:0x30564e,trade:'bangles',name:'চুড়ির ডজন',en:'Bangles by the dozen',sign:0x7c1d3f},
      {id:'c3',w:5,d:10.7,floors:4,style:'plain',paint:0xb0a895,trim:0x47535b,trade:'cartons',name:'কার্টন • পলি • সুতলি',en:'Cartons, bags, string',sign:0x5a4a1c}]),
    ...row([.95,11.4],PI/2,[
      {id:'c6',w:2,d:6,floors:4,style:'plain',paint:0xa39a8a,trim:0x4b4945,blank:true}]),
    // The brick house stands back, or the bend would be a door's width.
    ...row([-1,17.6],PI/2,[
      {id:'c8',w:3.1,d:9.2,floors:3,style:'brick',paint:0x9a5a46,trim:0x34564e,door:true}]),
    ...row([.3,14.5],PI/2,[
      {id:'c7',w:3.1,d:10.5,floors:4,style:'stucco',paint:0xc7a077,trim:0x7a3429,trade:'perfume',name:'সুগন্ধি মেলা',en:'Scents and creams',sign:0x5c2358}]),
    // East side of the way.
    ...row([5.9,-17.5],-PI/2,[
      {id:'d1',w:5.5,d:4.3,floors:4,style:'plain',paint:0xb8ae9c,trim:0x3f5a61,trade:'plastic',name:'মেলামাইন • স্টিল',en:'Melamine and steel',sign:0x7a4a12}]),
    ...slant([5.9,-12],[3.2,-5.5],[
      {id:'d2',w:3.5,d:3.6,floors:3,style:'brick',paint:0xa2614c,trim:0x30544d,ruin:true},
      {id:'d3',w:3.5,d:3.6,floors:4,style:'plain',paint:0xaba28f,trim:0x46524f,grille:true}]),
    ...row([3.2,-5.5],-PI/2,[
      {id:'d4',w:4.6,d:7,floors:3,style:'gallery',paint:0xcc9f69,trim:0x2f5a51,trade:'cartons',name:'আসমানী ট্রেডিং',en:'Trading store',sign:0x24486e},
      {id:'d5',w:5.2,d:7,floors:4,style:'plain',paint:0xb5a48e,trim:0x5a3d35,trade:'plastic',name:'মগ জগ গামলা',en:'Mugs, jugs, tubs',sign:0x20576f},
      {id:'d6',w:5.1,d:7,floors:3,style:'stucco',paint:0xcbb189,trim:0x2f5750,trade:'toys',name:'বেলুন বাঁশি',en:'Balloons and whistles',sign:0x2a6a2f}]),
    ...row([2.85,9.4],-PI/2,[
      {id:'d7',w:2,d:7.35,floors:3,style:'brick',paint:0x9b5945,trim:0x3b4f4a,blank:true}]),
    ...row([4.9,11.4],-PI/2,[
      {id:'d8',w:6.2,d:5.3,floors:4,style:'gallery',paint:0xbf8860,trim:0x33564c,trade:'sacks',name:'গাঁট ও বস্তা',en:'Bales and sacks',sign:0x46321c}]),
    // Water Works Road.
    ...row([-10.2,22],0,[
      {id:'f1',w:4.6,d:4.4,floors:3,style:'gallery',paint:0xc99a6a,trim:0x6d2f2b,trade:'cartons',name:'প্যাকিং ঘর',en:'Packing room',sign:0x35474e},
      {id:'f2',w:4.6,d:4.4,floors:4,style:'plain',paint:0xb2a48f,trim:0x3a5560,trade:'bangles',name:'কাচের চুড়ি • দুল',en:'Glass bangles, earrings',sign:0x862048}]),
    ...row([1.8,22.6],0,[
      {id:'g1',w:4.2,d:5,floors:3,style:'wood',paint:0xbd7c5a,trim:0x31564d,trade:'toys',name:'লাটিম লাটাই',en:'Tops and reels',sign:0x1f5670},
      {id:'g2',w:4.2,d:5,floors:4,style:'plain',paint:0xa8ab9f,trim:0x5b3b34,trade:'plastic',name:'সংসার পণ্য',en:'Household goods',sign:0x7b3d18}])
  ],
  behind:[[8.4,-8.6,3.6,6.8,3],[-7.6,10.4,5.2,2,3]],
  beside:[...row([-10.2,-24.2],PI,[{id:'a4',w:2.6,d:9,floors:3,style:'plain',paint:0xae9f8c,trim:0x47524f,blank:true}])],
  // The rope hangs from a beam under the roof of the sack store. The bundle
  // goes up from the bay in front of it.
  hoist:{at:[-.05,-8.75],from:.2,to:6.9,beam:9.1},
  bay:[.35,-8.75],
  tubes:[[5.89,2.1,-17.4,-PI/2],[3.19,2.25,-.9,-PI/2],[.56,2.2,4.8,PI/2],[2.84,2.3,10.4,-PI/2],[-.99,2.2,14.95,PI/2],[-1,2.2,18.2,PI/2]],
  way:{at:[[-14,-25.68],[2.6,-25.55],[4.3,-23.2],[4.3,-12.2],[1.9,-5.3],[1.9,9.2],[1.9,11.6],[1.8,14.2],[.4,17.4],[.4,20.9],[1,23.35],[2.8,25.9],[10.4,27.7],[15.5,28.5]],
    half:[.9,.95,1.4,1.4,1.15,.95,.95,1.25,1.2,1.1,.88,1,.9,.85],
    corners:[[2.7,-21.9,-1],[1.8,22.6,1]]}
}

export const lanes={'tatibazar-lane':silver,'chawk-lane':market}
