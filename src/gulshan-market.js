// The side lane at Gulshan 2 after dark and at noon. By day cars of the offices
// stand there. From eight in the evening carts are rolled in, tables come out
// of a van, a generator starts, and the bulbs between the poles go on. Kebab,
// fuchka, haleem, chaat out of the boot of a family car, and tea in clay cups.
// At one the same people eat rice with three bhortas in the old house next to
// the supershop. How ordering works is told in gulshan-food.js.
import {createRoller} from './banani-scenes.js'
import {createFood} from './gulshan-food.js'
import {riceSeats} from './gulshan-buildings.js'
import {createCars} from './gulshan-cars.js'
import {createGroups} from './gulshan-groups.js'
import {clerk} from './gulshan-office.js'
import {orders} from './gulshan-lines.js'
import {at,home,inLane,lane,ring} from './gulshan-plan.js'
import {createBoards,createBulbs,shape,thing} from './gulshan-props.js'
import {plainPaint} from './old-lane-craft.js'
import {createWay} from './street-flow.js'
import * as T from 'three'

const {PI,abs,cos,hypot,min,round,sin}=Math
const {stalls,houses,rice}=lane,turn=inLane.yaw
// From the frame of a stall, or of a house, into that of the place.
const from=(s,x,z)=>home(...at(s,x,z)),spin=a=>turn(a)
const local=(s,u,v)=>{const [x,z]=from(s,0,0),a=spin(s.yaw),dx=u-x,dz=v-z;return [dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a)]}

// ---- what there is, and for how much --------------------------------------------
// Kinds of food from the articles in the notes; names of stalls and prices are
// the game's.
export const menus={
  grill:[{name:'Chicken reshmi, 4 luchi',price:180,heal:24,sprint:14,info:'Mild, off the charcoal, mint chutney'},{name:'Beef boti, 4 luchi',price:200,heal:26,sprint:16,info:'Small pieces, hot, with onion'},{name:'Only luchi, 4 of them',price:40,heal:8,sprint:4,info:'From the pan, eaten too early'}],
  fuchka:[{name:'Fuchka, 8 pieces',price:60,heal:10,sprint:8,info:'Tamarind water on the side'},{name:'Chotpoti',price:70,heal:12,sprint:8,info:'Chickpeas, egg, too much chilli'}],
  pot:[{name:'Beef haleem',price:120,heal:20,sprint:12,info:'Lemon, ginger, fried onion'},{name:'Bhuna khichuri',price:130,heal:22,sprint:12,info:'With a spoon of achar'}],
  boot:[{name:'Chips chaat',price:100,heal:10,sprint:8,info:'A bag of crisps that found a purpose'},{name:'Mini burgers, 2',price:150,heal:16,sprint:10,info:'The size of a biscuit'},{name:'Cold drink',price:40,heal:5,sprint:8,info:'From the ice box',in:'cup'}],
  sweet:[{name:'Tea in a clay cup',price:40,heal:7,sprint:10,info:'Milk tea with a taste of fire',in:'clay'},{name:'Malai kulfi',price:50,heal:8,sprint:6,info:'On a stick, eat it fast',in:'cup'}],
  rice:[{name:'Rice, 3 bhortas, dal',price:110,heal:24,sprint:12,info:'Potato, aubergine, taki fish'},{name:'The same with egg',price:130,heal:27,sprint:12,info:'A fried egg on top'},{name:'The same with rui fish',price:160,heal:30,sprint:14,info:'One piece, mind the bones'}]
}
const pay='You pay once, when it is in your hand.'
const card=(id,title,caption,note,short,prompt,seconds,rest={})=>({id,who:id,lines:orders[id],title,caption,note,short,prompt,seconds,menu:menus[id],
  counter:from(stalls[id],0,.55),vendor:home(...stalls[id].vendor),queue:stalls[id].queue.map(q=>home(...q)),...rest})
