import {goods,capacity,books} from './neighbourhood.js'
import {quote,sell,returnItem} from './shop-economy.js'
import {counterSale} from './cinematic.js'
import {previewGoods} from './shop-basket.js'

export const specials={
  books:['Reading table','Preview a story, buy a copy or swap one from your bag.',Object.keys(books)],
  bakery:['Build a bouquet','Combine three stems. Offer the bouquet to a neighbour.', ['rose','marigold','beli']],
  tea:['Grocery basket','Mix up to five pieces of fruit. Bargain with the keeper for a discount.', ['banana','guava','dates','mango']],
  tech:['Test or resell','Check a device or sell yours back to this branch.', ['scanner','dashcam']]
}
const flowers={rose:['গোলাপ','Rose',20],marigold:['গাঁদা','Marigold',10],beli:['বেলি','Jasmine',15]}
function info(g,shop,id,deal){
  const row=shop.stock.find(item=>item[0]===id)||flowers[id]||goods[id]
  const [,name,base]=row
  const q=quote(g,shop.id,id,base)
  return {...q,name,base,price:deal?Math.round(q.price*.9):q.price}
}
function cart(selection){
  const order={}
  for(const id of selection)order[id]=(order[id]||0)+1
  return order
}
export function checkout(g,shop,selection,deal=false,swap=null){
  const {kind}=shop,book=kind==='books',bouquet=kind==='bakery'
  const bad={error:'Choose items from this counter.'}
  if(!['books','tea','bakery'].includes(kind)||!Array.isArray(selection)||!selection.length||
    selection.length>5||book&&selection.length!==1||bouquet&&selection.length!==3||
    selection.some(id=>!specials[kind][2].includes(id)))return bad
  const bag=g.outings.bag,order=cart(selection),lines=[]
  if(swap&&(!book||!Object.hasOwn(books,swap)||!Number.isSafeInteger(bag[swap])||bag[swap]<1||selection.includes(swap)))return bad
  if(capacity(bag)+(bouquet?1:selection.length)-(swap?1:0)>8)return {error:'Not enough space · G → Shoulder bag.'}
  let cost=0
  for(const [id,n] of Object.entries(order)){
    const {name,price,left}=info(g,shop,id,deal)
    if(n>left)return {error:name+' sold out.'}
    const subtotal=swap?0:n*price
    cost+=subtotal
    lines.push({name:name+' × '+n,id,n,price:subtotal,unit:swap?0:price})
  }
  if(g.cash<cost)return {error:'Short by ৳'+(cost-g.cash)}
  if(swap){
    if(!returnItem(g,shop.id,swap))return {error:'We have enough copies of that one.'}
    bag[swap]--
  }
  for(const line of lines)sell(g,shop.id,line.id,line.unit,line.n)
  let packed=order
  if(bouquet){
    const type=Object.keys(order).length===1?{rose:'roses',marigold:'marigolds',beli:'jasmine'}[selection[0]]:'bouquet'
    packed={[type]:1}
  }
  for(const [id,n] of Object.entries(packed))bag[id]=(bag[id]||0)+n
  g.cash-=cost
  return {cost,items:lines,name:bouquet||book?goods[Object.keys(packed)[0]][1]:'Grocery basket'}
}
export function tradeIn(g,shop,id){
  if(shop.kind!=='tech'||!specials.tech[2].includes(id)||!g.perks.includes(id))return {error:'You don’t own this device.'}
  const {base,name}=info(g,shop,id)
  const pay=Math.floor(base*.55)
  if(!returnItem(g,shop.id,id,pay))return {error:'No room or cash for a trade today.'}
  g.perks.splice(g.perks.indexOf(id),1)
  return {name,pay}
}

export function specialCounter(g,shop,room,deal){
  const kind=shop.kind,[title,intro,ids]=specials[kind],bag=g.outings.bag
  const tech=kind==='tech',book=kind==='books',flowers=kind==='bakery'
  let selected=[],note=intro
  const preview=previewGoods(room.scene,kind)
  const button=(key,label,tag,lock=false)=>'<button class="stock" data-special="'+key+'" '+(lock?'disabled':'')+'><span>'+label+'</span><b>'+tag+'</b></button>'
  function render(){
    const lines=[],order=cart(selected)
    let cost=0
    for(const id of ids){
      const {name,price,left,aged}=info(g,shop,id,deal)
      const count=order[id]||0
      cost+=count*price
      const label=(tech?'Test ':book?'Read ':'')+name+(count?' × '+count:'')+(aged?' · Last tray':'')
      const lock=!tech&&!book&&(left<=count||selected.length>=(flowers?3:5))
      lines.push(button(id,label,left?'৳'+price+' · '+left+' left':'Sold out',lock))
    }
    if(tech){
      for(const id of ids.filter(id=>g.perks.includes(id))){
        const {name,base}=info(g,shop,id)
        lines.push(button('sell-'+id,'Sell '+name,'+৳'+Math.floor(base*.55)))
      }
    }else if(selected.length){
      const label=book?'Keep a copy':flowers?'Wrap '+selected.length+'/3 stems':'Buy basket · '+selected.length+' pieces'
      lines.push(button('pack',label,'৳'+cost,flowers&&selected.length!==3))
      if(book)for(const id of ids.filter(key=>key!==selected[0]&&bag[key]>0))
        lines.push(button('swap-'+id,'Trade '+goods[id][1],'Swap'))
      else lines.push(button('undo','Remove last','−'))
    }
    lines.push(button('close','Back to counter','↩'))
    return '<div class="check-head"><div><small>'+shop.name+' · '+shop.area+'</small><strong>'+title+'</strong></div><b>৳'+g.cash+'</b></div>'+
      '<div class="clerk-line" aria-live="polite"><b>'+shop.keeper+'</b><span>'+note+'</span></div>'+lines.join('')
  }
  function select(action){
    const [op,id]=action.split('-')
    if(ids.includes(op)){
      if(tech||book)selected=[op]
      else if(selected.length<(flowers?3:5))selected.push(op)
      note=book?books[op]:tech?(op==='scanner'?'Patrol scan · '+g.traffic.cops.filter(c=>c.active).length+' active patrols':'Camera check · '+Math.round(g.settings.exposure??50)+'% exposure · Lens clear'):intro
    }else if(op==='undo'){selected.pop();note=intro}
    else if(op==='sell'||op==='pack'||op==='swap'){
      const receipt=op==='sell'?tradeIn(g,shop,id):checkout(g,shop,selected,deal,op==='swap'?id:null)
      if(receipt.error)note=receipt.error
      else{
        const history=g.ledger.merchants[shop.id]??={orders:0,bad:0,spent:0}
        history.orders++;history.spent+=receipt.cost||0;history.day=g.clock.ordinal
        if(receipt.cost)counterSale(g,receipt)
        note=receipt.pay?receipt.name+' sold · +৳'+receipt.pay:receipt.name+' packed · G → Shoulder bag'
        selected=[]
        g.outings.save()
      }
    }
    preview.show(selected)
  }
  return {render,select,dispose:preview.dispose}
}
