import {stitchName} from './sleeve-story.js'

// The phone launches the real activity and reads the same progress the
// original venue uses. Only events without an existing journal need flags.
export const activities=[
  ['kite','Shakrain rooftop duel','Read the gusts and win two passes.','play:kite'],
  ['umpire','The disputed catch','Scrub the replay and rule on three appeals.','play:umpire'],
  ['wedding','Wedding album','Join the wedding photographer on location.','tour:wedding'],
  ['party','Wedding reception','Organise a gathering and serve your guests in Lane 12.','district:party'],
  ['paint','Rickshaw studio','Choose a canopy, trim and painted motif.','play:paint'],
  ['tong','Run a tea stall','Hire a tea maker and serve customers.','district:counter'],
  ['flat','Keys to the city','Buy an apartment in Homes, then furnish it here.','district:home'],
  ['cloth','Garment workshop','Order fabric, hire staff and make your first sale.','business:cloth'],
  ['bus','Local bus operator','Select a route and drive a four-stop shift.','buses'],
  ['pickup','Airport pickup','Drive a sedan or CNG to collect a traveller at Shahjalal.','job:pickup'],
  ['car','Used car yard','Buy, restore and resell a vehicle in Lane 12.','district:car'],
  ['fish','Daybreak catch','Land fish and sell them at today’s river prices.','play:fish'],
  ['cook','Kitchen at home','Cook khichuri at your apartment stove.','district:home'],
  ['boishakh','Charukala fair','Print a mask and help the artists set up at TSC.','tour:boishakh'],
  ['concert','Rooftop sessions','Book the show and manage the crowd.','play:concert'],
  ['investigation','Nila investigates','Gather evidence for a local report.','tour:investigation'],
  ['rare','Only in Dhaka','Photograph unusual moments around the city.','tour:rare'],
  ['dispatch','Courier company','Hire riders and send your first parcel.','business:dispatch'],
  ['shortcut','The hidden roof crossing','Take the warehouse stairs on the right. Follow the roof to the gap and press E.','rooftop'],
  ['relief','Monsoon relief','Deliver supplies to families cut off by flooding.','tour:relief'],
  ['friends','Tea by the lake','Get to know a neighbour over tea at Sarobar.','district:friends'],
  ['eid','Eid orders','Trade seasonal gift boxes and host an Eid lunch.','season'],
  ['collect','The embroidery collection','Find Rupa’s stitch and own a wedding outfit.','sleeve:market'],
  ['missing','The missing phone','Ask around Chawk and follow the clues onto the roof.','tour:missing']
]
export function completed(g){
  const {ledger:l,outings:{portfolio:p}}=g,m=l.moholla
  const done=new Set(l.completed)
  for(const key of ['wedding','boishakh','investigation','rare','relief','missing'])if(p.wins[key])done.add(key)
  for(const key of ['tong','cloth','dispatch'])if(l.units[key]?.sold&&l.units[key].staff)done.add(key)
  for(const [id,n] of Object.entries(l.games.wins))if(n)done.add(id)
  if(m.lastParty==='wedding')done.add('party')
  if(m.lastParty==='eid')done.add('eid')
  if(p.homes.some(id=>m.furniture[id]||p.furniture.includes(id)))done.add('flat')
  if(m.dinner)done.add('cook')
  if(m.flips)done.add('car')
  if(Object.values(m.contact).some(c=>c.bond))done.add('friends')
  if(l.sleeve.wearers&&JSON.parse(g.fitting.serialize()).some((v,i)=>v.owned.includes(3)&&(l.sleeve.wearers&(1<<i))))done.add('collect')
  return done
}

export function createCityLife(g,{row,sub,note}){
  function complete(id){
    const list=g.ledger.completed
    if(!list.includes(id)&&activities.some(a=>a[0]===id)){
      list.push(id)
      g.saveWallet()
    }
  }
  function story(){
    const s=g.sleeve.state
    const airport=['ready','search','found'].includes(s.stage)||s.photo&&s.stage==='book'
    const recorded=s.pattern||s.photo
    const photo=g.sleeve.print()
    return '<div class="stitch-story">'+(photo?'<img alt="Rupa at New Market" src="'+photo+'">':'')+
      '<small lang="bn">রূপার গল্প · নিউ মার্কেট</small><strong>The Embroidered Sleeve</strong>'+
      note(g.sleeve.step)+'</div>'+
      (recorded?row('sleeve:note',stitchName(s.pattern||'blue'),s.photo?'Family photograph · Runa’s voice note':'Rupa · Voice note','▶'):'')+
      (airport?arrivals()+market():market()+arrivals())
  }
  const market=()=>row('sleeve:market','New Market',['search','found'].includes(g.sleeve.state.stage)?
    'Rupa is away at Terminal 3.':'Press M inside to find Rupa.','Visit')
  const arrivals=()=>row('sleeve:airport','Terminal 3','Arrivals · middle doors','Visit')
  function activityRow([id,name,description,action],index,done){
    if(id==='collect'&&['ready','search','found'].includes(g.sleeve.state.stage))action='sleeve:airport'
    return row(action,name,description,done.has(id)?'✓':String(index+1).padStart(2,'0'))
  }
  function content(detail){
    if(detail==='eid'){
      const n=g.ledger.boxes,open=g.clock.eid
      return sub('ঈদের বাজার · Eid boxes')+
        note('Pack dates, sweets and a card for ৳65. On Eid, sell gift boxes to a company for ৳105 each. Up to six orders a day.')+
        note(n.stock+' packed · '+(n.day===g.clock.ordinal?n.sold:0)+' sold today'+(open?' · Eid orders open':' · Select Eid in festival settings to take orders.'))+
        row('giftbox:pack','Pack a gift box','Six boxes fit on the shelf','৳65',g.cash<65||n.stock>=6)+
        row('giftbox:sell','Fill an Eid order','One box per guest','+৳105',!open||!n.stock||n.day===g.clock.ordinal&&n.sold>=6)+
        row('district:party','Host an Eid lunch','Invite someone in Lane 12')
    }
    const done=completed(g)
    return story()+sub('Around Dhaka  ·  '+done.size+' / '+activities.length)+
      activities.map((entry,i)=>activityRow(entry,i,done)).join('')
  }
  function boxes(action){
    const b=g.ledger.boxes
    if(b.day!==g.clock.ordinal){b.sold=0;b.day=g.clock.ordinal}
    if(action==='pack'&&b.stock<6&&g.cash>=65){b.stock++;g.cash-=65}
    else if(action==='sell'&&b.stock&&g.clock.eid&&b.sold<6){
      b.stock--;b.sold++;g.cash+=105;complete('eid')
    }else return 'No order available'
    g.saveWallet()
    return action==='pack'?'Box ready · −৳65':'Eid order delivered · +৳105'
  }
  return {content,complete,boxes,story}
}
