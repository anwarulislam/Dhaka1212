// Who is where at Gulshan 2, in front of the school, on Banani Road 11 and by
// the lake: ways with walkers, people with a spot of their own, what is said,
// what sounds and shines. Read by uttara-life.js. `state` comes from
// gulshan-hours.js, positions from gulshan-plan.js, lines from gulshan-lines.js.
// Nobody here is a real person.
//
// Numbers are chosen so that no place has more than 40 people at once on High
// and 20 on Performance; gulshan-banani.test.js counts them.
import './gulshan-craft.js'
import {pair,upper} from './banani-eleven.js'
import {createFlaskTea,createWater,onBench,shimmer} from './banani-lake.js'
import {createDeliveries,createRoadFood,createYoung} from './banani-scenes.js'
import {createSchool} from './gulshan-school.js'
import {createGroups} from './gulshan-groups.js'
import {eleven as elevenHours,gulshan as gulshanHours,lakeside as lakeHours,school as schoolHours} from './gulshan-hours.js'
import {boomLines,deskLines,flowerCalls,lights,lookout,numberCalls,rainCalls,schoolCalls,talks} from './gulshan-lines.js'
import {createLaneShutters,createNight,createRice,createStalls,createTiffin,createTrios,middle} from './gulshan-market.js'
import {createOffice} from './gulshan-office.js'
import {area,at,eleven,home,inLane,lake,lane,laneArea,office,plots,school} from './gulshan-plan.js'

const {PI,round}=Math,turn=inLane.yaw,some=(n,k)=>round(n*k)
const inside=(house,x,z,yaw=0)=>({at:home(...at(lane.houses[house],x,z)),yaw:turn(lane.houses[house].yaw+yaw)})
const uniform=0x31507a,work={who:'work'}

