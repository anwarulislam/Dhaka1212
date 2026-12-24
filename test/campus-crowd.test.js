import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {createCampusCrowd,campusIdentity} from '../src/landmark-crowd.js'
import {sites} from '../src/landmark-du.js'
import {compileSite} from '../src/landmark-kit.js'

const linked={
  tsc:[[0,-18],[-2.46,-18],[-2.46,-3.9],[-2.46,4.3]],
  curzon:[[0,-13]],
  charukala:[[0,-23]],
  modhu:[[0,-5]],
  hakim:[[0,-6]],
  minar:[[0,-18]],
  arts:[[-12,35],[-12,12],[0,10],[0,-12]],
  library:[[0,-8]],
  doyel:[[0,8]]
}
test('DU public paths, galleries, stairs and reading room can be walked both ways',()=>{
  for(const site of sites){
    const {blocks,people}=compileSite(site,false)
    assert.notEqual(blocks.height(...site.meet),null,site.id+' host')
    for(const p of people)assert.notEqual(blocks.height(p.x,p.z,p.y,.15),null,site.id+' crowd')
    let level=0
    const route=[site.spawn,...linked[site.id]]
    for(const way of [route,route.slice().reverse()]){
      for(let j=1;j<way.length;j++){
        const [x,z]=way[j-1],[u,v]=way[j],n=Math.ceil(Math.hypot(u-x,v-z)*6)
        for(let i=0;i<=n;i++){
          level=blocks.height(x+(u-x)*i/n,z+(v-z)*i/n,level)
          assert.notEqual(level,null,site.id+' walk')
        }
      }
      if(way===route&&site.id==='tsc')assert.equal(level,4)
    }
    assert.equal(level,0,site.id+' returned to ground')
  }
})

function fixture(){
  const scene=new Scene()
  const g={pos:{x:0,z:0},settings:{quality:'Quality'},time:0,clock:{hour:15},
    landmarks:{height(x,z){return Math.abs(z)>14||x>20||x< -20?null:0}}}
  const update=createCampusCrowd(g,scene)
  const person=(id,x,z,host=true)=>({x,z,host,d:Math.hypot(x,z),yaw:0,y:0,
    a:{id,university:id==='nsu',contains:()=>true}})
  function advance(list,n){
    for(let i=0;i<n;i++){g.time+=1/30;update(1/30,list)}
  }
  return {scene,g,person,advance}
}
test('campus hosts keep their faces, roles, dye and skeleton as the distance sort changes',()=>{
  const {g,advance,person,scene}=fixture()
  const casts=[['tsc','student',false],['nsu','student',true],['chawk','seller',false],['dmc','medic',true]]
  const list=casts.map(([id],i)=>person(id,i*2,1))
  advance(list,6)
  const actors=scene.children.slice()
  const nearGeometry=actors[0].children[0].geometry
  g.pos.x=14
  const reversed=list.map(p=>({...p})).reverse()
  advance(reversed,6)
  assert.ok(actors[0].children[0].geometry.index.count<nearGeometry.index.count)
  g.pos.x=0
  advance(list,6)
  assert.equal(actors[0].children[0].geometry,nearGeometry)
  for(const [i,[,role,female]] of casts.entries()){
    const result=campusIdentity(list[i].a)
    assert.deepEqual(actors[i].userData.identity,result)
    assert.equal(actors[i],scene.children[i])
    assert.equal(result.role,role);assert.equal(result.female,female)
    assert.equal(list[i].live.x,list[i].x)
    assert.equal(list[i].live.z,list[i].z)
    assert.ok(actors[i].children[0].geometry.attributes.surface.array.some(t=>t>=32))
  }
})
test('conversation and umbrellas follow the host and disengage when the interaction ends',()=>{
  const {g,advance,person,scene}=fixture()
  const list=[person('dmc',0,2),person('tsc',2,0)]
  advance(list,12)
  const rig=i=>scene.children[i].children[0].skeleton
  const jaw=i=>rig(i).getBoneByName('jaw').rotation.x
  const gear=()=>rig(0).getBoneByName('chest').children.filter(m=>m.isMesh&&m.visible).length
  const dry=gear()
  g.rain=true
  g.speakingSite='dmc'
  advance(list,6)
  assert.equal(jaw(0),0)
  g.placeSpeech=()=>({level:.64,round:.1,wide:.4,closed:0,accent:.45})
  advance(list,30)
  assert.ok(jaw(0)<-.005)
  assert.equal(jaw(1),0)
  assert.ok(gear()>dry)
  g.rain=false
  g.speakingSite=null
  advance(list,30)
  assert.ok(Math.abs(jaw(0))<.0001)
  assert.equal(gear(),dry)
})
test('ambient walkers respect the traversable area and retire from empty sites',()=>{
  const {g,advance,person,scene}=fixture()
  const list=Array.from({length:14},(_,i)=>person('curzon',i*2-13,6,false))
  advance(list,168)
  assert.ok(list.some(p=>Math.hypot(p.x-p.live.x,p.z-p.live.z)>1))
  for(const p of list)assert.equal(g.landmarks.height(p.live.x,p.live.z),0)
  g.clock.hour=2
  advance(list.slice(),12)
  assert.ok(scene.children.some(a=>!a.visible))
  advance([],1)
  assert.ok(scene.children.every(a=>!a.visible))
  g.time+=16
  advance([],1)
  assert.equal(scene.children.length,0)
})
