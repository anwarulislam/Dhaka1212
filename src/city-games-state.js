// Persist rewards and finished work only. A closed competition, appeal or
// booking cannot resume halfway through a decision or collect another prize.
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
const count=(n,limit=1e6)=>Number.isSafeInteger(n)&&n>0?Math.min(n,limit):0
export const games={
  kite:['Shakrain','সাকরাইন','Old Dhaka',145],
  umpire:['The third umpire','তৃতীয় আম্পায়ার','Mirpur',110],
  fish:['Daybreak catch','মাছ ধরা','Sadarghat',0],
  paint:['Rickshaw studio','রিকশা চিত্র','Bangshal',85],
  concert:['Rooftop sessions','ছাদের আসর','Dhanmondi',195]
}
export const pigments=[['Jade','#057163'],['Chilli','#b62b32'],['Indigo','#1b4591'],['Mulberry','#963363']]
export const motifs=['River launch','Water lily','Flying kite']
export const species=['Puti','Rui','Katla']
export function readGames(raw){
  const result={basket:species.map((_,i)=>count(raw?.basket?.[i],5)),art:null,paid:{},wins:{}}
  if(result.basket.reduce((a,b)=>a+b)>5)result.basket.fill(0)
  for(const id of Object.keys(games)){
    result.paid[id]=count(raw?.paid?.[id])
    result.wins[id]=count(raw?.wins?.[id])
  }
  const p=raw?.art
  if(p&&Number.isInteger(p.paint)&&pigments[p.paint]&&Number.isInteger(p.motif)&&motifs[p.motif]&&
    [0,1,2].includes(p.trim))result.art={paint:p.paint,motif:p.motif,trim:p.trim}
  return result
}
export const price=(i,day)=>[32,57,84][i]+((day*13+7*i)%19)
export const basketValue=(book,day)=>book.basket.reduce((sum,n,i)=>sum+n*price(i,day),0)
export function sellFish(g){
  const book=g.ledger.games,payment=basketValue(book,g.clock.ordinal)
  if(!payment)return 0
  book.basket.fill(0)
  g.cash+=payment
  g.saveWallet()
  return payment
}
export function settleRound(g,r){
  if(!r.end||r.settled)return
  r.settled=true
  if(!r.win)return
  const day=g.clock.ordinal,b=g.ledger.games,id=r.id
  if(id==='fish'){
    if(b.basket.reduce((a,n)=>a+n)>=5)return
    b.basket[r.species]++
  }
  if(id==='paint')b.art={paint:r.paint,motif:r.motif,trim:r.trim}
  b.wins[id]++
  if(b.paid[id]!==day){
    b.paid[id]=day
    const pay=games[id][3]
    g.cash+=pay;g.rep+=8
    r.message+=(pay?'  ·  ৳'+pay:'')+'  ·  +8 rep'
  }
  g.cityLife.complete(id)
  g.saveWallet()
}

function result(r,win,message){r.end=true;r.win=win;r.message=message}
function shakrain(r,seed){
  Object.assign(r,{tension:.43,score:0,pass:0,wind:0,progress:0,phase:0,
    message:'Pull in a lull. Feed out in a gust. Keep the bead in the gold zone to cut two of three rival lines.',
    actions:()=>['Pull','Feed line'],
    status:()=>r.score+(r.score===1?' cut':' cuts')+'  ·  Pass '+Math.min(3,r.pass+1)+'/3  ·  Tension '+Math.round(clamp(r.tension)*100)+'%',
    act(i){r.tension+=i===0?.14:-.14},
    step(dt){
      const t=r.time
      r.wind=.55*Math.sin(t*2.05+seed)+.45*Math.cos(t*1.16-r.pass*.3)
      r.tension+=dt*(.33*r.wind-.103)
      if(r.tension>=1||r.tension<=0)return result(r,false,r.tension<=0?'Your kite dropped behind the water tank.':'The line snapped in a gust.')
      r.phase+=dt/4
      if(r.tension>=.44&&r.tension<=.76)r.progress+=dt
      if(r.phase<1)return
      const cut=r.progress>=2.2
      r.pass++
      if(cut)r.score++
      r.phase=r.progress=0
      if(r.pass===3||r.score===2)return result(r,r.score>=2,r.score>=2?'Two lines down! The roof is yours.':'The next roof takes the contest.')
      r.message=cut?'Clean cut! Hold gold for another 2.2 seconds.':'They slipped away. Stay in gold for 2.2 seconds per pass.'
    }
  })
}