// ---- Gulshan 2 -------------------------------------------------------------------
const {stalls,box}=lane
// Whoever cooks stands behind the stall and looks at the customers.
const cook=(id,q)=>({at:home(...stalls[id].vendor),yaw:turn(stalls[id].yaw+PI),who:'work',say:'talk',...q}),alley=[[2,31],[1.4,24],[2,16]].map(p=>home(...p))
const gulshan2={
  id:'gulshan-2',plot:'gulshan',areas:[area(plots.office),laneArea],state:gulshanHours,sight:46,
  clips:['gbSalute','gbTap','gbSearch','gbPhone','gbLookout','gbEat','gbSip','gbStool','gbStooltalk','gbGrill','gbStir','laugh','guard','doze','sell','cook','hurry'],
  common:['hurry','gbTap','gbSearch','gbPhone','gbLookout','gbEat','gbSip','gbStool','gbStooltalk','laugh'],
  holds:['gbCard','gbCardRed','gbLaptop','gbBag','gbPhone','gbCup','gbCupUp','gbClay','gbClayUp','gbPlate','gbPlateLow','gbParcelR','gbSteel','gbApron','gbCook','gbVest','gbUniform','tiffin','bagBlue','shopping','jute','guardCap','torch'],
  // The forecourt lies a hand over the land, the pavement of the avenue higher.
  outside:()=>.13,
  ways:[
    {name:'front',at:office.front,half:1.05,open:'public',level:office.level},
    {name:'lane',at:middle,half:1.55,level:(u,v)=>{const [a,b]=back(u,v);return b>25?.13:.02}}],
  crowd(t,few){
    const k=t.passers
    return {front:few?[['passer',some(2,k)],['office',t.arriving||t.leaving?0:some(1,k*t.work)]]:[['passer',some(4,k)],['office',t.arriving||t.leaving?1:some(2,k*t.work)],['shopper',some(1,k)]],
      lane:t.food?[['passer',few?1:2]]:few?[['passer',some(1,k)]]:[['passer',some(2,k)],['office',some(1,k*t.work)],['watch',t.quiet?1:0]]}
  },
  stands:[
    // The guard of the tower: on his feet while cars come, else on his chair.
    {when:t=>t.boom,people:[{role:'boom',at:office.boom.guard,yaw:office.guardYaw,rest:'idle',also:['gbLookout'],who:'work',dye:uniform,cap:['guardCap','gbUniform'],hear:'listen',seed:41}]},
    {when:t=>!t.boom,people:[{role:'boom',at:[office.boom.box[0]+1.6,office.boom.box[1]-.9],yaw:-PI/2,rest:'guard',also:['doze'],who:'work',dye:uniform,cap:['guardCap','gbUniform'],say:'guard',hear:'guard',seed:41}]},
    {when:t=>t.desk,people:[{role:'desk',at:[2.2,-15.4],yaw:PI,rest:'idle',also:['phone','listen'],who:'woman',dye:0x2f6b5f,cap:['gbCard'],seed:44}]},
    // The guard of the car park, on his chair in the lane, day and night.
    {when:()=>true,people:[{role:'lane',at:home(box[0]-1.5,box[1]-.5),yaw:turn(PI/2),rest:'guard',also:['doze'],who:'work',dye:0x4b5a48,cap:['guardCap','gbUniform'],say:'guard',hear:'guard',seed:47,scale:.97}]},
    {when:t=>t.tiffin,from:alley,people:[{role:'tiffin',at:home(10.2,22.1),yaw:turn(-PI/2-.35),rest:'idle',also:['listen'],who:'work',dye:0x9a7b4f,cap:['tiffin'],hear:'listen',seed:50}]},
    {when:t=>t.rice,people:[{role:'cook',...inside('rice',...lane.rice.vendor,PI),rest:'sell',also:['cook'],who:'work',dye:0xb9b2a0,cap:['gbApron'],say:'sell',hear:'sell',seed:53},{role:'helper',...inside('rice',...lane.rice.helper,PI),rest:'cook',also:['listen'],who:'work',dye:0x6b7a5a,seed:56,more:true}]},
    // The night. Each comes up the lane with his cart.
    {when:t=>t.food,from:alley,people:[cook('grill',{role:'grill',rest:'gbGrill',dye:0x6d3b2c,cap:['gbApron','gbCook'],seed:61}),cook('fuchka',{role:'fuchka',rest:'cook',also:['sell'],dye:0x2f6f8f,cap:['gbApron'],seed:64}),cook('pot',{role:'pot',rest:'gbStir',dye:0xd6cfbd,cap:['gbCook'],seed:67})]},
    {when:t=>t.food,scarce:true,from:alley,people:[cook('grill',{role:'luchi',at:home(...stalls.grill.helper),rest:'cook',dye:0x7a8a5a,seed:70})]},
    {when:t=>t.sweet,from:alley,people:[cook('sweet',{role:'sweet',rest:'sell',also:['cook'],dye:0x8a5a3a,cap:['gbCook'],seed:73})]},
    {when:t=>t.boot,from:alley,people:[cook('boot',{role:'boot',rest:'idle',also:['sell','gbPhone'],who:'man',dye:0xc8323c,cap:['gbApron'],seed:76})]},
    // It rains: two wait under the house and look at the sky.
    {when:t=>t.packed,people:[{role:'grill',...inside('desk',-2.6,-1.05,PI-.2),rest:'idle',also:['gbLookout','gbPhone'],who:'work',dye:0x6d3b2c,cap:['gbApron'],seed:61},{role:'fuchka',...inside('desk',2.7,-1.05,PI+.3),rest:'idle',also:['gbPhone'],who:'work',dye:0x2f6f8f,cap:['gbApron'],seed:64}]}],
  talks:talks['gulshan-2'],
  calls:[
    {role:'boom',when:t=>t.arriving,every:[30,55],reach:12,lines:()=>boomLines},
    {role:'desk',when:t=>t.desk,every:[40,70],reach:9,lines:()=>deskLines},
    {role:'lane',when:(t,c)=>t.food&&!!c.blackout&&(c.dark||0)>.5,every:[60,90],reach:14,lines:()=>lights},
    {role:'grill',when:t=>t.packed,every:[35,60],reach:12,lines:()=>rainCalls}],
  hums:[{kind:'generator',at:[24.5,31],reach:34,level:.3,pitch:.88,when:(t,c)=>!!c.blackout},{kind:'generator',at:home(...lane.generator),reach:26,level:.34,pitch:1.1,when:t=>t.food},{kind:'frying',at:home(...stalls.grill.at),reach:13,level:.5,when:t=>t.food},{kind:'spoon',at:home(...stalls.pot.at),reach:9,level:.3,when:t=>t.food},
    {kind:'frying',at:inside('rice',-3.6,-3.4).at,reach:9,level:.35,pitch:1.15,when:t=>t.rice},{kind:'spoon',at:inside('rice',0,-2).at,reach:9,level:.4,when:t=>t.rice}],
  glow:[...['grill','fuchka','pot'].map((id,i)=>({at:home(stalls[id].at[0]-1.1,stalls[id].at[1]),size:7,level:.62,color:[0xffb46a,0xffd9a0,0xffe2b0][i],own:true,when:t=>t.food})),{at:home(...stalls.sweet.at),size:5.4,level:.5,own:true,when:t=>t.sweet},{at:home(...stalls.boot.at),size:5.6,level:.55,color:0xfff0d8,own:true,when:t=>t.boot},
    ...[[7.6,20.6],[6.6,14.4],[6.2,8.6]].map(p=>({at:home(...p),size:12,level:.3,color:0xffcf90,own:true,when:t=>t.food})),
    {at:inside('shop',0,2).at,size:11,flat:.6,level:.42,color:0xeaf4ff,when:t=>t.shop},{at:[0,7],y:.12,size:16,flat:.7,level:.36,color:0xffe6bd,own:true},...[-26.7,26.7].map(u=>({at:[u,37],y:.13,size:8,level:.32}))],
  scenes:[createOffice,createNight,createRice,createTrios,createTiffin,createStalls,createLaneShutters]
}
// The other way round: from the frame of the place into that of the lane.
function back(u,v){const c=Math.cos(inLane.turn),s=Math.sin(inLane.turn),x=u-inLane.x,z=v-inLane.z;return [x*c-z*s,x*s+z*c]}

