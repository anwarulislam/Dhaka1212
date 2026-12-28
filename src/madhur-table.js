// A place at Modhur Canteen: sit down on any free chair, ask Harun mama for
// tea, shingara or a plate, and stay as long as you like. The guide, the
// stamp and the counter of the canteen work as before.
import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {tableware} from './dining-food.js'
import {dishes} from './dining-sites.js'
import {F,chairHeight,chairs,tables,visitOf} from './madhur-plan.js'
import {menu} from './election-art.js'
import {mama as says,spoken} from './election-lines.js'
import {canteenOpen} from './election-roster.js'

const {hypot,min,max,floor,abs}=Math
// id, health, seconds of quick feet, and the plate that stands on the table.
const plates=[{id:'tea',heal:12,sprint:15,dish:dishes.cha},{id:'shingara',heal:14,sprint:20,dish:dishes.singara},
  {id:'rice',heal:32,sprint:35,dish:{rice:true}},{id:'egg',heal:42,sprint:45,dish:{rice:true,egg:true}}]
const bites=5,biteTime=3.4,cooling=26                     // seconds for a glass of tea
export const kitchen={u:2.7,v:-7.9,yaw:.2,y:F}
// What the board says today. The better plate costs less after the vote.
export const offers=better=>plates.map((p,i)=>{
  const [bn,en,price,after]=menu[i],now=better?after:price
  return {...p,bn,en,price:now,heal:better&&p.id==='egg'?p.heal+8:better&&p.id==='rice'?p.heal+5:p.heal}
})
// Rice, a bowl of dal and greens. After the vote for the canteen the bowl is
// full and the dal is no longer water.
const china=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,side:T.DoubleSide}),made=new Map()
export function plateOf({egg},better,empty){
  const key=[!!egg,!!better,!!empty].join()
  if(!made.has(key)){
    const b=new Batch(),pool=(x,y,z,r,col)=>b.loft(x,y,z,[[0,0,0],[0,r,r*.94],[.003,r,r*.94],[.004,0,0]],col,18)
    b.loft(0,0,0,[[0,0,0],[0,.082,.082],[.012,.136,.136],[.018,.137,.137],[.016,.131,.131],[.006,.096,.096],[.005,0,0]],0xe7e5ce,26)
    b.loft(.185,0,-.05,[[0,0,0],[0,.036,.036],[.036,.06,.06],[.046,.062,.062],[.044,.057,.057],[.01,.036,.036],[.009,0,0]],0xc9ced0,18)
    if(empty){pool(-.02,.006,.01,.05,0xe2c987);for(let i=0;i<9;i++)b.oval(.07*Math.sin(i*2.1),.009,.07*Math.cos(i*3.3),.006,.003,.004,0xfbf6e4,4)}
    else{
      const h=better?.047:.036
      b.oval(-.022,.012,.012,.086,h,.078,0xfbf6e4,12)
      for(let i=0;i<46;i++){const a=i*2.399,d=.074*Math.sqrt(i/46);b.oval(-.022+d*Math.cos(a),.012+h*Math.sqrt(1-(d/.088)**2)*.98,.012+d*Math.sin(a)*.9,.0062,.0032,.0034,i%4?0xffffff:0xefe6cb,4)}
      pool(.185,better?.036:.019,-.05,better?.055:.045,better?0xd8962c:0xe6cf86)
      for(let i=0;i<7;i++)b.oval(.075+.013*(i%3),.018+.007*(i%2),-.055+.015*i,.017,.009,.011,[0x47712f,0x5d8a3a,0x36591f][i%3],5)
      if(egg)for(const s of [-1,1]){b.oval(-.03+s*.027,.05+(better?.01:0),-.03,.023,.012,.03,0xfffaf0,9);b.oval(-.03+s*.027,.06+(better?.01:0),-.03,.011,.005,.012,0xf0a020,7)}
      if(better)b.oval(-.085,.022,.05,.026,.007,.013,0x93b33f,6)
    }
    made.set(key,b.mesh(china,true))
  }
  return made.get(key).clone()
}
const chairById=new Map(chairs.map(c=>[c.id,c]))

