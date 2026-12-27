// The walks of living-walk.mjs. Each one runs inside the page, so it may only
// use its argument and what the page has: g (the game), step (one frame) and
// picture (a screenshot).

// TSC: the board, a plate of ফুচকা, tea, the grass, a handbill, then through
// the arcade into the hall, a seat, three views, and out again.
const visit=async({check,pass,press,open,walkTo,along,reach,put,at,row,shut,prompt})=>{
  const plan=await import('/src/du-plan.js'),{circles,table}=await import('/src/tsc-lawn.js'),{cart,tong,hall,toPlot,rowZ}=plan
  const site=g.landmarks.byId.get('tsc'),W=([u,v])=>{const p=site.world([u,v]);return [p.x,p.z]},H=(x,z)=>W(toPlot(x,z))
  const away=([x,z])=>Math.hypot(g.pos.x-x,g.pos.z-z),front=(s,d)=>[s.u+Math.sin(s.yaw)*d,s.v+Math.cos(s.yaw)*d]
  at(16.6);g.cash=600;g.health=60
  await put(...W([1.2,30.6]),{yaw:site.yaw,seconds:16})
  check('The site is up and the player stands on it',site.active!==false&&g.type==='foot')

  // The board
  check('The board offers itself',await reach(W([5.6,31.6]),/programme board/),prompt())
  press('KeyE')
  const p=open(),rows=[...p?.querySelectorAll('[data-row]')||[]].map(b=>b.dataset.row)
  check('It lists what is on',rows.length>1,rows.join(' '))
  await picture('board');await shut()
  check('Escape from the board',!open())

  // A plate of ফুচকা: ordered once, paid once, eaten sitting down
  await along([W([4,33.6]),W([8.4,33.5])],{near:.6})
  check('The van takes orders',await reach(W([12.9,34.2]),/Order/),prompt())
  let cash=g.cash
  press('KeyE');await picture('van')
  await row('hot2');await row('sour0')
  check('The order goes in',await row('buy')&&!open())
  check('Nothing is paid yet',g.cash===cash)
  const served=await pass(110,()=>g.cash<cash)
  check('The plate comes and costs money once',served&&cash-g.cash>0&&cash-g.cash<200,'৳'+(cash-g.cash))
  cash=g.cash
  check('A stool is free for it',await reach(W([9.2,36]),/Sit down and eat/),prompt())
  press('KeyE');check('Sitting with the others',g.seat?.adda==='food')
  await pass(3);await picture('eating')
  const eaten=await pass(60,()=>{if(g.tsc.adda.people.plate)g.health=50;return !g.tsc.adda.people.plate})
  check('The plate gets eaten',eaten&&g.health>=60,'health 50 to '+g.health.toFixed(0))
  check('and is not paid again',g.cash===cash)
  press('KeyE');check('Standing again',!g.seat)

  // Tea
  await along([W([8.4,33.6]),W([1,33.8]),W([-6.6,33.9])],{near:.8})
  check('Tea is on offer',await reach(W(front(tong,1.5)),/Sit down for tea/),prompt())
  press('KeyE');check('A stool in the circle',g.seat?.adda==='tea'&&g.cash<cash,'৳'+(cash-g.cash));cash=g.cash
  await pass(6);await picture('tea')
  press('KeyW');check('Walking ends the tea',!g.seat);await pass(.5)

  // The grass and the handbills
  await along([W([-5.2,33.7]),W([.6,33]),W([-1.6,27.6])],{near:.8})
  check('Handbills lie on the table',await reach(W([table.u+1.25,table.v]),/handbill/),prompt())
  press('KeyE');check('One to read',!!open());await picture('handbill');await shut()
  const ring=circles[0]
  if(check('Friends make room on the grass',await reach(W([ring.at[0]+1.9,ring.at[1]]),/on the grass/),prompt())){
    press('KeyE');check('Sitting on the grass',g.seat?.adda==='lawn');await pass(7);await picture('grass');press('KeyE')
  }

  // Through the arcade into the hall
  const lost=await along([[.8,33],[.8,14],[3.1,6.5],[3.1,-6.5],[1.9,-16.6],[-2.3,-18.9],[-2.4,-31],[0,-33.5],[7,-33.5]].map(W),{near:.8,limit:50})
  check('A way from the gate to the foyer',!lost,lost?.map(Math.round).join())
  check('The foyer',g.tsc.zone==='foyer',g.tsc.zone);await picture('foyer')
  await walkTo(...H(0,11.8),{near:.5})
  check('Inside the hall',g.tsc.zone==='hall',g.tsc.zone)
  await pass(8)
  check('Somebody sits there',g.tsc.house>5,g.tsc.house+' people')
  let found=''
  for(let r=11;r>1&&!found;r--){
    await walkTo(...H(0,rowZ(r)-.44),{near:.3,limit:12})
    for(const side of [1,-1]){
      g.yaw=g.camYaw=site.yaw+hall.yaw+side*Math.PI/2;step(1/60)
      if(/Sit down/.test(prompt())){found=prompt();break}
    }
  }
  check('A free seat by the aisle',!!found,found)
  press('KeyE');check('Seated',!!g.tsc.seat&&g.seat===g.tsc.seat,g.tsc.seat?.hall.label)
  await pass(4);await picture('seat')
  press('KeyC');await pass(1);await picture('speaker')
  press('KeyC');await pass(1);await picture('room');press('KeyC')
  const now=g.tsc.now?.slot
  check('Something is on',!!now,now?.item.en)
  press('KeyW');await pass(.6)
  check('Up from the seat',!g.seat&&g.tsc.zone==='hall')
  const [,gap]=plan.toHall(...site.local(g.pos.x,g.pos.z))
  check('and out of the row to the aisle and the door',!await along([H(0,gap),H(0,11)],{near:.45,limit:20}),away(H(0,11)).toFixed(1)+' m short')

  // Out through the front doors, and the programme goes on without us
  const out=await along([H(0,15.6),W([0,-33.5]),W([-2.4,-31]),W([-2.3,-19])],{near:.9,limit:20})
  check('Back outside',!out&&!['hall','foyer','stage'].includes(g.tsc.zone),g.tsc.zone)
  await pass(3)
  check('No page left open and no seat kept',!open()&&!g.seat)
  check('Nothing else was charged',g.cash===cash,'৳'+g.cash)
}

// Waiting at the board for a talk, a seat in it, and the game closed with
// somebody still speaking.
const evening=async({check,pass,press,open,walkTo,reach,put,at,row,alerts,prompt})=>{
  const plan=await import('/src/du-plan.js'),{hall,toPlot,rowZ}=plan,{isAct}=await import('/src/programme-clock.js')
  const site=g.landmarks.byId.get('tsc'),W=([u,v])=>{const p=site.world([u,v]);return [p.x,p.z]},H=(x,z)=>W(toPlot(x,z))
  at(17.5);await put(...W([5.6,30.4]),{yaw:site.yaw,seconds:14})
  check('The board again',await reach(W([5.6,31.6]),/programme board/),prompt())
  press('KeyE')
  const wait=[...open()?.querySelectorAll('[data-row^="wait:"]')||[]].map(b=>b.dataset.row).find(id=>{const m=+id.slice(5)/4;return isAct(g.tsc.now.plan.find(p=>Math.abs(p.start-m)<.2)?.item||{kind:'night'})})
  const start=+(wait||'').slice(5)/4,item=g.tsc.now.plan.find(p=>Math.abs(p.start-start)<.2)?.item
  if(!check('A talk to wait for',!!item,item?.en))return
  check('Waiting takes the clock close to it',await row(wait)&&!open()&&start-g.clock.minute>0&&start-g.clock.minute<17,(start-g.clock.minute).toFixed(1)+' minutes left · '+alerts.at(-1))
  await reach(W([5.6,31.6]),/programme board/);press('KeyE')
  check('and the page leads to the hall',await row('enter')&&!open(),g.tsc.zone);await pass(2)
  check('Inside',['hall','foyer'].includes(g.tsc.zone),g.tsc.zone)
  await walkTo(...H(0,11.4),{near:.5})
  check('It begins on time',await pass(40,()=>g.tsc.now?.slot?.item.id===item.id),g.tsc.now?.slot?.item.en+' at '+g.clock.stamp)
  let found=''
  for(let row=12;row>2&&!found;row--){
    await walkTo(...H(0,rowZ(row)-.44),{near:.3,limit:12})
    for(const side of [1,-1]){g.yaw=g.camYaw=site.yaw+hall.yaw+side*Math.PI/2;step(1/60);if(/Sit down/.test(prompt())){found=prompt();break}}
  }
  press('KeyE');check('A seat during the talk',!!g.tsc.seat,found)
  const words=new Set()
  await pass(25,()=>{const c=document.querySelector('.living-cue:not([hidden])');if(c)words.add(c.textContent);return false})
  check('The words can be read',words.size>2,[...words][1]?.slice(0,90))
  g.settings.mute=true;await pass(3);check('Muted, they go on',!!g.tsc.now.slot);g.settings.mute=false
  g.settings.subtitle='বাংলা';await pass(2);await picture('bangla');g.settings.subtitle='English'
  g.saveWallet();sessionStorage.setItem('tsc',JSON.stringify([item.id,g.tsc.now.t,g.clock.ordinal,g.clock.minute]))
}
const again=async({check,pass,press,along,put,at,alerts,prompt})=>{
  const plan=await import('/src/du-plan.js'),{toPlot,hall}=plan,[id,t,ordinal,minute]=JSON.parse(sessionStorage.getItem('tsc'))
  const site=g.landmarks.byId.get('tsc'),W=([u,v])=>{const p=site.world([u,v]);return [p.x,p.z]},H=(x,z)=>W(toPlot(x,z))
  await pass(.5)
  // The page needs a while to load, and the clock runs from the first picture.
  // The saved time is a whole minute, so it may begin a little earlier.
  check('The clock goes on where the game was closed',g.clock.ordinal===ordinal&&g.clock.minute-minute<12&&g.clock.minute>=minute-1,g.clock.stamp)
  await put(...H(0,11),{yaw:site.yaw+hall.yaw,seconds:8})
  const now=g.tsc.now
  check('The same talk, further on',now?.slot?.item.id===id&&Math.abs(now.t-t-(g.clock.minute-minute)*2)<1,now?.slot?.item.en+' '+t.toFixed(0)+' s → '+now?.t.toFixed(0)+' s')
  check('People are in their seats',g.tsc.house>5,g.tsc.house+' people')
  // The stage while it is being set
  const gap=now.plan.find(p=>p.item.kind==='changeover'&&p.start>g.clock.minute+2)
  at((gap.start+3)/60);await pass(3)
  const lost=await along([[0,-7.7],[8.55,-7.2],[8.55,-10.6],[5.6,-11.7],[.7,-11.4]].map(([x,z])=>H(x,z)),{near:.5,limit:20})
  check('Up the side steps to the stage',!lost&&g.tsc.zone==='stage'&&g.pos.y>.95,g.tsc.zone+' '+g.pos.y.toFixed(2)+' m')
  if(check('The microphone is free',/microphone/.test(prompt()),prompt())){press('KeyE');check('Hello, one, two',/মাইক টেস্ট/.test(alerts.at(-1)),alerts.at(-1));await pass(3);await picture('mic')}
  check('Down again',!await along([[5.6,-11.7],[8.55,-10.6],[8.55,-7.2],[0,-7.7],[0,11]].map(([x,z])=>H(x,z)),{near:.5,limit:25})&&g.pos.y<.1,g.tsc.zone)
}
export const tsc=[visit,evening,again]

