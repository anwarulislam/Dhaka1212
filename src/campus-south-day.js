// What the day is at Curzon Hall, Doyel Chattar and the Shaheed Minar, and who
// is out there. Only the clock goes in, so the same minute always gives the
// same people, however the player got there.
//
// Everybody here is invented. The hours of the stalls, of the bell and of the
// round at night are our reading. That there are guards and cleaners at the
// Minar follows the order of the High Court of 25 August 2010 on the board.
import {queue,round} from './campus-south-walks.js'
import {bazar,benches,minar,minarFloor,ring,spot,stall} from './campus-south-plan.js'

const {PI,abs,floor,max,min}=Math
const front=PI                                         // looks towards the street
const DAY=86400000
export const pick=(n,salt=0)=>{let h=Math.imul((n|0)^Math.imul(salt+11,0x9e3779b1),0x45d9f3b);h=Math.imul(h^h>>>15,0x2c1b3c6d);return (h^h>>>13)>>>0}

export function dayOf(clock){
  const d=new Date(clock.ordinal*DAY),m=d.getUTCMonth()+1,n=d.getUTCDate(),w=d.getUTCDay(),at=m*100+n
  const national=at===221||at===326||at===1216,holiday=national||!!clock.eid||!!clock.boishakh||at===414
  return {month:m,date:n,at,friday:w===5,holiday,
    classes:!holiday&&w!==5&&w!==6,
    martyrs:at===221,                                    // 21 February
    painting:at>=218&&at<=220,
    // Photographs show the red cloth on its ring from February to April. That
    // it also hangs in the month of the victory is our reading.
    sun:m>=2&&m<=4||m===12,
    // Fresh paint for the day, worn by thousands of feet. A picture from the air
    // of 4 April 2020 shows pale rings only, and that is what is left of ours.
    paint:at>=218&&at<=220?.45+.25*(n-18):at>220?max(.2,1-.014*((m-2)*30.4+n-21)):.2,
    flowers:at===221?1:at===222?.7:0,
    gowns:!clock.eid&&!clock.ramadan&&(at>=1101||at<=315)&&!national&&pick(clock.ordinal,5)%6===0,
    ordinal:clock.ordinal}
}

export const hours={stalls:[570,1290],classes:[480,1020],visit:[480,1350],guard:[1350,330],sweep:[330,465]}
const within=(m,[a,b])=>a<b?m>=a&&m<b:m>=a||m<b
export const stallsOpen=(clock,day=dayOf(clock))=>!clock.eid&&!day.martyrs&&within(clock.minute,[hours.stalls[0],day.friday?1320:hours.stalls[1]])
// The bell rings on the hour. People are under way a little before and after.
export const bell=(clock,day)=>{
  const m=clock.minute,h=floor((m+7)/60)
  return day.classes&&h*60>=hours.classes[0]&&h*60<=hours.classes[1]&&m-(h*60-7)<34?h*60-7:null
}
export const fountain=(clock,day)=>!clock.rain&&!clock.blackout&&(within(clock.minute,[1005,1320])||within(clock.minute,[510,600])||(day.friday||day.holiday)&&within(clock.minute,[900,1320]))

// ---- who is there ----------------------------------------------------------
// who: a student (f1 f2 f3 m1 m2 m3), aunt, elder or big. `at` is local to the
// site, `rest` a movement of campus-south-moves.js, y a height that is not
// that of the floor. A `walk` replaces all of them.
const stairs=(u,who,rest,extra)=>({who,at:[u,.56],y:.45,yaw:front,rest,...extra})
const kerb=(u,who,rest,extra)=>({who,at:[u,minar.plinth.from-.02],y:minar.top,yaw:front,rest,...extra})
const circle=(at,r,names,rests,turn=0)=>names.map((who,i)=>{const a=turn+i*2*PI/names.length,p=[at[0]+r*Math.sin(a),at[1]+r*Math.cos(a)];return {who,at:p,look:at,rest:rests[i%rests.length]}})