// ---- the school on Road 45 ----------------------------------------------------------
const roadside=[[-31,-34],[-28.3,-8],[-27.6,6.6],[-25,10.4],[-8,10.4]]
const schoolPlace={
  id:'gulshan-school',plot:'gulshan-school',areas:[area(plots.school)],state:schoolHours,
  clips:['gbGuard','gbStop','gbCome','gbWave','gbPhone','gbLookout','sell','guard','doze','laugh'],common:['gbWave','gbPhone','gbLookout','laugh'],
  holds:['gbPaddle','gbVest','gbUniform','gbBottle','gbBottlePink','gbPhone','guardCap','bagBlue','bagRed','bagGreen','shopping','jute','torch'],
  ways:[{name:'pavement',at:school.pavement,half:.95,open:'public'}],
  crowd(t,few){
    const k=t.passers
    return {pavement:[['passer',some(few?1:3,k)],['help',t.lesson&&!few?1:0],['mother+pupil',t.drop?few?2:5:0],['watch',t.night?1:0]]}
  },
  stands:[
    {when:t=>t.guard,from:roadside,people:[{role:'crossing',at:school.guard,yaw:.87,rest:'gbGuard',who:'work',dye:0x4a5f7a,cap:['gbPaddle','gbVest'],say:'gbCome',hear:'gbGuard',seed:81}]},
    {when:t=>t.lesson||t.out||t.drop||t.early,people:[{role:'keeper',at:school.keeper,yaw:PI-.5,rest:'idle',also:['listen','phone'],who:'work',dye:uniform,cap:['guardCap','gbUniform'],seed:84}]},
    {when:t=>t.snack,from:roadside,scarce:true,people:[{role:'snack',at:[school.snack[0],school.snack[1]-.68],yaw:PI,rest:'sell',also:['idle'],say:'sell',who:'work',dye:0x9a7b4f,seed:87}]}],
  talks:talks['gulshan-school'],
  calls:[{role:'crossing',when:t=>t.out||t.drop,every:[16,30],reach:16,lines:()=>lookout},{role:'mother',when:t=>t.out,every:[24,45],reach:13,lines:()=>schoolCalls}],
  hums:[],glow:[{at:[0,4.4],size:8,level:.4},{at:[14,8],size:9,level:.26}],
  scenes:[createSchool]
}