// Bijoy Sarani: the desk in the police box, a turn given by hand, the
// footbridge up and down, a zebra on red, a stop line run twice, and night.
export async function bijoy({check,pass,press,open,walkTo,reach,put,at,row,alerts,prompt}){
  const plan=await import('/src/bijoy-plan.js'),{bridge}=await import('/src/bijoy-street.js')
  const s=g.bijoySarani,{signal}=s,{arms,boxes,order}=plan
  const spot=(b,d)=>[b.x+Math.sin(b.yaw)*d,b.z+Math.cos(b.yaw)*d]
  at(11);g.cash=1000
  const box=boxes.find(b=>b.id==='control')
  await put(...spot(box,3.4),{y:.13,seconds:14})
  check('The crossing is built',s.shown)
  check('Its lights run by themselves at eleven',signal.mode==='auto',signal.mode)
  check('Walkers are about',(s.people?.seen?.length||0)>5,(s.people?.seen?.length||0)+'')
  check('The desk offers itself',await reach(spot(box,1.8),/Signal desk/),prompt())
  press('KeyE');check('and opens',!!open());await picture('desk')
  const want=signal.arm==='s'?'n':'s'
  check('A side gets the next turn',await row(want)&&!open(),alerts.at(-1))
  const t0=g.time,green=await pass(30,()=>signal.lights[want]==='green')
  check('and its green comes soon',green,(g.time-t0).toFixed(1)+' s')
  check('No other side has one',order.every(id=>id===want||signal.lights[id]==='red'))
  await picture('turn')

  // Up, across and down
  const x=bridge.from+bridge.stair/2,far=bridge.to-bridge.stair/2,foot=bridge.z+bridge.w/2+bridge.run
  await put(x,foot+1.4,{y:.13,seconds:3})
  check('Up the stairs',await walkTo(x,bridge.z+.2,{near:.4,limit:30})&&Math.abs(g.pos.y-bridge.deck)<.05,'at '+g.pos.y.toFixed(2)+' m')
  await picture('bridge')
  check('Across the road',await walkTo(far,bridge.z,{near:.4,limit:40})&&Math.abs(g.pos.y-bridge.deck)<.05,'at '+g.pos.y.toFixed(2)+' m')
  check('Down again',await walkTo(far,foot+1,{near:.6,limit:30})&&g.pos.y<.3,'at '+g.pos.y.toFixed(2)+' m')

  // On foot over the northern zebra while that side has red
  const [from,to]=arms.n.entry
  await put(from[0],from[1],{y:.13,seconds:4});g.health=100;g.immunity=0
  await pass(90,()=>signal.lights.n==='red'&&signal.until('n')>12)
  const over=await walkTo(...to,{near:.6,limit:16})
  check('Over the zebra on red',over&&g.health===100,'health '+g.health)

  // The stop line in a car: a warning first, then a fine
  const line=arms.s,[u,v]=line.dir,mid=[0,1].map(i=>(line.stop[0][i]+line.stop[1][i])/2),yaw=Math.atan2(-u,-v)
  await put(mid[0]-u*30,mid[1]-v*30,{yaw,seconds:2})
  g.collectRide('sedan',0x2a597d,{x:mid[0]-u*30,z:mid[1]-v*30,yaw})
  const cash=g.cash,said=alerts.length
  const run=async()=>{
    g.pos.set(mid[0]-u*14,0,mid[1]-v*14);g.yaw=g.camYaw=yaw;g.speed=0;step(1/60)
    await pass(150,()=>signal.lights.s==='red'&&signal.until('s')>8)
    g.pos.set(mid[0]-u*14,0,mid[1]-v*14);g.yaw=g.camYaw=yaw
    // Those who obey stand at the line. Without them there is a gap to run it.
    for(const c of [...g.traffic.drivers])if(c.active&&Math.hypot(c.pos.x-mid[0],c.pos.z-mid[1])<26)g.traffic.discard(c)
    for(let i=0;i<100;i++){g.speed=9;step(1/60)}
    g.speed=0
  }
  if(check('In a car',g.type!=='foot',g.type)){
    await run();check('The first time is a warning',g.cash===cash&&alerts.slice(said).some(a=>/camera/i.test(a)),alerts.at(-1))
    await picture('line')
    // One photograph for one red light: the next one has to be a new red.
    await pass(150,()=>signal.lights.s!=='red')
    await run();check('The second time costs money once',cash-g.cash===200,'৳'+(cash-g.cash)+' · '+alerts.at(-1))
    g.responding=true;const before=g.cash;await run();g.responding=false
    check('An ambulance call is never fined',g.cash===before)
  }
  // Night
  // Somebody who has pressed a button keeps the lights by hand for a while.
  at(23.4);await pass(110,()=>signal.mode==='night');await pass(1)
  check('Amber blinks at night',order.every(id=>signal.lights[id]==='flash'),signal.mode)
  at(8.2);await pass(8)
  check('By hand in the rush',['hand','auto'].includes(signal.mode),signal.mode+' '+g.clock.label)
}

// The student march: found in the activity menu, a handbill at the gate, a
// place in the row, out of it again, a jump in time, then the game is closed
// and opened in the middle of it, a car comes too close, and it ends.
export const march=[async({check,pass,press,open,walkTo,at,shut,alerts,prompt})=>{
  const M=g.march,{state,road}=M,all=()=>road.walkers.list.filter(p=>p.visible),near=(p,x=g.pos.x,z=g.pos.z)=>Math.hypot(p.position.x-x,p.position.z-z)
  at(14.5);g.ledger.living.base=g.clock.ordinal-1;g.cash=500
  const card=()=>g.living.rows().find(r=>r.id==='march')
  check('The activity menu knows it',/15:00/.test(card()?.info||''),card()?.tag+' · '+card()?.info.slice(0,120))
  check('The card takes the player there',g.living.act('march')&&g.type==='foot',alerts.at(-1))
  await pass(14)
  check('They gather',state.phase==='gathering',state.phase+' '+g.clock.stamp)
  check('All thirty-six are there',all().length===36&&M.figures.people.filter(Boolean).length===36,all().length+' people, '+M.figures.people.filter(Boolean).length+' bodies')
  await picture('gathering')

  // Somebody hands out sheets
  const giver=road.walkers.list[17]
  let got=false
  for(let i=0;i<5&&!got;i++){await walkTo(giver.position.x,giver.position.z,{near:1.9,limit:14});got=/handbill/.test(prompt())}
  if(check('A handbill is offered',got,prompt())){
    press('KeyE');const p=open()
    check('It names the demand and the office',!!p&&p.textContent.includes(M.show.about.bn)&&p.textContent.includes(M.show.about.office[1]),M.show.about.en)
    check('and says that it is invented',/invented/i.test(p?.textContent||''));await picture('handbill');await shut()
  }

  // Off they go
  check('They set off',await pass(70,()=>state.phase==='walking'&&state.distance>12),state.phase+' '+state.distance.toFixed(0)+' m')
  let mate=null
  for(let i=0;i<12&&!mate;i++){
    const p=all().filter(p=>p.road&&p.role==='crowd').sort((a,b)=>near(a)-near(b))[0]
    if(p)await walkTo(p.position.x,p.position.z,{near:2.6,limit:3})
    if(/Walk along/.test(prompt()))mate=p
  }
  check('The player may walk along',!!mate,prompt())
  press('KeyE');check('E takes a place in the row',M.mate,alerts.at(-1))
  const from=[g.pos.x,g.pos.z],t0=g.time,captions=new Set(),cars=[]
  await pass(45,()=>{
    const c=document.querySelector('.living-cue:not([hidden])');if(c)captions.add(c.textContent)
    for(const d of g.traffic.drivers)if(d.active){
      const s=-Math.sin(d.yaw),k=-Math.cos(d.yaw),l=(d.body?.l||4.2)/2,w=(d.body?.w||1.8)/2
      for(const p of all()){const x=p.position.x-d.pos.x,z=p.position.z-d.pos.z,a=Math.abs(x*s+z*k)-l,b=Math.abs(x*k-z*s)-w;if(a<3&&b<3)cars.push(Math.max(a,b))}
    }
    return false
  })
  const gone=Math.hypot(g.pos.x-from[0],g.pos.z-from[1])
  check('at their pace',gone>45&&gone<80,gone.toFixed(0)+' m in '+(g.time-t0).toFixed(0)+' s')
  check('Call and answer can be read',captions.size>3,[...captions].slice(0,3).join(' | '))
  check('No car touches anybody',!cars.length||Math.min(...cars)>.15,cars.length?Math.min(...cars).toFixed(2)+' m at the closest':'none came near')
  await picture('along')
  press('KeyW');await pass(.4)
  check('One step of their own and they are out',!M.mate,alerts.at(-1))
  check('The walk is in the book',g.ledger.living.march.walked>30&&g.ledger.living.march.joined===1,JSON.stringify(g.ledger.living.march))

  // Twenty minutes later on the clock
  const was=state.distance;g.calendar.skip(g.time,(g.clock.minute+20)/60);g.clock=g.calendar.update(g,0);await pass(1)
  check('A jump in time moves them on',Math.abs(state.distance-was-20*2*1.55)<8,(state.distance-was).toFixed(0)+' m')
  check('and nobody is left behind',all().length===36&&all().every(p=>!p.road||p.u<=state.distance+6&&p.u>state.distance-45),all().length+'')
  g.saveWallet()
  sessionStorage.setItem('march',JSON.stringify([state.distance,g.clock.minute,g.ledger.living.march]))
},async({check,pass,press,put,at,alerts})=>{
  const M=g.march,{state,road,route}=M,all=()=>road.walkers.list.filter(p=>p.visible)
  const [distance,minute,book]=JSON.parse(sessionStorage.getItem('march'))
  await pass(1)
  check('The saved day goes on',Math.abs(g.clock.minute-minute)<3,g.clock.stamp)
  check('and the march with it',state.phase!=='none'&&Math.abs(state.distance-distance)<12,state.phase+' '+state.distance.toFixed(0)+' m, saved at '+distance.toFixed(0))
  check('The book is still there',g.ledger.living.march.walked===book.walked&&g.ledger.living.march.joined===book.joined)
  const found=g.living.act('march')
  await pass(12)
  const lead=road.walkers.list[2].position,far=Math.hypot(g.pos.x-lead.x,g.pos.z-lead.z)
  check('The card finds them on the way',found&&far<60,far.toFixed(0)+' m, '+alerts.at(-1))
  check('All of them',all().length===36&&M.figures.people.filter(Boolean).length===36,all().length+'')
  await picture('reload')

  // A car that drives at them
  const spot=route.at(state.distance+24,3.4,{}),yaw=Math.atan2(spot.dx,spot.dz)
  g.collectRide('sedan',0x2a597d,{x:spot.x,z:spot.z,yaw});g.health=100;g.immunity=0
  let least=9;g.input('KeyW',true)
  await pass(14,()=>{
    const s=-Math.sin(g.yaw),c=-Math.cos(g.yaw)
    for(const p of all()){const x=p.position.x-g.pos.x,z=p.position.z-g.pos.z;least=Math.min(least,Math.max(Math.abs(x*s+z*c)-g.body.l/2,Math.abs(x*c-z*s)-g.body.w/2))}
    return false
  })
  g.input('KeyW',false)
  check('It stops before them',least>.1,least.toFixed(2)+' m left')
  await picture('car');g.toFoot()

  // Evening
  at(19.9);await pass(3)
  check('They are gone in the evening',!all().length&&state.phase==='none',state.phase+' '+g.clock.stamp)
  check('and the lane is free',!road.walkers.list.some(p=>p.visible)&&!M.mate)
  const next=g.living.rows().find(r=>r.id==='march')
  check('The card names the next day',/Next:/.test(next?.info||''),next?.info.slice(0,90))
}]