// They leave their shoes, stand still for a while, sit on the kerb, go again.
function visitor(u,seat,{alone=false,stay=52,lag=0}={}){
  return round([{at:[u,43.5]},{to:[u,30]},{to:[u-.3,3.9]},{stay:3.2,rest:'shoe',look:[u,3.2],mark:null},
    {to:[u-.5,-5]},{to:[seat*.5+u*.3,-11.7]},{stay:13+lag,rest:'bow',look:[0,-22.5],mark:'barefoot'},
    {to:[seat,-14.3]},{stay,rest:alone?'kerbReads':'kerbTalk',yaw:front,sit:[seat,minar.plinth.from-.02],y:minar.top,mark:'kerb'},
    {to:[u-1,-10]},{to:[u-.3,3.3]},{stay:3.4,rest:'shoe',look:[u,3.2]},{to:[u,30]},{to:[u+1,43.5]},{stay:7+lag}])
}
function sweeper(rows,u){
  const steps=[{at:[-u,rows[0]],hold:'broom'}]
  rows.forEach((v,i)=>{const s=i%2?-1:1;if(i)steps.push({to:[-s*u,v],speed:.45,gait:'sweepOn',rest:'sweep'});for(let k=1;k<=4;k++)steps.push({to:[s*(-u+k*u/2),v],speed:.45,gait:'sweepOn',rest:'sweep'},{stay:2.6,rest:'sweep',yaw:s>0?-PI/2:PI/2})})
  return round([...steps,{to:[-u,rows[0]],speed:.9}])
}
const beat=(points,rests)=>round([{at:points[0],hold:'torch'},...points.slice(1).flatMap((p,i)=>[{to:p,speed:.85,gait:'watch',rest:'idle'},...rests[i]?[{stay:rests[i],rest:'watching'}]:[]]),{to:points[0],speed:.85,gait:'watch'}])

