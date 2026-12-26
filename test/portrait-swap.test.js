import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createWalker} from '../src/streetlife-people.js'
import {installPortrait} from '../src/portrait-art.js'
import {portraitPacks} from '../src/portrait-packs.js'
import {HumanMesh} from '../src/human-geometry.js'
import {borrowLook,releaseSeat} from '../src/ride-pose.js'

const read=name=>new Uint8Array(readFileSync(new URL('../public/art/portraits/'+name+'.bin',import.meta.url))).buffer
const pack=()=>read('face-8')
const wardrobe=()=>portraitPacks.filter(n=>!n.startsWith('face-')).map(n=>installPortrait(n,read(n)))
// Count costly meshes, and run frames by hand.
let meshes=0
const make=HumanMesh.prototype.geometry
HumanMesh.prototype.geometry=function(){meshes++;return make.call(this)}
let queue=[]
globalThis.requestAnimationFrame=f=>queue.push(f)
let time=0
function frame(actors){
  const before=meshes,due=queue
  queue=[]
  for(const f of due)f()
  time+=1/60
  for(const a of actors)a.userData.idle(time)
  return meshes-before
}
const worn=a=>a.children[0].geometry
const watch=geo=>{const seen={count:0};geo.addEventListener('dispose',()=>seen.count++);return seen}
const isArt=geo=>{const {uv}=geo.attributes;for(let i=geo.userData.headStart;i<uv.count;i++)if(uv.getY(i)>19)return true;return false}

test('packs that land together replace at most one mesh per frame and free every old one',async()=>{
  const regular=(id,cut)=>{
    const a=createWalker(id,{campus:true})
    if(cut)a.userData.setTailoring(cut)
    a.userData.detail(true)
    return a
  }
  const hero=createWalker(0),tailored=createWalker(1),plain=createWalker(1)
  tailored.userData.setTailoring(2)
  const crowd=[hero,tailored,plain,regular(8),regular(8),regular(8,3),regular(12,3),regular(12,3),regular(4,2),regular(4),createWalker(6,{portrait:true})]
  // The way a ride wears its passenger's clothes.
  const rider=createWalker(1)
  borrowLook(rider,tailored)
  frame(crowd)
  const old=new Map(crowd.map(a=>[worn(a),null]))
  for(const geo of old.keys()){assert.equal(isArt(geo),false);old.set(geo,watch(geo))}
  // The keeper at counter 6 has a face of their own.
  const faces=[0,1,4,8,12,14].map(id=>installPortrait('face-'+id,pack()))
  await Promise.all([...faces,...wardrobe()])
  let total=0
  for(let i=0;i<40;i++){
    const n=frame(crowd)
    borrowLook(rider,tailored)
    assert.ok(n<=1,n+' meshes in one frame')
    total+=n
    // Nobody is ever shown a mesh that has already been freed.
    for(const a of [...crowd,rider])assert.ok(!old.get(worn(a))?.count)
  }
  for(const a of crowd)assert.ok(isArt(worn(a)))
  for(const seen of old.values())assert.equal(seen.count,1)
  // Six bodies, and four more cuts of them: hero, 8, 12 and 4.
  assert.equal(total,10)
  assert.equal(frame(crowd),0)
  assert.equal(worn(crowd[3]),worn(crowd[4]))
  assert.equal(worn(crowd[6]),worn(crowd[7]))
  assert.equal(worn(rider),worn(tailored))
})

test('stepping close to several people after their art arrived still spreads the work',async()=>{
  const crowd=[9,10,11].map(id=>{const a=createWalker(id,{campus:true});a.userData.setTailoring(1);a.userData.detail(true);a.userData.detail(false);return a})
  await Promise.all([9,10,11].map(id=>installPortrait('face-'+id,pack())))
  frame([])
  const before=meshes
  for(const a of crowd)a.userData.detail(true)
  assert.ok(meshes-before<=1)
  for(let i=0;i<12;i++)assert.ok(frame(crowd)<=1)
  for(const a of crowd)assert.ok(isArt(worn(a)))
})

test('a private cut lasts until its last wearer, including a rider, takes it off',()=>{
  const player=createWalker(2),rider=createWalker(2)
  player.userData.setTailoring(1)
  const cut=worn(player),seen=watch(cut),base=watch(worn(rider))
  borrowLook(rider,player)
  player.userData.setTailoring(3)
  assert.equal(seen.count,0)
  borrowLook(rider,player)
  assert.equal(seen.count,1)
  const last=watch(worn(player))
  releaseSeat(rider)
  assert.equal(last.count,0)
  player.userData.setTailoring(0)
  assert.equal(last.count,1)
  // The shared body stays for the next person.
  assert.equal(base.count,0)
})
