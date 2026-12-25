// One delivery ledger per address. Unvisited shops are evaluated from the
// calendar, without 270 clocks or a city-wide tick. A quote never reserves
// stock. Only completed sales change the saved balance of a delivery.
const services=new Set(['original','wash','rest','night','dusk','contact','care','roadwork','repair','dispatch','tune'])
const perishables=new Set(['singara','chai','tehari','doi','rosh','shake','chotpoti','sherbet','fuchka','mango','greenmango','guava','banana','juice'])
const bound=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0
const valid=key=>/^[a-z][a-z0-9-]{0,35}$/.test(key)&&!(key in Object.prototype)
const pad=n=>String(n).padStart(2,'0')
function seed(key){
  let n=0
  for(const letter of key)n=(31*n+letter.charCodeAt(0))%65521
  return n
}
export function newSupply(raw){
  const result={}
  if(!raw||typeof raw!=='object')return result
  for(const [key,state] of Object.entries(raw).slice(0,320)){
    if(!valid(key)||!Number.isSafeInteger(state?.lot)||state.lot<0)continue
    const delta={}
    for(const [id,n] of Object.entries(state.delta||{}).slice(0,16))
      if(valid(id)&&Number.isSafeInteger(n))delta[id]=Math.max(-20,Math.min(n,20))
    result[key]={lot:state.lot,till:bound(state.till),served:bound(state.served),delta}
  }
  return result
}

export function quote(g,branch,id,base){
  // Older callers can still work with catalogue prices before the first tick.
  const clock=g.clock
  if(!Number.isFinite(clock?.minute)||!Number.isSafeInteger(clock.ordinal))
    return {price:base,left:Infinity,delivery:'',age:0}
  const route=seed(branch)
  const interval=branch==='kawran'||branch==='townhall'||branch.startsWith('dine-')?180:120
  const minute=1440*clock.ordinal+Math.floor(clock.minute)
  const offset=route%interval
  const lot=Math.floor((minute-offset)/interval)
  const age=minute-offset-lot*interval
  const next=(minute+interval-age)%1440
  const delivery=pad(Math.floor(next/60))+':'+pad(next%60)
  const state=g.supply?.[branch],change=state?.lot===lot?state.delta[id]||0:0
  const key=seed(id)+route+lot
  const capacity=id==='juice'?1:branch==='kawran'?8:interval===180?6+key%2:4+key%2
  const customers=Math.floor((age+key%29)/48)
  const baseline=Math.max(0,capacity-customers)
  const left=services.has(id)?Infinity:Math.max(0,baseline+change)
  // Scarcity, wet-market seasonality and a late-tray discount. The original
  // nine flagships retain their posted prices until the final piece.
  const seasonal=clock.eid||clock.boishakh||clock.ramadan
  const local=branch.includes('-')||branch==='townhall'||branch==='kawran'
  const aged=perishables.has(id)&&age>=interval*.75
  const factor=(local?(key%13-6)*.012:0)+(left===1?.095:0)+(seasonal&&local?.065:0)-(aged&&local?.12:0)
  const price=Number.isFinite(left)?Math.max(1,Math.round(base*(1+factor))):base
  return {left,price,delivery,age,lot,aged,next,baseline}
}

// Called synchronously after all validations, once per line on the bill.
// The wallet owns both sides of the transaction in a single local save.
function branchState(g,branch,lot){
  g.supply??={}
  const state=g.supply[branch]??={till:500,served:0}
  if(state.lot!==lot){state.lot=lot;state.delta={}}
  return state
}
export function sell(g,branch,id,price,qty=1){
  if(!Number.isSafeInteger(qty)||qty<1||!Number.isSafeInteger(price)||price<0)return false
  const {left,lot}=quote(g,branch,id,price)
  if(left<qty)return false
  if(lot==null)return true
  const state=branchState(g,branch,lot)
  if(Number.isFinite(left))state.delta[id]=(state.delta[id]||0)-qty
  state.till=bound(state.till+price*qty)
  state.served=bound(state.served+1)
  return true
}

// The kitchen pays for fresh mangoes from its own drawer. Each piece is
// blended into one serving. Cap the batch so the kitchen can't buy forever.
export function supplyMango(g,shop){
  if(!['townhall','dine-mohammadpur'].includes(shop))return {error:'No orders'}
  const kitchen=shop==='dine-mohammadpur',id=kitchen?'juice':'mango',bag=g.outings.bag
  const {lot,left,baseline}=quote(g,shop,id,kitchen?75:35)
  if(lot==null||!bound(bag.mango))return {error:'Bring a ripe mango from Kawran Bazar or Town Hall.'}
  if(left>=(kitchen?6:8))return {error:'We have enough for now. Try after the lunch crowd.'}
  const state=branchState(g,shop,lot)
  const pay=kitchen?(left<2?48:40):24
  if(state.till<pay)return {error:'Till is short. Try after the lunch crowd.'}
  bag.mango--;g.cash+=pay
  // Simulated customers who found an empty tray have already left.
  // Credit the visible quantity so they cannot consume a later return.
  state.delta[id]=left+1-baseline
  state.till-=pay
  return {pay,left:left+1}
}

export function shelfList(g,shop,barter=false){
  return shop.stock.map(([id,name,base,note])=>{
    const q=quote(g,shop.id,id,base)
    const price=barter?Math.round(q.price*.9):q.price
    return [id,name,price,note,q]
  })
}

// Buybacks are accepted only from a player's actual inventory by the
// caller. Refill this address's shelf, never the chain's base catalogue.
export function returnItem(g,branch,id,pay=0){
  const {lot,left,baseline}=quote(g,branch,id,1)
  if(lot==null||left>=9||!Number.isSafeInteger(pay)||pay<0)return false
  const state=branchState(g,branch,lot)
  if(state.till<pay)return false
  state.delta[id]=left+1-baseline
  state.till-=pay
  g.cash+=pay
  return true
}
