// What stays behind when somebody drives past the crossing again and again.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createBijoyPeople} from '../src/bijoy-people.js'
import {createSignal} from '../src/bijoy-signal.js'

test('the constable goes with everything he brought',()=>{
  const g={settings:{quality:'High'},pos:new T.Vector3(-1112,0,-500),time:0,type:'foot',speed:0,clock:{hour:11,minute:660},city:{surface:()=>null},traffic:{drivers:[]}}
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(),people=createBijoyPeople(g,scene,cam,createSignal())
  people.update(.1)
  const mine=new Set(),gone=new Set()
  assert.ok(people.officer)
  people.officer.body.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){mine.add(o.geometry);o.geometry.addEventListener('dispose',e=>gone.add(e.target))}})
  assert.ok(mine.size)
  people.dispose()
  assert.equal(gone.size,mine.size);assert.equal(people.officer,null);assert.equal(scene.children.length,0)
})
