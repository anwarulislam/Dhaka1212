// What the day is at Kala Bhaban, the Central Library, Charukala and Hakim
// Chattar, and who is out there. Only the clock goes in, so the same minute
// always gives the same people, however the player got there.
//
// Everybody here is invented. That a line stands before the library from seven
// on and that bags keep a place in it was in The Daily Star of 12 May 2016.
// The weeks of the exams, the hours of the stalls and of the classes are our
// reading of ordinary days. Sources: tmp/living-dhaka/notes/campus-west.md
import {examWeeks,publicHoliday} from './dhaka-calendar.js'
import {round} from './campus-south-walks.js'
import {pick} from './campus-south-day.js'
import {arts,artsFloor,charukala,charukalaFloor,drawing,hakim,library,onRing,ringOf} from './campus-west-plan.js'

const {PI,abs,floor,hypot,sin,cos}=Math
const front=PI,right=-PI/2,left=PI/2                    // looks to v, to u and away from u
export const places=['arts','library','charukala','hakim']
const DAY=86400000,within=(m,[a,b])=>a<b?m>=a&&m<b:m>=a||m<b

export function dayOf(clock){
  const d=new Date(clock.ordinal*DAY),m=d.getUTCMonth()+1,n=d.getUTCDate(),w=d.getUTCDay(),at=m*100+n
  const holiday=!!clock.eid||publicHoliday(clock)
  // The first of Boishakh is 14 April. Masks and birds begin three weeks before.
  const until=Math.round((Date.UTC(d.getUTCFullYear(),3,14)-clock.ordinal*DAY)/DAY)
  return {month:m,date:n,at,friday:w===5,holiday,classes:!holiday&&w!==5&&w!==6,
    exams:!holiday&&examWeeks(clock.ordinal),
    masks:until>=1&&until<=22?.15+.85*(22-until)/21:until===0||clock.boishakh?1:0,feast:until===0||!!clock.boishakh,ordinal:clock.ordinal}
}
export const hours={library:[480,1320],line:[405,535],counter:[450,1320],books:[600,1230],carrom:[900,1290],print:[600,1020],clay:[660,1050],guard:[1350,330],sweep:[330,450]}
// During Ramadan nobody sells or eats before the evening.
export const teaOpen=(clock,day=dayOf(clock))=>!clock.eid&&within(clock.minute,clock.ramadan?[(clock.sunset||1080)-75,1380]:[day.friday?540:hours.counter[0],hours.counter[1]])
export const fasting=clock=>!!clock.ramadan&&clock.minute>270&&clock.minute<(clock.sunset||1080)
export const libraryOpen=(clock,day=dayOf(clock))=>!clock.eid&&!day.holiday&&within(clock.minute,hours.library)
// Lessons start at five past and end at eight to, with an hour for lunch.
export const lesson=(clock,day=dayOf(clock))=>{const h=floor(clock.minute/60),r=clock.minute%60;return day.classes&&h>=9&&h<17&&h!==13&&r>=5&&r<52?h:null}
// A little before the hour the doors open.
export const bell=(clock,day=dayOf(clock))=>{
  const m=clock.minute,h=floor((m+8)/60)
  return day.classes&&h>=9&&h<=17&&h!==14&&m-(h*60-8)<30?h*60-8:null
}
export const playing=(clock,day=dayOf(clock))=>within(clock.minute,[1110,1310])&&!clock.rain&&!clock.eid&&!day.exams&&(day.friday||day.holiday||pick(clock.ordinal,3)%3>0)

