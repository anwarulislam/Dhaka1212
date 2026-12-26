import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createWalker} from '../src/streetlife-people.js'
import {installPortrait,portraitPack} from '../src/portrait-art.js'
import {portraitPacks} from '../src/portrait-packs.js'
import {people} from '../src/fare-people.js'

const read=name=>new Uint8Array(readFileSync(new URL('../public/art/portraits/'+name+'.bin',import.meta.url))).buffer
const triangles=a=>a.children[0].geometry.index.count/3
function sound(actor,name){
  const mesh=actor.children[0],geo=mesh.geometry,{position,normal,color,skinIndex,skinWeight}=geo.attributes,bones=mesh.skeleton.bones.length
  assert.ok(geo.index.array.every(i=>i<position.count),name+' index')
  for(const a of [position,normal,color])assert.ok(a.array.every(Number.isFinite),name+' numbers')
  assert.ok(skinIndex.array.every(i=>i<bones),name+' joints')
  for(let i=0;i<position.count;i++){
    const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
    assert.ok(Math.abs(sum-1)<1e-4,name+' weights '+sum)
    assert.ok(position.getY(i)>-.02&&position.getY(i)<1.9&&Math.abs(position.getX(i))<.45,name+' is in one piece')
  }
  const {headStart}=geo.userData
  assert.ok(headStart>0&&headStart<position.count,name+' head')
  // A helmet hides everything from here on, so nothing below the collar may follow.
  for(let i=headStart;i<position.count;i++)assert.ok(position.getY(i)>1.05,name+' keeps clothes out of the head')
}

test('every pack holds finite meshes that face outwards',async()=>{
  for(const name of portraitPacks)await installPortrait(name,read(name))
  for(const name of portraitPacks)for(const {part,count,position:p,normal:n,index:f} of portraitPack(name)){
    assert.equal(p.length,count*3)
    assert.ok(p.every(Number.isFinite)&&f.every(i=>i<count),name+' '+part)
    let out=0
    for(let i=0;i<f.length;i+=3){
      const [a,b,c]=[f[i]*3,f[i+1]*3,f[i+2]*3],u=[0,1,2].map(k=>p[b+k]-p[a+k]),v=[0,1,2].map(k=>p[c+k]-p[a+k])
      const x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
      if([0,1,2].reduce((s,k)=>s+x[k]*(n[a+k]+n[b+k]+n[c+k]),0)>0)out++
    }
    assert.ok(out/(f.length/3)>(name.startsWith('face-')?.8:.95),name+' '+part+' winding')
  }
})

test('the playable cast is sound and light in every haircut and tailored cut',()=>{
  for(const id of [0,1,2]){
    const a=createWalker(id)
    for(const hair of [0,1,2])for(const cut of [0,1,2,3]){
      a.userData.setTailoring(cut,hair)
      sound(a,'hero '+[id,hair,cut])
      assert.ok(triangles(a)<=50000,'hero '+[id,hair,cut]+' has '+triangles(a))
    }
    a.userData.setTailoring(0,0)
  }
})

test('regulars, passers-by and shopkeepers are sound, and stay cheap at a distance',()=>{
  for(const [name,{look:[id,cut,dye],senior}] of Object.entries(people)){
    const a=createWalker(id,{campus:true,senior})
    a.userData.setTailoring(cut);a.userData.setOutfit(dye)
    if(id>2)assert.ok(triangles(a)<=16000,name+' across the street has '+triangles(a))
    a.userData.detail?.(true)
    sound(a,name)
    assert.ok(triangles(a)<=(id>2?45000:50000),name+' has '+triangles(a))
  }
  for(let id=3;id<14;id++){
    const passer=createWalker(id),keeper=createWalker(id,{portrait:true})
    assert.ok(triangles(passer)<=6600)
    passer.userData.detail(true)
    sound(passer,'passer '+id);sound(keeper,'keeper '+id)
    assert.ok(Math.max(triangles(passer),triangles(keeper))<=45000)
  }
})