// Before iftar people take haleem and fuchka home and nobody eats there.
const homewards=t=>t.iftar?1:0
export const kitchens=[
  card('grill','Kebab over charcoal','কয়লার কাবাব',pay,'the kebab cart','Order kebab',5.2,{open:t=>t.food,guests:t=>t.iftar?.7:1.5}),
  card('fuchka','Fuchka and chotpoti','ফুচকা • চটপটি',pay,'the fuchka cart','Order fuchka',4.6,{open:t=>t.food,guests:t=>t.iftar?.8:1.15}),
  card('pot','Haleem and khichuri','হালিম • খিচুড়ি',pay,'the haleem table','Order haleem or khichuri',4,{open:t=>t.food,guests:t=>t.iftar?2.4:.95}),
  card('boot','Kitchen in the boot','ডিকির রান্নাঘর',pay,'the car with the open boot','Order from the boot',4.8,{open:t=>t.boot,guests:()=>.9}),
  card('sweet','Tea in clay cups, kulfi','মটকা চা • কুলফি',pay,'the tea cart','Order tea or kulfi',4.2,{open:t=>t.sweet,guests:()=>.8})
]

// ---- who eats there -----------------------------------------------------------------
const youth=[0x2f6f8f,0xb8402f,0x2e7d5b,0xe0c27a,0x3a3f4a,0xd9d6cc,0x7a4a8a,0x5a7a3f],kurtis=[0xa83256,0x2f6b8a,0xc79a3a,0x7a3f8a,0x2e7d5b,0xd0708a,0x34435c,0x8a5a3a]
export function eaters(t,i){
  if(t.colleagues&&i%4!==3){const c=clerk(i);return {...c,cap:c.cap.slice(0,1),roles:c.who==='woman'?['rumana','tania']:['arif','nabil','shuvo']}}
  const woman=i%5===1||i%5===3
  return woman?{who:'woman',dyes:kurtis,cap:i%3?['gbBag']:[],roles:['mim','rumana','tania']}:{who:i%11===6?'elder':'man',dyes:youth,cap:i%6===2?['bagBlue']:[],roles:t.friends?['turjo','nabil','arif']:['nabil','arif','shuvo']}
}
const lunch=(t,i)=>{const c=clerk(i);return {...c,cap:c.cap.slice(0,1),roles:c.who==='woman'?['rumana','tania']:['shuvo','arif','nabil']}}

// ---- where they eat -------------------------------------------------------------------
const place=(q,rest)=>({at:home(...q.at),yaw:spin(q.yaw),...rest})
const highs=few=>lane.high.slice(0,few?2:3).flatMap((c,k)=>ring(c,.66,3,.4+k).map(q=>place(q,{table:'h'+k})))
// The stools come and go with the carts, see `laid` in createStalls.
const lows=few=>lane.low.slice(0,few?1:2).flatMap((c,k)=>ring(c,.74,4,PI/4).map((q,i)=>place(q,{table:'l'+k,seat:true,height:.4,label:'Sit down on a stool',ink:i%2,free:w=>!!w.state.food&&w.laid!==false})))
// Beside the carts, plate in hand, where somebody always stands.
const loose=few=>[[8.7,17.1,.7],[6.1,14.2,2.6],[8.4,5.6,1.3],[5.2,7.9,-1],[-1.9,12.1,-1.9],[-.6,8.1,1]].slice(0,few?3:6).map(([u,v,yaw])=>({at:home(u,v),yaw:spin(yaw)}))
export const nightSpots=few=>[...highs(few),...lows(few),...loose(few)]
const night=(t,few)=>round((few?8:20)*t.night)

// Up the lane from the avenue and out at its other end.
const routes=lane.routes.map(r=>r.map(p=>home(...p)))
export const createNight=w=>createFood(w,{id:'gulshan-night',name:'Gulshan 2 · Road 46',stalls:kitchens.map(k=>({...k,away:homewards})),spots:nightSpots(w.few),routes,want:night,cast:eaters})

