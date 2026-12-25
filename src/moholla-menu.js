import {courses,employees,furniture,neighbours,offers,rent,appraisal,nextService,upgrades,stockTypes,eligible} from './moholla-state.js'
import {yard,locations,partySteps,localAt,business,motor,lease,furnishing,gathering,invite} from './moholla-play.js'
import {trades,unitRate,settle} from './para-life.js'
import {profile} from './foot-talk-life.js'
import {homes} from './city-errands.js'

const pages=[
  ['counter','ব্যবসা','Food & staff','M3 11h15v4a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM18 12h2a2 2 0 0 1 0 4h-2M7 8q-2-2 0-4M12 7q-2-2 0-4'],
  ['build','জমি','Property','M3 11l9-8 9 8M6 9v12h12V9M10 20v-7h4v7'],
  ['car','গাড়ি','Used vehicles','M4 10l2-5h12l2 5M3 11h18v7H3zM6 14h2m8 0h2M5 18v2m14-2v2'],
  ['home','সংসার','Home life','M3 13V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v4M2 11h4v4h12v-4h4v8H2zM5 19v2m14-2v2'],
  ['study','পড়াশোনা','Campus','M2 8l10-5 10 5-10 5zM6 10v6q6 5 12 0v-6M22 9v8'],
  ['friends','আড্ডা','People','M5 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 20v-2a6 6 0 0 1 12 0v2M15 4a3 3 0 0 1 0 6M16 13q6 0 6 6'],
  ['party','দাওয়াত','Gatherings','M2 4q10 6 20 0M4 5l3 6 3-4M14 7l3 4 3-6M6 20l2-6m10 6-2-6M12 17v3']
]
const icons=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const tk=n=>'৳'+n.toLocaleString('en-US')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const many=(a,f)=>a.map(f).join('')
const note=(title,line='')=>'<div class="m-copy"><strong>'+esc(title)+'</strong><span>'+esc(line)+'</span></div>'
const button=(id,t,off=false)=>'<button type="button" data-moholla="'+esc(id)+'"'+(off?' disabled':'')+'>'+esc(t)+'</button>'
const line=(title,copy,actions='')=>'<article>'+note(title,copy)+(actions?'<div class="m-ops">'+actions+'</div>':'')+'</article>'
const heading=t=>'<h3>'+esc(t)+'</h3>'
const image=`<svg viewBox="0 0 375 136" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
 <circle cx="252" cy="85" r="47" fill="#ffe4a4"/>
 <g fill="#b0543e"><path d="M71 136V84h35V71h18v16h41v-9h12V42h25v35h12v21h15V84h22v26h18V54h36V35h22v50h48v51z"/>
 <path d="M181 38h16v5h-16zM192 34h2v6h-2z"/></g>
 <g fill="#673636"><path d="M80 136v-29h41V94h26v6h73v19h45v-8h13V77h37V58h60v78z"/>
 <path d="M162 90V47h2v44zm-7-41h17v2h-17zm-9 10h33v2h-33zM302 73V13h2v60zm-7-50h18v3h-18zM288 32h30v2h-30z"/></g>
 <g fill="none" stroke="#3b3230" stroke-width="1.3"><path d="M90 15Q128 48 165 49Q236 103 302 24L375 1M53 43Q126 72 164 60Q251 106 303 34L375 8M122 0Q237 64 302 23L375 15"/></g>
 <g fill="#233838"><path d="M5 136V87h64V37h16v28h48v49h52v-4h28v26zm238 0v-14h41V90h25V62h25V29h41v107z"/>
 <path d="M309 56q13-20 25 0v8h-25z"/></g>
 <path fill="#ffa45c" d="M95 78h8v13h-8zm17 0h8v13h-8zm182 23h8v12h-8zm17 0h8v12h-8zm33-51h7v14h-7zm16 0h7v14h-7zm-32 51h12v12h-12z"/>
</svg>`

