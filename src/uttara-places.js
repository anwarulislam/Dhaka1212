// Who is where in the five places: ways with walkers, people with a spot of
// their own, talks, calls, sounds and lights. Read by uttara-life.js.
// `state` comes from uttara-hours.js, positions from uttara-plan.js, and what
// somebody says from uttara-lines.js. Nobody here is a real person.
//
// Numbers are chosen so that no place has more than 40 people at once on High
// and 20 on Performance; uttara-nikunja-life.test.js counts them.
import {corner as cornerHours,high,kitchen as kitchenHours,lakeside as lakeHours,sector as sectorHours} from './uttara-hours.js'
import {busCalls,clubCalls,gateAsk,hawkerCalls,jhalmuri,lightOff,marketCalls,nightWatch,rainCall,talks} from './uttara-lines.js'
import {corner,home,kitchen,lake,market,park,plots,sector} from './uttara-plan.js'
import {createBadminton,createBridge,createCat,createClub,createCovers,createCricket,createCyclists,createDoves,createMuri,createShutters,createVan} from './uttara-scenes.js'
import {createRide} from './uttara-ride.js'
import {createAnglers,createCarrom,createFeeding,createHighway,createPitha,createTea,createWater} from './nikunja-scenes.js'
import {createWindows,panesOf} from './uttara-windows.js'
import {bridge,bridgeLevel,lamps as overhead} from './uttara-bridge.js'
import {familyStreet} from './uttara-houses.js'
import {roadThirteen} from './nikunja-corner.js'

const {PI,cos,round,sin}=Math
// A seat on a bench: `dx` along it from the middle, looking away from its back.
const onBench=([x,z,yaw],dx)=>({at:[x+dx*cos(yaw)+.05*sin(yaw),z-dx*sin(yaw)+.05*cos(yaw)],yaw:yaw+PI})
const some=(n,k)=>round(n*k)
const dark=c=>(c.dark||0)>.5
const half=p=>[p.w/2,p.d/2]
const areaOf=p=>{const [w,d]=half(p);return [-w,-d,w,d]}
const powerless=(t,c)=>!!c.blackout&&dark(c)
// Windows of the houses, worked out when somebody first comes near.
const once=make=>{let list;return ()=>list??=make()}
const family=once(()=>panesOf(familyStreet,{above:3}).map(p=>{const [u,v]=home(p.at[0],p.at[2]);return {...p,at:[u,p.at[1],v],yaw:p.yaw+plots.houses.yaw-plots.park.yaw}}))
const tenants=once(()=>panesOf(roadThirteen,{above:3}))