// ---- rice at one ------------------------------------------------------------------------
const inHouse=(x,z)=>from(houses.rice,x,z),riceYaw=a=>turn(houses.rice.yaw+a)
// Round the tables to each stool: west, east, back and front of both.
const ways=[[[-1.4,.1]],[[.3,.1]],[[.4,.1],[.4,-2.1]],[[-.6,.2]],[[.45,.1],[.55,-2.7]],[[2.1,.1],[2.1,-2.3]],[[.45,.1],[.55,-3.72]],[[1.35,.1]]]
export const createRice=w=>createFood(w,{id:'gulshan-rice',name:'Gulshan 2 · Road 46',
  stalls:[{id:'rice',who:'cook',lines:orders.rice,title:'Rice and bhorta',caption:'দুপুরের ভাত • ভর্তা ঘর',note:'As much dal as you like. '+pay,short:'the rice counter',prompt:'Order lunch',menu:menus.rice,seconds:4.4,
    counter:inHouse(rice.counter[0],.35),vendor:inHouse(...rice.vendor),queue:rice.queue.map(q=>inHouse(...q)),open:t=>t.rice,away:.12,more:2}],
  spots:[...riceSeats.map(({at:[x,z],yaw},i)=>({at:inHouse(x,z),yaw:riceYaw(yaw),y:.02,seat:true,height:.4,table:i<4?'r0':'r1',via:ways[i].map(p=>inHouse(...p)),label:'Sit down at the table',free:w=>!!w.state.rice})),
    ...rice.out.flatMap(([x,z],k)=>[-.55,.55].map(d=>({at:inHouse(x+d,z),yaw:riceYaw(d<0?-PI/2+.3:PI/2-.3),table:'o'+k})))],
  routes:[[[-51,25.6],[-28,25.5],[-7,25.2],[-4.9,23.4],[-3.5,16.8],[-2.9,13.4],[-1.5,10.7]].map(p=>home(...p)).concat([inHouse(-3.2,4.3),inHouse(-1.3,2),inHouse(.6,1.2),inHouse(3.4,2.3)],[[.1,-5],[3.6,-13],[10.6,-24.4],[14,-31]].map(p=>home(...p)))],
  want:(t,few)=>t.rice?round((few?6:14)*t.noon):0,cast:lunch})

// Three abreast to lunch and back, along the pavement of the lane.
export const middle=[[-51,25.7],[-28,25.6],[-5.6,25.5],[-3.2,22.6],[-.4,16.6],[.5,9],[2.3,.5],[7.2,-11.6],[14.6,-24],[18,-31]].map(p=>home(...p))
export const createTrios=w=>createGroups(w,{on:'lane',size:3,speed:1.08,
  count:(t,few)=>t.noon>.35?few?1:2:0,look:n=>{const c=clerk(n+3);return {...c,cap:c.cap.slice(0,1)}}})

// Men with a dozen boxes on their way to the lifts of the house next door.
const toDoor=[[-51,25.6],[-28,25.5],[-6.4,25.1],[-5.1,22.8],[-3.9,16.6],[-3.1,13],[-1.1,10],[-.5,6],[-.1,1],[.9,-3.4],[.8,-6.6]].map(p=>home(...p)).concat([from(houses.desk,0,1.1),from(houses.desk,0,-.7)])
export const createTiffin=w=>createGroups(w,{points:toDoor,half:.45,size:1,speed:1.32,seed:53,count:(t,few)=>t.tiffin?few?1:2:0,look:()=>({who:'work',dyes:[0x6b7a5a,0x9a7b4f,0x4a5f7a],cap:['tiffin','gbSteel']})})

