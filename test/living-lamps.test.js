import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createLamps} from '../src/living-lamps.js'
import {lampSlots} from '../src/render-contacts.js'

const street=(...points)=>new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(points.flat()),3)))
const all=l=>{const p=l.geometry.attributes.position,n=Math.min(l.geometry.drawRange.count,p.count);return Array.from({length:n},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)])}
const scene=()=>{const s=new T.Scene();s.userData.streetLamps=street([1,8,1],[2,8,2]);s.userData.streetLamps.geometry.setDrawRange(0,2);return s}

test('two places light their lamps at the same time and the street keeps its own',()=>{
  const s=scene(),own=s.userData.streetLamps,a=createLamps(s),b=createLamps(s)
  a.update();assert.equal(s.userData.streetLamps,own,'nothing lit, nothing changed')
  a.set('stall',[[5,2,5,.4]]);b.set('stall',[[9,8,9]]);a.update();b.update()
  assert.deepEqual(all(s.userData.streetLamps),[[1,8,1],[2,8,2],[5,2,5],[9,8,9]])
  assert.ok(a.lit&&b.lit)
  a.set('stall',null);b.update()
  assert.deepEqual(all(s.userData.streetLamps),[[1,8,1],[2,8,2],[9,8,9]],'the other one stays')
  b.dispose();assert.equal(s.userData.streetLamps,own);assert.ok(!a.lit&&!b.lit)
})

test('a street that streams on is copied again, and one that is hidden is not',()=>{
  const s=scene(),own=s.userData.streetLamps,a=createLamps(s)
  a.set('booth',[[5,3,5]]);a.update()
  own.geometry.attributes.position.setXYZ(0,7,8,7);own.geometry.attributes.position.needsUpdate=true
  a.update();assert.deepEqual(all(s.userData.streetLamps)[0],[7,8,7])
  own.geometry.setDrawRange(0,1);a.update();assert.equal(all(s.userData.streetLamps).length,2)
  own.visible=false;a.update();assert.deepEqual(all(s.userData.streetLamps),[[5,3,5]])
  // A new list for another part of the city.
  const next=street([3,8,3]);next.geometry.setDrawRange(0,1);s.userData.streetLamps=next
  a.update();assert.deepEqual(all(s.userData.streetLamps),[[3,8,3],[5,3,5]])
  a.dispose();assert.equal(s.userData.streetLamps,next)
})

test('a weak bulb gives less light than a street lamp and no list grows without end',()=>{
  const s=new T.Scene(),cam=new T.PerspectiveCamera(),a=createLamps(s),slots=lampSlots()
  cam.position.set(0,2,0);cam.updateMatrixWorld()
  a.set('two',[[0,2,-5],[0,2,-6,.4]]);a.update()
  assert.equal(slots.update(s.userData.streetLamps,cam,1),2)
  assert.equal(slots.lights[0].w,1);assert.ok(Math.abs(slots.lights[1].w-.4)<1e-6)
  a.set('many',Array.from({length:500},(_,i)=>[i,2,0]));a.update()
  assert.ok(s.userData.streetLamps.geometry.drawRange.count<=264)
  a.dispose();assert.equal(s.userData.streetLamps,null)
})