const circle=(at,r,names,rests,turn=0,extra)=>names.map((who,i)=>({who,at:ringOf(at,r,turn+i*2*PI/names.length),look:at,rest:rests[i%rests.length],...extra}))
const beat=(points,rests)=>round([{at:points[0],hold:'torch'},...points.slice(1).flatMap((p,i)=>[{to:p,speed:.85,gait:'watch',rest:'idle'},...rests[i]?[{stay:rests[i],rest:'watching'}]:[]]),{to:points[0],speed:.85,gait:'watch'}])
// Sweeps strips of ground along u, up one and down the next.
function sweeper(rows,from,to){
  const steps=[{at:[from,rows[0]],hold:'broom'}]
  rows.forEach((v,i)=>{const a=i%2?to:from,b=i%2?from:to;if(i)steps.push({to:[a,v],speed:.45,gait:'sweepOn',rest:'sweep'});for(let k=1;k<=4;k++)steps.push({to:[a+(b-a)*k/4,v],speed:.45,gait:'sweepOn',rest:'sweep'},{stay:2.6,rest:'sweep',yaw:b>a?right:left})})
  return round([...steps,{to:[from,rows[0]],speed:.9}])
}
// Somebody on a round seat, looking out of the ring.
const onSeat=(ring,r,a,who,rest,extra)=>({who,at:ringOf(ring,r,a),yaw:a+PI,rest,...extra})
const strollers=(way,{speed=1.15,stay=9,rest='phone',gait='walk',hold}={})=>round([{at:way[0],hold},...way.slice(1).map(to=>({to,speed,gait})),{stay,rest},...way.slice(0,-1).reverse().map(to=>({to,speed,gait})),{stay:stay*1.6,rest}])