function atMinar(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'minar-'+id,place:'minar',at,roles,...extra})
  if(day.martyrs){
    // From midnight on. The line goes up on the right, everybody lays down
    // what they carry and leaves on the left. Nobody hurries and nobody shouts.
    if(m<1290&&!clock.rain){
      const n=few?5:15,way=[[5.6,-.6],[5.6,-10.2],[4.2,-13.7]],step=few?6.9:1.55
      const go=[{at:[9,43.5],hold:'bunch'},{to:[7.4,30],speed:.9},{to:[5.6,4],speed:.9},{to:way[0],speed:.7}]
      const leave=[{stay:7,rest:'lay',look:[2.6,-18],hold:null},{to:[-3,-13.2],speed:.7},{to:[-17,-11.5],speed:.8},{to:[-18,3.5],speed:.8},{to:[-13,31],speed:.9},{to:[-12.4,43.5],speed:.9}]
      // The pause at every place in the line is as long as the time between
      // two people, so nobody ever stands in somebody else. The round grows
      // by the same amount with every second of that pause.
      const line=every=>queue(way,step,every,.8).slice(0,-1)
      const length=every=>round([...go,...line(every),...leave]).length,slope=length(30)-length(29)
      const walk=round([...go,...line((length(30)-30*slope)/(n-slope)),...leave])
      const share=walk.length/n
      put('line',[5.6,-6],Array.from({length:n},(_,i)=>({who:['f1','m1','f2','m2','f3','m3','aunt','elder'][(i*3+floor(i/8))%8],walk,phase:i*share})),{prio:3,quiet:true})
    }
    put('order',[7.6,1.2],[{who:'m2',at:[7.7,.9],look:[5.6,-1],rest:'usher',dye:0x40607a},...few?[]:[{who:'m1',at:[-16.2,-9.2],look:[-10,-12],rest:'usher',dye:0x40607a}]],{prio:2})
    if(!few&&m>=1290)put('late',[0,-14],[kerb(-5,'m1','kerb'),kerb(-4.1,'f1','kerb')])
    return out
  }
  if(clock.rain){
    put('rain',[0,20],[{who:'f2',walk:round([{at:[-11,43.5],hold:'brolly'},{to:[-9,30],gait:'umbrella'},{to:[-3,6],gait:'umbrella'},{stay:16,rest:'umbrellaStand',look:[0,-22]},{to:[-9,30],gait:'umbrella'},{to:[-11,43.5],gait:'umbrella'},{stay:20,rest:'umbrellaStand'}])},
      ...few?[]:[{who:'m1',at:[31.4,-2.6],look:[0,-4],rest:'umbrellaStand',hold:'brollyRed'},{who:'f1',at:[31.6,-3.7],look:[0,-4],rest:'umbrellaStand',hold:'brolly'}]])
    return out
  }
  if(within(m,hours.sweep)||day.at===222&&m<660){
    put('sweep',[0,-4],[{who:'aunt',walk:sweeper([-1.3,-3.6,-6],20)},...few?[]:[{who:'elder',walk:sweeper([-10.8,-12.6],19),phase:40}]],{prio:2})
    if(!few)put('early',[0,16],[{who:'big',walk:round([{at:[-20,28]},{to:[20,28],speed:1.45,gait:'hurry'},{to:[17,8],speed:1.45,gait:'hurry'},{to:[-17,8],speed:1.45,gait:'hurry'},{to:[-20,28],speed:1.45,gait:'hurry'}])},{who:'elder',at:[-10,9],yaw:front,rest:'stretch'}])
  }
  if(within(m,hours.visit)){
    const late=m>=960&&m<1260
    put('guard',[11.4,4],[{who:'big',at:[12.4,4.1],look:[4,12],rest:'watching',dye:0x5a6d8a}],{prio:few?0:1})
    put('visitors',[3,-10],[{who:'f1',walk:visitor(6.4,-6.4,{alone:few})},...few?[]:[{who:'m1',walk:visitor(7.3,-5.5)}]],{prio:2})
    put('steps',[-8,.6],[stairs(-8.4,'m2','step',{tells:true}),stairs(-7.5,'f2','step',{tells:true})],{prio:1})
    if(!few){
      put('others',[4,-10],[{who:'f3',walk:visitor(6.9,8.2,{alone:true,stay:70,lag:3}),phase:88}])
      if(m>=(day.at===222?660:540)&&m<1140)put('photo',[1.6,-9],[{who:'f1',at:[1.6,-12.6],yaw:front,rest:'posed'},{who:'m3',at:[1.9,-6.3],look:[1.6,-12.6],rest:'snap'}])
      if(m>=600&&m<1110)put('reader',[13.5,.6],[stairs(13.4,'m1','stepReads')])
      if(m>=600)put('kerb',[8,-14.6],[kerb(9.4,'m1','kerb',{tells:true}),kerb(10.3,'f2','kerb',{tells:true}),kerb(11.3,'m2','kerb',{tells:true})])
      if(late)put('adda',[-14.5,11],circle([-14.5,11],1.02,['m3','f1','m1','f3'],['tells','floor','floor','floor']).map(r=>({...r,tells:true})))
      if(late)put('evening',[-12.5,.6],[stairs(-14.2,'f3','step'),stairs(-13.3,'f1','step'),stairs(17.8,'m2','step')])
    }
    if(day.painting&&m>=900)put('paint',[0,14.5],Array.from({length:few?1:4},(_,i)=>{const p=ring(minar.alpana[0][2]-1.4-i%2*1.3,2.3+i*1.45);return {who:['f1','m1','f2','m3'][i],at:[p[0],14.5+p[1]],look:[0,14.5],rest:'paint',hold:'brush'}}),{prio:3})
  }
  if(within(m,hours.guard))put('watch',[0,2],[{who:'big',dye:0x5a6d8a,walk:beat([[12,4],[12,-5],[16,-12],[-16,-12],[-12,-4],[-12,8],[-3,27],[12,20]],[0,0,12,9,0,0,14])}],{prio:2})
  return out
}