// ---- Sector 7 ----------------------------------------------------------------
const {club,cricket,court,shelter,benches}=park,ring=9,intoPark=[[1.2,51],[.4,47.6],[0,41]]
const houseGate=[home(3.6,8),home(1,15.4)]
const uttara7={
  id:'uttara-7',plot:'uttara-park',areas:[areaOf(plots.park),[26.7,12.3,69.8,50.5]],state:sectorHours,
  clips:['jog','stroll','laugh','stretch','guard','doze','bench','benchtalk','bat','hit','bowl','throw','keep','ready','cheer','rally','pedal','sell','browse','pull'],
  common:['jog','stroll','laugh','stretch','bench','benchtalk','ready','throw','cheer','browse'],
  holds:['bagBlue','bagRed','bagGreen','shopping','jute','wicker','torch','guardCap','bat','racket'],
  ways:[
    {name:'loop',at:park.loop,half:park.half,closed:true,open:'one',stops:[
      {at:[21,33.2],yaw:-PI/2,rest:'stretch',time:[10,18],odds:.12,who:m=>m.kind.who!=='elder'&&!m.kind.busy},
      {at:[-14.9,42.2],yaw:PI,rest:'stretch',time:[9,16],odds:.1,who:m=>!m.kind.busy}]},
    {name:'street',at:sector.street,half:sector.half,open:'public',stops:[
      {at:home(-9.4,18.5),yaw:PI/2,rest:'phone',time:[7,16],odds:.12,who:m=>m.role==='passer'}]}],
  crowd(t,few){
    const k=t.walkers,loop=few?[['walker',some(2,k)],['walkerF',some(1,k)],['uncle+aunt',k>.3?1:0],['jogger',k>.6?1:0]]
      :[['walker',some(4,k)],['walkerF',some(3,k)],['jogger',some(1,k)],['old',some(1,k)],['uncle+aunt',k>.25?1:0]]
    const n=t.passers
    return {loop,street:[['passer',some(few?2:3,n)],['office',t.morning&&n>.5?1:0],['help',t.helps&&!few?1:0],['mother+pupil',t.schoolOut||t.schoolHome?few?1:2:0],['watch',t.night?1:0]]}
  },
  stands:[
    // Always there: at night he sleeps a little, sitting.
    {when:()=>true,people:[{role:'guard',at:sector.guard,yaw:PI,rest:'guard',also:['doze'],who:'work',dye:0x31507a,hold:['guardCap'],say:'talk',seed:41,scale:.98}]},
    {when:t=>t.drivers,from:houseGate,people:[{role:'driver',at:sector.driver,yaw:.75,rest:'listen',also:['phone'],who:'man',dye:0xd8d6cc,hear:'listen',seed:17}]},
    {when:t=>t.elders,from:intoPark,people:[-.55,.5].map((dx,i)=>({role:i?'elder2':'elder',...onBench(benches[0],dx),rest:'bench',say:'benchtalk',hear:'bench',who:'elder',dye:i?0x8d8a7c:0xe6e3d8,seed:23+i*9}))},
    // The laughter club: a ring, and whoever leads it in the middle.
    {when:t=>t.club,from:intoPark,people:[{role:'leader',at:club.lead,yaw:-.7,rest:'laugh',who:'man',dye:0xb23a35,seed:5},
      ...Array.from({length:ring},(_,i)=>{const a=i/ring*PI*2+.2;return {role:'club',at:[club.at[0]+club.r*sin(a),club.at[1]+club.r*cos(a)],yaw:a,rest:'laugh',who:['elder','woman','man','elder','woman','man','elder','woman','man'][i],seed:31+i,more:i%2===1}})]},
    {when:t=>t.morning&&t.walkers>.45&&!t.club,scarce:true,from:intoPark,people:[{role:'fit',at:[12.4,31.4],yaw:.6,rest:'stretch',who:'man',dye:0x3d7a5a},{role:'fit',at:[14.2,28.8],yaw:1.1,rest:'stretch',who:'woman'}]},
    {when:t=>t.cricket,from:intoPark,people:[
      {role:'batter',at:[cricket.u+.38,cricket.bat],yaw:PI/2,rest:'bat',who:'boy',dye:0x2f7fb8,hold:['bat'],scale:.88,seed:3},
      {role:'bowler',at:[cricket.u,cricket.bowl],yaw:0,rest:'idle',who:'boy',dye:0xd9542f,scale:.9,seed:8},
      {role:'keeper',at:[cricket.u,cricket.keep],yaw:PI,rest:'keep',who:'boy',dye:0xe0b52c,scale:.84,seed:12},
      ...cricket.field.map(([u,v],i)=>({role:'field'+i,at:[u,v],yaw:Math.atan2(u-cricket.u,v-cricket.bat),rest:'ready',also:['idle'],who:'boy',scale:[.82,.9,.86][i],seed:14+i*5,more:i===2}))]},
    // Two mothers while the children play.
    {when:t=>t.cricket&&!t.morning,scarce:true,from:intoPark,people:[{role:'mum',...onBench(benches[5],-.5),rest:'bench',who:'woman',seed:51},{role:'mum',...onBench(benches[5],.5),rest:'benchtalk',who:'woman',seed:58}]},
    {when:t=>t.badminton,from:intoPark,people:[{role:'racket1',at:[court.at[0]-3.5,court.at[1]+.3],yaw:-PI/2,rest:'rally',who:'man',dye:0x2f5f8a,hold:['racket'],seed:61},{role:'racket2',at:[court.at[0]+3.5,court.at[1]-.3],yaw:PI/2,rest:'rally',who:'man',dye:0xe4e2da,hold:['racket'],seed:66},
      {role:'fan',at:[court.at[0]+1.2,court.at[1]+4.1],yaw:.2,rest:'listen',also:['phone'],who:'man',more:true}]},
    // Caught by the rain.
    {when:t=>t.shelter,people:[[-1.4,.5,1.2],[.2,-1,-.4],[1.2,.9,2.4],[-.3,1.4,2.9]].map(([dx,dz,yaw],i)=>({role:'wet',at:[shelter.at[0]+dx,shelter.at[1]+dz],yaw,rest:['listen','phone','talk','idle'][i],who:['elder','woman','man','boy'][i],y:.1,more:i>2}))}],
  talks:talks['uttara-7'],
  calls:[
    {role:'leader',when:t=>t.club,every:[11,19],reach:26,lines:()=>clubCalls},
    {role:'guard',when:t=>t.night,every:[70,130],reach:8,lines:()=>nightWatch},
    {role:'guard',when:powerless,every:[240,400],reach:14,lines:()=>[lightOff]}],
  hums:[{kind:'generator',at:home(6.8,-13.8),reach:34,level:.5,pitch:.9,when:powerless}],
  glow:[...park.lamps.map(at=>({at,size:7.5,level:.34})),{at:home(1.6,18.6),size:5,level:.42},{at:home(1,10),size:9,level:.3},{at:[court.at[0],court.at[1]],size:15,flat:.7,level:.62,color:0xfff0d2,when:t=>t.badminton},{at:[shelter.at[0],shelter.at[1]],size:6,level:.3}],
  scenes:[createVan,createClub,w=>createCricket(w,{bat:[cricket.u,cricket.bat],bowl:[cricket.u,cricket.bowl],stumps:[cricket.u,cricket.bat-1.05],players:{batter:'batter',bowler:'bowler',keeper:'keeper',field:['field0','field1','field2']},asks:true}),createCyclists,w=>createWindows(w,family(),{late:.08}),createBadminton,createCat,createDoves]
}

