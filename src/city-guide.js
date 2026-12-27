import {assetUrl} from './assets.js'
import {places,leaves,goods,books,bouquets,benefit,offer,debit,stalls,capacity,useItem,closestPlace,guidePoint,album} from './neighbourhood.js'

const styles=[['Original','Close crop','Side sweep'],['Twisted bun','Short bob','Low ponytail']]
const tips=['The tea tastes better out here. The cafeteria is at the far end of the covered walk.','Visit the reading room in Bakshibazar. Look for a manuscript in the centre.','ক্যারম চলছে। Meet Sakib by the entrance to join a game.','Take the grand staircase at Ahsan Manzil. There’s an old story behind that dome.']
const short=name=>'৳'+name
export function cityGuide(g,cam,sites,{open,close,show,option,save,go,blocked,note,get,here}){
  let spot,deal
  const near=()=>closestPlace(g,here())
  const home=()=>here()?.home&&(get().homes.includes(here().home)||here().home==='chawk'&&get().rentDay===g.clock.ordinal)&&Math.abs(g.pos.y-here().bed[2])<1.2
  function reset(){
    spot=deal=g.seat=g.exposure=null
    g.playerActors.forEach((a,i)=>a.userData.setHair?.(get().hair[i]||0))
  }
  function pin(a){
    if(!a||!go(a.site))return
    g.waypoint=g.target=guidePoint(a,sites);g.pathTime=0
    g.alert(a.hint,4)
  }
  function prompt(){
    if(g.seat)return ['E','Stand up']
    const a=near()
    if(a)return ['E',a.title]
  }
  function enter(){
    spot=near()
    if(!spot)return
    if(g.waypoint?.place===spot.id){g.waypoint=g.target=null;g.pathTime=0}
    if(spot.site==='chawk')g.playLine('merchant',0)
    if(spot.site==='tsc')g.playLine('student',g.clock.boishakh?8:5)
    if(spot.site==='dmc')g.playLine('attendant',0)
    if(spot.site==='nilkhet')g.playLine('iqbal',0)
    open('counter')
  }
  // A promise from the student election can come true at Modhur's counter.
  function quote(id,key){
    const q=offer(g.clock,get().stock,id,key)
    return id==='modhu'&&key==='lunch'&&g.election?.effect?.id==='canteen'?{...q,cost:Math.min(30,q.cost),min:Math.min(30,q.min)}:q
  }
  function aliases(){
    const list=styles[+(g.persona===1)]
    return list[(get().hair[g.persona]+1)%3]
  }
  function market(){
    return option('biponi','New Market · বিপণি বিতান','Walk two floors. Try on a panjabi, order fuchka, get a haircut or catch a film.','Enter',blocked())
  }
  function rowsFor(page,rows){
    const s=get(),place=here()
    if(page==='near'){
      rows.push(market())
      for(const a of places.filter(a=>a.site===place?.id))rows.push(option('pin-'+a.id,a.title,a.hint,near()===a?'Open':'Route',blocked()))
    }
    if(page==='stats')rows.push(option('album','Nila’s contact sheets',s.photos.length+' photographs · '+s.leaves.length+' / 4 historical finds','View'))
    if(page==='home'||page==='near'){
      rows.push(option('inventory','Shoulder bag',capacity(s.bag)+' / 8 items · Eat, read or change outfits. Visit an owned home to store items.','Open'))
      if(page==='home')rows.push(option('hair','Hairstylist · '+aliases(),'Switch to the next cut for this character. Your style is saved.',short(60),g.cash<60))
    }
  }
  function render(page,board){
    const s=get(),rows=[],local=near()
    const add=(...args)=>rows.push(option(...args))
    if(page==='places'){
      rows.push(market())
      for(const [id,title,hint] of [
        ['kawran','Kawran Bazar · Wholesale fruit','The last stand on your left. Weigh a bag, then bargain.'],
        ['townhall','Town Hall Market · Fruit stall','Take a ripe mango to the last table on your right.'],
        ['dine-mohammadpur','Shahi Paratha · Juice counter','Sell ripe mangoes at the back. Order juice at any table.']
      ])add('fruit-'+id,title,hint,'Visit',blocked())
      for(const a of places)add('pin-'+a.id,a.title,sites.get(a.site).name+' · '+a.hint,s.leaves.includes(a.id)?'✓':leaves[a.id]?'History':'Visit',blocked())
      show('City guide','Inside Dhaka','Choose a stop. Walk from the entrance to the amber marker.',rows)
    }else if(page==='inventory'){
      for(const [id,[bn,name]] of Object.entries(goods)){
        if(s.bag[id]){
          add('use-'+id,name+' × '+s.bag[id],bn+' · '+benefit(id),books[id]?'Read':bouquets.includes(id)?'Gift':'Use',id==='masala'||bouquets.includes(id))
          if(home())add('store-'+id,'Store '+name,'Leave one in your home locker.','Store',capacity(s.locker)>=24)
        }
        if(home()&&s.locker[id])add('fetch-'+id,'Take '+name+' × '+s.locker[id],'Move one from storage to your bag.','Take',capacity(s.bag)>=8)
      }
      if(!rows.length)add('shops','Find a counter','Pick up food, books and fabrics from the city guide.')
      show('Shoulder bag','Personal effects',capacity(s.bag)+' / 8 carried · '+capacity(s.locker)+' / 24 in storage'+(home()?'':' · Visit your room to access storage'),rows)
    }else if(page==='album'){
      for(const [key,[year,title,body]] of Object.entries(leaves)){
        const a=places.find(v=>v.id===key),found=s.leaves.includes(key)
        add('pin-'+key,found?year+' · '+title:a.title,found?body:sites.get(a.site).name+' · '+a.hint,found?'Revisit':'Find',blocked()||!!g.landmarks.remote)
      }
      show('Contact sheets','Journal  /  Dhaka',s.photos.length+' photographs · '+s.leaves.length+' / 4 historical finds',rows,'<div class="prints"></div>')
      album(board,sites,s.photos)
      if(s.leaves.includes('folio')){
        const prints=board.querySelector('.prints')
        for(const [id,caption] of [['lalbagh','Lalbagh Fort · South entrance, 1875'],['ahsan','Ahsan Manzil · After the storm']]){
          const figure=document.createElement('figure'),img=new Image(),text=document.createElement('figcaption')
          img.src=assetUrl('heritage/'+id+'.jpg');img.alt=caption;img.className='historical'
          text.textContent=caption+' · Alia collection · Wikimedia Commons'
          figure.append(img,text);prints.appendChild(figure)
        }
      }
    }else if(page==='counter'&&spot&&spot===local){
      const {id,bn,title}=spot,leaf=leaves[id]
      if(id==='fabric')rows.push(market())
      let caption='Prices and stock change throughout the day.'
      if(leaf){
        const signed=s.leaves.includes(id)
        add('leaf',leaf[0]+' · '+leaf[1],leaf[2],signed?'Collected':'+৳125',signed)
        add('album','Read your collection',id==='folio'?'Collect this page to unlock two historical photographs.':'See your field notes and photographs.')
        if(id==='folio')add('archive','Archive desk','Study the catalogue. Then find all three manuscripts.')
        caption=s.leaves.length+' / 4 in your journal'
      }else if(id==='press'){
        caption='Print workshop'
        add('printing','Paint a festival owl','Align the ink and the paper. Drag the print or use the arrows.','৳180')
      }else if(id==='bench'){
        caption='Tea on the lawn'
        add('sit','এক কাপ চা','Sit down, recover 12 health and catch up on campus news. Press E to get up.','৳15',g.cash<15)
      }else{
        const menu=[...stalls[id]]
        if(g.clock.boishakh&&['modhu','hakim','canteen'].includes(id))menu.push('sweets')
        for(const key of menu){
          const {left,cost}=quote(id,key),[label,name]=goods[key]
          add('ask-'+key,name+' · '+label,benefit(key)+' · '+left+' left',left?short(cost):'Sold out',!left||capacity(s.bag)>=8)
        }
        add('inventory','Shoulder bag',capacity(s.bag)+' / 8 · Use purchases or visit home to store them.')
      }
      show(title,bn,caption,rows)
    }else if(page==='bargain'&&deal){
      const {key,cost,ask,final}=deal
      add('buy','Take it for '+short(ask),'Pack one in your shoulder bag.',short(ask),g.cash<ask)
      if(!final)for(const pct of [90,80,70])add('bid-'+pct,'Offer '+short(Math.floor(cost*pct/100)),pct===90?'A small discount.':pct===80?'See if the seller will meet you halfway.':'A low offer risks a firm final price.',pct+'%')
      add('back-counter','Leave it','Go back to the other goods.')
      show(goods[key][1],spot.title,'Asking price '+short(cost)+' · '+benefit(key),rows)
    }else return false
    return true
  }
  function select(id){
    const s=get(),[action,key]=id.split('-')
    if(action==='fruit'){
      const stop=id.slice(6)
      close()
      if(go(stop))g.shops?.pinFruit?.(stop)
    }else if(action==='pin'){
      const a=places.find(v=>v.id===key)
      if(near()===a)enter()
      else {close();pin(a)}
    }else if(id==='leaf'){
      if(!leaves[spot.id]||s.leaves.includes(spot.id))return true
      s.leaves.push(spot.id);g.cash+=125;g.rep+=10
      note('Collected · '+leaves[spot.id][1]+' · +৳125')
      if(s.leaves.length===4){g.contacts+=2;note('Archive complete · +৳125 and two connections')}
      save();open('counter')
    }else if(id==='inventory'||id==='album')open(id)
    else if(id==='shops')open('places')
    else if(action==='ask'){
      const now=quote(spot.id,key)
      deal={key,...now,ask:now.cost};open('bargain')
    }else if(action==='bid'&&deal&&!deal.final){
      const amount=Math.floor(deal.cost*Number(key)/100)
      const min=deal.min-(g.perks.includes('guide')?5:0)-Math.min(8,s.friends[spot.site+'/host']||0)
      deal.final=true
      deal.ask=amount>=min?amount:amount+Math.ceil(deal.cost*.12)>=min?min:deal.cost
      if(spot.site==='chawk')g.playLine('merchant',deal.ask===amount?5:deal.ask<deal.cost?7:6)
      note(deal.ask===amount?'আচ্ছা, ঠিক আছে! · Agreed.':deal.ask<deal.cost?'শেষ দাম · Final counteroffer.':'That’s too low. Full price only.')
      open('bargain')
    }else if(id==='buy'&&deal){
      const {key,ask}=deal
      if(g.cash<ask||!offer(g.clock,s.stock,spot.id,key).left||capacity(s.bag)>=8)return true
      debit(s,g.clock,spot.id,key);g.cash-=ask;s.bag[key]=(s.bag[key]||0)+1;deal=null
      if(spot.site==='chawk')g.playLine('merchant',9)
      save();note(goods[key][1]+' · Packed for '+short(ask));open('inventory')
    }else if(id==='back-counter')open('counter')
    else if(action==='use'||action==='store'||action==='fetch'){
      if(action==='use')note(useItem(g,s.bag,key))
      else if(home()){
        const from=action==='store'?s.bag:s.locker,to=from===s.bag?s.locker:s.bag
        if(from[key]&&capacity(to)<(to===s.bag?8:24)){from[key]--;to[key]=(to[key]||0)+1}
      }
      save();open('inventory')
    }else if(id==='hair'){
      if(g.cash<60)return true
      const i=g.persona
      note('Haircut · '+aliases());s.hair[i]=(s.hair[i]+1)%3
      g.cash-=60;g.playerActors[i].userData.setHair(s.hair[i]);save();open('home')
    }else if(id==='sit'){
      if(g.cash<15)return true
      close();g.clearKeys();g.speed=0;g.cash-=15;g.health=Math.min(100,g.health+12)
      g.seat={site:here(),start:g.time}
      g.playLine('student',g.clock.boishakh?7:6);save()
    }else return false
    return true
  }
  function seated(actor){
    const {site,start}=g.seat,t=g.time-start
    const seat=site.world([-8,-20]),eye=site.world([-6.35,-17.8])
    actor.position.set(seat.x,.03,seat.z);actor.rotation.y=site.yaw+Math.PI
    actor.userData.tea(t,t>4&&t<6?.35+.25*Math.sin(t*13):0)
    cam.position.set(eye.x,1.23,eye.z);cam.lookAt(seat.x,.98,seat.z);cam.updateMatrixWorld()
    if(t>3&&!g.seat.spoken){g.seat.spoken=true;g.alert(tips[Math.floor(start/5)%tips.length],6)}
  }
  return {reset,render,select,rowsFor,prompt,enter,seated,stand:()=>{g.seat=null}}
}