function atArts(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'arts-'+id,place:'arts',at,roles,...extra})
  const {banyan,rows,aisles,teacher}=arts,seat=(i,who,rest,extra)=>onSeat(banyan.at,banyan.r,banyan.seats[i],who,rest,extra)
  const hour=lesson(clock,day),out0=bell(clock,day)
  if(hour!==null){
    // Everybody faces the board on the west wall.
    const pupil=(row,aisle,side,who,rest,extra)=>({who,at:[rows[row]+.24,aisles[aisle]+side*.72],yaw:left,rest,y:.63,...extra}),n=pick(clock.ordinal*24+hour,1)%3
    const list=[pupil(1,0,-1,'f1','notes',{hold:'pencil'}),pupil(2,0,.9,'m1','hears'),pupil(1,1,.4,'f2','notes',{hold:'pencil'}),pupil(3,1,-.5,'m2','hears'),pupil(2,1,1,'m3','notes',{hold:'pencil'}),pupil(3,0,-.2,'f3','hears')]
    put('class',[18,-9.5],[{who:hour%2?'big':'aunt',name:'teacher',dye:hour%2?0x3c5a78:0x7a3350,walk:round([{at:teacher[0],hold:'chalk'},{stay:21,rest:'explain',yaw:right},{to:teacher[1],speed:.8},{stay:10.8,rest:'write',yaw:left},{to:teacher[0],speed:.8},{stay:13,rest:'explain',yaw:right}])},...list.slice(n>1&&!few?1:0,few?2:6)],{prio:2,reach:34})
  }
  if(out0!==null){
    const hold=i=>clock.rain?'brolly':['bagRed','bagBlue','bagGreen','bagBlue',null,'bagRed'][i],gait=clock.rain?'umbrella':undefined
    const inside=[[0,-11],[0,-4.6]],hall=[[0,4.9],[0,8.8]],go=(w,lag)=>round([{at:w[0],hold:lag.hold},...w.slice(1).map(p=>({to:p,speed:1.25+lag.v,gait}))])
    const east=[...inside,[8.5,-4.5],[20.36,-4.4],[20.36,-1.6],[20.36,8.6],[13.2,14.4],[8.7,18.6],[8.2,31],[4.4,52],[4.4,68]],west=[...inside,...hall,[-9,9],[-20.36,8.8],[-20.36,-1.6],[-20.36,-4.4],[-44,-4.4]],far=[[-45.8,-4.4],[-45.8,-1.4],[-45.8,8.6],[-16,10.6],[-8.6,20],[-4.4,44],[-8.6,50],[-8.6,69]]
    const shift=(w,d)=>w.map(([u,v])=>[u+d*.7,v>9?v+d:v+d*.35]),back=w=>[...w].reverse()
    const ways=few?[east,back(west)]:[east,back(west),east,far,west,back(far)]
    put('bell'+out0,[0,8],ways.map((w,i)=>({who:['f1','m1','f2','m2','m3','f3'][i],walk:go(shift(w,i%2?.5:-.45),{hold:hold(i),v:.05*(i%3)}),once:true,t0:out0*2+[1,3,3.4,2,8,9][i]})),{prio:2})
  }
  if(clock.rain){
    // The vault over the drive is the nearest roof.
    if(m>=480&&m<1260)put('shelter',[0,9],[{who:'f1',at:[-3.4,10.6],yaw:front,rest:'listen',tells:true},{who:'m1',at:[-4.35,10.4],look:[-3.4,10.7],rest:'talk',tells:true},...few?[]:[{who:'m2',at:[4.1,10.7],yaw:front,rest:'phone'},{who:'f2',at:[3.2,10.5],yaw:front,rest:'idle',hold:'bagRed'}]],{prio:1})
    return out
  }
  if(within(m,hours.sweep))put('sweep',[-18,9.8],[{who:'aunt',walk:sweeper([8.7,10.6],-30,-9)},...few?[]:[{who:'elder',walk:sweeper([8.7,10.6],9,30),phase:31}]],{prio:1})
  if(m>=420&&m<570||m>=960&&m<1035){
    const beds=[12.6,15,17.6,18.6].map(u=>[u,1.7]);put('gardener',beds[1],[{who:'elder',walk:round([{at:beds[0],hold:'can'},...[...beds.slice(1),...beds.slice(0,-1).reverse()].flatMap(p=>[{stay:8,rest:'water',yaw:0},{to:p,speed:.7,gait:'carryOn'}])])}],{prio:few?0:1})
  }
  if(m>=540&&m<1260&&(!clock.eid||m>960)){
    const talkers=[seat(0,'m1','benchTalk',{tells:true}),seat(1,'f1','bench',{tells:true}),seat(2,'m2',fasting(clock)?'bench':'sip',{tells:true,...!fasting(clock)&&{hold:'glass'}})]
    put('bottola',ringOf(banyan.at,banyan.r,banyan.seats[1]),few?talkers.slice(0,2):talkers,{prio:2})
    if(!few&&m>=600&&m<1110)put('reader',ringOf(banyan.at,banyan.r,banyan.seats[3]),[seat(3,'f2','seatReads',{hold:'open'})])
  }
  if(day.classes&&m>=510&&m<1050){
    put('notice',[4.4,-9.3],[{who:'f1',at:[4.55,-9.75],yaw:right,rest:'notice',tells:true},...few?[]:[{who:'m2',at:[4.45,-8.75],yaw:right,rest:'listen',tells:true}]],{prio:1})
    if(!few)put('corridor',[30.4,-4.2],[{who:'m1',at:[30,-3.75],look:[31,-4.2],rest:'talk',tells:true},{who:'f2',at:[31,-4.3],look:[30,-3.8],rest:'listen',tells:true,hold:'bagGreen'}])
    if(!few)put('west',[-27,-4.4],[{who:'f3',at:[-26.4,-3.7],yaw:front,rest:'phone'}])
  }
  if(m>=570&&m<1080&&!few)put('bench',[-11,21],[{who:'f3',at:[-11.05,20.55],yaw:right,y:.04,rest:'benchTalk',tells:true},{who:'m3',at:[-11.05,21.45],yaw:right,y:.04,rest:'bench',tells:true}])
  if(!day.classes&&m>=600&&m<1080)put('photo',[2,40],[{who:'aunt',at:[2.3,38.7],yaw:front,rest:'posed'},...few?[]:[{who:'f2',at:[3.2,38.6],yaw:front,rest:'posed'}],{who:'m1',at:[2.9,43],look:[2.6,38.6],rest:'snap'}],{prio:1})
  if(m>=780&&m<845&&!fasting(clock)&&!few)put('lunch',[21,17],circle([21,17.4],1,['m2','f1','m1'],['snack']))
  if(within(m,hours.guard))put('watch',[2,9],[{who:'big',dye:0x5a6d8a,walk:beat([[2,9],[20,9.4],[46,9.4],[20,10.4],[0,10.4],[-20,10.4],[-46,9.4],[-20,9]],[0,0,9,0,7,0,9,0])}],{prio:2})
  return out
}