// ---- Rajlaxmi ----------------------------------------------------------------
const {vans,vanV,yard,yardV,front,first,lane,stop,muri}=market
// Whoever sells stands at the end of the cart, half turned to the customers.
const behind=(i,q)=>({at:[vans[i][0]+1.36,vanV+.05],yaw:.36,rest:'sell',also:['idle','shout'],who:'work',say:'sell',...q})
const inFront=(i,dx,q)=>({at:[vans[i][0]+dx,13.38],yaw:PI,rest:'browse',also:['listen'],hear:'listen',...q})
const rajlaxmi={
  id:'rajlaxmi',areas:[areaOf(plots.market),[bridge.at-bridge.w/2,bridge.from,bridge.paving[2],bridge.paving[3]]],state:high,
  clips:['sell','browse','shout','beckon','rail','selfie','brew','headload','stroll'],common:['browse','stroll','rail','selfie'],
  holds:['shopping','jute','bagBlue','bagRed','bagGreen','basket','sack','tee','notes'],
  ways:[
    {name:'front',at:market.ways.front,half:.92,stops:[...[1,2,4,5].map(i=>({at:[vans[i][0]-.55,13.36],yaw:PI,rest:'browse',time:[8,22],odds:.3})),{at:[-9.4,12.9],yaw:PI,rest:'phone',time:[6,14],odds:.12}]},
    {name:'arcade',at:market.ways.arcade,half:.64,stops:[1,4,6,8,11].map(i=>({at:[market.shops[i].x+.4,front+.62],yaw:0,rest:'browse',time:[8,20],odds:.3,y:.12}))},
    {name:'yard',at:market.ways.yard,half:1.05,stops:[1,2,4].map(i=>({at:[yard[i][0]+.3,yardV+1.05],yaw:0,rest:'browse',time:[8,20],odds:.35}))},
    {name:'gallery',at:market.ways.gallery,half:.62,y:first,stops:[{at:[-16,9.72],yaw:PI,rest:'rail',time:[12,26],odds:.5,y:first},{at:[8.4,9.72],yaw:PI,rest:'rail',time:[12,26],odds:.5,y:first}]},
    {name:'kerb',at:market.ways.kerb,half:.72,open:'public'},
    // Over the highway. Now and then somebody stops and looks down at the jam.
    {name:'bridge',at:bridge.way,half:.52,level:bridgeLevel,stops:[{at:[bridge.at+.72,35],yaw:-PI/2,rest:'rail',time:[14,34],odds:.4,y:bridge.deck},{at:[bridge.at-.72,44],yaw:PI/2,rest:'rail',time:[10,24],odds:.25,y:bridge.deck},{at:[bridge.at+.66,62],yaw:-PI/2,rest:'selfie',time:[8,14],odds:.12,y:bridge.deck}]}],
  // Forty people are few for a market of this length, so most of them are on
  // the side of the building where you are.
  crowd(t,few,today,you){
    const k=t.shoppers,n=q=>some(q,k),back=you[1]<-4.6
    if(back&&!few)return {yard:[['shopper',t.yard?n(10):0],['passer',n(2)],['student+mate',t.yard&&k>.5?1:0],['porter',t.vans&&k>.3?1:0]],front:[['shopper',n(2)],['passer',n(1)]],arcade:[['shopper',t.open?n(2):0]],kerb:[['passer',n(1)]]}
    return few?{front:[['shopper',n(back?1:3)],['passer',n(back?1:2)]],arcade:[['shopper',t.open?n(back?1:2):0]],yard:[['shopper',t.yard?n(back?3:0):0]],bridge:[['passer',back?0:n(1)]]}
      :{bridge:[['passer',n(2)],['office',n(1)]],front:[['shopper',n(4)],['passer',n(3)],['student+mate',k>.5?1:0],['office',k>.75?1:0]],arcade:[['shopper',t.open?n(4):0],['passer',n(1)]],yard:[['shopper',t.yard?n(1):0],['porter',t.vans&&k>.3?1:0]],
        gallery:[['shopper',t.open?n(1):0],['passer',t.open?n(1):0]],kerb:[['office',n(1)],['passer',n(1)]]}
  },
  stands:[
    {when:t=>t.vans,people:[behind(0,{role:'hawker',dye:0xb0572c,seed:71,hold:['notes']}),behind(4,{role:'vendor',seed:74,dye:0x4d6b52,more:true}),behind(1,{role:'jeweller',dye:0x6d3f7a,seed:77})]},
    {when:t=>t.vans,people:[behind(3,{role:'hawker2',dye:0x2f6b8a,seed:80,hold:['tee']}),behind(2,{role:'vendor',seed:83,dye:0x8a7a4a,more:true})]},
    // Customers with something to say. They come and go with the vans.
    {when:t=>t.vans&&t.shoppers>.4,from:[[21,12.6],[2,12.6]],people:[inFront(0,-.35,{role:'shopper',who:'woman',hold:['shopping'],dye:0xa83256,seed:86,via:[[-20,12.7]]}),
      inFront(3,.4,{role:'student',dye:0x3b4f6c,hold:['bagBlue'],seed:89}),inFront(3,-.5,{role:'student2',dye:0xc9a03c,hold:['bagGreen'],seed:92})]},
    {when:t=>t.yard,scarce:true,people:[[1,0x6d5a4c,95],[4,0x34435c,98]].map(([i,dye,seed])=>({role:'vendor',at:[yard[i][0]+1.36,yardV+.05],yaw:PI-.36,rest:'sell',also:['idle'],who:'work',dye,seed}))},
    {when:t=>t.jhalmuri,people:[{role:'muri',at:[muri[0],muri[1]+.42],yaw:0,rest:'brew',also:['sell'],say:'sell',who:'work',dye:0xc7bfa8,seed:101}]},
    {when:t=>t.conductor,people:[{role:'conductor',at:[stop[0],stop[1]+.7],yaw:PI-.5,rest:'beckon',also:['idle','shout'],say:'shout',who:'work',dye:0x5a6f86,hold:['notes'],seed:104}]},
    {when:t=>t.shoppers>.2,scarce:true,people:[{role:'waiting',at:[stop[0]+2.1,stop[1]+.15],yaw:PI,rest:'phone',who:'woman',hold:['shopping']},{role:'waiting',at:[stop[0]-2.6,stop[1]+.1],yaw:PI+.4,rest:'idle',also:['phone'],who:'man',hold:['bagBlue']}]},
    {when:t=>t.open,scarce:true,people:[2,9].map((i,k)=>({role:'keeper',at:[market.shops[i].x-.9,front+.32],yaw:PI,rest:'listen',also:['sell','phone'],who:'man',y:.12,seed:107+k}))},
    {when:t=>t.rank,people:[{role:'puller',at:[25.68,4.55],yaw:PI-.35,rest:'talk',also:['listen'],hear:'listen',who:'work',dye:0x7b6f4c,seed:110},{role:'puller2',at:[25.42,6.1],yaw:.2,rest:'listen',also:['idle'],hear:'listen',who:'work',dye:0x4f6b7a,seed:113}]}],
  talks:talks.rajlaxmi,
  calls:[
    {role:'hawker',when:t=>t.vans,every:[13,24],reach:24,lines:()=>[hawkerCalls[0]]},
    {role:'hawker2',when:t=>t.vans,every:[15,27],reach:24,lines:()=>[hawkerCalls[1],hawkerCalls[3]]},
    {role:'jeweller',when:t=>t.vans,every:[19,34],reach:20,lines:()=>[hawkerCalls[2]]},
    {role:'conductor',when:t=>t.conductor,every:[12,22],reach:26,lines:()=>busCalls},
    {role:'hawker2',when:(t,c)=>t.vans&&!!c.rain,every:[300,500],reach:26,lines:()=>[rainCall]},
    {role:'muri',when:t=>t.jhalmuri,every:[60,110],reach:7,lines:()=>jhalmuri.ask}],
  hums:[{kind:'sewing',at:[1.6,-8],reach:13,level:.5,when:t=>t.open},{kind:'generator',at:[18,-15],reach:36,level:.55,when:powerless}],
  glow:[...vans.map(([u],i)=>({at:[u,13.5],size:4.4,flat:.8,level:.5,color:i%2?0xffd9a0:0xfff1d6,own:true,when:t=>t.vans})),...yard.map(([u])=>({at:[u,yardV+1.2],size:4,level:.42,own:true,when:t=>t.yard})),
    ...[-24,-15,-6,4,11,18].map(u=>({at:[u,9],y:.16,size:8,flat:.5,level:.34,color:0xe9f3ff,when:t=>t.open})),{at:[lane.rank-2,8],size:9,level:.3},{at:[-1.7,12],size:15,flat:.4,level:.3,color:0xbfe9ef},...overhead.map(v=>({at:[bridge.at,v],y:bridge.deck+.02,size:4.6,level:.4}))],
  scenes:[createShutters,createCovers,createMuri,createRide,createBridge]
}

