import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {createCast} from '../src/lane-cast.js'
import {newWedding,startWedding} from '../src/lane-story.js'

const start=20800*1440+870
function meet(){
  const g={type:'bike',time:.42},cast=createCast(g,new Scene(),{}),w=newWedding()
  g.pos=cast.place('hook')
  g.pos.x+=2
  cast.update(0,start,w)
  const {b}=cast.people.get('jui')
  const bone=name=>b.children[0].skeleton.getBoneByName(name)
  return {cast,g,w,b,bone,card:b.getObjectByName('Jui · শুভ বিবাহ')}
}

test('Jui waves with her right hand while the invitation stays in her left',()=>{
  const {cast,g,w,b,bone,card}=meet()
  const point=node=>b.worldToLocal(node.getWorldPosition(new Vector3()))
  assert.equal(card.parent,bone('leftHand'))
  assert.ok(card.visible)
  const peak=point(bone('rightFingers')).y
  assert.ok(peak>point(bone('head')).y)
  g.time=3
  cast.update(.016,start,w)
  assert.ok(point(bone('rightFingers')).y<peak-.4)
  // The close-up switches to a finer mesh but uses the same bones.
  b.userData.detail(true)
  for(const accent of [0,.5,1]){
    b.userData.idle(4)
    b.userData.social({time:4,elapsed:.5,gesture:'happy',attention:1,accent})
    assert.ok(card.visible)
    const cover=point(card)
    assert.ok(cover.x<-.11&&cover.y>1&&cover.y<point(bone('head')).y&&cover.z<-.14)
  }
})

test('the sleeve yields to props and disappears on reading, even with the street paused',()=>{
  const {cast,w,b,card}=meet()
  const talk=reading=>{
    b.userData.idle(5)
    b.userData.social({time:5,gesture:'talk',reading})
  }
  talk(1)
  assert.equal(card.visible,false)
  talk(0)
  assert.ok(card.visible)
  startWedding(w,start)
  talk(0)
  assert.equal(card.visible,false)
  cast.update(0,start,w)
  assert.equal(cast.people.get('jui').key,'stall')
  assert.equal(card.visible,false)
  cast.reset()
  cast.update(0,start,newWedding())
  assert.ok(card.visible)
  cast.update(0,start-425,newWedding())
  assert.equal(card.visible,false)
})