// Three shuffled appeals. The first contact frame and rope position are
// shared between the slow-motion view, replay scrubber and ruling.
export function appealFrame(r){
  const t=clamp(r.phase),bounce=r.case===1,onRope=r.case===2
  const u=clamp(t/.78)
  const ballY=bounce?(u<.79?124+234*(u/.79)**2:358-78*clamp((u-.79)/.21)**.66):124+156*u*u
  return {x:74+445*u,y:ballY,shoe:640,rope:onRope?652:708}
}
function umpire(r,seed){
  const facts=['Clean catch, both boots clear.','Ball bounced before the hands closed.','The fielder stepped on the rope.']
  function review(){
    r.case=(seed+r.pass*(seed%2?1:2))%3
    r.phase=0;r.replay=1
    r.message='Watch the ball and the boundary rope. Get two of three appeals right.'
  }
  Object.assign(r,{score:0,pass:0,
    status:()=>r.score+' correct   /   Appeal '+(r.pass+1)+' of 3',
    actions:()=>r.ruled?['Next appeal']:['Out','Not out','Slow replay',r.replay?'Freeze':'Resume'],
    act(i){
      if(r.ruled){r.ruled=false;r.pass++;review();return}
      if(i===2){r.phase=0;r.replay=.34;return}
      if(i===3){if(r.phase>=1)r.phase=0;r.replay=r.replay?0:1;return}
      if(r.phase<.78){r.message='Watch the catch before you decide.';return}
      r.ruled=true;r.replay=0
      const correct=i===+(r.case!==0)
      if(correct)r.score++
      r.message=(correct?'Right. ':'Overturned. ')+facts[r.case]
      if(r.pass===2)result(r,r.score>=2,r.message+' '+r.score+' of 3 correct.')
    },
    step(dt){r.phase=clamp(r.phase+dt*r.replay/2.05);if(r.phase===1)r.replay=0}
  })
  review()
}
function angling(r,seed){
  const fish=seed%species.length
  Object.assign(r,{species:fish,phase:'ready',tension:.35,land:0,bite:1.55+seed%15*.14,
    message:'Cast from the pontoon. Hook when the float dives, then reel in short pulls. Let the fish run before the line snaps.',
    status:()=>r.phase==='line'?'Landed '+Math.round(r.land*100)+'%   /   Tension '+Math.round(r.tension*100)+'%':
      r.phase==='cast'?(r.time>=r.bite?'Bite! Strike now':'Watch the float'):'Buriganga   /   Dawn',
    actions:()=>r.phase==='line'?['Reel','Give slack']:[r.phase==='cast'?'Hook':'Cast'],
    act(i){
      if(r.phase==='ready'){r.phase='cast';r.time=0;return}
      if(r.phase==='cast'){
        if(r.time<r.bite)return result(r,false,'Too early. Wait for the float to dive.')
        r.phase='line';r.time=0;return
      }
      if(i===0){r.tension+=.215;r.land+=.18-.018*fish}
      else{r.tension-=.26;r.land-=.03}
      if(r.tension>=1||r.tension<=0)return result(r,false,r.tension>=1?'The line snapped.':'The hook slipped free.')
      if(r.land>=1)result(r,true,species[fish]+' in your basket.')
    },
    step(dt){
      if(r.phase==='cast'&&r.time>r.bite+1.24)result(r,false,'The fish spat out the bait.')
      if(r.phase!=='line')return
      r.tension+=dt*(.135*Math.sin(r.time*3+seed)-.078)
      r.land=clamp(r.land-.018*dt)
      if(r.tension<=0||r.tension>=1)result(r,false,'The fish got away.')
    }
  })
}
function mural(r,art){
  Object.assign(r,art||{paint:0,motif:0,trim:0},{
    message:'Choose a canopy colour, a painted scene and a border. Fit it to the last rickshaw you rode and your next one.',
    status:()=>pigments[r.paint][0]+'   /   '+motifs[r.motif],
    actions:()=>['Canopy','Scene','Border','Fit panel'],
    act(i){
      if(i===3)return result(r,true,'Rear panel signed and fitted to your rides.')
      const key=['paint','motif','trim'][i]
      r[key]=(r[key]+1)%(i===0?pigments.length:3)
    }
  })
}
export const acts=[['Baul duo',180,1,32],['Campus band',280,3,46],['Poetry',90,0,19],['Drum circle',150,2,27]]
function rooftop(r,seed,clock){
  const blackout=clock.blackout||seed%4===1,request=(seed+clock.ordinal)%(blackout?3:4)
  Object.assign(r,{bill:[],budget:600,power:blackout?4:5,crowd:0,request,blackout,
    message:'Book three different sets for 100 guests. '+acts[request][0]+' adds 18 guests by request. '+(blackout?'Load shedding limits power.':'Keep within the power limit.'),
    status:()=>r.crowd+' guests  ·  ৳'+r.budget+' left  ·  '+r.power+' kW free',
    actions:()=>r.bill.length===3?['Open gates','Undo booking']:acts.map(([n,c,p,v])=>n+'  ·  ৳'+c+' / '+p+' kW / +'+v).concat(r.bill.length?['Undo booking']:[]),
    disabled:i=>r.bill.length<3&&i<4&&(r.bill.includes(i)||acts[i][1]>r.budget||acts[i][2]>r.power),
    act(i){
      if(r.bill.length===3&&i===0)return result(r,r.crowd>=100,r.crowd>=100?'A full house on the roof!':'Too few tickets sold. Include the requested act.')
      const undo=i===4||r.bill.length===3
      if(undo)i=r.bill.pop()
      else r.bill.push(i)
      const sign=undo?-1:1
      r.budget-=acts[i][1]*sign;r.power-=acts[i][2]*sign
      r.crowd+=sign*(acts[i][3]+(i===request?18:0))
    }
  })
}

export function cityRound(id,book,clock,seed=Math.floor(Math.random()*10000)){
  const r={id,time:0,end:false,win:false}
  if(id==='kite')shakrain(r,seed)
  if(id==='fish')angling(r,seed)
  if(id==='umpire')umpire(r,seed)
  if(id==='paint')mural(r,book.art)
  if(id==='concert')rooftop(r,seed,clock)
  return r
}
export function playRound(r,i){
  if(!r.end&&Number.isInteger(i)&&i>=0&&i<r.actions().length&&!r.disabled?.(i))r.act(i)
}
export function advanceRound(r,dt){
  if(r.end)return
  r.time+=dt
  r.step?.(dt)
}