function atLibrary(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'library-'+id,place:'library',at,roles,...extra})
  const {counter,line,steps,sit}=library,open=libraryOpen(clock,day),study=!day.holiday
  const stair=(i,who,rest,extra)=>({who,at:[steps[i],sit],yaw:front,rest,...extra})
  if(open){
    put('counter',[4.1,1.9],[{who:'elder',at:[counter.u+.95,counter.v],yaw:left,rest:'serve',name:'counter',dye:0x4d6350},...few||m<540?[]:[{who:'m2',at:[counter.u-.95,counter.v+.75],yaw:right,rest:'wants',tells:true}]],{prio:1})
    const table=(s,j,d,who,rest='studies')=>({who,at:[s*(8+j*9.6)+d,library.chairs],yaw:0,rest,y:.05,hold:rest==='studies'?'pencil':null})
    put('readers',[-6,-2],few?[table(-1,0,.5,'f1')]:[table(-1,0,.5,'f1'),table(-1,0,-.8,'m1','thinks'),table(1,0,-.4,'f2'),table(1,0,1.4,'m3','thinks'),table(-1,0,1.9,'m2'),table(1,0,-1.9,'f3'),...day.exams?[table(-1,1,0,'f3','thinks'),table(1,1,.6,'m2')]:[]],{reach:46})
  }
  if(study&&within(m,hours.line)&&!clock.rain){
    // From seven on they wait. At eight the door opens, and one after another
    // leaves a bag at the counter and disappears behind the shelves.
    const n=few?4:day.exams?10:8,step=1.08,l0=hypot(line[1][0]-line[0][0],line[1][1]-line[0][1])
    const slot=i=>{const d=i*step;if(d<l0)return [line[0][0]+(line[1][0]-line[0][0])*d/l0,line[0][1]+(line[1][1]-line[0][1])*d/l0];return [line[1][0]+d-l0,line[1][1]]}
    const every=6.5,rests=['listen','phone','listen','idle','phone','listen','idle','listen','phone','idle']
    const roles=Array.from({length:n},(_,i)=>{
      const steps=[{at:slot(i),hold:['bagBlue','bagRed','bagGreen'][i%3]},{stay:(hours.library[0]-hours.line[0])*2,rest:rests[i],look:i?slot(i-1):[0,3]}]
      for(let k=i-1;k>=0;k--)steps.push({to:slot(k),speed:.9},{stay:every-step/.9,rest:'idle',look:k?slot(k-1):[0,3]})
      steps.push({to:[.7,7.6]},{to:[.7,3]},{to:[2,1.6+i%2*.3]},{stay:3.2,rest:'wants',yaw:right},{to:[-.4,.72],hold:null},{to:[-4.2,.72]},{to:[-5.4,-.6]},{to:[-32.6,-.7]},{to:[-32.6,-10.4]})
      return {who:['f1','m1','f2','m2','m3','f3'][i%6],walk:round(steps),once:true,t0:hours.line[0]*2,tells:i<3}
    })
    put('line',[6,10.4],roles,{prio:3})
  }
  if(clock.rain){
    if(m>=480&&m<1260)put('shelter',[16,7.7],[{who:'f1',at:[15.4,7.75],yaw:front,rest:'listen',tells:true},{who:'m1',at:[16.35,7.95],look:[15.4,8],rest:'talk',tells:true},...few?[]:[{who:'m2',at:[19.6,7.8],yaw:front,rest:'phone'}]],{prio:1})
    return out
  }
  if(within(m,hours.sweep))put('sweep',[-14,12],[{who:'aunt',walk:sweeper([11.9,13.9],-28,-8)}],{prio:1})
  if(m>=570&&m<1110){
    put('steps',[6,sit],[stair(0,'f2','step',{tells:true}),stair(1,'m2','step',{tells:true})],{prio:1})
    if(!few)put('reader',[9.4,sit],[stair(3,'m3','stepReads',{hold:'open'})])
    if(!few&&study)put('bench',[-9,11],[{who:'m1',at:[-9.45,11.03],yaw:front,y:.04,rest:fasting(clock)?'bench':'sip',hold:fasting(clock)?null:'glass',tells:true},{who:'f3',at:[-8.5,11.03],yaw:front,y:.04,rest:'benchTalk',tells:true}])
    if(!few&&open)put('come',[0,24],[{who:'f1',walk:strollers([[-5,45],[-4.6,24],[-.6,14],[.7,9.4],[.6,3.7]],{rest:'listen',stay:7,hold:'bagRed'})}])
  }
  // A week before an exam nobody goes to bed at eleven.
  if(day.exams&&within(m,[1230,60])){
    put('night',[7,sit],[stair(0,'f1','stepReads',{hold:'open',tells:true}),stair(1,'m1','stepSip',{hold:'glass',tells:true}),...few?[]:[stair(2,'f2','stepSip',{hold:'glass',tells:true})]],{prio:3})
    if(!few)put('late',[10,10.6],[stair(4,'m2','stepReads',{hold:'open'}),{who:'m3',at:[12.4,10.9],look:[13.3,11.3],rest:'tea',tells:true},{who:'f3',at:[13.35,11.3],look:[12.4,10.9],rest:'listen',hold:'bagGreen',tells:true}],{prio:2})
  }else if(m>=1110&&m<1290)put('evening',[7,sit],[stair(0,'m2','step',{tells:true}),stair(1,'f2','step',{tells:true})],{prio:1})
  if(within(m,[1290,390]))put('watch',[-6,12],[{who:'big',dye:0x5a6d8a,walk:beat([[-2.6,12.2],[-16,12.2],[-33,11.9],[-16,13.6],[0,14.4],[18,13.6],[33,12.4],[17,12.6]],[0,0,8,0,6,0,8,0])}],{prio:2})
  return out
}