// ---- Banani Road 11 -------------------------------------------------------------------
const {cafe,terrace,window:hatch}=eleven,chairs=(table,y,k,turn=0,off)=>pair(table,y,off,turn)[k]
const sitting=(q,rest)=>({...q,rest:'gbTable',also:['gbTabletalk'],say:'gbTabletalk',hear:'gbTable',...rest})
const pairOf=(table,y,base,seed,more,turn,off)=>[0,1].map(k=>sitting(chairs(table,y,k,turn,off),{role:base+k,who:(k+seed)%2?'woman':'man',seed:seed+k*4,more}))
const above=[[-13,2.7],[-10.6,2.7],[-8.1,2.7]]
const roadEleven={
  id:'banani-11',plot:'banani-11',areas:[area(plots.eleven)],state:elevenHours,sight:40,
  clips:['gbPhone','gbLookout','gbWave','gbSearch','gbTap','gbBike','gbBikewatch','gbRide','gbTable','gbTabletalk','gbEat','gbSip','gbStool','gbStooltalk','laugh','sell','cook'],
  common:['gbPhone','gbLookout','gbWave','gbTable','gbTabletalk','gbEat','gbSip','gbStool','gbStooltalk','laugh','gbTap','sell'],
  holds:['gbBoxGreen','gbBoxOrange','gbHelmet','gbHelmetRed','gbRain','gbRainYellow','gbParcel','gbParcelR','gbPhone','gbBag','gbCup','gbCupUp','gbPlate','gbPlateLow','gbApron','gbRoses','shopping','bagBlue','bagRed','bagGreen','jute','gbLaptop','torch','guardCap'],
  ways:[{name:'pavement',at:eleven.pavement,half:1.1,open:'public'}],
  crowd(t,few){
    const k=t.k
    return {pavement:[['student+mate',some(few?0:1.4,k)],['passer',some(few?2:3,k)],['shopper',some(few?0:1,t.dark?k*.5:k)],['office',!few&&!t.dark?some(1,k):0],['watch',t.quiet?1:0]]}
  },
  stands:[
    {when:t=>t.window,people:[{role:'window',at:hatch.vendor,yaw:PI,rest:'idle',also:['sell'],say:'sell',hear:'listen',who:'man',dye:0xd2492f,cap:['gbApron'],seed:101}]},
    {when:t=>t.window,scarce:true,people:[{role:'kitchen',at:hatch.helper,yaw:.2,rest:'cook',who:'work',dye:0x2b2f38,cap:['gbApron'],seed:104}]},
    {when:t=>t.open,people:[{role:'barista',at:[-6.35,-1.5],yaw:PI/2,rest:'idle',also:['listen','sell'],say:'talk',hear:'listen',who:'woman',dye:0x24302f,cap:['gbApron'],seed:107}]},
    {when:t=>t.flowers,scarce:true,from:[[-36,11.4],[-24,8.7],[-13,8.8]],people:[{role:'flowers',at:eleven.flowers,yaw:-.25,rest:'idle',also:['sell'],say:'sell',hear:'listen',who:'woman',dye:0x8a3b5f,cap:['gbRoses'],seed:110}]},
    // Guests behind the glass, two floors of them, and on the terrace.
    {when:t=>t.hungry&&t.k>.3,people:pairOf(cafe.tables[1],.05,'guest',113)},
    {when:t=>t.hungry&&t.k>.55,scarce:true,people:pairOf(cafe.tables[0],.05,'guestb',121)},
    {when:t=>t.hungry&&t.k>.45,scarce:true,people:pairOf(above[0],upper,'above',131)},
    {when:t=>t.hungry&&t.k>.7,scarce:true,people:pairOf(above[2],upper,'aboveb',141)},
    {when:t=>t.hungry&&t.terrace&&t.k>.5,people:pairOf(terrace.tables[0],upper,'terrace',151,false,0,.72)}],
  talks:talks['banani-11'],
  calls:[{role:'window',when:t=>t.window&&t.riders>0,every:[20,38],reach:16,lines:()=>numberCalls},{role:'flowers',when:t=>t.flowers,every:[26,48],reach:10,lines:()=>flowerCalls}],
  hums:[{kind:'guitar',at:[-10,1.4],reach:17,level:.26,y:4.6,when:t=>t.music},{kind:'frying',at:[8.6,2.2],reach:11,level:.4,when:t=>t.window&&t.k>.2},
    // Load shedding: the café and the window have a generator between them, the
    // other fronts go dark (`own` below).
    {kind:'generator',at:[-5.2,-2],reach:28,level:.36,when:(t,c)=>t.open&&!!c.blackout}],
  glow:[{at:[-10.4,1.4],y:.09,size:8.6,flat:.62,level:.6,color:0xffb870,own:true,when:t=>t.open},{at:[-10.4,2.2],y:upper+.09,size:8.6,flat:.4,level:.5,color:0xffc890,own:true,when:t=>t.open},{at:[-10.2,5.6],size:9,flat:.55,level:.62,color:0xffc07a,own:true,when:t=>t.open},{at:[8.9,5.3],size:6.6,flat:.7,level:.7,color:0xffa878,own:true,when:t=>t.window},{at:[-.6,5.6],size:7.5,flat:.55,level:.5,color:0xffc9c0,when:t=>t.open},{at:[-20,5.4],size:8,flat:.55,level:.46,color:0xf0f4ff,when:t=>t.open},{at:[17.6,5.4],size:9,flat:.55,level:.5,color:0xfff0d8,when:t=>t.open},
    {at:[-.6,1.6],y:upper+.03,size:8,flat:.5,level:.5,color:0xffc98a,when:t=>t.terrace},...[-16,-3,10,20].map((u,i)=>({at:[u,9.6],size:9,flat:.45,level:.24,color:[0xffd9a0,0xffb0a0,0xa9d8ff,0xffe0a8][i],when:t=>t.open}))],
  scenes:[createYoung,createDeliveries,createRoadFood]
}