// From a train to a bus: a line picked on the platform, out by its exit, along
// the pavement to the pole, a seat, and out again at a stop.
export async function change({check,pass,press,open,walkTo,put,at,row,shut,prompt,alerts}){
  const {metroStations}=await import('/src/metro-corridor.js'),{stationRooms,sideOf}=await import('/src/transit-platform.js'),{wayIn}=await import('/src/metro-plan.js')
  const T=g.transit,station=metroStations.find(s=>s.id==='karwan-bazar'),{plan}=stationRooms(station),phone=id=>{const b=document.querySelector('.alap [data-id="'+id+'"]');if(!b||b.disabled)return false;b.click();return true}
  at(15);g.cash=1000
  const from=metroStations.find(s=>s.id==='farmgate');await put(from.x+14,from.z,{y:.13,seconds:8})
  g.openActivities('transit');await row('metro-platform');await pass(2);g.openActivities('transit');await row('rail-karwan-bazar')
  check('One stop by train to Karwan Bazar',await pass(200,()=>{if(/Board/.test(prompt()))press('KeyE');return T.visit?.station.id==='karwan-bazar'&&!T.riding}),(T.visit?.station.id||'street')+' '+prompt())
  g.openActivities('transit')
  const first=open()?.querySelector('[data-out]')?.dataset.out
  check('The first thing on the sheet is how to go on',/^change-/.test(first||''),first)
  await picture('sheet');await row('change-0');if(open())await shut()
  const to=T.visit?.change
  check('A bus with its exit and its way',!!to&&alerts.some(a=>/Exit|পথ/.test(a)),to&&to.run.board.name+' to '+to.run.board.to+' · '+Math.round(to.metres)+' m')
  const zone=T.visit.zone,back=wayIn(plan,to.gate,T.visit.side).reverse()
  let out=true;for(const p of [...back,to.gate.at(-.3,-2.1)])if(!await walkTo(p.x,p.z,{near:.3,limit:16})){out=false;break}
  check('Down from the '+zone+' and out by that exit',out&&!T.active&&g.pos.y<.3,(T.visit?.zone||'street')+' '+g.pos.y.toFixed(2)+' m')
  check('The stop is pinned on the map',Math.hypot(g.waypoint?.x-to.pole.x,g.waypoint?.z-to.pole.z)<.1,g.waypoint?.name)
  // Along the way the game itself draws on the ground.
  g.pathTime=0;await pass(1.5)
  const way=[...g.path||g.route||[]].slice(1),t0=g.time
  for(const p of way){if(Math.hypot(p.x-to.pole.x,p.z-to.pole.z)<3)break;await walkTo(p.x,p.z,{near:2.4,limit:60})}
  check('To the pole on foot',await walkTo(to.pole.x+Math.sin(to.pole.yaw)*1.2,to.pole.z+Math.cos(to.pole.yaw)*1.2,{near:2.2,limit:120}),(g.time-t0).toFixed(0)+' s, '+Math.round(to.metres)+' m')
  await pass(1);check('The pin has done its work',!g.waypoint?.change)
  check('The stop offers a bus',/Board a bus/.test(prompt()),prompt());await picture('stop')
  press('KeyE');await pass(.2)
  const i=to.pole.calls.findIndex(c=>c.run===to.run);check('The phone lists the line',phone('board:'+i),document.querySelector('.alap')?.textContent.slice(0,120))
  const seat=[...document.querySelectorAll('.alap [data-id^="passenger:"]')].find(b=>!b.disabled)?.dataset.id;await picture('phone')
  const cash=g.cash;check('A ticket for one stop',!!seat&&phone(seat)&&g.cash<cash,'৳'+(cash-g.cash))
  await pass(6);check('On the bus',g.type==='bus'&&!!g.alap.objective,(g.alap.objective||[]).join(' · '));await picture('bus')
  press('KeyE');await pass(1);check('E gets off',!/Passenger/.test((g.alap.objective||[]).join()))
}

// MRT Line 6: up from the pavement at the university, a gate that stays shut
// without a ticket, a ticket, the platform, a train to Shahbag, out on the far
// side of the avenue, then the lift, the other platform and a long ride that is
// cut short. At night the station waits for its first train.
export async function metro({check,pass,press,open,walkTo,put,at,row,shut,prompt}){
  const {metroStations}=await import('/src/metro-corridor.js'),{stationRooms,sideOf}=await import('/src/transit-platform.js')
  const {wayIn}=await import('/src/metro-plan.js'),{ticketFare}=await import('/src/metro-fares.js')
  const T=g.transit,by=id=>metroStations.find(s=>s.id===id),from=by('dhaka-university'),to=by('shahbag'),sign=Math.sign(to.index-from.index)
  const {plan}=stationRooms(from),gate=plan.gates[1]||plan.gates[0],way=wayIn(plan,gate,sideOf(from,sign)),line=way.findIndex(p=>p.zone==='paid')
  const go=async(points,o={near:.3,limit:14})=>{for(const p of points)if(!await walkTo(p.x,p.z,o))return false;return true}
  at(16);g.cash=1000
  const start=gate.at(-.3,-1.3)
  await put(start.x,start.z,{y:.13,seconds:14})
  check('A ticket can be bought at the entrance',/Dhaka University.*ticket/.test(prompt()),prompt())
  await picture('entrance')
  check('Up the stairs and over the bridge',await go(way.slice(1,line)),(T.visit?.zone||'outside')+' '+g.pos.y.toFixed(1)+' m')
  check('In the ticket hall',T.visit?.zone==='hall free'&&Math.abs(g.pos.y-plan.floor)<.05,T.visit?.zone)
  await picture('hall')
  check('The gate stays shut without a ticket',!await go([way[line]],{near:.3,limit:4})&&!T.visit.paid,T.visit.zone)
  const till=[6.6,-6.6].map(p=>plan.hub.world(p,plan.line+3.6)).sort((a,b)=>Math.hypot(a.x-g.pos.x,a.z-g.pos.z)-Math.hypot(b.x-g.pos.x,b.z-g.pos.z))[0]
  await go([way[line-2],till])
  check('A machine sells tickets',/ticket/i.test(prompt()),prompt())
  press('KeyE');check('Fifteen places to go to',open()?.querySelectorAll('[data-out^="rail-"]').length===15,open()?.querySelectorAll('[data-out^="rail-"]').length+'')
  await picture('tickets')
  const fare=ticketFare(from,to)
  check('One to Shahbag',await row('rail-shahbag')&&!open()&&g.cash===1000-fare,'৳'+(1000-g.cash))
  check('Through the gate and up to the platform',await go(way.slice(line-2))&&T.visit.zone==='platform',T.visit?.zone+' '+g.pos.y.toFixed(1)+' m')
  await picture('platform')
  const side=T.visit.side,stand=plan.hub.world(side*5.6,side*(-.5*18.74+1.947))
  await go([stand])
  const t0=g.time
  check('A train comes',await pass(80,()=>/Board/.test(prompt())),(g.time-t0).toFixed(0)+' s · '+prompt())
  await picture('train')
  press('KeyE');check('On board, and nothing more to pay',T.riding&&g.cash===1000-fare)
  await pass(12);await picture('inside')
  press('KeyC');await pass(3);await picture('outside');press('KeyC')
  check('It stops at Shahbag',await pass(120,()=>!T.riding)&&T.visit?.station.id==='shahbag',T.visit?.station.id+' '+T.visit?.zone)

  // Out on the other side of the avenue
  const there=stationRooms(to).plan,exit=there.gates.find(q=>q.side!==T.visit.side)||there.gates[0],back=wayIn(there,exit,T.visit.side).reverse()
  check('Down, across and out to the street',await go([...back,exit.at(-.3,-2.1)])&&!T.active&&g.pos.y<.3,(T.visit?.zone||'street')+' '+g.pos.y.toFixed(2)+' m')
  await pass(1);await picture('street')
  check('One fare for the whole way',g.cash===1000-fare,'৳'+(1000-g.cash))

  // Back up by lift, to the platform for the other direction
  const door=exit.lift
  await go([exit.at(-.3,-1.2)]);await walkTo(door.x,door.z,{near:.5,limit:8})
  if(check('The lift offers itself',/[Ll]ift/.test(prompt()),prompt())){
    press('KeyE');await pass(1)
    check('It goes to the ticket hall',!!T.visit&&Math.abs(g.pos.y-there.floor)<.05,T.visit?.zone+' '+g.pos.y.toFixed(1)+' m')
  }
  g.openActivities('transit');const cash=g.cash
  check('A ticket to Motijheel, at the other end',await row('rail-motijheel')&&g.cash===cash-ticketFare(to,by('motijheel')),'৳'+(cash-g.cash))
  if(!T.riding){
    const seat=wayIn(there,exit,sideOf(to,-sign)),at0=seat.findIndex(p=>p.zone==='hall')
    check('To the platform of the south',await go(seat.slice(at0))&&T.visit.side===sideOf(to,-sign),T.visit?.zone+' '+T.visit?.side)
    const s2=T.visit.side,w=there.hub.world(s2*5.6,s2*(-.5*18.74+1.947));await go([w])
    await pass(80,()=>/Board/.test(prompt()));press('KeyE')
  }
  check('Going south',T.riding&&T.train.sign===-sign)
  await pass(14);const t1=g.time;press('KeyE')
  check('E ends the long ride at the right place',await pass(30,()=>!T.riding)&&T.visit?.station.id==='motijheel'||Math.hypot(g.pos.x-by('motijheel').x,g.pos.z-by('motijheel').z)<70,(g.time-t1).toFixed(0)+' s · '+(T.visit?.station.id||'street'))
  await picture('motijheel')
  T.cancel();await pass(1)
  check('R or leaving ends the visit',!T.active&&!open())

  // After the last train
  at(23.75);await put(start.x,start.z,{y:.13,seconds:4});g.openActivities('transit')
  await row('metro-platform');await pass(1)
  check('At night one can wait for the first train',/first train/i.test(prompt())||!T.active,prompt()||'closed at the entrance')
  await picture('night');if(open())await shut();T.cancel()
}

// The stairs inside a station, up and down, in both cameras. Pictures only: the
// player has to stay in them, with no ceiling between the two.
export const stairs=async({check,pass,walkTo,put,at,row,open,shut})=>{
  const {metroStations}=await import('/src/metro-corridor.js'),{stationRooms,sideOf}=await import('/src/transit-platform.js'),{wayIn}=await import('/src/metro-plan.js'),T=g.transit
  at(16);g.cash=1000
  for(const [id,to,sign] of [['farmgate','motijheel',1],['shahbag','agargaon',-1]]){
    const s=metroStations.find(s=>s.id===id),{plan}=stationRooms(s),gate=plan.gates[0],way=wayIn(plan,gate,sideOf(s,sign)),line=way.findIndex(p=>p.zone==='paid'),start=gate.at(-.3,-1.3)
    // Every two metres on the stairs one point more.
    const fine=way.flatMap((p,i)=>{const q=way[i-1];if(!q||Math.abs(p.y-q.y)<1)return [p];const n=4;return Array.from({length:n},(_,k)=>({x:q.x+(p.x-q.x)*(k+1)/n,z:q.z+(p.z-q.z)*(k+1)/n,y:q.y+(p.y-q.y)*(k+1)/n,zone:'stairs'}))})
    await put(start.x,start.z,{y:.13,seconds:10})
    for(const camera of ['Chase','Wide']){
      g.settings.camera=camera;let n=0,ok=true
      for(const list of [fine,[...fine].reverse()]){
        for(const p of list){
          if(p.zone==='paid'&&!T.visit?.paid){g.openActivities('transit');await row('rail-'+to);if(open())await shut()}
          ok&&=await walkTo(p.x,p.z,{near:.4,limit:14});if(!ok)break
          if(p.y>1&&(p.zone==='stairs'||p.zone==='platform')){await pass(.15);await picture(id+'-'+camera.toLowerCase()+'-'+String(n++).padStart(2,0))}
        }
        if(ok)check(id+' '+camera+(list===fine?' up':' down'),true,(T.visit?.zone||'street')+' '+g.pos.y.toFixed(1)+' m');else{check(id+' '+camera+' on foot',false,(T.visit?.zone||'street')+' '+g.pos.y.toFixed(1)+' m');break}
      }
    }
  }
}