export function createTable(g,scene,site,{voice,used=()=>false,helper=()=>null,tray=()=>{}}){
  let seat=null,order=null,plate=null,cup=null,mesh=null,turn=0,better=false
  const seated=()=>!!seat&&g.seat===seat
  const at=(u,v,reach=15)=>{const p=site.world([u,v]);return {x:p.x,z:p.z,reach}}
  function say(list,k=turn++){
    const p=helper(),line=list[k%list.length]
    voice.say({...spoken(line),site:site.id},p?{x:p.x,z:p.z,reach:15}:at(2.4,-5.5),{now:true})
  }
  function clear(){if(mesh){mesh.removeFromParent();mesh=null}}
  // The plate stands on the table in front of the chair.
  function lay(item,empty){
    clear()
    const c=seat.madhur,t=tables[c.table],p=site.world([c.u+(t.u-c.u)*.42,c.v+(t.v-c.v)*.42])
    const {dish}=item
    mesh=dish.rice?plateOf(dish,better,empty):tableware(dish,empty);mesh.position.set(p.x,F+.752+(dish.rice?0:dish.drink?.047:.043),p.z);mesh.rotation.y=site.yaw+c.yaw
    scene.add(mesh)
  }
  function sit(c){
    const p=site.world([c.u,c.v]),q=site.world(c.out)
    seat={living:true,bench:true,madhur:c,x:p.x,y:F,z:p.z,yaw:site.yaw+c.yaw,height:chairHeight,start:g.time}
    g.pos.set(q.x,F,q.z);g.yaw=g.camYaw=seat.yaw;g.speed=0;g.clearKeys?.();g.seat=seat
    if(canteenOpen(g.clock)&&helper())say(says.order)
  }
  function stand(){
    if(!seat)return
    if(g.seat===seat){g.seat=null;g.eatAt=null;g.clearKeys?.()}
    if(order){order=null;tray(false);g.alert('Harun mama takes it back  ·  Nothing paid')}
    // What is paid for counts, also when the last bites are taken on the way.
    const last=plate||(cup&&!cup.done?cup:null)
    seat=plate=cup=null;clear()
    if(last)reward(last)
  }
  function page(){
    const open=canteenOpen(g.clock),list=offers(better)
    return {title:'মধুর ক্যান্টিন',caption:'Modhur Canteen',kind:'campus',area:open?'হারুন মামা':'চুলা বন্ধ',
      note:open?better?'Prices as on the board':'He knows the prices by heart':g.clock.ramadan?'Ramadan  ·  Open again at iftar':'Open again at 7 in the morning',
      rows:[...list.map(o=>({id:o.id,label:o.bn,tag:'৳'+o.price,description:o.en+'  ·  +'+o.heal+' health',disabled:!open||!!order||g.cash<o.price})),
        {id:'up',label:'উঠি',tag:'',description:'Stand up'}],
      foot:'Pay when it is on the table',back:'Just sit',
      act(id){
        const o=list.find(o=>o.id===id)
        g.living.sheet.close()
        if(id==='up')return stand()
        if(!o||order||!canteenOpen(g.clock))return
        order={...o,t:0};plate=cup=null;clear()
        g.alert(o.bn+'  ·  Harun mama is on his way',2.6)
      }}
  }
  function served(){
    const o=order
    order=null;tray(false)
    if(g.cash<o.price){say(says.poor);return g.alert('Not enough cash  ·  ৳'+o.price)}
    g.cash-=o.price;g.saveWallet?.()
    if(o.dish.drink)cup={...o,t:0};else plate={...o,t:0}
    if(!cup)lay(o,false)
    say(says.serve);g.alert('−৳'+o.price+'  ·  '+o.bn,2.6)
  }
  function reward(o){
    g.health=min(100,(g.health??100)+o.heal);g.energyUntil=max(g.energyUntil||0,g.time+o.sprint)
    if(g.ledger?.living)g.ledger.living.treats++
    g.saveWallet?.();g.alert('+'+o.heal+' health  ·  Sprint '+o.sprint+' s',3)
  }
  return {
    seated,sit,stand,page,
    // The nearest chair without anybody on it, or nothing.
    free(u,v,y){
      if(abs(y-F)>.3)return null
      let best=null,d=1.02
      for(const c of chairs){const l=hypot(c.u-u,c.v-v);if(l<d&&!used(c.id)){d=l;best=c}}
      return best
    },
    // Where Harun mama has to be while somebody waits for him.
    get errand(){
      if(!order)return null
      if(order.t<3.2)return kitchen
      const t=tables[seat.madhur.table],p=visitOf(t)[t.inside?1:0]
      return {u:p.u,v:p.v,y:F,yaw:Math.atan2(p.u-t.u,p.v-t.v),act:'serve'}
    },
    prompt(){return !seated()?null:order||plate||cup?['E','Stand up']:['E','Ask Harun mama']},
    interact(){if(order||plate||cup)return stand();g.living.sheet.open(page)},
    input(code){
      if(!seated())return false
      if(code==='KeyE'&&!order&&!plate&&!cup){g.living.sheet.open(page);return true}
      if(['KeyE','KeyY','KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){stand();return true}
      return false
    },
    update(dt,effect){
      better=effect==='canteen'
      if(seat&&(!seated()||g.heat>0||g.knockedOut))stand()
      if(!seat)return
      if(order){
        const before=order.t,p=helper(),e=this.errand,q=site.world([e.u,e.v])
        order.t+=dt
        if(before<3.2&&order.t>=3.2)tray(true)
        // He walks as fast as he can. If he cannot come, it comes anyway.
        if(order.t>4&&p&&hypot(p.x-q.x,p.z-q.z)<.35||order.t>17)served()
        return
      }
      if(plate){
        const bite=floor(plate.t/biteTime)
        if(plate.t===0||bite!==floor((plate.t-dt)/biteTime)){if(bite<bites)g.eatAt=g.time}
        plate.t+=dt
        if(plate.t>=bites*biteTime){lay(plate,true);reward(plate);plate=null}
      }
      if(cup&&!cup.done&&(cup.t+=dt)>cooling){cup.done=true;reward(cup)}
      if(cup?.done&&(cup.t+=dt)>cooling+7){lay(cup,true);cup=null}
    },
    // The glass is in the visitor's own hand.
    camera(cam,tilt,actor){if(cup&&seated()&&actor?.visible)actor.userData.tea?.(cup.t%16,0)},
    get order(){return order},get plate(){return plate},get cup(){return cup},get chair(){return seated()?seat.madhur.id:null},
    get help(){return seated()?'E  '+(order||plate||cup?'Stand up':'Order')+'   ·   WASD  Stand up':null},
    release(){stand();clear()}
  }
}
