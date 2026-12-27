// The walks of living-walk.mjs. Each one runs inside the page, so it may only
// use its argument and what the page has: g (the game), step (one frame) and
// picture (a screenshot).

// TSC: the board, a plate of ফুচকা, tea, the grass, a handbill, then through
// the arcade into the hall, a seat, three views, and out again.
export async function tsc({check,pass,press,open,walkTo,along,reach,put,at,row,shut,prompt}){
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
    await run();check('The second time costs money once',cash-g.cash===200,'৳'+(cash-g.cash)+' · '+alerts.at(-1))
    g.responding=true;const before=g.cash;await run();g.responding=false
    check('An ambulance call is never fined',g.cash===before)
  }
  // Night
  at(23.4);await pass(2)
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
