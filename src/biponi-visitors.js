import * as T from 'three'
import {createWalker} from './streetlife-people.js'
import {GALLERY} from './biponi-layout.js'

// Route coordinates are local to one side. Browsers use the outer edge
// to inspect displays, passing shoppers use the inner lane by the rails.
const paths=[
  [7,-1,0,0, [[4.35,3],[4.35,-5.8],[6.57,-5.46,4],[6.18,1.6,5],[4.3,6.9]]],
  [5,1,0,2, [[4.19,-6.8],[4.25,1],[6.52,4.6,4],[5.71,7.2],[3.16,3.1],[3.91,-6.12]]],
  [4,1,0,0, [[6.47,1.64,5],[5.38,7.35],[3.84,7.43],[2.8,2.91],[4,-2.78],[6.22,-1.51]]],
  [9,-1,0,0, [[6.31,4.31,7],[5.9,8.36],[2.8,7.88],[3.15,2.67]]],
  [6,-1,GALLERY,0, [[6.42,-3.73,5],[5.17,-7.95],[5.23,6.29],[6.64,7.05]]],
  [3,1,GALLERY,2, [[5.21,-8.63],[5.14,-2.7],[5.05,3.06],[6.46,5.31],[6.51,-.65,5]]]
]

export function visitors(k,scene){
  const people=paths.map(([id,side,y,start,path],i)=>{
    const body=createWalker(id)
    const floor=k.feet.clone()
    scene.add(body,floor)
    const p=body.position,first=path[start]
    p.set(side*first[0],y,first[1])
    const pace=.84+.053*id
    let next=(start+1)%path.length,wait=first[2]||0,portrait=false
    let speed=wait?0:pace,dwell=0,attention=0,glance=0
    body.rotation.y=wait?-side*Math.PI/2:Math.atan2(p.x-side*path[next][0],p.z-path[next][1])
    function step(dt,t,g) {
      if(body.userData.away){body.visible=floor.visible=false;return}
      const browsing=!!body.userData.browsing
      if(portrait!==browsing){
        portrait=browsing
        body.userData.detail(portrait)
      }
      if(browsing){
        speed=attention=glance=0
        body.visible=floor.visible=true
        body.userData.idle(t+id)
        return
      }
      const [x,z,pause]=path[next]
      const dx=side*x-p.x,dz=z-p.z
      const near=Math.abs(g.y-y)<.38
      const targetX=near?g.x-p.x:4,targetZ=near?g.z-p.z:4
      const range=Math.hypot(targetX,targetZ)
      // If the visitor occupies the player's destination, yield and give
      // them the counter. The party rejoins its route as they move away.
      if(range<.94 && wait>0)wait=0
      if(wait>0){wait=Math.max(0,wait-dt);dwell+=dt}
      const distance=Math.hypot(dx,dz)
      const ahead=near&&(targetX*dx+targetZ*dz)>0
      const yieldSpace=ahead&&range<1.18
      // Look away from a display before setting off. Turn the shoulders
      // first, so a shopper leaving a shelf doesn't walk backwards.
      const heading=wait>.175?-side*Math.PI/2:Math.atan2(-dx,-dz)
      const difference=heading-body.rotation.y
      const turn=Math.atan2(Math.sin(difference),Math.cos(difference))
      body.rotation.y+=turn*(1-Math.exp(-dt*6))
      const room=ahead?T.MathUtils.smoothstep(range,.97,2.05):1
      const brake=pause?Math.sqrt(Math.max(0,3.56*distance)):pace
      const goal=Math.min(brake,pace*room)*T.MathUtils.smoothstep(Math.cos(turn),.16,.98)
      speed=wait||yieldSpace?0:T.MathUtils.damp(speed,goal,speed>goal?13:5.9,dt)
      const stride=Math.min(distance,speed*dt)
      if(stride>0){
        p.x+=dx*stride/distance;p.z+=dz*stride/distance
      }
      if(distance-stride<.028){
        wait=pause||0;dwell=0
        next=(next+1)%path.length
      }
      const target=wait?.32*Math.sin(t*1.65+id):
        yieldSpace?Math.sin(Math.atan2(-targetX,-targetZ)-body.rotation.y):
        pause&&distance<1.34?Math.sin(-side*Math.PI/2-body.rotation.y):turn*.39
      glance=T.MathUtils.damp(glance,T.MathUtils.clamp(target,-.96,.96),8,dt)
      attention=T.MathUtils.damp(attention,wait>.32?1:0,7,dt)
      body.userData.travel(stride,dt,t,.42*id)
      // Masud keeps hold of the delivery. Asha lifts the hem only when
      // stopped at the display, lowering it before turning to walk away.
      if(i===1)body.userData.activity({time:t,dt,carry:'parcel'})
      else if(i===2&&wait>0)body.userData.activity({time:t,dt,gesture:'hem',
        weight:T.MathUtils.smoothstep(Math.min(dwell,wait),0,.46)})
      else body.userData.social({time:t,gesture:'shop',focus:glance,elapsed:dwell,
        attention,accent:attention,pace:speed/pace})
      floor.position.set(p.x,y+.008,p.z)
      // Hide visitors at arm's length rather than obscure a first-person view.
      body.visible=floor.visible=range>.58
    }
    return {body,step,dispose:()=>body.children[0].skeleton.dispose()}
  })
  return {
    shoppers:people.map(p=>p.body),
    update(dt,time,g){for(const p of people)p.step(dt,time,g)},
    dispose(){for(const p of people)p.dispose()}
  }
}
