import {Group,MeshStandardMaterial} from 'three'
import {createWalker} from './streetlife-people.js'
import {Batch} from './streetlife-geometry.js'
import {flowerArch} from './event-stage.js'
import {consignment} from './city-errands.js'

const wood=0x8a4825,trim=0xe4ae6d
function crate(b,x,y,z){
  for(const s of [-1,1]){
    for(const j of [-1,1])b.box(x+s*.259,y+.18,z+j*.18,.049,.36,.041,wood)
    for(let i=0;i<3;i++){
      b.box(x,y+.062+i*.115,z+s*.217,.56,.082,.028,trim)
      b.box(x+s*.285,y+.062+i*.115,z,.032,.082,.38,trim)
    }
  }
  for(let i=-1;i<2;i++)for(const j of [-1,1])b.oval(x+i*.161,y+.325,z+j*.091,.081,.099,.087,i===j?0x91a43b:0xe8ad33,7)
  b.box(x,y+.174,z+.238,.19,.127,.012,0x186451)
  b.box(x,y+.174,z+.246,.122,.052,.006,0xffecc8)
}

// One short-lived scene at the active stop. The party faces the camera
// from the entrance apron, leaving the actual objective free to walk to.
export function assignmentScene(scene){
  let current,root,props
  const people=[],garlands=[]
  function clear(){
    if(!root)return
    for(const actor of people){
      actor.children[0].skeleton.dispose()
      actor.userData.disposeDye()
    }
    for(const strand of garlands)strand.geometry.dispose()
    people.length=garlands.length=0
    props.geometry.dispose()
    props.material.dispose()
    root.removeFromParent()
    root=current=null
  }
  function build(stop,round){
    current=stop
    root=new Group()
    const b=new Batch(),material=new MeshStandardMaterial({vertexColors:true,roughness:.85})
    root.rotation.y=stop.yaw
    root.position.set(stop.x+Math.sin(stop.yaw)*-3.45,stop.y+.03,stop.z+Math.cos(stop.yaw)*-3.45)
    function guest(index,x,z,color,cut=0){
      const body=createWalker(index,{campus:true})
      body.position.set(x,0,z);body.rotation.y=Math.PI-x*.18
      body.userData.detail(true)
      if(cut){
        body.userData.setTailoring(cut)
        // Loop jasmine and roses over the collar. Attach the flowers to the
        // chest so they follow each person as they lean toward the camera.
        const string=new Batch()
        for(let i=-13;i<=13;i++){
          const t=i/13
          string.oval(.127*Math.sin(t*1.57),.095+.366*Math.abs(t)**1.44,-.211+.145*t**6,.024,.027,.021,i%4?0xffefcf:0xc22630,7)
        }
        const strand=string.mesh(material)
        body.getObjectByName('chest').add(strand)
        garlands.push(strand)
      }
      body.userData.setOutfit(color)
      people.push(body)
      root.add(body)
    }
    if(stop.shoot==='crates'){
      const n=consignment(round).delivered
      for(let i=0;i<n;i++)crate(b,(i-(n-1)/2)*.67,0,0)
      guest(9,-.5,-.74,0x3b8467)
      guest(3,.41,-.8,0x3872ab)
    }else if(stop.kind==='relief'){
      guest(11,-.41,0,0x76394d)
      guest(5,.35,0,0xac7d23)
      for(const s of [-1,1])b.box(s*1.37,1.1,-.12,.063,2.2,.063,wood)
      b.box(0,2.21,-.1,3.26,.081,2.17,0x14728c)
      b.box(0,2.11,.98,3.26,.19,.052,0xcddab8)
      for(const s of [-1,1]){
        b.box(s*1.04,.212,.16,.51,.424,.36,trim)
        b.box(s*1.04,.213,.16,.059,.428,.372,0xf6edd1)
      }
    }else{
      flowerArch(b)
      guest(7,-.33,.18,0xb22136,2)
      guest(13,.33,.18,0xf2d995,3)
      if(stop.shoot==='family'){
        guest(11,-1.29,.43,0x398068)
        guest(8,1.29,.43,0x813b65)
      }
      for(let i=0;i<51;i++)b.oval(Math.sin(i*15.76)*1.03,.021,.12+.59*Math.cos(i*3.224),.039,.011,.02,i%2?0xee9224:0xbf2420,5)
    }
    props=b.mesh(material)
    root.add(props)
    scene.add(root)
  }
  function update(g,stop,round){
    if(!stop?.shoot&&stop?.kind!=='relief'||Math.hypot(stop.x-g.pos.x,stop.z-g.pos.z)>52)return clear()
    if(stop!==current){clear();build(stop,round)}
    for(const [i,guest] of people.entries()){
      const time=g.time+i*.55
      guest.userData.idle(time)
      guest.userData.social({time,attention:1,gesture:stop.kind==='relief'?'ask':'happy',elapsed:time%4.33,accent:.26})
    }
  }
  return {update,clear}
}