// ---- Azampur -----------------------------------------------------------------
const stall=(i,q)=>({at:[kitchen.back[i][0],kitchen.backV-.47],y:.47,yaw:PI,rest:'low',who:'work',say:'low',hear:'low',...q}),across=(i,q)=>({at:[kitchen.front[i][0],kitchen.frontV+.47],y:.47,yaw:0,rest:'low',who:'work',...q})
const {wicket,bowler,deep}=kitchen.field
const azampur={
  id:'azampur',areas:[areaOf(plots.kitchen)],state:kitchenHours,
  clips:['low','cut','browse','headload','doze','bat','hit','bowl','throw','ready','cheer'],common:['low','browse','ready','throw','cheer','bat','hit','bowl'],
  holds:['greens','wicker','shopping','jute','basket','sack','bat'],
  ways:[{name:'aisle',at:kitchen.aisle,half:kitchen.half,stops:[
    ...[0,3,4,5].map(i=>({at:[kitchen.back[i][0]+.7,-2.12],yaw:0,rest:'browse',time:[8,20],odds:.35})),...[0,2,3].map(i=>({at:[kitchen.front[i][0]-.5,5.1],yaw:PI,rest:'browse',time:[8,20],odds:.35}))]}],
  crowd(t,few){
    const k=t.busy,n=q=>some(q,k)
    return {aisle:few?[['buyer',n(3)],['help',n(1)],['porter',k>.35?1:0]]:[['buyer',n(6)],['help',n(2)],['passer',n(2)],['porter',k>.35?1:0]]}
  },
  stands:[
    {when:t=>t.open,people:[stall(1,{role:'greens',dye:0x6f7d5a,seed:121}),stall(4,{role:'seller',seed:124,more:true}),stall(5,{role:'seller',seed:127,more:true}),across(1,{role:'seller',seed:130,dye:0xb9a27a}),across(3,{role:'seller',seed:133,more:true}),across(0,{role:'seller',seed:136,more:true})]},
    {when:t=>t.fish,people:[stall(2,{role:'fish',at:[kitchen.back[2][0]-.45,kitchen.backV-.6],rest:'cut',also:['low'],dye:0x8a4a3a,seed:139}),stall(3,{role:'fisher',seed:142,dye:0x46607a,more:true})]},
    {when:t=>t.open&&t.busy>.35,from:[[9.8,10.6],[9.4,3.4],[4,1.2]],people:[{role:'buyer',at:[kitchen.back[2][0]+.25,-2.1],yaw:0,rest:'browse',also:['listen'],hear:'listen',who:'man',hold:['shopping'],seed:145},{role:'buyer2',at:[kitchen.back[1][0]+.5,-2.1],yaw:0,rest:'browse',also:['listen'],hear:'listen',who:'woman',hold:['wicker'],seed:148}]},
    // Between two markets: somebody who did not go home.
    {when:t=>t.nap,people:[{role:'nap',at:kitchen.nap,y:.04,yaw:PI,rest:'doze',who:'work',dye:0x7d8a6a,seed:151},{role:'nap2',at:[-1.4,-2.62],y:.04,yaw:PI,rest:'doze',who:'elder',seed:154,more:true}]},
    {when:t=>t.play,from:[[10.6,10.6],[12.5,6]],people:[{role:'kid',at:[wicket[0]+.05,wicket[1]-.75],yaw:-PI/2,rest:'bat',who:'boy',hold:['bat'],dye:0xe0b52c,scale:.8,seed:157},{role:'kid2',at:bowler,yaw:PI,rest:'idle',who:'boy',dye:0x3c9a5f,scale:.84,seed:160},{role:'kid3',at:deep,yaw:PI*.72,rest:'ready',who:'boy',dye:0xd9542f,scale:.76,seed:163}]}],
  talks:talks.azampur,
  calls:[{role:'greens',when:t=>t.open,every:[14,26],reach:22,lines:()=>[marketCalls[0]]},{role:'fish',when:t=>t.fish,every:[17,30],reach:22,lines:()=>[marketCalls[1]]},{role:'porter',when:t=>t.busy>.35,every:[20,36],reach:14,lines:()=>[marketCalls[2]]}],
  glow:[...kitchen.back.map(([u])=>({at:[u,-1.7],size:4.2,level:.5,own:true,when:t=>t.open})),...kitchen.front.map(([u])=>({at:[u,4.6],size:4,level:.45,own:true,when:t=>t.open})),{at:[7.8,8.8],size:8,level:.35}],
  scenes:[w=>createCricket(w,{bat:[wicket[0]+.42,wicket[1]-.75],bowl:bowler,stumps:null,players:{batter:'kid',bowler:'kid2',keeper:null,field:['kid3']}})]
}

