import {dishArt} from './dining-art.js'
import {tableMenu} from './dining-sites.js'

export function menuBook(g,place,submit,close){
  const {site,number}=place,items=tableMenu(site,g),house=items.find(item=>item.left),picked=new Map()
  items.sort((a,b)=>Number(a.drink)-Number(b.drink))
  const total=()=>[...picked.values()].reduce((sum,i)=>sum+i.price,0)
  let root,cursor=0
  function render(container){
    root=container
    const column=drink=>{
      const rows=items.filter(i=>i.drink===drink).map(i=>{
        const index=items.indexOf(i)
        const offer=i.left?'৳'+i.price:'Sold out · '+i.delivery
        return '<button class="dn-item" data-dish="'+i.id+'" '+(i.left?'':'disabled')+' aria-pressed="false"><span class="dn-marker">'+ (index+1)+'</span>'+dishArt(i)+'<span><b>'+i.name+'</b><span lang="bn">'+i.bn+'</span><small>'+i.note+'</small></span><strong>'+offer+'</strong></button>'
      }).join('')
      return '<section><h3>'+(drink?'Coffee & drinks <span>পানীয়</span>':'From the kitchen <span>খাবার</span>')+'</h3>'+rows+'</section>'
    }
    root.innerHTML='<article class="dn-book '+(site.digital?'dn-phone':'dn-paper')+'" aria-label="Table menu">'+
      '<header><div><span>'+site.district+' &nbsp; / &nbsp; Table '+number+' &nbsp; / &nbsp; '+(site.digital?'QR MENU':'MENU CARD')+'</span><h2>'+site.name+' <em>'+site.bn+'</em></h2></div><button class="dn-close" aria-label="Close menu">×</button></header>'+
      '<div class="dn-lead">'+(house?'House pick &nbsp; <b>'+house.name+'</b> &nbsp; · &nbsp; '+house.note:'Fresh supplies on the way')+'</div>'+
      '<div class="dn-pages">'+column(false)+column(true)+'</div>'+
      '<footer><div><strong class="dn-bill"></strong><span class="dn-balance"></span></div><button class="dn-order">Order</button></footer></article>'
    root.querySelector('.dn-close').onclick=close
    root.querySelector('.dn-order').onclick=order
    for(const row of root.querySelectorAll('[data-dish]'))row.onclick=()=>choose(items.findIndex(i=>i.id===row.dataset.dish))
    paint()
  }
  function paint(){
    for(const row of root.querySelectorAll('[data-dish]')){
      const item=items.find(i=>i.id===row.dataset.dish)
      const active=picked.get(item.drink)===item
      row.setAttribute('aria-pressed',String(active))
      row.classList.toggle('dn-focus',item===items[cursor])
      row.querySelector('.dn-marker').textContent=active?'✓':items.indexOf(item)+1
    }
    const sum=total(),short=sum>g.cash
    root.querySelector('.dn-bill').textContent=short?'Short by ৳'+(sum-g.cash):picked.size?[...picked.values()].map(i=>i.name).join(' + '):'Choose a dish, a drink or both'
    root.querySelector('.dn-balance').textContent='Wallet ৳'+g.cash+'   ·   '+(picked.size?'Served at your table':'Keys 1–8 to select')
    const button=root.querySelector('.dn-order')
    button.textContent=sum?'Order   ৳'+sum:'Order'
    button.disabled=!sum||short
  }
  function choose(index){
    cursor=index
    const item=items[index]
    if(!item?.left){paint();return}
    if(picked.get(item.drink)===item)picked.delete(item.drink)
    else picked.set(item.drink,item)
    paint()
  }
  function order(){
    if(picked.size&&total()<=g.cash)submit([...picked.values()].map(i=>i.id))
  }
  function key(e){
    if(e.repeat)return false
    if(/^Digit[1-8]$/.test(e.code))choose(+e.code.at(-1)-1)
    else if(e.code==='Enter'||e.code==='NumpadEnter')order()
    else if(e.code==='Space')choose(cursor)
    else if(e.code.startsWith('Arrow')){
      cursor=(cursor+8+({ArrowDown:1,ArrowUp:-1,ArrowLeft:-4,ArrowRight:4})[e.code])%8
      paint()
      root.querySelector('.dn-focus').scrollIntoView?.({block:'nearest'})
    }else return false
    return true
  }
  return {render,key}
}