function atDoyel(clock,day,few){
  const m=clock.minute,out=[],put=(id,place,at,roles,extra)=>out.push({id:(place==='doyel'?'doyel-':'bazar-')+id,place,at,roles,...extra})
  if(!clock.rain&&(m>=420&&m<560||m>=960&&m<1035)){
    const stops=[2.5,1.75,1.15,.72].map(a=>ring(9.1,a))
    put('gardener','doyel',stops[1],[{who:'elder',walk:round([{at:stops[0],hold:'can'},...stops.slice(1).concat(stops.slice(0,-1).reverse()).flatMap(p=>[{stay:9,rest:'water',look:[p[0]*.2+stops[1][0]*1.2,p[1]*.2+stops[1][1]*1.2]},{to:p,speed:.7,gait:'carryOn'}])])}],{prio:1})
  }
  if(!clock.rain&&m>=600&&m<1170){const a=-.62,p=ring(14.35,a),c=ring(16.75,a-.05);put('photo','doyel',p,[{who:'f3',at:p,look:c,rest:'posed'},{who:'m2',at:c,look:p,rest:'snap'},...few||!(day.friday||day.holiday)?[]:[{who:'aunt',at:ring(14.35,a+.06),look:c,rest:'posed'}]])}
  if(stallsOpen(clock,day)){
    const at=id=>{const s=stall(id);return [s.x-bazar.x,s.z-bazar.z]},local=p=>[p[0]-bazar.x,p[1]-bazar.z]
    const clay=stall('clay'),plants=stall('plants'),cane=stall('cane'),lamps=stall('lamps'),toys=stall('toys'),pots=stall('pots')
    const owner=(s,who,dye,a=s.w/2-.52,extra)=>({who,dye,at:local(spot(s,a,.28)),yaw:s.yaw+PI,rest:'seller',...extra})
    put('clay','bazar',at('clay'),[owner(clay,'elder',null,undefined,{name:'clay'})],{prio:4})
    const wet=!clock.rain&&(m<690||m>=960&&m<1050),row=[-4.6,-2.2,.4,3].map(a=>local(spot(plants,a,1.02)))
    put('plants','bazar',at('plants'),[wet?{who:'elder',name:'plants',walk:round([{at:row[0],hold:'can'},...[...row.slice(1),...row.slice(0,-1).reverse()].flatMap(p=>[{stay:7,rest:'water',yaw:0},{to:p,speed:.6,gait:'carryOn'}])])}:owner(plants,'elder',null,4.9,{name:'plants'})],{prio:4})
    const wants=(s,a,who,extra,o=1.62)=>({who,at:local(spot(s,a,o)),yaw:s.yaw,rest:'wants',...extra})
    if(!clock.rain||!few)put('bargain','bazar',at('clay'),[wants(clay,.5,'aunt',{tells:true,name:'buyer',...clock.rain&&{hold:'brolly',rest:'umbrellaStand'}})],{prio:2})
    if(!few){
      put('cane','bazar',at('cane'),[owner(cane,'aunt',null)],{prio:2})
      put('lamps','bazar',at('lamps'),[owner(lamps,'m3',0x44566e)],{prio:2})
      put('pots','bazar',at('pots'),[owner(pots,'elder',null)],{prio:1})
      if(!clock.rain){
        put('pair','bazar',at('lamps'),[wants(lamps,-.9,'f2',{tells:true}),{who:'m1',at:local(spot(lamps,-.05,1.75)),look:local(spot(lamps,-.8,1.2)),rest:'talk',tells:true}])
        if(m>=660)put('green','bazar',at('plants'),[wants(plants,1.7,'f1',{tells:true},1.75),wants(plants,-3,'m2',{},1.75)])
        if(day.friday||day.holiday||m>=990)put('more','bazar',at('toys'),[wants(toys,.2,'f3'),wants(cane,-1,'m2'),wants(pots,.4,'f1')])
        put('through','bazar',at('toys'),[{who:'m3',walk:round([{at:[-34,4.95]},{to:[-8,4.85]},{to:[44,1.4]},{stay:14},{to:[-8,4.85]},{to:[-34,4.95]},{stay:9}])}])
      }
    }
  }else if(!clock.eid&&!day.martyrs&&m>=535&&m<570){
    // The first of them takes the plastic off and dusts what is under it.
    const s=stall('clay'),p=spot(s,-.4,1.3);put('early','bazar',[s.x-bazar.x,s.z-bazar.z],[{who:'elder',at:[p[0]-bazar.x,p[1]-bazar.z],yaw:s.yaw,rest:'dust'}],{prio:2})
  }else if(!day.martyrs&&(m>=1350||m<330)){
    const s=stall('cane');put('watch','bazar',[s.x-bazar.x,s.z-bazar.z],[{who:'elder',hold:'torch',at:[spot(s,3.2,.6)[0]-bazar.x,spot(s,3.2,.6)[1]-bazar.z],yaw:PI,rest:'seller'}],{prio:1})
  }
  return out
}

