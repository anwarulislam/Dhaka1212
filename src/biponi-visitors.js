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
  const people=paths.map(([id,side,y,start,path])=>{
    const body=createWalker(id)
    const floor=k.feet.clone()
    scene.add(body,floor)
    const p=body.position,first=path[start]
    p.set(side*first[0],y,first[1])
    let next=(start+1)%path.length,wait=first[2]||0,portrait=false
    body.rotation.y=wait?-side*Math.PI/2:Math.atan2(p.x-side*path[next][0],p.z-path[next][1])
    function step(dt,t,g) {
      const browsing=!!body.userData.browsing
      if(portrait!==browsing){
        portrait=browsing
        body.userData.detail(portrait)
      }
      if(browsing){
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
      if(wait>0)wait=Math.max(0,wait-dt)
      const distance=Math.hypot(dx,dz)
      const yieldSpace=near&&range<1.18&&(targetX*dx+targetZ*dz)>0
      const step=yieldSpace||wait>0?0:Math.min(distance,dt*(.84+.053*id))
      const heading=wait?-side*Math.PI/2:Math.atan2(-dx,-dz)
      const difference=heading-body.rotation.y
      body.rotation.y+=Math.atan2(Math.sin(difference),Math.cos(difference))*(1-Math.exp(-dt*6))
      if(step>0) {
        p.x+=dx*step/distance;p.z+=dz*step/distance
      }
      if(distance<.055){
        wait=pause||0
        next=(next+1)%path.length
      }
      body.userData.travel(step,dt,t,.42*id)
      body.userData.social({time:t,focus:wait?.14*Math.sin(t):side*.28,accent:wait?.64:0})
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