function atCharukala(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'charukala-'+id,place:'charukala',at,roles,...extra})
  const {pond,press,clay,tables,pavilion}=charukala,busy=!clock.eid&&!day.feast
  const mask=day.masks>0&&!day.feast,floorPair=[-5.6,9.6]
  if(mask&&within(m,[600,day.masks>.7?1410:1290])){
    // Two long tables of paint under the pavilion, and a bird of bamboo.
    const [[a,b],[c,d]]=tables,at=(u,v,look,who,rest='dabs',extra)=>({who,at:[u,v],look,rest,hold:'brush',tells:true,...extra})
    put('masks',[a,b],[at(a-.55,b+.98,[a-.55,b],'f1'),at(a+.5,b-.98,[a+.5,b],'m1'),...few?[]:[at(a+.6,b+1,[a+.6,b],'f2')]],{prio:3})
    if(!few)put('paint',[c,d],[at(c-.5,d-.98,[c-.5,d],'m2'),at(c+.7,d+.98,[c+.7,d],'f3'),{who:'m3',at:[c+1.75,d+.2],look:[c,d],rest:'talk',tells:true}],{prio:2})
    if(!few)put('bird',[charukala.bird[0]-2.2,charukala.bird[1]+1.7],[{who:'m1',at:[charukala.bird[0]-1.3,charukala.bird[1]+1.75],look:charukala.bird,rest:'paints',hold:'brush'},{who:'f2',at:[charukala.bird[0]+.9,charukala.bird[1]+1.8],look:charukala.bird,rest:clock.rain?'umbrellaStand':'browse',hold:clock.rain?'brolly':null}].slice(0,clock.rain?0:2),{prio:1})
  }
  if(busy&&day.classes&&within(m,hours.print))put('press',[-2,press[1]],[{who:'m2',at:[-2.12,press[1]],yaw:right,rest:'rolls',name:'printer',tells:true},...few?[]:[{who:'f1',at:[2.1,press[1]-.1],yaw:left,rest:'dabs',tells:true}]],{prio:1,reach:44})
  if(busy&&within(m,hours.clay)&&!day.friday)put('clay',clay.wheel,[{who:'f2',at:[clay.wheel[0],clay.wheel[1]+.5],yaw:0,rest:'throws',tells:true},...few?[]:[{who:'elder',at:[clay.at[0]-1.7,clay.at[1]-.78],yaw:0,rest:'dust',tells:true}]],{prio:1})
  if(clock.rain){
    if(busy&&m>=540&&m<1140&&!mask)put('shelter',[-6,5.6],[...circle([-5.8,5.4],1.25,few?['f1','m1']:['f1','m1','f3'],['draws'],.4,{hold:['sketch','pencil'],tells:true})],{prio:1})
    return out
  }
  if(within(m,hours.sweep))put('sweep',[0,18],[{who:'aunt',walk:sweeper([5.2,6.2,9.4],-13,3)}],{prio:1})
  if(busy&&m>=540&&m<1050)put('draw',drawing[1],['f1','m1','f3'].slice(0,few?2:3).map((who,i)=>({who,at:drawing[i],look:pond.at,rest:'draws',hold:['sketch','pencil'],tells:true})),{prio:2})
  if(busy&&m>=600&&m<1050&&!mask){
    const stand=(u,v,yaw)=>[u+.9*sin(yaw),v+.9*cos(yaw)]
    put('easel',[-11.4,8.2],[{who:'m2',at:stand(-11.4,8.2,.3),look:[-11.4,8.2],rest:'paints',hold:'brush'}])
    if(!few)put('garden',[-20.6,8.6],[{who:'f2',at:stand(-20.6,8.6,.5),look:[-20.6,8.6],rest:'paints',hold:'brush'}])
  }
  if(!few&&day.classes&&m>=540&&m<1080){
    put('way',[1.1,20],[{who:'m3',walk:strollers([[-2.9,47],[-2.6,43.2],[-1.5,40.6],[-1.3,30],[-1.1,17],[1.2,2],[1.2,-13.4],[5.4,-14]],{hold:'bagBlue',rest:'listen',stay:12})}])
    put('terrace',[-6,14],[{who:'f3',at:[-6.2,14.35],yaw:front,y:pavilion.y,rest:'talk'},{who:'m1',at:[-5.2,14.4],look:[-6.2,14.9],y:pavilion.y,rest:'listen'}])
  }
  if(!few&&m>=570&&m<1110)put('bench',[-12,24.35],[{who:'m2',at:[-12.45,24.38],yaw:front,y:.05,rest:'bench',tells:true},{who:'f3',at:[-11.5,24.38],yaw:front,y:.05,rest:'benchTalk',tells:true}])
  if((!day.classes||day.feast)&&m>=600&&m<1110)put('photo',[-19,20],[{who:'aunt',at:[-6.6,41.2],yaw:front,rest:'posed'},...few?[]:[{who:'f1',at:[-5.7,41.1],yaw:front,rest:'posed'}],{who:'m1',at:[-6.1,44.6],look:[-6.2,41.2],rest:'snap'}],{prio:1})
  if(busy&&!mask&&m>=1080&&m<1290)put('lamps',floorPair,circle(floorPair,1.05,few?['f1','m1']:['m1','f1','m2','f2'],['tells','floor'],.3,{tells:true}),{prio:2})
  if(within(m,hours.guard))put('watch',[1.4,30],[{who:'big',dye:0x5a6d8a,walk:beat([[1.4,33],[1.2,18],[1.2,6],[-1.2,-10],[-1.2,6],[-1.2,18],[-1.4,33]],[0,0,8,8,0,0,14])}],{prio:2})
  return out
}

