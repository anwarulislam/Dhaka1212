import {places} from './city.js'
import {saveWallet} from './shop-stock.js'

const walletKey='dhaka-free-wallet-v1',lifeKey='dhaka-outings-v1'
const slots=['1','2','3','previous']
const vehicles=['sedan','bus','cng','rickshaw','bike']
function transact(mode,op){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('dhaka-1212-free-roam',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('saves',{keyPath:'slot'})
    req.onerror=req.onblocked=()=>reject(Error('Local save database unavailable'))
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('saves',mode)
      const result=op(tx.objectStore('saves'))
      tx.oncomplete=()=>{db.close();resolve(result.result)}
      tx.onabort=tx.onerror=()=>{db.close();reject(Error('Save transaction failed'))}
    }
  })
}
export function saveChoice(g){
  const district=g.city.district(g.pos)
  return {location:Math.max(0,places.findIndex(v=>v.name===district)),persona:g.persona,
    type:vehicles.includes(g.type)?g.type:'bike',walk:g.type==='foot'||g.type==='cycle'}
}
export function validWorld(data){
  const p=data?.choice
  if(!p||data.version!==1||!slots.includes(data.slot)||!Number.isFinite(data.date)||
    ![0,1,2].includes(p.persona)||!Number.isInteger(p.location)||!places[p.location]||
    typeof p.walk!=='boolean'||!vehicles.includes(p.type))return false
  try{
    const w=JSON.parse(data.wallet),l=JSON.parse(data.life)
    return !!(w&&l&&typeof l==='object'&&typeof w.ledger==='object'&&Number.isSafeInteger(w.cash))
  }catch{return false}
}
export function worldSaves(g,row,note){
  let pending=false,revision=0,records=[]
  const ok=()=>!g.alap.busy&&!g.outings.busy&&!g.outings.portfolio.cargo&&!g.ferry.active&&!g.delivery&&
    !g.heat&&!g.knockedOut&&!g.friend.link.connected&&!g.landmarks.remote&&!g.poth?.carrying
  async function store(slot){
    const data={version:1,slot,date:Date.now(),wallet:saveWallet(g),life:JSON.stringify(g.outings.portfolio),choice:saveChoice(g),stamp:g.clock.stamp}
    if(!validWorld(data))throw Error('Invalid save')
    await transact('readwrite',s=>s.put(data))
    records=[...records.filter(a=>a.slot!==slot),data]
  }
  function summary(v){
    return places[v.choice.location].name+' · ৳'+JSON.parse(v.wallet).cash+' · '+new Date(v.date).toLocaleString()
  }
  function view(id){
    if(pending)return note('Opening local saves…')
    const data=records.find(a=>a.slot===id)
    if(id&&data)return note(summary(data))+
      row('restore:'+id,'Restore this world','The current world will be backed up first.','Confirm')+
      (id!=='previous'?row('write:'+id,'Replace this save','Overwrite with the current world','Confirm'):'')
    return note('Free roam saves on this device. Restores your district, character, vehicle type, belongings and neighbourhood history at a safe starting spot. Bicycle rentals end on restore and riders resume on foot.')+
      slots.map(k=>{
        const saved=records.find(a=>a.slot===k)
        if(k==='previous'&&!saved)return ''
        return saved?row('slot:'+k,k==='previous'?'Before last restore':'Save '+k,summary(saved),'Open'):
          row('write:'+k,'Save '+k,'Empty slot','Save')
      }).join('')
  }
  async function act(key,id,finish){
    if(pending)return
    if(!ok()&&key!=='saves')return finish('Finish your activity and return to Dhaka in solo free roam.')
    const seq=++revision
    pending=true
    let message=''
    try{
      if(key==='saves')records=(await transact('readonly',s=>s.getAll())).filter(validWorld)
      if(key==='write'){g.saveWallet();await store(id);message='World saved'}
      if(key==='restore'){
        const data=await transact('readonly',s=>s.get(id))
        if(!validWorld(data))throw Error('Save unreadable')
        if(seq!==revision)return
        g.saveWallet()
        await store('previous')
        if(seq!==revision||!ok())return
        const previous=records.find(r=>r.slot==='previous')
        try{
          localStorage.setItem(walletKey,data.wallet);localStorage.setItem(lifeKey,data.life)
        }catch{
          localStorage.setItem(walletKey,previous.wallet);localStorage.setItem(lifeKey,previous.life)
          throw Error('Storage is full')
        }
        finish('',data.choice)
        return
      }
    }catch{message='Could not access local saves. Check available space and browser storage.'}
    finally{if(seq===revision)pending=false}
    if(seq===revision)finish(message)
  }
  return {view,act,reset(){++revision;pending=false}}
}