export function neighbourhoodMenu(g){
  let sheet,exit,close,tab='counter',message='',guest='',sale=false
  function dismiss(){sheet=exit=close=null;message='';guest='';sale=false}
  function back(){if(!sheet)return false;if(sale){sale=false;draw();return true}exit();return true}
  const destinations={
    street:['Lane 12','Tatibazar · Through the green gate'],
    curzon:['Curzon Hall','DU · Walk straight into the lecture hall'],
    sarobar:['Rabindra Sarobar','Dhanmondi · Meet on the lake stage']
  }
  function destination(id){
    const [title,hint]=destinations[id]
    const where=id==='street'?yard.world(locations.street):g.landmarks.byId.get(id).entry
    const d=Math.round(Math.hypot(where.x-g.pos.x,where.z-g.pos.z))
    return '<div class="m-place">'+note(title+'  ·  '+(d<1000?d+' m':(d/1000).toFixed(1)+' km'),hint)+
      '<div class="m-ops">'+button('pin:'+id,'Pin')+button('go:'+id,'Visit ↗')+'</div></div>'
  }
  function unit(id){
    const t=trades.find(a=>a[0]===id),b=g.ledger.units[id],c=g.clock
    const {buy,sell,wage}=unitRate(t,c)
    const info=t[6]+':00–'+t[7]+':00  ·  Sales '+tk(sell)+' each'
    if(!b){
      const lock=id==='kitchen'&&(!g.ledger.units.tong?.staff||g.ledger.units.tong.sold<4)
      return line(t[2],lock?'Hire one tea maker and sell four cups to unlock your rice hotel.':info+'  ·  Opens with eight servings',
        button('open:'+id,'Open '+tk(t[3]),lock||g.cash<t[3]))
    }
    const load=Math.min(8,16*b.level-b.stock)
    const acts=button('withdraw:'+id,'Collect '+tk(b.till),!b.till)+button('stock:'+id,'Stock '+load+' · '+tk(load*buy),load<1||g.cash<load*buy)+
      (b.level<3?button('expand:'+id,'Branch '+tk(b.level*t[3]),g.cash<b.level*t[3]):'')
    const people=many(employees[id].slice(0,b.staff),([bn,name,job])=>line(bn+' · '+name,job+'  ·  '+tk(wage)+' per selling hour'))
    const next=employees[id][b.staff]
    return heading(t[2]+'  ·  '+b.level+(b.level===1?' branch':' branches'))+
      line(b.stock+'/'+b.level*16+' servings  ·  '+b.sold+' sold',info,acts)+people+
      (next?line('Hire '+next[1]+' · '+next[2],tk(wage)+' hourly, deducted automatically when selling.',button('hire:'+id,tk(buy*5),g.cash<buy*5)):'')
  }
  function page(){
    const m=g.ledger.moholla,d=g.clock.ordinal,p=g.outings.portfolio
    if(tab==='counter')return destination('street')+
      '<p>Run the counters on the left. Press E to serve a group once an hour. Staff keep selling while you explore. Collect your earnings here.</p>'+
      unit('tong')+unit('kitchen')+line('Personal orders',m.served+' served  ·  '+(m.lesson===3?'Certified · ৳9 tips per guest':'Earn a campus certificate to raise your tips.'))
    if(tab==='build')return destination('street')+
      '<p>Find the green property board behind the garage. Press E at the plot to commission each stage, then choose a tenant here.</p>'+
      '<div class="m-track">'+many(upgrades,([task,cost],i)=>line((i+1)+'  '+task,i<m.lot?'Complete':i===m.lot?'Ready on site  ·  '+tk(cost):tk(cost)))+'</div>'+
      (m.tenant?line(m.tenant===1?'Dey family':'Ahmed family','Rent due '+tk(rent(m,d))+'  ·  Lifetime '+tk(m.paid)+'  ·  Press E at the plot to collect up to seven days.'):
        heading('Tenant applications')+line('Dey family · ৳105 a day','Move-in ready.',button('lease:1','Accept',m.lot<3))+
        line('Ahmed family · ৳139 a day','Includes appliance fitting for ৳235.',button('lease:2','Accept',m.lot<3||g.cash<235)))
    if(tab==='car'){
      const type=m.vehicle,car=p.garage[type],at=localAt(g,locations.garage,4.8),job=nextService(car)
      const value=appraisal(type,car)
      return destination('street')+
        '<p>Choose a vehicle to inspect in the garage on the right. Walk up to the bay to buy, repair or sell it. One used purchase per day.</p>'+
        '<div class="m-ops m-choices">'+many(stockTypes,id=>button('choose:'+id,offers[id].title,type===id))+'</div>'+
        (g.ledger.impound[type]?line('Impounded','Open the Garage app to release this ride.'):car?
          line(offers[type].title+' · '+Math.round(100-car.damage*100)+'% condition',
            ['Owned',Math.round(100-(car.dirt||0)*100)+'% clean',car.tyres?'Monsoon tyres':'',car.tune?'Tuned':'',car.paint===0x136979?'Custom paint':''].filter(Boolean).join('  ·  '),
            button('drive','Drive',!at)+button('sell',sale?'Confirm '+tk(value):'Sell '+tk(value),!at))+
          (job?line('Workshop',job[0],button('service',tk(job[1]),!at||g.cash<job[1])):line('All upgrades installed')):
          line(offers[type].title+'  ·  56% condition · 20% clean',m.bought===d?'Come back tomorrow.':'Includes registration and keys.',button('buy',tk(offers[type].cost),!at||m.bought===d)))+
          line(at?'At the garage':'Visit the garage on foot',m.flips+' sold through Lane 12')
    }
    if(tab==='home')return '<p>Press E at the stove to cook khichuri for ৳22. Step inside the tiled washroom for a shower and an energy boost. Use the table to pass half an hour.</p>'+
      many(homes,([id,title])=>{
        const own=p.homes.includes(id),ready=eligible(g,id),item=furniture[m.furniture[id]]
        return line(title,ready?((own?'Owned':'Rented')+'  ·  '+(item?item[0]:'Fully furnished')):id==='chawk'?'Rent today and take the outside stairs.':'Buy in Alap → Homes.',
          ready?button('go:flat-'+id,'Visit ↗')+(item?button('decor:'+id,'Install '+tk(item[1]),g.cash<item[1]):''):id==='chawk'?button('rent','Rent · ৳90',g.cash<90):'')
      })
    if(tab==='study'){
      const active=courses[m.lesson]
      return destination('curzon')+'<p>Follow the centre aisle to the lecture marker. Press E for the lesson. At the front, stand left or right and press E to answer.</p>'+
        line(m.lesson+'/3  ·  Business certificate',active?'Each pass pays ৳75. Earn ৳180 for the final and higher tips.':'Graduated  ·  Your Lane 12 shift pays ৳9 per guest.')+
        many(courses,([title,lesson,q],i)=>line(title,i<m.lesson?'Passed':i===m.lesson?m.studied?lesson+'  '+q:'Attend in person at Curzon Hall.':'Complete the previous lesson.'))
    }
    if(tab==='friends'){
      const partner=neighbours.find(n=>m.partner===n.id)
      return destination('sarobar')+'<p>Invite a neighbour to the lake stage for tea. Meet in person twice on separate days to unlock dates. One guest at a time.</p>'+
        (partner?line('Dating '+partner.name,partner.bn+'  ·  '+m.contact[partner.id].dates+' dates',button('end','Stay friends')):'')+
        many(neighbours,n=>{
          const q=m.contact[n.id],here=m.invite===n.id,today=q.last===d
          return line(n.bn+'  ·  '+n.name+'  ·  '+q.bond+'/9',n.work+'  ·  '+(today?'Met today':here?(m.date?'Date':'Tea')+' at Sarobar':n.plan),
            here?button('cancel','Cancel invite'):button('invite:'+n.id,'Tea',today)+
            (!partner||partner===n?button('date:'+n.id,'Date · ৳45',today||q.bond<2||g.cash<45):''))
        })
    }
    const pals=Object.values(g.ledger.book).filter(p=>p.bond&&!p.offence).slice(-5).reverse()
    return destination('street')+(m.party?line(m.party==='eid'?'Eid lunch':'Wedding reception','Step '+(m.partyStep+1)+' of 3  ·  '+partySteps[m.partyStep]+'  ·  Press E in the courtyard.'):
      m.partyDay===d?line('Celebration complete','The courtyard is still open. Book another gathering tomorrow.'):
      line('Host a family gathering','Serve a tray, welcome the guests and light the lamps. Earn a connection and 30 rep.',
        button('book:wedding','Wedding · ৳120',g.cash<120)+button('book:eid','Eid · ৳45',!g.clock.eid||g.cash<45))+
      heading('Invite a street friend')+(pals.length?many(pals,p=>line(profile(p.id,p.trade).name,profile(p.id,p.trade).job+'  ·  '+p.area,
        button('guest:'+p.key,guest===p.key?'Invited':'Add guest',guest===p.key))):'<p>Greet people in the street to invite someone. You can also host without a guest. Eid lunches open during Eid.</p>'))
  }
  function draw(hold=false){
    if(!sheet)return
    const old=hold?sheet.querySelector('.m-content')?.scrollTop||0:0
    const current=pages.find(a=>a[0]===tab)
    sheet.innerHTML='<section class="moholla" aria-label="My neighbourhood"><div class="m-top">'+
      button('back','‹ Alap')+'<strong>পাড়া  <span>My neighbourhood</span></strong><b>'+tk(g.cash)+'</b>'+button('close','×')+
      '</div><div class="m-main"><div class="m-side">'+
      many(pages,([id,bn,en,path])=>'<button data-moholla="tab:'+id+'" aria-pressed="'+(id===tab)+'">'+icons(path)+'<span>'+en+'</span></button>')+
      '</div><div class="m-content"><div class="m-hero">'+image+'<div><small>'+current[1]+'  /  ঢাকা</small><h2>'+current[2]+'</h2></div></div>'+
      '<div class="m-body">'+page()+'</div></div></div>'+(message?'<output role="status">'+esc(message)+'</output>':'')+'</section>'
    sheet.querySelector('.m-content').scrollTop=old
    const side=sheet.querySelector('.m-side')
    if(side.scrollWidth>side.clientWidth)side.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})
    sheet.firstElementChild.onclick=e=>{
      const key=e.target.closest('button')?.dataset.moholla
      if(key)act(key)
    }
  }
  function act(key){
    const [op,id]=key.split(':'),m=g.ledger.moholla,p=g.outings.portfolio
    message=''
    if(op!=='sell')sale=false
    if(op==='back')return back()
    if(op==='close')return close()
    if(op==='tab'){tab=id;return draw()}
    if(op==='pin'||op==='go'){
      if(g.alap.busy||g.outings.busy||g.delivery||g.heat||g.knockedOut||g.landmarks.remote||g.friend?.riding){
        message='Finish the current activity and return to Dhaka first.'
        return draw(true)
      }
      const dest=id==='street'?{...yard.world(locations.street),name:yard.name,yaw:yard.yaw}:g.landmarks.byId.get(id).target
      if(op==='pin'){
        g.pathTime=0;g.waypoint=g.target={...dest}
        close();g.alert('Route · '+dest.name)
      }else{
        if(id==='street'){
          g.toFoot()
          if(g.type!=='foot'){message='Get out of the vehicle first';return draw(true)}
        }
        g.fastTravel(dest)
      }
      return
    }
    if(['open','stock','expand','withdraw','hire'].includes(op))message=business(g,op,id)
    if(op==='lease')message=lease(g,+id)
    if(op==='choose'){m.vehicle=id;g.saveWallet()}
    if(op==='sell'&&!sale){
      sale=true;message='Confirm to remove the vehicle from your garage.'
      return draw(true)
    }
    if(['drive','buy','sell','service'].includes(op)){
      message=motor(g,op);sale=false
      if(op==='drive'&&g.type===m.vehicle)return close()
    }
    if(op==='rent'&&g.cash>=90&&!eligible(g,'chawk')){
      g.cash-=90;p.rentDay=g.clock.ordinal;g.outings.save();message='Room rented until midnight.'
    }
    if(op==='decor')message=furnishing(g,id)
    if(op==='invite'||op==='date')message=invite(g,id,op==='date')
    if(op==='end'||op==='cancel'){
      if(op==='end')m.partner=''
      m.date=false;m.invite='';g.saveWallet()
    }
    if(op==='guest')guest=id
    if(op==='book')message=gathering(g,id,guest)
    draw(true)
  }
  function render(root,onExit,onClose,selected){
    if(pages.some(a=>a[0]===selected))tab=selected
    sheet=root;exit=onExit;close=onClose||exit
    if(settle(g.ledger,g.clock))g.saveWallet()
    draw()
  }
  return {render,dismiss,back}
}