function atCurzon(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'curzon-'+id,place:'curzon',at,roles,...extra})
  const inside=[0,-12.4]
  const start=bell(clock,day)
  if(start!==null){
    const gait=clock.rain?{gait:'umbrella',hold:'brolly'}:{},go=(points,lag)=>round([{at:points[0],...gait.hold&&{hold:gait.hold}},...points.slice(1).map(p=>({to:p,speed:1.3,gait:gait.gait}))]),t0=start*2
    const door=[[0,-12.4],[0,1.5],[0,6.6]],east=[[4,8.1],[51,8.1]],west=[[-4,7.9],[-51,7.9]]
    const shift=(points,d)=>points.map(([u,v])=>[u+(abs(u)<3?d*.8:0),v+(abs(u)<3?0:d)]),back=points=>[...points].reverse()
    const ways=[[...door,...east],back([...door,...west]),[...door,...west],back([...door,...east])]
    const crew=(few?[0,1]:[0,0,1,1,2,3]).map((w,i)=>({who:['f1','m1','f2','m2','m3','f3'][i],hold:clock.rain?undefined:['bagRed','bagBlue','bagGreen','bagBlue',null,'bagRed'][i],walk:go(shift(ways[w],i%2?.55:-.45)),once:true,t0:t0+[0,.9,6,7.4,13,4][i]}))
    put('bell'+start,[0,6],crew,{prio:2})
  }
  if(clock.rain){
    // The porch is the nearest roof.
    if(m>=480&&m<1200)put('shelter',[0,-.6],[{who:'f1',at:[-4.1,-.8],yaw:front,rest:'listen'},{who:'m2',at:[-5,-.6],look:[-4.1,-.8],rest:'talk'},...few?[]:[{who:'m3',at:[4.5,-.6],yaw:front,rest:'phone'}]],{prio:1})
    return out
  }
  if(m>=405&&m<600||m>=945&&m<1035){
    const beds=[[6.4,11.1],[11,11.1],[16,11.1],[20.6,11.1]]
    put('gardener',[13,11],[{who:'elder',walk:round([{at:beds[0],hold:'can'},...[...beds.slice(1),...beds.slice(0,-1).reverse()].flatMap(p=>[{stay:8,rest:'water',yaw:PI},{to:p,speed:.7,gait:'carryOn'}])])}],{prio:1})
  }
  if(day.gowns&&m>=870&&m<1065){
    const line=[-1.75,-.6,.6,1.75].slice(0,few?2:4)
    put('gowns',[0,29],[...line.map((u,i)=>({who:['f1','m1','f2','m2'][i],at:[u+(few?1.2:0),29-.1*abs(u)],yaw:front,rest:i===1?'cheer':'posed',hold:['gown','cap'],tells:true,dye:0x20242c})),{who:'f3',at:[.4,33.4],look:[0,29],rest:'snap',tells:true}],{prio:3})
  }
  if(m>=510&&m<1110){
    const visit=!day.classes
    put('readers',[-13,21],[{who:'f2',at:[-13.4,20.8],yaw:2.2,rest:'reads'},...few?[]:[{who:'m3',at:[-9.4,27.2],yaw:-2.4,rest:'reads'}]],{prio:1})
    if(m>=600)put('circle',[14.5,21],circle([14.5,21],1.04,few?['m1','f1']:['m1','f1','m2','f3'],['tells','floor']).map(r=>({...r,tells:true})),{prio:1})
    if(!few&&m>=780&&m<855)put('lunch',[-19.5,26.5],circle([-19.5,26.5],1,['m2','f1','m1'],['snack']).map(r=>({...r})))
    if(!few)put('bench',benches[0],[{who:'m2',at:[benches[0][0]-.5,benches[0][1]+.05],yaw:front,rest:'benchTalk',tells:true},{who:'f2',at:[benches[0][0]+.45,benches[0][1]+.05],yaw:front,rest:'bench',tells:true}])
    if(visit&&m>=600)put('photo',[1,14],[{who:'aunt',at:[.2,13.6],yaw:front,rest:'posed'},{who:'big',at:[1.1,13.5],yaw:front,rest:'posed'},...few?[]:[{who:'f1',at:[.8,18.4],look:[.6,13.6],rest:'snap'}]],{prio:1})
  }
  if(m>=1110&&m<1290){
    put('late',benches[1],[{who:'f1',at:[benches[1][0]-.4,benches[1][1]+.05],yaw:front,rest:'bench',tells:true},{who:'m1',at:[benches[1][0]+.5,benches[1][1]+.05],yaw:front,rest:'benchTalk',tells:true}],{prio:1})
    if(!few)put('stroll',[-20,7],[{who:'m2',walk:round([{at:[-51,8]},{to:[-1,8]},{to:[1.4,18],speed:.9},{stay:9,rest:'phone'},{to:[1,9]},{to:[51,8.2]},{stay:18},{to:[-51,8]},{stay:16}])}])
  }
  if(m>=330&&m<420)put('early',[0,7],[{who:'big',walk:round([{at:[-46,7.7]},{to:[46,7.7],speed:1.45,gait:'hurry'},{to:[46,8.7],speed:1.45,gait:'hurry'},{to:[-46,8.7],speed:1.45,gait:'hurry'}])},...few?[]:[{who:'elder',at:[-8,24],yaw:front,rest:'stretch'}]])
  if(within(m,[1320,330]))put('watch',[0,8],[{who:'big',dye:0x5a6d8a,walk:beat([[1.4,7.4],[30,7.7],[46,8],[30,8.5],[0,8.7],[-30,8.5],[-46,8],[-30,7.7]],[0,8,0,6,0,8,0])}],{prio:2})
  return out
}