// ---- the lake -------------------------------------------------------------------------
const gateway=[[0,24],[0,8],[0,-3]]
// Round the benches, which look at the water.
const toBench0=[[-3,-10.8],[-16.6,-11.6],[-16.6,-15.1]],toBench2=[[.6,-12],[.5,-18.3]]
const lakePlace={
  id:'banani-lake',plot:'banani-lake',areas:[area(plots.lake)],state:lakeHours,
  clips:['gbFlask','gbStill','gbPoint','gbPhone','gbEat','gbSip','gbStooltalk','gbStool','laugh','stretch','jog','stroll','bench','benchtalk','guard','doze'],common:['gbPhone','gbPoint','gbEat','gbSip','gbStooltalk','gbStool','laugh','stretch','jog','stroll','bench','benchtalk'],
  holds:['gbCup','gbCupUp','gbBag','gbPhone','gbParcelR','gbUniform','guardCap','torch','shopping','jute','bagBlue'],
  ways:[{name:'path',at:lake.path,half:lake.half,stops:[{at:[7.4,-16.6],yaw:.2,rest:'stretch',time:[8,16],odds:.2,who:m=>!m.kind.busy},{at:[-24,-12],yaw:.1,rest:'gbPhone',time:[8,18],odds:.12,who:m=>!m.kind.busy}]},
    {name:'alley',at:[[0,25],[0,6],[0,-6]],half:1.9}],
  crowd(t,few){
    const k=t.k,n=q=>some(q,k)
    return {path:few?[['walker',n(2)],['walkerF',n(2)],['uncle+aunt',k>.4?1:0],['jogger',t.morning?n(1):0]]:[['walker',n(4)],['walkerF',n(3)],['old',n(2)],['jogger',n(t.morning?2:1)],['uncle+aunt',k>.3?1:0],['lubna+sharmin',!t.morning&&k>.5?1:0],['boy',!t.morning&&k>.6?1:0]],
      alley:[['passer',few?n(1):n(2)],['watch',t.night?1:0]]}
  },
  stands:[
    {when:t=>!t.late,people:[{role:'guard',at:lake.guard,yaw:PI,rest:'guard',also:['doze'],who:'work',dye:0x4b5a48,cap:['guardCap','gbUniform'],say:'guard',hear:'guard',seed:161}]},
    {when:t=>t.late,from:gateway,people:[{role:'guard',at:[.9,-15.2],yaw:-.55,rest:'idle',who:'work',dye:0x4b5a48,cap:['guardCap','torch'],hear:'listen',seed:161}]},
    {when:t=>t.tea||t.prayer&&!t.rain,from:gateway,people:[{role:'teaman',at:lake.tea,yaw:0,rest:'gbFlask',say:'gbFlask',hear:'gbFlask',who:'work',dye:0x8d8a7c,seed:164}]},
    {when:t=>t.old&&!t.couples||t.old&&t.morning,from:gateway,people:[-.55,.5].map((dx,i)=>({role:i?'old2':'old',...onBench(0,dx),via:toBench0,rest:'bench',also:i?undefined:['gbPoint'],say:'benchtalk',hear:'bench',who:'elder',dye:i?0x8d8a7c:0xe6e3d8,seed:167+i*7}))},
    {when:t=>t.old&&t.couples,scarce:true,from:gateway,people:[-.55,.5].map((dx,i)=>({role:i?'old2':'old',...onBench(0,dx),via:toBench0,rest:'bench',say:'benchtalk',hear:'bench',who:'elder',dye:i?0x8d8a7c:0xe6e3d8,seed:167+i*7}))},
    {when:t=>t.couples||t.late,from:gateway,people:[-.42,.42].map((dx,i)=>({role:i?'couple2':'couple',...onBench(2,dx),via:toBench2,rest:'bench',also:['gbPoint'],say:'benchtalk',hear:'bench',who:i?'man':'woman',dye:i?0x3f5a78:0xc7485a,seed:177+i*7}))}],
  talks:talks['banani-lake'],calls:[],
  hums:[{kind:'kettle',at:lake.tea,reach:7,level:.2,when:t=>t.tea&&!t.prayer}],
  glow:[...lake.lamps.map(at=>({at,size:7.5,level:.36})),...shimmer,{at:[0,20],size:7,level:.42},{at:[lake.tea[0],lake.tea[1]-.9],size:3.2,level:.3,own:true,when:t=>t.tea}],
  scenes:[createFlaskTea,createWater,w=>createGroups(w,{on:'path',size:2,speed:1.38,gait:'walk',count:t=>t.morning&&t.k>.45?1:0,look:(n,i)=>({who:'woman',dye:i?0x7a3f8a:0x2e7d5b,role:i?'shirin':'parvin'})})]
}

export const places=[gulshan2,schoolPlace,roadEleven,lakePlace]
export const titles={'gulshan-2':['Gulshan 2 · Offices and night food','গুলশান ২'],'gulshan-school':['Gulshan · School gate','রোদেলা বিদ্যানিকেতন'],'banani-11':['Banani Road 11','বনানী ১১'],'banani-lake':['Banani Lakeside','বনানী লেকপাড়']}