// The invented election: the notice board and a leaflet, a chair in the open
// forum, then polling day with a ballot, a booth and the box. The game is closed
// and opened again, the vote is still there and nobody gets a second paper, the
// evening brings a result, and a promise that wins changes a price.
const election1=async({check,pass,press,open,walkTo,reach,put,row,shut,alerts,prompt})=>{
  const {wayTo}=await import('/src/election-ways.js'),{polls,atDesk,atBooth,atBox}=await import('/src/election-places.js'),plan=await import('/src/ducsu-plan.js')
  const E=g.election,site=g.landmarks.byId.get('ducsu'),W=([u,v])=>{const p=site.world([u,v]);return [p.x,p.z]},here=()=>site.local(g.pos.x,g.pos.z)
  const when=(o,m)=>{for(let left=(o-g.clock.ordinal)*1440+m-g.clock.minute;left>.01;){const s=Math.min(700,left);g.calendar.skip(g.time,((g.clock.minute+s)%1440)/60);g.clock=g.calendar.update(g,0);left-=s}step(1/60)}
  const go=async([u,v],o={near:.45,limit:20})=>{for(const q of wayTo('ducsu',here(),[u,v]))if(!await walkTo(...W([q.u??q[0],q.v??q[1]]),o))return false;return Math.hypot(here()[0]-u,here()[1]-v)<.8}
  g.ledger.living.base=g.clock.ordinal+1;when(g.clock.ordinal+1,30);g.cash=300
  const day=E.phaseOf().plan
  check('This cycle has an election',day.first>g.clock.ordinal,'day '+(day.first-g.ledger.living.base)+' and '+(day.vote-g.ledger.living.base))
  when(day.first,700);await put(...W([18.4,16]),{seconds:16})
  check('Leaflets are handed out in front of DUCSU',E.state.phase==='campaign'&&E.troupe('ducsu')?.people.size===(g.settings.quality==='Performance'?1:2),E.state.phase+', '+E.troupe('ducsu')?.people.size+' people')
  await picture('campaign')

  // The board inside, up the steps
  check('In to the notice board',await go([9.6,-4.95])&&await reach(W([9.6,-4.95]),/notice board/,{near:.3}),here().map(v=>v.toFixed(1)).join()+' '+prompt())
  press('KeyE');check('It opens',!!open());await picture('board')
  await row('people');check('Six candidates',open()?.querySelectorAll('.faces [data-row]').length===6);await picture('six')
  await row('umeching');check('A leaflet that says it is invented',/invented|fiction/i.test(open()?.textContent||''));await picture('leaflet');await shut()

  // A chair in the forum
  when(day.first,933);await pass(2);await go([20.4,9.5])
  let sat=false
  for(const c of plan.audience){
    if(!E.troupe('ducsu')||sat)break
    await go([c.u,c.v-.5],{near:.4,limit:9})
    if(/Sit down/.test(prompt()))sat=true
  }
  if(check('A free chair in the forum',sat,prompt())){
    press('KeyE');check('Seated with the others',g.seat?.forum!==undefined&&E.crowd?.count!==0)
    const said=new Set(),t0=g.time
    await pass(75,()=>{const c=document.querySelector('.living-cue:not([hidden])');if(c)said.add(c.textContent.trim().slice(0,90));return false})
    check('One question after another',said.size>5,said.size+' lines in '+(g.time-t0).toFixed(0)+' s · '+[...said][2])
    await picture('forum');press('KeyE');check('Up again',!g.seat)
  }

  // Polling day
  when(day.vote,640);await put(...W([12,14]),{seconds:8})
  const p=polls.ducsu,desk=atDesk(p),box=atBox(p)
  check('To the desk',await go([desk.u,desk.v])&&await reach(W([desk.u,desk.v]),/officer|ballot/i,{near:.3}),prompt())
  press('KeyE');check('The officer asks who one is',!!open());await picture('officer')
  await row('yes');check('One paper',!!E.ballot.paper&&!open(),alerts.at(-1))
  let booth=-1
  for(let i=0;i<p.booths.length&&booth<0;i++){const b=atBooth(p,i);await go([b.u,b.v]);if(await pass(20,()=>/Mark/.test(prompt())))booth=i}
  check('A free booth',booth>=0,prompt())
  press('KeyE');await picture('ballot')
  check('Nothing can be folded before it is marked',!await row('fold'))
  await row('umeching');check('Marked and folded',await row('fold')&&E.ballot.paper?.folded&&!open(),alerts.at(-1))
  await go([box.u,box.v]);check('The box',await reach(W([box.u,box.v]),/Drop it/,{near:.3}),prompt())
  press('KeyE');await pass(.6);await picture('box')
  const key='c'+day.n
  check('The vote is kept',g.ledger.living.votes[key]==='umeching'&&!E.ballot.paper,JSON.stringify(g.ledger.living.votes))
  await go([desk.u,desk.v]);await reach(W([desk.u,desk.v]),/officer/,{near:.3});press('KeyE');await pass(1)
  check('No second paper',!E.ballot.paper&&!open(),document.querySelector('.living-cue:not([hidden])')?.textContent.slice(0,80))
  g.saveWallet();sessionStorage.setItem('election',JSON.stringify([day.n,g.clock.ordinal,g.clock.minute]))
}
const election2=async({check,pass,press,open,walkTo,reach,put,row,shut,prompt})=>{
  const {resultOf,planOf}=await import('/src/election-cycle.js'),E=g.election,[n,ordinal,minute]=JSON.parse(sessionStorage.getItem('election'))
  const when=(o,m)=>{for(let left=(o-g.clock.ordinal)*1440+m-g.clock.minute;left>.01;){const s=Math.min(700,left);g.calendar.skip(g.time,((g.clock.minute+s)%1440)/60);g.clock=g.calendar.update(g,0);left-=s}step(1/60)}
  const at=(id,uv)=>{const p=g.landmarks.byId.get(id).world(uv);return [p.x,p.z]}
  await pass(1)
  check('The same day after closing and opening the game',g.clock.ordinal===ordinal&&Math.abs(g.clock.minute-minute)<3,g.clock.stamp)
  check('The vote is still there',g.ledger.living.votes['c'+n]==='umeching'&&E.ballot.voted(n))
  g.settings.weather='Dynamic';when(ordinal,1204);await put(...at('ducsu',[18.4,15]),{seconds:14})
  const r=resultOf(n,'umeching')
  check('The result is read out',E.state.phase==='result',E.state.phase);await picture('result')
  check('and counts from now on',E.effect.id===r.proposal,r.winner.en+' · '+r.proposal)

  // A cycle in which the canteen promise has won
  let m=0;while(resultOf(m).proposal!=='canteen'&&m<60)m++
  const base=g.clock.ordinal-m*8-7;let o=g.clock.ordinal
  g.ledger.living.votes={};g.ledger.living.base=base;delete g.ledger.living.enacted;delete g.ledger.living.held
  when(o+1,770);const plan=planOf(E.phaseOf().n,g.ledger.living.base)
  check('The canteen promise is at work',E.effect.id==='canteen',E.effect.id+', cycle '+E.effect.n+' of '+plan.n)
  await put(...at('modhu',[0,13]),{seconds:14});g.cash=200
  let inside=true
  for(const v of [9.9,7.6,-3.4])inside=inside&&await walkTo(...at('modhu',[0,v]),{near:.4,limit:20})
  check('Into the canteen',inside&&Math.abs(g.pos.y-.44)<.05,g.pos.y.toFixed(2)+' m')
  await picture('tables')
  let menu=false
  for(const v of [-4,-4.4,-4.8,-5.2]){await walkTo(...at('modhu',[0,v]),{near:.3,limit:5});if(/Modhur Canteen/.test(prompt())){menu=true;break}}
  if(check('Somebody takes orders at the counter',menu,prompt())){
    press('KeyE');const lunch=[...open()?.querySelectorAll('[data-out]')||[]].find(b=>b.dataset.out==='ask-lunch')
    const price=+(lunch?.textContent.match(/৳(\d+)/)||[])[1]
    check('Rice and dal costs thirty taka at most',price<=30,(lunch?.textContent||[...open()?.querySelectorAll('[data-out]')||[]].map(b=>b.dataset.out).join()).slice(0,120))
    await picture('canteen');g.input('Escape',true)
  }
}
export const election=[election1,election2]