function atHakim(clock,day,few){
  const m=clock.minute,out=[],put=(id,at,roles,extra)=>out.push({id:'hakim-'+id,place:'hakim',at,roles,...extra})
  const {rings,r,counter,books,carrom,chess,adda,tables}=hakim,[u,v]=counter,open=teaOpen(clock,day),dry=fasting(clock)
  const seat=(i,a,who,rest,extra)=>onSeat(rings[i],r+.03,a,who,rest,{y:.01,...extra}),sunset=clock.sunset||1080
  if(open)put('tea',[u-1.2,v-1],[{who:'elder',at:[u-1.35,v-1.02],yaw:front,rest:'brew',hold:['mug','cup'],name:'tea'}],{prio:4})
  if(clock.rain){
    // As many as fit under the tarpaulin.
    if(open||m>=480&&m<1260)put('shelter',[u-2,v+1.4],[{who:'f1',at:[u-2.75,v+2.1],yaw:front,rest:'listen',tells:true},{who:'m1',at:[u-1.85,v+1.7],look:[u-2.75,v+2.2],rest:dry?'talk':'teaTalk',tells:true},...few?[]:[{who:'m2',at:[u+2.1,v+1.5],yaw:front,rest:'phone'},{who:'f2',at:[u+2.95,v+2.1],yaw:front,rest:dry?'idle':'tea'}]],{prio:2})
    return out
  }
  if(within(m,hours.sweep))put('sweep',[0,-4],[{who:'aunt',walk:sweeper([-2.9,-1.4,.2],-7,7)}],{prio:1})
  if(clock.ramadan&&within(m,[sunset-40,sunset+45])){
    // Circles on a cloth. Nobody touches the plate before the call.
    const eats=m>=sunset+2,rest=eats?['snack','snack']:['floor','floor']
    put('iftar',[-4.4,.3],circle([-4.3,.2],1.1,few?['m1','f1','m2']:['m1','f1','m2','f2'],rest,.2,{tells:true}),{prio:3})
    if(!few)put('iftar2',[4.4,.3],circle([4.3,.2],1.1,['f3','m3','f1','m1'],rest,.7,{}),{prio:2})
    return out
  }
  if(open){
    put('counter',[u-1.9,v+1.1],[{who:'m1',at:[u-1.95,v+1.15],yaw:0,rest:'teaTalk',tells:true},...few?[]:[{who:'f1',at:[u-2.95,v+1.35],look:[u-1.9,v+1.1],rest:'listen',tells:true}]],{prio:1})
    if(!few&&m>=600){const [a,b]=tables[0];put('table',[a,b],[{who:'m2',at:[a-.42,b+.66],yaw:0,y:-.01,rest:'sip',hold:'glass',tells:true},{who:'f2',at:[a+.45,b+.66],yaw:0,y:-.01,rest:'benchTalk',tells:true}])}
    if(!few&&within(m,[765,855])&&!dry){const [a,b]=tables[1];put('lunch',[a,b],[{who:'f3',at:[a-.42,b+.66],yaw:0,y:-.01,rest:'bench'},{who:'m3',at:[a+.45,b-.66],yaw:front,y:-.01,rest:'sip',hold:'glass'},{who:'m1',at:[u+1.9,v+1.2],yaw:0,rest:'wants'}],{prio:1})}
  }
  if(!clock.eid&&within(m,hours.books)){
    put('books',[books[0]-3,books[1]-.6],[{who:'elder',at:[books[0]-3,books[1]-.62],yaw:front,y:.02,rest:'seller',name:'books',dye:0x6d5a3a}],{prio:few?0:2})
    if(!few)put('mat',[books[0],books[1]+3],[{who:'f1',at:[books[0]-.7,books[1]+3.1],yaw:0,rest:'digs',tells:true},{who:'m3',at:[books[0]+.75,books[1]+3.2],look:[books[0]-.3,books[1]+2],rest:'listen',hold:'book',tells:true}],{prio:1})
  }
  if(!clock.eid&&(within(m,hours.carrom)||day.classes&&within(m,[750,840]))){
    const [a,b]=carrom
    put('carrom',carrom,[{who:'m1',at:[a+.02,b+.86],yaw:0,rest:'carrom',tells:true},{who:'m2',at:[a-.02,b-.86],yaw:front,rest:'carrom',tells:true}],{prio:1})
    if(!few)put('waiting',[a-2.1,b+.4],[{who:'f2',at:[a-2.1,b+.05],yaw:right,y:-.01,rest:'bench'},{who:'m3',at:[a+2.1,b-.1],yaw:left,y:-.01,rest:'claps'}])
  }
  if(!clock.eid&&!few&&within(m,[840,1200]))put('chess',onRing(rings[1],chess),[seat(1,chess-.165,'m3','chessL'),seat(1,chess+.165,'m2','chessR')],{prio:0})
  if(playing(clock,day)){
    const [a,b,c]=adda
    put('guitar',onRing(rings[0],b),[seat(0,b,'m2','strum',{hold:'guitar',name:'guitar'}),seat(0,a,'f1','claps'),...few?[]:[seat(0,c,'f2','claps'),seat(0,-.86,'m1','bench'),{who:'f3',at:ringOf(rings[0],r+2.6,.35),look:onRing(rings[0],b),rest:'floor'},{who:'m3',at:ringOf(rings[0],r+2.9,.62),look:onRing(rings[0],b),rest:'floor'}]],{prio:3})
  }else if(!clock.eid&&m>=570&&m<1320){
    const [a,b,c]=adda;put('adda',onRing(rings[0],b),[seat(0,a,'m2','benchTalk',{tells:true}),seat(0,b,'f1','bench',{tells:true}),...few?[]:[seat(0,c,'m1',dry||!open?'bench':'sip',{tells:true,...!dry&&open&&{hold:'glass'}})]],{prio:3})
  }
  if(within(m,hours.guard)&&!few)put('watch',[0,2],[{who:'big',dye:0x5a6d8a,walk:beat([[0,-3],[0,9],[16,12.6],[0,13.2],[-16,12.6],[0,10]],[0,0,9,0,9,0])}],{prio:1})
  return out
}