// ---- Nikunja 1 ---------------------------------------------------------------
const {anglers,deck,old}=lake
const nikunja1={
  id:'nikunja-1',areas:[areaOf(plots.lake)],state:lakeHours,
  clips:['jog','stroll','guard','doze','bench','benchtalk','angle','toss'],common:['jog','stroll','bench','benchtalk'],
  holds:['rod','guardCap','torch','bagBlue','bagRed','shopping','jute'],
  ways:[
    {name:'path',at:lake.path,half:lake.half,stops:[{at:[21,11.55],yaw:0,rest:'listen',time:[14,30],odds:.35,who:m=>!m.kind.busy},{at:[-9.4,11.75],yaw:0,rest:'phone',time:[10,20],odds:.15,who:m=>!m.kind.busy}]},
    {name:'ring',at:lake.ring,half:.55}],
  crowd(t,few){
    const k=t.walkers,n=q=>some(q,k)
    return few?{path:[['lubna+sharmin',k>.2?1:0],['walker',n(1)],['old',n(1)]],ring:[['walkerF',n(1)]]}
      :{path:[['lubna+sharmin',k>.2?1:0],['walker',n(2)],['walkerF',n(2)],['jogger',n(1)],['uncle+aunt',k>.55?1:0],['passer',t.passers&&k<.3?1:0]],ring:[['old',n(1)],['walkerF',n(1)]]}
  },
  stands:[
    {when:()=>true,people:[{role:'gate',at:lake.guard,yaw:PI-.35,rest:'guard',also:['doze'],say:'talk',who:'work',dye:0x4a5a3a,hold:['guardCap'],seed:171}]},
    {when:t=>t.anglers,people:anglers.map(([u,v,yaw],i)=>({role:i?'angler':'angler2',at:[u,v],y:deck.y-.42,yaw,rest:'angle',who:'man',dye:i?0x5c6b4a:0x7a5a44,hold:['rod'],seed:174+i*3,more:!i}))},
    {when:t=>t.anglers,people:[{role:'old',at:[old[0],old[1]],y:deck.y-.05,yaw:old[2],rest:'bench',also:['benchtalk'],say:'benchtalk',hear:'bench',who:'elder',dye:0xded9c8,seed:181}]},
    {when:t=>t.bench,scarce:true,from:[[-41,12.7],[-20,12.7]],people:[{role:'reader',...onBench(lake.benches[0],-.45),rest:'bench',who:'woman',seed:184},{role:'reader',...onBench(lake.benches[0],.5),rest:'benchtalk',who:'elder',seed:187}]}],
  talks:talks['nikunja-1'],
  calls:[{role:'gate',when:()=>true,every:[80,150],reach:9,lines:()=>gateAsk}],
  hums:[],
  glow:[...lake.lamps.map(at=>({at,size:7.5,level:.34})),{at:[lake.gate.box[0]+.6,lake.gate.box[1]+2.2],size:5.5,level:.42},...[-55.4].map(u=>({at:[u,10],size:10,level:.3})),
    // What the lamps leave on the water.
    ...[-6,10,26].map(u=>({at:[u,1],y:-.02,size:7,flat:.3,level:.22}))],
  scenes:[createAnglers,createFeeding,createWater]
}