// ----- The July museum in the former Ganabhaban -----
export const museum=async({check,pass,press,open,walkTo,along,reach,put,at,row,shut,alerts,prompt})=>{
  const m=await import('/src/july-map.js'),d=await import('/src/july-day.js')
  const H=(u,v)=>{const p=m.toWorld(u,v);return [p.x,p.z]},here=()=>m.fromWorld(g.pos.x,g.pos.z),day=()=>g.july.museum.day
  const cue=()=>document.querySelector('.living-cue:not([hidden])')?.textContent||''
  g.settings.weather='Dynamic'
  let days=0;do{at(12);days++}while(!d.museumState(g.clock).open&&days<9)
  if(!check('A day on which it is open',d.museumState(g.clock).open,g.clock.label))return
  await put(...H(-318.5,-55),{yaw:m.frame.yaw-Math.PI/2,seconds:14})
  await picture('gate')
  // The gate asks for a ticket.
  await walkTo(...H(-316.6,-60),{near:.6});await walkTo(...H(-306,-60),{limit:5})
  check('Without a ticket nobody gets in',here()[0]<m.gateU+2.6&&alerts.some(a=>/ticket|টিকিট/i.test(a)),alerts.at(-1))
  const cash=g.cash
  if(check('The ticket window',await reach(H(...d.counter.player),/Tickets/),prompt())){
    press('KeyE');check('Its page',!!open(),open()?.textContent.slice(0,70));await picture('ticket')
    check('One ticket',await row('buy')&&g.cash===cash-d.price,'৳'+cash+' → ৳'+g.cash);await shut()
  }
  check('Through the gate and along the red path',!await along([H(-316.6,-59.6),...m.path.map(p=>H(...p))],{near:1.6,limit:70}),here().map(n=>n.toFixed(1)).join(', '))
  await picture('house');check('Nothing loud in here',g.living.calm===true)
  await pass(8);check('Into the hall',!await along([H(-5,-26),H(-5,-19.5),H(-5,-13)],{near:.8,limit:20})&&g.pos.y>.2,g.pos.y.toFixed(2)+' m')
  await pass(4);check('The guide says where one is',!!cue(),cue().slice(0,80))
  const about=m.boards.find(b=>b.id==='about')
  if(check('A panel to read',await reach(H(...about.read),/Read/),prompt())){
    g.yaw=g.camYaw=m.frame.yaw+about.yaw;press('KeyE')
    const text=open()?.textContent||'';check('with a date and a source',/20\d\d/.test(text)&&/[\u0980-\u09ff]/.test(text),text.slice(0,90));await picture('panel');await shut()
  }
  // The brass line in the floor leads round, up the stairs and back.
  const line=m.route[0].line
  const lost=await along(line.map(p=>H(...p)),{near:1.1,limit:30})
  check('Round the ground floor along the brass line',!lost,lost?'stopped at '+here().map(n=>n.toFixed(1)).join(', '):line.length+' points')
  await picture('ground-floor')
  const stairs=[[-9.8,10.6],[-12.6,10.4],[-12.6,8.8],[-12.6,3.9],[-12.6,-1.4],[-14.2,-2.45],[-17,-.6]]
  await put(...H(-9.4,8),{y:.3,yaw:m.frame.yaw,seconds:2})
  check('Up the stairs in the court',!await along(stairs.map(p=>H(...p)),{near:.7,limit:12}),g.pos.y.toFixed(2)+' m')
  await put(...H(m.route[1].line[0][0],m.route[1].line[0][1]),{y:m.levels[1],yaw:m.frame.yaw,seconds:4})
  const up=await along(m.route[1].line.map(p=>H(...p)),{near:1.1,limit:30})
  check('Round the upper floor',!up&&g.pos.y>4,up?'stopped at '+here().map(n=>n.toFixed(1)).join(', '):g.pos.y.toFixed(2)+' m');await picture('upper-floor')
  await put(...H(-8.2,18.4),{y:.3,yaw:m.frame.yaw-Math.PI/2,seconds:3})
  const seat=d.seats.find(s=>s.f===0&&!s.out)
  if(seat){
    await put(...H(...seat.behind),{y:m.levels[0],yaw:m.frame.yaw+seat.yaw,seconds:2})
    const offer=prompt();press('KeyE');check('A bench',!!g.seat,offer);await pass(1);press('KeyE');check('and up again',!g.seat)
  }
  await put(...H(m.props.book.u-.9,m.props.book.v),{y:.3,yaw:m.frame.yaw-Math.PI/2,seconds:2})
  if(check('The visitors’ book',/Visitors/.test(prompt()),prompt())){
    press('KeyE');check('A line in it',await row('line-2'),open()?.textContent.slice(0,60));await shut()
  }
  // Closing time. Everybody is sent home, the player too.
  at(17.6);await pass(4);check('A word before closing',alerts.some(a=>/clos|বন্ধ/i.test(a)),alerts.at(-1))
  at(18.05);check('Shown out in the end',await pass(110,()=>here()[0]<m.gateU+3),here().map(n=>n.toFixed(1)).join(', ')+' · '+alerts.at(-1))
  await picture('closed');check('and not into a wall',await (async()=>{const [x,z]=[g.pos.x,g.pos.z];await walkTo(x+3,z+3,{limit:3});await walkTo(x-3,z-3,{limit:3});return Math.hypot(g.pos.x-x,g.pos.z-z)>1})())
}

// ----- The Parliament and its lawn -----
export const parliament=async({check,pass,press,open,walkTo,along,reach,put,at,row,shut,alerts,prompt})=>{
  const s=await import('/src/sangsad-map.js'),F=(u,v)=>{const p=s.toWorld(u,v);return [p.x,p.z]},here=()=>s.fromWorld(g.pos.x,g.pos.z),yaw=s.frame.yaw
  const day=()=>g.july.sangsad.day
  g.settings.weather='Dynamic'
  let days=0;do{at(11);days++}while((((g.clock.ordinal+4)%7)>4||g.clock.eid||g.clock.hartal)&&days<9)
  await put(...F(93.4,413),{yaw,seconds:14});await picture('avenue')
  check('People on the avenue',day().people>2,day().people+' people · '+g.clock.label)
  await walkTo(...F(106,412),{near:.8});await walkTo(...F(106,392),{limit:5})
  check('The gate is shut without a group',here()[1]>s.front(106)-1.4,alerts.at(-1))
  if(!check('The visitors’ desk',await reach(F(93.4,409.8),/Visitors/),prompt()))return
  press('KeyE');await picture('desk')
  const {cards}=await import('/src/sangsad-text.js'),visit=cards.find(c=>/permission/.test(c.text[1]))
  const text=await row(visit?.id)&&open()?.textContent||'';check('A card says who may go in',/permission/.test(text)&&/অনুমতি/.test(text),text.slice(0,90));await row('back')
  check('Join the next group',await row('join'));await shut()
  check('The gate opens',!await along([F(104,411),F(106,408.6)],{near:.8})&&await pass(20,()=>day().open>.9),day().open.toFixed(2))
  check('Over the lawn and up to the plaza',!await along([F(106,396),F(104,300),F(40,236),F(22,168),F(2,128)],{near:1.2,limit:120,run:true})&&g.pos.y>6,g.pos.y.toFixed(2)+' m');await picture('plaza')
  check('No blows here',g.living.calm===true)
  await walkTo(...F(0,93.5),{near:.8,limit:40})
  if(check('At the doors',/Doors/.test(prompt()),prompt())){press('KeyE');await pass(.5);check('which stay shut, with a reason',alerts.length>0,alerts.at(-1))}
  check('Back to the avenue',!await along([F(2,128),F(22,168),F(40,236),F(104,300),F(106,396),F(106,411)],{near:1.2,limit:120,run:true}),here().map(n=>n.toFixed(1)).join(', '))
  at(17.5);await put(...F(-20,404.7),{yaw,seconds:16})
  const cash=g.cash,offer=prompt();press('KeyE');check('Peanuts on the pavement',/৳/.test(offer)&&g.cash<cash,offer);await picture('evening')
  await put(...F(-6,405.3),{yaw,seconds:2});const rest=prompt();press('KeyE');check('A bench with a view',!!g.seat,rest);await pass(1.5);await picture('bench');press('KeyE');check('and up again',!g.seat)
}

// Uttara and Nikunja: over the highway and back at Rajlaxmi, a rickshaw to the
// metro, the fish of Nikunja 1, tea and a game of carrom in Nikunja 2.
export const uttara=async({check,pass,press,walkTo,put,at,prompt})=>{
  const site=id=>g.landmarks.byId.get(id),W=(id,uv)=>{const p=site(id).world(uv);return [p.x,p.z]}
  // An ordinary Monday in winter. On Wednesday the market is shut.
  g.settings.weather='Dynamic';g.settings.festival='None'
  for(let i=0;i<400;i++){at(23);at(1);if(g.clock.season==='Winter'&&(g.clock.ordinal+4)%7===1)break}
  const goes=async(id,list)=>{for(const uv of list)if(!await walkTo(...W(id,uv),{near:.4,limit:45}))return uv;return null}
  at(12);await put(...W('rajlaxmi',[12.6,16.9]),{seconds:14});await picture('rajlaxmi')
  let miss=await goes('rajlaxmi',[[15.8,16.9],[26.9,16.9],[27.5,30]])
  check('Up the stairs of the bridge',!miss&&g.pos.y>5,g.pos.y.toFixed(2)+' m, '+(miss||''));await picture('bridge')
  miss=await goes('rajlaxmi',[[27.5,74.9],[28.9,75.95],[41,76]]);check('Across the highway and down in Sector 4',!miss&&g.pos.y<.5,g.pos.y.toFixed(2)+' m, '+(miss||''))
  at(18.4);await put(...W('rajlaxmi',[25.1,4.2]),{seconds:10});g.cash=30;await picture('evening')
  if(check('A rickshaw to the metro',await pass(25,()=>/Rickshaw/.test(prompt())),prompt())){
    press('KeyE');await pass(2);check('Not without the fare',!g.seat&&g.cash===30)
    g.cash=500;await pass(12,()=>/Rickshaw/.test(prompt()));press('KeyE');await pass(1);check('In the seat',!!g.seat);await picture('rickshaw')
    await pass(25,()=>!g.seat&&!g.living.holding)
    check('Paid once, and beside the station',g.cash===420&&/Uttara North/.test(prompt()),'৳'+g.cash+' · '+prompt());await picture('station')
  }
  at(16.6);await put(...W('nikunja-1',[5.4,-3.2]),{y:.34,seconds:12});await picture('lake')
  let fed=0;for(let i=0;i<5;i++){if(await pass(6,()=>/feed|fish/i.test(prompt()))){press('KeyE');fed++}await pass(1)}
  check('Three handfuls for the fish',fed===3,fed+' handfuls')
  at(20.2);await put(...W('nikunja-2',[-8.5,8.6]),{seconds:12});g.cash=500;g.health=60
  if(check('Tea at the corner',await pass(10,()=>/tea|চা/i.test(prompt())),prompt())){
    press('KeyE');await pass(16);check('Sitting with a cup',!!g.seat&&g.cash<500,'৳'+(500-g.cash));await picture('tea');press('KeyE');await pass(.6);check('and up again',!g.seat)
  }
  await put(...W('nikunja-2',[-6,4.35]),{seconds:4})
  if(check('A place at the board',await pass(10,()=>/carrom/i.test(prompt())),prompt())){
    press('KeyE');await pass(1);check('In the game',g.living.holding);await picture('carrom')
    for(let i=0;i<3;i++){await pass(1.1+.2*i);press('KeyE');await pass(7)}
    await pass(3);check('Three shots, then free again',!g.living.holding&&!g.seat)
  }
}

// The campus: through its lanes to three gates, into a hall court and round a
// pond, then across the avenue into the park. Nothing may block a mapped way.
export const campus=async({check,pass,put,along,at})=>{
  const ground=()=>g.campus.state,data=await fetch('/dhaka/overlay/campus.json').then(r=>r.json())
  const {unpack}=await import('/src/campus-plan.js')
  // The mapped lanes as a net, so that the walk follows what is really there.
  const lanes=data.ways.filter(w=>data.surfaces[w[0]]!=='corridor').map(([,,flat])=>unpack(flat)),key=(x,z)=>Math.round(x/1.6)+','+Math.round(z/1.6)
  const nodes=new Map(),join=(a,b)=>{for(const [p,q] of [[a,b],[b,a]]){const k=key(...p);if(!nodes.has(k))nodes.set(k,{p,to:[]});nodes.get(k).to.push([key(...q),Math.hypot(p[0]-q[0],p[1]-q[1])])}}
  for(const ps of lanes)for(let i=1;i<ps.length;i++){
    const [a,b]=[ps[i-1],ps[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5))
    for(let k=1;k<=n;k++)join([a[0]+(b[0]-a[0])*(k-1)/n,a[1]+(b[1]-a[1])*(k-1)/n],[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])
  }
  // Lanes that end within two metres of another one belong together.
  const all=[...nodes.values()]
  for(const n of all)if(n.to.length<2)for(const m of all)if(m!==n&&Math.hypot(m.p[0]-n.p[0],m.p[1]-n.p[1])<2.6)join(n.p,m.p)
  const near=(x,z)=>[...nodes].reduce((b,[k,n])=>{const d=Math.hypot(n.p[0]-x,n.p[1]-z);return d<b[1]?[k,d]:b},['',1e9])
  const way=(from,to)=>{
    const [a]=near(...from),[b]=near(...to),cost=new Map([[a,0]]),back=new Map(),open=[a],done=new Set()
    while(open.length){
      open.sort((p,q)=>cost.get(q)-cost.get(p));const k=open.pop();if(k===b)break;if(done.has(k))continue;done.add(k)
      for(const [m,l] of nodes.get(k)?.to||[]){const c=cost.get(k)+l;if(c<(cost.get(m)??1e9)){cost.set(m,c);back.set(m,k);open.push(m)}}
    }
    if(!cost.has(b))return null
    const out=[];for(let k=b;k;k=back.get(k))out.unshift(nodes.get(k).p)
    // The map draws the lane under the front of Kala Bhaban. One walks through
    // the porch there, four metres further out.
    const arts=g.landmarks.byId.get('arts'),round=out.map(p=>{const [u,v]=arts.local(...p);if(Math.abs(u)>13||v<2||v>9)return p;const w=arts.world([u,9]);return [w.x,w.z]})
    return round.filter((_,i)=>i%2===0||i===out.length-1)
  }
  const go=async(name,from,to,far)=>{
    const ps=way(from,to);if(!check(name+': the map knows a way',ps?.length>1,ps?.length+' points'))return
    const l=ps.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-ps[i][0],p[1]-ps[i][1]),0)
    await put(...ps[0],{seconds:7})
    const lost=await along(ps.slice(1),{near:1.5,limit:16,run:true})
    check(name+': walked to the end',!lost&&l>=far,l.toFixed(0)+' m'+(lost?', stopped before '+lost.map(Math.round):''))
  }
  at(10.5)
  await go('From the library past the Arts Building',[-560,2985],[-840,2960],250);await picture('lane')
  let s=ground();check('Ground, houses and trees are there',s.squares>3&&s.trees>60&&!s.pending,JSON.stringify(s))
  await pass(6);s=ground();check('Students are about',s.students>3,s.students+' students')
  await go('Salimullah Muslim Hall',[-947,3530],[-947,3496],20);await picture('hall')
  await go('Round the pond of Jagannath Hall',[-633,3400],[-640,3520],60);await picture('pond')
  await go('Through the park',[-330,2930],[-120,3110],150);await picture('park')
  s=ground();check('Trees stand in the park',s.trees>60,s.trees+' trees')
  const {geometries}=g.renderer.info.memory
  await put(-1316,140,{seconds:12});s=ground()
  check('Far away nothing of it is kept',s.away&&!s.squares&&!s.details,geometries+' to '+g.renderer.info.memory.geometries+' geometries')
}