const cache={key:'',list:[]}
// Groups of people, the same list for the same quarter of an hour.
export function cast(clock,quality){
  const few=quality==='Performance',day=dayOf(clock),m=clock.minute,start=bell(clock,day)
  const key=[clock.ordinal,floor(m/5),few,!!clock.rain,!!clock.eid,!!clock.ramadan,!!clock.boishakh,start].join()
  if(cache.key!==key){cache.key=key;cache.list=[...atMinar(clock,day,few),...atDoyel(clock,day,few),...atCurzon(clock,day,few)]}
  return cache.list
}
// How many people may be drawn at the three places together. The hosts of the
// sites and the two in the lecture theatre of Curzon Hall count as well.
export const most=quality=>quality==='Performance'?7:20
export const others=[['minar',3.1,18.5],['doyel',2.4,10.9],['curzon',2.6,39],['curzon',1.4,-41.3],['curzon',-6.1,-21.5]]

export const floorOf=(place,u,v)=>place==='minar'?minarGround(u,v):place==='bazar'?.13:place==='doyel'?(Math.hypot(u,v)>14.2?.13:.085):curzonGround(u,v)
const minarGround=(u,v)=>v>41?.13:v>34||abs(u)>27.2?.02:max(.02,minarFloor(u,v))
// The porch of Curzon Hall lies three steps up.
const curzonGround=(u,v)=>abs(u)<7&&v<4.98?.51*min(1,max(0,(4.98-v)/1.4)):.03

// The card of the city guide: one line about what is going on now, and where.
export function news(clock){
  const day=dayOf(clock),m=clock.minute,open=stallsOpen(clock,day),until='Until '+(day.friday?'22:00':'21:30')
  const say=(place,info,tag)=>({place,info,tag})
  if(day.martyrs)return say('minar','21 February. People queue barefoot at the Shaheed Minar and lay down flowers.',m<1290?'All day':'Now')
  if(day.painting)return say('minar','Students paint the ground of the Shaheed Minar for 21 February.',m<900?'From 15:00':m<1350?'Now':'Tomorrow')
  if(m>=1350||m<330)return say('minar','The stalls are covered. A guard walks round the Shaheed Minar with a torch.','Night')
  if(clock.rain&&open)return say('doyel','Rain. The potters at Doyel Chattar sell on under their plastic sheets.','Now')
  if(clock.rain)return say('curzon','Rain. Students wait under the porch of Curzon Hall.','Now')
  if(day.gowns&&m>=600&&m<1065)return say('curzon','Graduates in gowns take their pictures in front of Curzon Hall.',m<870?'From 14:30':'Now')
  if(m<465)return say('minar','Brooms on the steps of the Shaheed Minar, and hardly anybody else.','Morning')
  if(!open)return say('minar','Students sit on the steps of the Shaheed Minar and in the garden of Curzon Hall.','Now')
  if(m>=1005)return say('doyel','Coloured lamps and clay horses at Doyel Chattar, and the fountain is on.',until)
  return say('doyel','Clay, cane and plants on the pavement at Doyel Chattar, across from Curzon Hall.',until)
}