// ---- Nikunja 2 ---------------------------------------------------------------
const {tea,carrom}=corner
const nikunja2={
  id:'nikunja-2',areas:[areaOf(plots.corner)],state:cornerHours,
  clips:['brew','bench','benchtalk','warm','watch','strike','guard','cook','iron','browse','sell','stroll'],common:['bench','benchtalk','watch','strike','browse','stroll','warm'],
  holds:['mug','glass','shopping','jute','bagBlue','bagRed','bagGreen','notes','greens'],
  ways:[{name:'street',at:corner.street,half:corner.half,open:'public',stops:[{at:[-16.2,8.25],yaw:0,rest:'browse',time:[8,18],odds:.22,who:(m,w)=>w.state.store},{at:[6.4,9],yaw:0,rest:'listen',time:[7,14],odds:.14,who:m=>m.role==='student'||m.role==='passer'}]}],
  crowd(t,few){
    const k=t.walkers,n=q=>some(q,k)
    return {street:few?[['passer',n(2)],['student+mate',t.students?1:0],['office',n(1)]]:[['passer',n(3)],['student+mate',t.students?2:k>.55?1:0],['office',n(2)],['buyer',n(1)],['help',n(1)]]}
  },
  stands:[
    {when:t=>t.tea,people:[{role:'tea',at:[tea.keeper[0],tea.keeper[1]],yaw:tea.keeper[2],rest:'brew',say:'sell',hear:'brew',who:'work',dye:0x9a7b4f,hold:['mug','glass'],seed:191}]},
    {when:t=>t.tea&&t.walkers>.32,from:[[24,10.6],[-4,10.3]],people:[{role:'rashed',at:[tea.regulars[0][0],tea.regulars[0][1]+.05],yaw:tea.regulars[0][2],rest:'warm',also:['bench'],say:'benchtalk',hear:'warm',who:'man',dye:0x44617c,hold:['glass'],seed:194},
      {role:'tuhin',at:[tea.regulars[1][0],tea.regulars[1][1]],yaw:tea.regulars[1][2],y:-.04,rest:'bench',also:['benchtalk'],say:'benchtalk',hear:'bench',who:'man',dye:0xb0472f,seed:197}]},
    {when:t=>t.carrom,people:[{role:'cover',at:[carrom.players[0][0],carrom.players[0][1]],yaw:carrom.players[0][2],rest:'watch',also:['strike'],say:'talk',hear:'watch',who:'man',dye:0x2f7d6b,seed:200},{role:'striker',at:[carrom.players[1][0],carrom.players[1][1]],yaw:carrom.players[1][2],rest:'strike',also:['watch'],say:'talk',hear:'watch',who:'man',dye:0xd0a13a,seed:203},
      ...carrom.watch.map(([u,v,yaw],i)=>({role:'onlooker',at:[u,v],yaw,rest:i?'watch':'listen',also:['watch','phone'],who:'man',seed:206+i*3,more:true}))]},
    {when:t=>t.store,people:[{role:'store',at:[-14.7,6.15],y:.1,yaw:PI,rest:'listen',also:['sell','phone'],say:'sell',hear:'listen',who:'work',dye:0x84754f,seed:212}]},
    {when:t=>t.store&&t.tenants,from:[[-24,10.5],[-15,10]],people:[{role:'nowshin',at:[-14.35,8.05],yaw:0,rest:'browse',also:['listen'],hear:'listen',who:'girl',scale:.93,dye:0xd8c9a8,hold:['bagRed'],seed:215}]},
    {when:t=>t.tenants,from:[[24,10.5],[12,10]],people:[{role:'caretaker',at:[10.15,8.35],yaw:PI/2+.15,rest:'listen',also:['phone'],hear:'listen',who:'work',dye:0x6b6f5a,hold:['notes'],seed:218},{role:'mitu',at:[8.75,8.5],yaw:-PI/2+.1,rest:'listen',also:['phone'],hear:'listen',who:'woman',dye:0x7a3f8a,hold:['bagBlue'],seed:221}]},
    {when:t=>t.laundry,people:[{role:'press',at:[-1.95,7.62],yaw:PI,rest:'iron',who:'work',dye:0xc9c2ae,seed:224,more:true}]},
    {when:t=>t.pitha,people:[{role:'pitha',at:[corner.pitha[0],corner.pitha[1]],yaw:PI,rest:'cook',say:'cook',who:'woman',dye:0x8a3b2f,carry:null,seed:227}]}],
  talks:talks['nikunja-2'],
  hums:[{kind:'kettle',at:tea.stall,reach:8,level:.5,when:t=>t.tea},{kind:'generator',at:[8,2],reach:30,level:.4,pitch:1.05,when:powerless}],
  glow:[{at:[-9.8,5],size:6,level:.42,own:true,when:t=>t.tea},{at:[carrom.at[0],carrom.at[1]-.2],size:4.4,level:.36,color:0xfff0cf,own:true,when:t=>t.tea},{at:[-14.7,8.7],size:5.4,flat:.8,level:.5,when:t=>t.store},{at:[-20,8.7],size:5,flat:.8,level:.42,color:0xe6f0ff,when:t=>t.store},{at:[-1.25,8.7],size:4.6,flat:.8,level:.4,when:t=>t.laundry},{at:[4.15,8.7],size:4.8,flat:.8,level:.42,color:0xe6f0ff,when:t=>t.laundry},{at:[19.95,8.7],size:5,flat:.8,level:.45,when:t=>t.salon},{at:[10.7,8.6],size:4.5,level:.3}],
  scenes:[createTea,createCarrom,createPitha,createHighway,w=>createWindows(w,tenants(),{late:.3})]
}

export const places=[uttara7,rajlaxmi,azampur,nikunja1,nikunja2].map(p=>({plot:p.id,...p}))
export const titles={'uttara-7':['Uttara · Sector 7','উত্তরা • সেক্টর ৭'],rajlaxmi:['Rajlaxmi Market','রাজলক্ষ্মী মার্কেট'],azampur:['Azampur Kitchen Market','আজমপুর কাঁচাবাজার'],'nikunja-1':['Nikunja 1 · The lake','নিকুঞ্জ ১ • লেক'],'nikunja-2':['Nikunja 2 · Road 13','নিকুঞ্জ ২ • রোড ১৩']}