// Shahjalal: the rail, the board, tea, the desk, a name board and a drive, and
// the few flights of Terminal 3.
export const airport=async({check,pass,press,open,put,at,along,shut,prompt})=>{
  const site=id=>g.landmarks.byId.get(id),W=(id,u,v)=>{const p=site(id).world([u,v]);return [p.x,p.z]},yaw=(id,a=0)=>site(id).yaw+a
  const stand=async(id,u,v,a=0,seconds=1.5)=>{const [x,z]=W(id,u,v);await put(x,z,{yaw:yaw(id,a),seconds})}
  at(20.9);g.cash=900
  await stand('airport',-60,25,0,10);await pass(8,()=>g.arrivals.awake&&!g.arrivals.working);await pass(2)
  check('The canopy is awake',g.arrivals.awake&&g.arrivals.field.folk.length>8,g.arrivals.field.folk.length+' people')
  await along([W('airport',-60.6,21.6),W('airport',-59.95,19.3)],{near:.5,limit:14})
  check('A gap at the rail',/Wait at the rail/.test(prompt()),prompt())
  press('KeyE');await pass(5);check('Waiting among the families',g.arrivals.visitor.mode==='rail',prompt());await picture('rail')
  press('KeyE');await pass(.4)
  const rows=[...open()?.querySelectorAll('[data-row]')||[]];check('The board lists the flights',rows.length>=5,rows.length+' rows');await picture('board')
  const before=g.clock.stamp,pick=rows.find(b=>/Wait \d/.test(b.innerText));pick?.click();await pass(11)
  check('Waiting for a flight moves the clock',g.clock.stamp!==before,before+' to '+g.clock.stamp)
  check('and its people come out',g.arrivals.stages.some(s=>s.parties.some(o=>o.on)));await picture('home')
  if(open())await shut();press('KeyS');await pass(.5);check('A step back leaves the rail',!g.arrivals.visitor.mode)

  await stand('airport',-33.6,18.2);let cash=g.cash
  check('Tea at the kiosk',/৳/.test(prompt()),prompt());press('KeyE');await pass(4)
  check('Paid once',g.cash<cash&&cash-g.cash<100,'৳'+(cash-g.cash));press('KeyE');await pass(.5);check('and drunk',!g.arrivals.visitor.mode)
  await stand('airport',-39.4,18.2);await pass(3,()=>/information desk/.test(prompt()))
  check('The information desk answers',/information desk/.test(prompt()),prompt());press('KeyE');await pass(.3);check('with a page',!!open());await shut()

  // The name board: the car waits in a bay, the guest pays at the door.
  const [cx,cz]=W('airport',-28.6,30.4);g.collectRide('sedan',0x2f4c66,{x:cx,z:cz});g.pos.set(cx,0,cz);g.yaw=g.camYaw=yaw('airport',-Math.PI/2);g.speed=0
  await pass(1);g.toFoot();await pass(1.5);at(20.95);await pass(8,()=>!g.arrivals.working)
  const c=g.arrivals.stages[0].c;for(const b of c.boards){await stand('airport',c.u+b.x,b.z+.2,0,.6);if(/name/.test(prompt()))break}
  if(check('A driver may hold up a name',/name/.test(prompt()),prompt())){
    press('KeyE');await pass(4);await picture('name')
    check('The guest finds it',await pass(240,()=>g.arrivals.visitor.guest?.met))
    await pass(3);const [u]=site('airport').local(g.lastRide.pos.x,g.lastRide.pos.z)
    await along([[-50.5,22.8],[-48.6,25.2],[-34,25.4],[u-1.4,26.4],[u-.6,28.4]].map(p=>W('airport',...p)),{near:.7,limit:16});await pass(5)
    press('KeyF');await pass(6)
    if(check('Both sit in the car',!!g.arrivals.fare&&g.type!=='foot',g.type)){
      const f=g.arrivals.fare;cash=g.cash;g.pos.set(f.x,0,f.z);g.speed=0;await pass(3)
      check('The fare is paid at the door',g.cash>cash&&!g.arrivals.fare,'৳'+(g.cash-cash))
    }
    g.toFoot()
  }

  at(18.5);await stand('terminal-3',-86,46,0,10);await pass(8,()=>g.arrivals.awake&&!g.arrivals.working);await stand('terminal-3',-85.85,41.95)
  await pass(4,()=>/Wait at the rail/.test(prompt()))
  check('Terminal 3 has a rail of its own',/Wait at the rail/.test(prompt()),prompt());press('KeyE');await pass(6);await picture('three');press('KeyS')
  await put(-428,3112,{seconds:4});check('Away from it nobody is kept',!g.arrivals.awake)
}

// Gulshan and Banani: the gate of the office tower in the morning, rice at
// noon, the school street, the night market with an order paid once, a rider
// who cannot find a flat, the terrace of Road 11 and the lake at sunset.
export const gulshan=async({check,pass,press,open,put,at,row,shut,prompt})=>{
  const part=g.gulshanBanani,W=(id,u,v)=>{const p=g.landmarks.byId.get(id).world([u,v]);return [p.x,p.z]},yaw=(id,a=0)=>g.landmarks.byId.get(id).yaw+a
  const stand=async(id,u,v,{a=0,y=0,seconds=2}={})=>{const [x,z]=W(id,u,v);await put(x,z,{y,yaw:yaw(id,a),seconds})}
  const scene=k=>part.place?.scenes.find(s=>k in s),food=()=>scene('buy')
  g.settings.weather='Daylight';g.settings.festival='None'
  // A plain working day: neither Friday nor Saturday.
  for(let i=0;i<4;i++){at(9.2);if(!g.clock.friday&&new Date(g.clock.ordinal*864e5).getUTCDay()!==6)break}
  const {kitchens}=await import('/src/gulshan-market.js'),{eleven,lake}=await import('/src/gulshan-plan.js')
  await stand('gulshan',2,26,{seconds:10});check('People come to work at Gulshan 2',part.place?.size>8,part.place?.id+', '+part.place?.size+' people');await picture('office')
  at(12.9);await stand('gulshan-school',0,20,{seconds:9});check('Parents and children in the school street',part.place?.size>6,part.place?.id+', '+part.place?.size);await picture('school')

  // The night market
  g.settings.weather='Dynamic';at(21.5);g.cash=1500
  const k=kitchens[0];await stand('gulshan',...k.queue[1],{seconds:9})
  const line=food()?.lines[0];if(!check('The kebab cart is open',!!line&&!g.clock.rain,part.place?.size+' people'))return
  await stand('gulshan',...k.queue[Math.min(k.queue.length-1,line.list.length)],{seconds:1})
  check('One may order',/৳|Order|order/.test(prompt()),prompt());press('KeyE');check('The menu opens',!!open());await picture('menu')
  let cash=g.cash;check('An order goes in',await row('m0'));check('Nothing is paid before it is ready',g.cash===cash)
  check('Served and paid once',await pass(90,()=>!food().order&&food().plate)&&g.cash<cash,'৳'+(cash-g.cash));cash=g.cash
  press('KeyE');await pass(2);await picture('eating');check('Eaten in the end',await pass(60,()=>!food().plate));check('and not paid again',g.cash===cash)

  // Road 11
  at(18.8);await stand('banani-11',4.2,7.6,{seconds:9});check('Road 11 in the evening',part.place?.id==='banani-11'&&part.place.size>10,part.place?.size+' people');await picture('eleven')
  const lost=()=>scene('riders')?.lost
  if(check('A rider looks for a flat',await pass(200,()=>lost()?.phase==='look'&&part.place.folk('lost')&&!part.place.folk('lost').path))){
    const q=part.place.folk('lost');await stand('banani-11',q.x+.7,q.z+.7,{seconds:.6});check('and asks',!!prompt(),prompt());press('KeyE');await pass(1);if(open())await shut()
    await stand('banani-11',eleven.window.bell[0]+.4,eleven.window.bell[1]+.9,{seconds:.8});check('The bell board can be read',/bell|board/i.test(prompt()),prompt())
    press('KeyE');await pass(.3);await picture('bells');const id=lost()?.who?.id;check('The right flat is told',!!id&&await row(id),id);if(open())await shut()
  }
  const chair=food()?.places.find(p=>p.seat&&p.y>3&&!p.by)
  if(check('A free chair on the terrace',!!chair)){
    // Beside it, wherever there is room to stand between chairs and table.
    const free=[[-.7,-.2],[.7,-.2],[0,-.7],[-.7,.4],[.7,.4]].map(([u,v])=>[chair.at[0]+u,chair.at[1]+v]).find(([u,v])=>g.landmarks.height(...W('banani-11',u,v),chair.y)>3)
    await stand('banani-11',...free,{y:chair.y,seconds:.6});check('offers itself',/Sit/.test(prompt()),prompt());press('KeyE');await pass(2)
    check('Seated above the road',!!g.seat&&g.pos.y>3,g.pos.y.toFixed(1)+' m');await picture('terrace');press('KeyE');await pass(.5);check('and up again',!g.seat)
  }

  // The lake
  at(17.4);await stand('banani-lake',lake.tea[0],lake.tea[1]-1.8,{seconds:9});check('Walkers at the lake',part.place?.id==='banani-lake'&&part.place.size>5,part.place?.size+' people');await picture('lake')
  await put(-428,3112,{seconds:4});check('Far away nobody is kept',!part.place)
}

