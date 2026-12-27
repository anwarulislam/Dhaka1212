// CNGs may drop people off under the canopies and have to leave at once. In
// practice they wait a little further on, so here four of them stand on the
// shoulder of the way out, with a driver or two beside them. The vehicles are
// the ones of the street, one instanced mesh for each part; their collision
// belongs to the terminal, see arrivals-canopy.js.
import * as T from 'three'
import {createVehicle} from './vehicles.js'
import {clothes} from './arrivals-people.js'
import {lines} from './arrivals-lines.js'
import {cngs} from './arrivals-plan.js'

const {hypot,sin,cos}=Math
const mid=cngs[1]
export function createRank(parent,{field,say=()=>{},hidden=()=>true,few=false,shade}){
  const made=[],drivers=[],reach=few?62:115
  let look=0,talk=6,said=0,shown=false
  function build(){
    const model=createVehicle('cng',0x07814c,false),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1)
    for(const o of model.children.filter(o=>o.isMesh)){
      const mesh=new T.InstancedMesh(o.geometry,o.material,cngs.length)
      cngs.forEach((c,i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(c.x,.02,c.z),q.setFromAxisAngle(up,c.yaw),one)))
      // Parked, with the lamps off.
      if(o!==model.children[0])cngs.forEach((c,i)=>mesh.setColorAt(i,new T.Color(.3,.3,.3)))
      mesh.name='Arrivals · CNG rank';mesh.castShadow=!few&&o===model.children[0];mesh.receiveShadow=o===model.children[0];mesh.computeBoundingSphere()
      parent.add(mesh);made.push(mesh)
    }
  }
  // One leans over to talk to the other. The second one is there only when a
  // night's worth of flights is worth the wait.
  function people(on,hour){
    if(on&&!drivers.length){
      const stand=(c,along,side,turn,seed)=>{
        const s=sin(c.yaw),k=cos(c.yaw),x=c.x-s*along-k*side,z=c.z-k*along+s*side
        drivers.push(field.add({kind:'worker',x,z,y:0,yaw:c.yaw+turn,rest:'talk',gait:'walk',hold:null,act:null,no:0,dye:clothes.worker[seed%7],seed:seed*13+5,role:'cng',party:'cng',fixed:true,pace:1}))
      }
      stand(cngs[0],.5,1.18,-1.2,4)
      if(hour>=6||hour<2){stand(cngs[0],-.55,1.62,-.5,1);drivers[1].rest='listen'}
    }else if(!on&&drivers.length)for(const p of drivers.splice(0))field.remove(p)
  }
  return {
    update(dt,{you,hour}){
      if((look-=dt)<=0){
        look=.5
        const d=hypot(you.x-mid.x,you.z-mid.z),on=d<(shown?reach+12:reach)
        if(on&&!made.length)build()
        if(on!==shown){shown=on;for(const m of made)m.visible=on}
        const near=d<48
        if(near!==!!drivers.length&&(near?d<44:true)&&(d>30||hidden(mid.x,mid.z)))people(near,hour)
      }
      if(drivers.length&&you.on&&(talk-=dt)<=0&&hypot(you.x-drivers[0].x,you.z-drivers[0].z)<6.5){
        talk=19;say(hour>=20||hour<2?lines.cng[said++%3]:lines.cng[said++%2],drivers[0],{now:true})
      }
    },
    get folk(){return drivers},get made(){return made},
    clear(){drivers.length=0;look=0},
    dispose(){people(false);for(const m of made){m.removeFromParent();m.dispose()}made.length=0;shown=false}
  }
}