const cache={key:'',list:[]}
// Groups of people, the same list for the same few minutes.
export function cast(clock,quality){
  const few=quality==='Performance',day=dayOf(clock)
  const key=[clock.ordinal,floor(clock.minute/3),few,!!clock.rain,!!clock.eid,!!clock.ramadan,!!clock.boishakh,bell(clock,day),lesson(clock,day),libraryOpen(clock,day),teaOpen(clock,day),clock.sunset].join()
  if(cache.key!==key){cache.key=key;cache.list=[...atArts(clock,day,few),...atLibrary(clock,day,few),...atCharukala(clock,day,few),...atHakim(clock,day,few)]}
  return cache.list
}
// How many people may be drawn at the four places together. The host whom the
// landmark puts at each of them counts as well.
export const most=quality=>quality==='Performance'?7:20
export const others=[['arts',-6.5,54],['library',2.5,31],['charukala',2.7,41],['hakim',2.4,15]]

export const floorOf=(place,u,v)=>place==='arts'?artsFloor(u,v):place==='charukala'?charukalaFloor(u,v):place==='library'?(v>5.4&&v<9.1&&abs(u)<2.6?.05:.03):.02

// The card of the city guide: one line about what is going on now, and where.
export function news(clock){
  const day=dayOf(clock),m=clock.minute,say=(place,info,tag)=>({place,info,tag}),open=teaOpen(clock,day)
  if(day.feast&&m>=330&&m<1200)return say('charukala','Pohela Boishakh. The masks from the tables at Charukala are out in the street.','Today')
  if(day.masks&&m>=600&&m<1410)return say('charukala','Students paint masks and paper birds at Charukala for the first of Boishakh.',m<1290?'Until 21:30':'Late')
  if(day.exams&&(m>=1230||m<60))return say('library','Exam weeks. Students read and drink tea on the steps of the Central Library.','Until 1:00')
  if(!day.holiday&&m>=hours.line[0]&&m<540)return say('library','A line of students and bags waits for the Central Library to open.',m<480?'Opens 8:00':'Now')
  if(clock.ramadan&&m>=(clock.sunset||1080)-40&&m<(clock.sunset||1080)+45)return say('hakim','Students break the fast together on the ground of Hakim Chattar.','Iftar')
  if(m>=1350||m<330)return say('arts','A guard walks round Kala Bhaban with a torch. Everything else is dark.','Night')
  if(clock.rain)return open?say('hakim','Rain. Everybody at Hakim Chattar stands under one tarpaulin and drinks tea.','Now'):say('arts','Rain. Students wait under the vault of Kala Bhaban.','Now')
  if(m<hours.counter[0])return say('arts','Brooms and a watering can in front of Kala Bhaban.','Morning')
  if(playing(clock,day))return say('hakim','Somebody has brought a guitar to Hakim Chattar.','Until 21:50')
  if(lesson(clock,day)!==null&&m<900)return say('arts','A lesson at Kala Bhaban. The door is open and there is a seat by the window.','Now')
  if(m>=900&&m<hours.carrom[1]&&!clock.eid)return say('hakim','Old books, tea and a game of carrom beneath the trees of Hakim Chattar.','Until 21:30')
  if(day.classes&&m<1050)return say('charukala','Students draw in the garden of Charukala, and the print workshop is open.','Until 17:00')
  return say('arts','Students sit under the banyan of Bottola at Kala Bhaban.','Now')
}