// The two houses at Bijoy Sarani: a ticket, the steps, a seat and the whole
// show, out again; the museum's plaza, map, ramp and ring; closing time.
export const stars=async({check,pass,press,open,along,put,at,shut,prompt})=>{
  const P=await import('/src/novotheatre-plan.js'),M=await import('/src/military-museum-plan.js')
  const S=(u,v)=>P.ground.to(u,v),H=(a,c)=>P.house.to(a,c),L=(u,v)=>M.toWorld(u,v),ring=(r,a)=>M.toWorld(...M.around(r,a*Math.PI/180))
  const wing=(...a)=>H(...P.wingAt(-1,...a)),turn=(r,a)=>H(r*Math.sin(a),r*Math.cos(a)),near=p=>Math.hypot(g.pos.x-p[0],g.pos.z-p[1])<1
  g.settings.weather='Daylight';g.settings.festival='None'
  // An ordinary Thursday or later: the planetarium rests on Wednesdays.
  for(let i=0;i<7;i++){at(14.16);if(![3,5].includes((g.clock.ordinal+4)%7)&&!g.clock.eid)break}
  g.cash=500;await put(...S(-6,67.4),{seconds:12});check('The planetarium wakes up',await pass(40,()=>g.novotheatre.ready),g.clock.label+', '+g.novotheatre.people?.size+' visitors');await picture('gate')
  await along([S(-24,66.9),S(-31.6,60.4),S(-54.6,58.6)],{near:.5});check('The counter sells tickets',/ticket/i.test(prompt()),prompt())
  press('KeyE');check('The window opens',!!open());await picture('counter')
  ;[...document.querySelectorAll('#panel button')].find(b=>/আজকের টিকিট/.test(b.innerText))?.click();await pass(.6)
  check('One ticket, paid once',g.cash===400&&!!g.novotheatre.ticket(),'৳'+(500-g.cash));if(open())await shut()
  let lost=await along([S(-31.6,60.4),S(...P.gateAt(0,3)),S(...P.gateAt(0,-3)),S(-31,41.5),turn(39.6,-.56),turn(30,-.5),wing(3.9,2.7),wing(3.4,-4.6),wing(3.4,-9),H(-25.6,4.2),H(-24,-3),H(-19,-2.6),H(-14.2,-2)],{near:.6,limit:60})
  check('Up the steps and into the hall',!lost&&g.pos.y>2,g.pos.y.toFixed(1)+' m up')
  lost=await along([H(-13,6.6),H(0,5.9),H(0,.9)],{near:.5});check('A free chair',!lost&&/sit/i.test(prompt()),prompt());await picture('hall')
  press('KeyE');check('Seated',!!g.seat);check('The show begins',await pass(60,()=>g.novotheatre.show.running),g.clock.label)
  const heard=new Set();let best=0
  check('and ends by itself',await pass(110,()=>{const c=document.querySelector('.voice-cue:not([hidden])')?.innerText;if(c)heard.add(c);if(!best&&g.novotheatre.show.t>26)best=1;return !g.novotheatre.show.running}),heard.size+' captions')
  check('with something said',heard.size>4);if(g.seat)press('KeyE');await pass(1);check('Standing again',!g.seat)
  lost=await along([H(0,5.9),H(-13,6.6),H(-14.2,-2),H(-20.4,-2.8),H(-24,-3),H(-25.6,4.2),wing(3.4,-9),wing(3.4,-4.6),wing(3.9,2.7),turn(30,-.5)],{near:.6,limit:60});check('Out into the daylight',!lost)

  // The museum: the bridge, the plaza, the map and the tanks
  await put(...L(26,76.2),{seconds:10});check('The museum wakes up',await pass(40,()=>g.militaryMuseum.ready),g.clock.label)
  const [du,dv]=M.face(M.entrance.t,-M.recess)
  lost=await along([L(28.1,66),L(28.1,55.4),L(25,41),L(23,21),L(du,dv+1.4)],{near:.6,limit:60});check('Over the bridge to the door',!lost,prompt());await picture('museum')
  press('KeyE');await pass(1);if(open())await shut()
  await along([L(23,21),L(15,54.4)],{near:.5});press('KeyE');await pass(.4);check('The map of the grounds',!!open());await picture('map');if(open())await shut()
  const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>ring(r,a+(b-a)*i/n))
  lost=await along([L(23,21),L(15,2),L(-7,1.4),...arc(47,31.5,90,14),ring(44.4,92),...arc(37.8,95,131,5)],{near:.7,limit:60});check('Up the ramp to the tanks',!lost&&g.pos.y>1,g.pos.y.toFixed(1)+' m up');await picture('ring')
  at(18.4);await put(...L(25,41),{seconds:4});check('Led to the gate at closing time',await pass(90,()=>!near(L(25,41))),g.pos.toArray().map(Math.round).join())
  await put(-428,3112,{seconds:4});check('Far away nobody is kept',!g.novotheatre.people?.size,''+(g.novotheatre.people?.size||0))
}

// The southern campus: Curzon Hall at the bell, the stalls and the fountain of
// Doyel Chattar, the steps of the Shaheed Minar, and the quiet of 21 February.
export const south=async({check,pass,press,put,at,along,prompt})=>{
  const {stall,spot}=await import('/src/campus-south-plan.js'),part=g.campusSouth,S=()=>part.state
  const yard=(id,seconds)=>{const t=g.landmarks.byId.get(id).target;return put(t.x,t.z,{yaw:t.yaw||0,seconds})}
  g.settings.weather='Daylight';g.settings.festival='None';g.cash=500
  for(let i=0;i<4;i++){at(9.8);if(!g.clock.friday&&new Date(g.clock.ordinal*864e5).getUTCDay()!==6)break}
  await yard('curzon',14);check('Curzon Hall is awake',S().people>2,S().people+' people');await picture('curzon')
  at(16.8);await put(92,3546,{seconds:12});check('Somebody minds the stalls',S().people>2,S().people+' people');await picture('stalls')
  for(const [id,a,o] of [['clay',-.6,1.5],['plants',3.6,1.5]]){
    const [x,z]=spot(stall(id),a,o);await put(x,z,{seconds:1.2});const cash=g.cash;check('For sale: '+id,/Buy/.test(prompt()),prompt())
    press('KeyE');await pass(.8);check('paid',cash>g.cash,'৳'+(cash-g.cash));const now=g.cash;press('KeyE');await pass(.8);check('and only once',g.cash===now)
  }
  at(18.2);await yard('doyel',9);check('The fountain plays',!!S().fountain);await picture('doyel')
  at(17);await yard('minar',14);check('People at the Shaheed Minar',S().people>2,S().people+' people')
  const M=g.landmarks.byId.get('minar'),W=(u,v)=>{const p=M.world([u,v]);return [p.x,p.z]};await picture('minar')
  const lost=await along([W(-10.3,14),W(-10.3,4),W(-10.3,-6),W(-10.3,-13.4)],{near:.5,limit:40})
  check('Up the steps on foot',!lost&&g.pos.y>1.4,g.pos.y.toFixed(2)+' m up')
  check('A place on the kerb',/Sit/.test(prompt()),prompt());press('KeyE');await pass(2);check('Seated',!!g.seat);await picture('kerb');press('KeyW');await pass(.5);check('Up with a step',!g.seat)
  await put(-428,3112,{seconds:5});check('Far away nobody is kept',!S().people,''+S().people)
}

// The western campus: a class at Kala Bhaban, the banyan, old books and tea at
// Hakim Chattar, the line before the library opens, the clay yard of Charukala.
export const west=async({check,pass,press,put,at,along,prompt})=>{
  const {seats,readable,tea}=await import('/src/campus-west.js'),part=g.campusWest,S=()=>part.state,site=id=>g.landmarks.byId.get(id)
  const stand=(id,p,o={})=>{const w=site(id).world(p);return put(w.x,w.z,{y:o.y||0,yaw:site(id).yaw+(o.yaw||0),seconds:o.seconds??1.2})}
  const working=hour=>{for(let i=0;i<5;i++){at(hour);if(!g.clock.friday&&new Date(g.clock.ordinal*864e5).getUTCDay()!==6)break}}
  g.settings.weather='Daylight';g.settings.festival='None';g.cash=500;working(11)
  await stand('arts',[0,40],{seconds:14});check('Kala Bhaban is awake',S().people>3,S().people+' people: '+S().active.join(' '));await picture('arts')
  for(const [id,s] of Object.entries(seats)){
    await stand(s.site,s.step,{y:s.y,seconds:3});if(!check('A place: '+id,!!prompt()&&!/Read|Tea|Look/.test(prompt()),prompt()))continue
    press('KeyE');await pass(4);check('Seated',!!g.seat);const talk=await pass(12,()=>!!document.querySelector('.living-cue')?.textContent);await picture('seat-'+id);check('Somebody speaks',!!document.querySelector('.living-cue')?.textContent,document.querySelector('.living-cue')?.textContent?.slice(0,60))
    press('KeyW');await pass(.6);check('Up with a step',!g.seat)
  }
  let read=0;for(const [id,r] of Object.entries(readable)){await stand(r.site,r.at,{y:['plaque','library','books'].includes(id)?0:.6});if(prompt()){press('KeyE');await pass(.4);const page=document.querySelector('.sheet.living');if(page?.offsetParent&&page.innerText.length>60)read++;page?.querySelector('[data-shut]')?.click();await pass(.4)}else console.log('no prompt at',id)}
  check('Boards, stones and old books can be read',read===Object.keys(readable).length,read+' of '+Object.keys(readable).length)
  // In by the steps of the wing, along the corridor and through the class door.
  working(11.2);await stand('arts',[20.36,1.5],{seconds:4});const inside=[[20.36,-4.7],[14,-4.7],[14,-7.1],[15.3,-7.2],[15.3,-10.7],[22.7,-10.7],[22.64,-9]].map(p=>{const w=site('arts').world(p);return [w.x,w.z]})
  const lost=await along(inside,{near:.45,limit:60});check('On foot from the lawn to the last desk',!lost&&/class/i.test(prompt()),(lost?'stuck '+JSON.stringify(lost):'')+' '+prompt()+' '+g.pos.y.toFixed(2)+' m');await picture('class')
  working(17);await stand('hakim',tea.at,{seconds:6});let cash=g.cash;check('Tea at Hakim Chattar',/tea/i.test(prompt()),prompt());press('KeyE');await pass(1);press('KeyE');await pass(7);check('paid once',cash-g.cash===tea.price,'৳'+(cash-g.cash));await picture('hakim')
  working(7.5);await stand('library',[0,32],{seconds:14});check('A line before the library opens',S().active.some(k=>/line|library/.test(k)),S().active.join(' '));await picture('library')
  working(15);await stand('charukala',[0,34],{seconds:12});check('Charukala is awake',S().people>2,S().people+' people');await picture('charukala')
  working(23.7);await stand('arts',[0,40],{seconds:6});check('At night only the guard',S().people<=2,S().people+' people')
  await put(-1718,-712,{seconds:4});check('Far away nobody is kept',!S().people&&!S().kits.length,S().people+' '+S().kits.length)
}