// ---- carts, tables, light ----------------------------------------------------------------------
const paths={grill:[[2,31],[1.2,24],[6.5,20.6]],fuchka:[[2,31],[1.2,22],[2,15.6],[7,14.6]],pot:[[2,31],[1.2,20],[1.8,10],[6,8.4]],sweet:[[2,31],[.6,20],[-.4,12]]}
export function createStalls(w){
  const {g,root,few}=w,carts=['grill','fuchka','pot','sweet'].map(id=>{
    const s=stalls[id],m=thing(id,{shadow:!few}),way=createWay([...paths[id],s.at].map(p=>home(...p)),1),[u,v]=home(...s.at);m.name='Stall · '+id;m.visible=false;root.add(m)
    return {id,s,m,way,u,v,yaw:spin(s.yaw),k:0,out:false}
  })
  const covers=new T.InstancedMesh(shape('cover'),plainPaint(),carts.length),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v3=new T.Vector3(),one=new T.Vector3(1,1,1)
  covers.name='Sheets over the carts';covers.frustumCulled=false;covers.visible=false;covers.castShadow=!few;root.add(covers)
  for(const [i,c] of carts.entries())covers.setMatrixAt(i,m4.compose(v3.set(c.u,0,c.v),q.setFromEuler(e.set(0,c.yaw,0)),one))
  // Tables, stools, the folding table of the boot: they stand there or not.
  const sets=[],set=(name,list)=>{const mesh=new T.InstancedMesh(shape(name),plainPaint(),list.length);mesh.name=name;mesh.frustumCulled=false;mesh.castShadow=!few;mesh.receiveShadow=true;for(const [i,[u,v,a]] of list.entries())mesh.setMatrixAt(i,m4.compose(v3.set(u,0,v),q.setFromEuler(e.set(0,a,0)),one));mesh.visible=false;root.add(mesh);sets.push(mesh);return mesh}
  const low=lows(few)
  set('highTable',lane.high.slice(0,few?2:3).map(p=>[...home(...p),turn(.4)]));set('lowTable',lane.low.slice(0,few?1:2).map(p=>[...home(...p),turn(0)]))
  set('stoolRed',low.filter(q=>q.ink).map(q=>[...q.at,q.yaw]));set('stoolBlue',low.filter(q=>!q.ink).map(q=>[...q.at,q.yaw]))
  const engine=set('generator',[[...home(...lane.generator),turn(-PI/2)]]),table=set('boot',[[...home(...stalls.boot.at),spin(stalls.boot.yaw)]])
  const run=(a,b,sag)=>{const [u,v]=home(...lane.poles[a]),[x,z]=home(...lane.poles[b]);return [[u,3.75,v],[x,3.75,z],sag]}
  const bulbs=createBulbs(root,(few?[[0,4],[1,5],[2,6]]:[[0,4],[1,4],[1,5],[2,5],[2,6],[3,6],[0,1],[1,2]]).map(([a,b])=>run(a,b,.42)),{gap:few?.95:.66,name:'Bulbs over the lane'})
  const sign=(s,x,y,z,wide,h,rows,bg,ink,a=0)=>{const [u,v]=from(s,x,z);return [u,y,v,spin(s.yaw+a),wide,h,rows,bg,ink]}
  const boards=createBoards(root,[
    sign(stalls.grill,-.2,2.2,.93,2.1,.46,['কয়লার কাবাব'],0x8c1f22,0xffe6a8),sign(stalls.grill,1.62,.1,.5,.62,.86,['কাবাব • লুচি','রেশমি ১৮০/-','বিফ বটি ২০০/-','লুচি ৪০/-'],0x1c2022,0xf6e3b4,.25),
    sign(stalls.fuchka,0,2.16,.8,1.5,.44,['ফুচকা • চটপটি'],0x1f6f9a,0xffffff),sign(stalls.fuchka,1.2,.1,.42,.5,.7,['ফুচকা ৬০/-','চটপটি ৭০/-'],0xf2c230,0x7a1f22,.25),
    sign(stalls.pot,0,2.18,.86,1.9,.46,['শাহি হালিম • খিচুড়ি'],0x1f5f45,0xffecb8),sign(stalls.pot,1.4,.1,.45,.52,.74,['হালিম ১২০/-','খিচুড়ি ১৩০/-'],0xf3ead2,0x1f5f45,.25),
    sign(stalls.sweet,0,2.1,.7,1.4,.42,['মটকা চা • কুলফি'],0x7a3f22,0xffe9c4),sign(stalls.boot,0,.24,.33,1.3,.4,['ডিকির রান্নাঘর'],0xf2c230,0x1c2022)],'Boards of the night')
  boards.mesh.visible=false
  // The car park of the day, and one car whose boot is a kitchen.
  const cars=createCars(w,{room:few?3:5}),bays=lane.cars.slice(0,few?2:4).map(([u,v],i)=>{const [x,z]=home(u,v);return cars.add({x,z,yaw:turn(i%2?PI/2:-PI/2)+.02*(i-1),ink:[0xe6e7e4,0x20262c,0x7a2a2e,0x8b9195][i],type:i===2?'micro':'sedan',shown:false})})
  const [bx,bz]=home(...stalls.boot.car),boot=cars.add({x:bx,z:bz,yaw:turn(-PI/2),ink:0x1f3f5f,shown:false})
  let laid=false,parked=null,wet=false
  const solids=[...lane.high.slice(0,few?2:3).map(p=>[p,.44]),...lane.low.slice(0,few?1:2).map(p=>[p,.52]),[lane.generator,.75],[stalls.boot.at,.72,true]].map(([p,r,boot])=>{const [x,z]=home(...p);return {x,z,r,boot}})
  const box=(c,u,v)=>{const s=sin(c.yaw),k=cos(c.yaw),x=u-c.u,z=v-c.v;return abs(x*k-z*s)<c.s.w/2+.12&&abs(x*s+z*k)<.55}
  const unseen=()=>w.hidden(...home(9.5,14))&&w.hidden(...home(9.5,4))
  const lay=on=>{laid=w.laid=on;for(const m of sets)m.visible=on;table.visible=on&&!!w.state.boot;boards.mesh.visible=on;boot.shown=on&&!!w.state.boot;boot.boot=boot.shown?1:0}
  const wants=c=>w.state.food&&(c.id!=='sweet'||w.state.sweet)
  return {carts,cars,boot,bulbs,sets,engine,get laid(){return laid},get wet(){return wet},
    set(){
      for(const c of carts){c.k=wants(c)||w.state.packed&&c.id!=='sweet'?1:0;c.out=false}
      wet=!!w.state.packed;lay(!!w.state.food);parked=!!w.state.parked;for(const b of bays)b.shown=parked;this.update(0)
    },
    update(dt){
      const {state:t}=w
      if(t.food&&wet)wet=false
      if(t.packed&&!wet&&carts.some(c=>c.k===1))wet=true
      if(parked!==!!t.parked&&unseen()){parked=!!t.parked;for(const b of bays)b.shown=parked}
      // Carts are rolled in one after the other while somebody looks; in the
      // same moment when nobody does. They leave the same way.
      let busy=false
      for(const c of carts){
        const to=wants(c)||wet&&t.packed&&c.id!=='sweet'?1:0
        if(c.k!==to&&!busy){
          busy=c.k>.02&&c.k<.8||to===0
          if(dt===0||w.hidden(c.u,c.v)&&w.hidden(...home(2,24)))c.k=to
          else c.k=to>c.k?min(1,c.k+dt*1.05/c.way.length):Math.max(0,c.k-dt*1.05/c.way.length)
        }
        const on=c.k>0&&!(wet&&t.packed),{m}=c;m.visible=on
        if(on){
          if(c.k>=1){m.position.set(c.u,0,c.v);m.rotation.y=c.yaw}
          else{const p=c.way.at(c.k*c.way.length),near=min(1,(1-c.k)*c.way.length/2.2);m.position.set(p.x,0,p.z);m.rotation.y=p.yaw*near+(c.yaw+round((p.yaw-c.yaw)/(2*PI))*2*PI)*(1-near)}
        }
      }
      covers.visible=wet&&!!t.packed
      if(t.food&&!laid&&(unseen()||carts[0].k>.98)||!t.food&&laid&&(unseen()||wet||carts[0].k<.02))lay(!!t.food)
      const dark=(g.clock.dark||0)>.25;bulbs.show(laid||wet,laid&&dark);boards.light(laid&&dark?.75:.12)
      boot.shown=laid&&!!t.boot;table.visible=laid&&!!t.boot;cars.draw()
    },
    blocked(u,v){
      for(const c of carts)if(c.k>.98&&box(c,u,v))return true
      if(cars.blocked(u,v))return true
      if(laid)for(const q of solids)if(hypot(u-q.x,v-q.z)<q.r&&(!q.boot||w.state.boot))return true
      return false
    },
    dispose(){cars.dispose();bulbs.dispose();boards.dispose();for(const c of carts)c.m.removeFromParent();covers.removeFromParent();covers.dispose();for(const m of sets){m.removeFromParent();m.dispose()}}
  }
}
// The supershop and the rice house.
const shutter=(h,x,z,wide,high)=>{const [u,v]=from(h,x,z);return [u,v,wide,high,turn(h.yaw)]}
export const createLaneShutters=w=>createRoller(w,[shutter(houses.shop,0,-.2,houses.shop.w-1,3.05),shutter(houses.rice,(rice.room[0]+rice.room[1])/2,-.08,rice.room[1]-rice.room[0],2.76)],(t,i)=>i?t.rice:t.shop,'Shutters of the lane')