// Old Dhaka: through two lanes among rickshaws, porters and a handcart, tea on
// the bench, the yard behind Shankhari Bazar, and the hours of the shutters.
export const lanes=async({check,pass,press,put,at,prompt,wait})=>{
  const {bars}=await import('/src/old-lane-ride.js'),old=g.oldLanes
  const go=async(id,local,a=0,seconds=1)=>{const s=g.landmarks.byId.get(id),p=s.world(local);await put(p.x,p.z,{yaw:s.yaw+a,seconds:0});await pass(60,()=>old.place?.id===id&&old.place.ready);await pass(seconds)}
  // Somebody who looks where they go: the shortest open way past walls and
  // wheels, looked up twice a second.
  async function through(id,goal,limit=90){
    const s=g.landmarks.byId.get(id),S=.15,W=Math.floor(s.w/S),H=Math.floor(s.d/S),free=new Uint8Array(W*H)
    const mid=k=>[(k%W+.5)*S-s.w/2,(Math.floor(k/W)+.5)*S-s.d/2],cell=(u,v)=>Math.min(H-1,Math.max(0,Math.floor((v+s.d/2)/S)))*W+Math.min(W-1,Math.max(0,Math.floor((u+s.w/2)/S)))
    for(let k=0;k<W*H;k++){const p=s.world(mid(k)),h=g.landmarks.height(p.x,p.z,.1,.29);free[k]=h===undefined||h!==null&&h<.5?1:0}
    const wheels=()=>old.place?.scenes.flatMap(q=>q.jam?.cars||(q.body?[q.body]:[]))||[]
    const plan=(u,v)=>{
      const cars=wheels(),dist=new Int32Array(W*H).fill(-1),line=[cell(...goal)];dist[line[0]]=0
      for(let h=0;h<line.length;h++){const k=line[h];for(const q of [k-1,k+1,k-W,k+W])if(q>=0&&q<W*H&&free[q]&&dist[q]<0){const [a,b]=mid(q);if(cars.some(c=>bars(c,a,b,u,v)))continue;dist[q]=dist[k]+1;line.push(q)}}
      let k=cell(u,v),best=1e9;if(dist[k]<0)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const q=cell(u,v)+i+j*W;if(dist[q]>=0&&Math.hypot(i,j)<best){best=Math.hypot(i,j);k=q}}
      if(dist[k]<0)return null
      for(let n=0;n<4&&dist[k]>0;n++)k=[k+1,k-1,k+W,k-W].reduce((a,q)=>dist[q]>=0&&dist[q]<dist[a]?q:a,k)
      return mid(k)
    }
    let t=0,aim=null,held=0,most=0;g.input('KeyW',true)
    for(let i=0;t<limit;t+=1/30,i++){
      const [u,v]=s.local(g.pos.x,g.pos.z);if(Math.hypot(goal[0]-u,goal[1]-v)<.9)break
      if(i%8===0){aim=plan(u,v);await wait(1)}
      const x=g.pos.x,z=g.pos.z;if(aim){const p=s.world(aim);g.input('KeyW',true);g.camYaw=g.yaw=Math.atan2(g.pos.x-p.x,g.pos.z-p.z)}else g.input('KeyW',false)
      step(1/30);if(Math.hypot(g.pos.x-x,g.pos.z-z)<.004)most=Math.max(most,++held/30);else held=0
    }
    g.input('KeyW',false);step(1/30);return {ok:t<limit,text:t.toFixed(0)+' s, longest halt '+most.toFixed(1)+' s, '+old.place?.size+' people'}
  }
  g.settings.weather='Daylight';g.settings.festival='None';g.cash=500
  const working=hour=>{for(let i=0;i<4;i++){at(hour);if(!g.clock.friday)break}};working(12.2)
  for(const [id,a,b] of [['tatibazar-lane',[4.7,24.6],[-.1,-24.4]],['chawk-lane',[7.7,-24.6],[.4,24.8]],['shankhari',[-4.5,10.9],[9.25,10.9]]]){
    await go(id,a,0,8);await picture(id);const there=await through(id,b);check('Through '+id,there.ok,there.text);const back=await through(id,a);check('and back',back.ok,back.text)
  }
  await go('shankhari',[-3.2,-3.1],0,3);check('The yard behind the houses',old.place.size>0&&g.pos.y<.5);await picture('yard')
  await go('tatibazar-lane',[-2.4,-4.3],Math.PI/2);let cash=g.cash
  if(check('Tea at the bench',/tea/i.test(prompt()),prompt())){press('KeyE');await pass(12);check('Seated, paid once',!!g.seat&&cash-g.cash===20,'৳'+(cash-g.cash));await picture('tea');press('KeyW');await pass(.5);check('Up again',!g.seat)}
  working(16);await go('chawk-lane',[-8.55,-24.9],Math.PI,2);cash=g.cash;check('Ghugni from the cart',/Ghugni/.test(prompt()),prompt());press('KeyE');await pass(1);check('paid once',cash-g.cash===30,'৳'+(cash-g.cash))
  const openings=[];working(7.5);for(const hour of [7.5,12.5,20,23.5]){if(hour>8)at(hour);await go('tatibazar-lane',[3.15,18],0,3);openings.push([hour,old.place.walkers,old.place.shops.filter(s=>s.k>.5).length])}
  check('People and shutters follow the clock',openings[1][1]>openings[0][1]&&openings[1][1]>openings[3][1]*2&&openings[1][2]>openings[3][2],openings.map(([h,n,s])=>h+' h: '+n+' walking, '+s+' open').join(' · '));await picture('late')
  await put(-428,3112,{seconds:4});check('Far away nobody is kept',!old.place)
}

// A cold start: nothing of the districts is there before the player comes
// near, everything is within a few seconds, and it works at once.
export const approach=async({check,put,pass,open,wait,shut})=>{
  const hub=g.living,has=()=>hub.parts.map(p=>p.name)
  await wait(1500);step(1/60);check('At the start only what is near',has().length<8,has().join(' '))
  const stops={tsc:[-428,3112],bijoySarani:[-1118,-520],novotheatre:[-1290,-350],july:[-2672,-520],oldLanes:[880,5290],gulshanBanani:[1100,-3330],uttaraNikunja:[2030,-7380],arrivals:[1180,-9560]}
  for(const [name,[x,z]] of Object.entries(stops)){
    const before=has().includes(name),began=performance.now();await put(x,z,{seconds:0})
    let there=false;while(performance.now()-began<9000&&!(there=has().includes(name))){step(1/60);await wait(15)}
    check(name+' arrives',there,before?'was there already':((performance.now()-began)/1000).toFixed(1)+' s')
  }
  check('The order of the parts is kept',hub.parts.every((p,i,a)=>!i||p.order>a[i-1].order),has().join(' '))
  // The page with the activities fetches the rest and shows their cards.
  g.openActivities('near');await wait(2500);check('The activity page asks for all',hub.complete,has().length+' parts');check('and lists them',hub.rows().every(r=>document.querySelector('[data-out="'+r.id+'"]')||!r.id),hub.rows().map(r=>r.id).join(' '))
  await picture('page')
}

// Rare moments: an ambulance and a power cut at the Bijoy Sarani crossing, and
// the menu opened in the middle of a talk at TSC.
export const special=async({check,pass,press,open,put,at,wait,walkTo,prompt})=>{
  const plan=await import('/src/bijoy-plan.js'),{arms,boxes,order}=plan,{signal,lines}={signal:g.bijoySarani.signal,lines:g.city.signal.lines}
  const box=boxes.find(b=>b.id==='control');at(11);g.settings.weather='Dynamic'
  await put(box.x+Math.sin(box.yaw)*3.4,box.z+Math.cos(box.yaw)*3.4,{y:.13,seconds:16})
  // Behind somebody who waits at a red light, as in a real queue.
  let sent=null,arm=null,at0=0
  const send=()=>{
    for(const c of g.traffic.drivers){
      const line=c.active&&lines.get(c.segment?.edge)
      if(!line||c.segment.a!==line.from||signal.lights[line.arm]!=='red'||signal.until(line.arm)<26||line.at-c.station>40)continue
      const from=line.at-c.station+46
      if(line.at-from<4)continue
      const v=g.traffic.summon('ambulance',g,c.segment,line.at-from,{fresh:true})
      if(v){v.siren=true;v.wide=true;arm=line.arm;at0=g.time;return v}
    }
  }
  await pass(400,()=>!!(sent=send()))
  if(check('An ambulance joins a queue at red',!!sent,arm)){
    const due=signal.until(arm),left=()=>{const line=lines.get(sent.segment?.edge);return line&&sent.segment.a===line.from?line.at-sent.station:-1}
    const green=await pass(40,()=>signal.lights[arm]==='green')
    check('Its side gets green early',green&&g.time-at0<due,(g.time-at0).toFixed(1)+' s instead of '+due.toFixed(1))
    check('and nobody else has it',order.every(id=>id===arm||signal.lights[id]==='red'));await picture('ambulance')
    check('It comes through',await pass(40,()=>!sent.active||left()<0),(g.time-at0).toFixed(1)+' s after it came');sent.siren=false
    const others=order.filter(id=>id!==arm),seen=new Set();await pass(120,()=>{for(const id of others)if(signal.lights[id]==='green')seen.add(id);return seen.size===others.length})
    check('Afterwards every other side has its turn',seen.size===others.length,[...seen].join())
  }
  // Load shedding. The calendar has one on some evenings.
  let found=false
  for(let day=0;day<30&&!found;day++)for(let h=19.5;h<23&&!found;h+=.25){at(h);found=!!g.clock.blackout}
  if(check('An evening with a power cut',found,g.clock.stamp)){
    await pass(3);check('The lights are dead',signal.mode==='dark',signal.mode)
    const turns=new Set(),cars=g.traffic.drivers.filter(c=>c.active).length;let clash=0
    await pass(20,()=>{const open=order.filter(id=>signal.lights[id]==='green');open.forEach(id=>turns.add(id));if(open.length>1)clash++;return false})
    check('An officer keeps the turns',turns.size>0&&!clash&&cars>4,[...turns].join()+', '+cars+' vehicles');await picture('dark')
    check('Power is back',await pass(60,()=>!g.clock.blackout)&&(await pass(3),signal.mode!=='dark'),signal.mode+' '+g.clock.stamp)
  }
  g.settings.weather='Daylight'

  // The menu in the middle of a talk
  const du=await import('/src/du-plan.js'),{hall,toPlot,rowZ}=du,{isAct}=await import('/src/programme-clock.js'),site=g.landmarks.byId.get('tsc')
  const W=([u,v])=>{const p=site.world([u,v]);return [p.x,p.z]},H=(x,z)=>W(toPlot(x,z))
  at(17);await put(...H(0,11),{yaw:site.yaw+hall.yaw,seconds:10})
  const talk=g.tsc.now.plan.find(p=>isAct(p.item)&&p.start>g.clock.minute);at((talk.start+4)/60);await pass(6)
  let seat='';for(let r=12;r>2&&!seat;r--){await walkTo(...H(0,rowZ(r)-.44),{near:.3,limit:12});for(const side of [1,-1]){g.yaw=g.camYaw=site.yaw+hall.yaw+side*Math.PI/2;step(1/60);if(/Sit down/.test(prompt())){seat=prompt();break}}}
  press('KeyE');check('In a seat during a talk',!!g.tsc.seat&&g.tsc.now.slot?.item.id===talk.item.id,talk.item.en)
  await pass(3);const t=g.tsc.now.t
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));await wait(400)
  const shown=!!open();check('Escape opens the menu over it',shown);await wait(2500)
  check('The talk waits for us',Math.abs(g.tsc.now.t-t)<.6,t.toFixed(1)+' s → '+g.tsc.now.t.toFixed(1)+' s')
  open()?.querySelector('[data-id="play"],[data-id="resume"],.primary,button')?.click();await wait(400)
  check('Back in the same seat',!open()&&!!g.tsc.seat);await pass(3)
  check('and it goes on from there',g.tsc.now.t-t>2&&g.tsc.now.t-t<5,g.tsc.now.t.toFixed(1)+' s')
  // The phone (Alap) from the seat
  press('KeyP');await pass(1);await wait(300);await picture('phone')
  check('The phone does not throw anybody out',!!g.tsc.seat||!!g.alap?.active||!!open(),(g.alap?.active?'phone open ':'')+(open()?'page open':''))
  if(open())open().querySelector('[data-shut],.close,button')?.click();g.alap?.close?.();await wait(300);await pass(2)
  check('Afterwards all is as before',!open()&&(g.tsc.seat?!!g.seat:!g.seat),g.tsc.seat?'still seated':'standing')
}

