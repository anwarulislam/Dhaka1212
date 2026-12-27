import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createWalker} from '../src/streetlife-people.js'
import {complete} from '../src/build-ahead.js'
import {bakeKind,createCrowd,lighter,moves} from '../src/street-crowd.js'

const kind=complete(bakeKind(3,moves)),{count,clips,joints}=kind
const at=(row,b,out=new T.Matrix4())=>{
  const a=(row*count+b)*12,j=joints
  return out.set(j[a],j[a+1],j[a+2],j[a+3],j[a+4],j[a+5],j[a+6],j[a+7],j[a+8],j[a+9],j[a+10],j[a+11],0,0,0,1)
}
const point=(geo,i,row,v=new T.Vector3())=>{
  const {position,skinIndex,skinWeight}=geo.attributes,m=new T.Matrix4(),p=new T.Vector3().fromBufferAttribute(position,i),q=new T.Vector3()
  v.set(0,0,0)
  for(let k=0;k<4;k++){const w=skinWeight.getComponent(i,k);if(w)v.addScaledVector(q.copy(p).applyMatrix4(at(row,skinIndex.getComponent(i,k),m)),w)}
  return v
}

test('a baked step is the step the same pedestrian takes alone',()=>{
  const actor=createWalker(3),mesh=actor.children[0],c=clips.walk,row=c.first+9,v=new T.Vector3()
  actor.userData.stride(9/c.frames*Math.PI*2,1.25/mesh.scale.x,4)
  actor.updateMatrixWorld(true);mesh.skeleton.update()
  let worst=0
  for(let i=0;i<mesh.geometry.attributes.position.count;i+=7){
    v.fromBufferAttribute(mesh.geometry.attributes.position,i);mesh.applyBoneTransform(i,v).applyMatrix4(mesh.matrixWorld)
    worst=Math.max(worst,v.distanceTo(point(kind.near,i,row)))
  }
  assert.ok(worst<.002,'off by '+worst)
})

test('every clip closes without a jump and keeps its feet on the ground',()=>{
  const a=new T.Matrix4(),b=new T.Matrix4(),p=new T.Vector3(),q=new T.Vector3()
  const hand=kind.bones.indexOf('rightHand'),foot=kind.bones.indexOf('leftFoot')
  for(const [name,c] of Object.entries(clips)){
    const step=(i,k)=>{
      let far=0
      for(const [bone,rest] of [[hand,[.29,.78,-.06]],[foot,[-.09,.03,-.08]],[2,[0,1.6,-.05]]]){
        p.set(...rest).applyMatrix4(at(c.first+i,bone,a));q.set(...rest).applyMatrix4(at(c.first+k,bone,b));far=Math.max(far,p.distanceTo(q))
      }
      return far
    }
    let usual=0
    for(let i=1;i<c.frames;i++)usual=Math.max(usual,step(i-1,i))
    assert.ok(step(c.frames-1,0)<=usual*1.15+.012,name+' jumps '+step(c.frames-1,0)+', usually '+usual)
    if(!c.gait)continue
    let low=9
    for(let i=0;i<c.frames;i++)for(let k=0;k<kind.near.attributes.position.count;k+=5)low=Math.min(low,point(kind.near,k,c.first+i).y)
    assert.ok(low>-.05&&low<.06,name+' has its feet at '+low)
  }
})

test('what somebody holds comes along: a glass of tea, a bowl and a spoon',()=>{
  const shown=name=>{const c=clips[name];return kind.props.filter(p=>p.shown.subarray(c.first,c.first+c.frames).some(Boolean)).length}
  assert.ok(shown('tea')>=1);assert.ok(shown('eat')>=2);assert.equal(shown('walk'),0)
})

test('the lighter body keeps the outline and every value of its points',()=>{
  const near=kind.near.index.count/3,far=lighter(kind.near,.07)
  assert.ok(far.index.count/3<near*.55,far.index.count/3+' of '+near)
  assert.deepEqual(Object.keys(far.attributes).sort(),Object.keys(kind.near.attributes).sort())
  far.computeBoundingBox();kind.near.computeBoundingBox()
  assert.ok(far.boundingBox.min.distanceTo(kind.near.boundingBox.min)<.06&&far.boundingBox.max.distanceTo(kind.near.boundingBox.max)<.06)
})

const game={settings:{quality:'High'},clock:{rain:false},time:0}
const eye=(x,y,z,tx,ty,tz)=>{const c=new T.PerspectiveCamera(60,16/9,.1,400);c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld();return c}
test('people step with the ground they cover, stop, act once and make room again',()=>{
  const scene=new T.Scene(),cam=eye(0,2,10,0,1,0)
  const box=new T.BoxGeometry(.4,.3,.4),crowd=createCrowd(game,scene,cam,{kinds:[3,5],clips:{idle:moves.idle,walk:moves.walk,talk:moves.talk,load:moves.headload},holds:{basket:{geometry:box,bone:'head',at:[0,1.9,0]}},room:6})
  assert.equal(crowd.add({}),null,'nobody before there is a body')
  while(!crowd.prepare());
  const list=Array.from({length:6},(_,i)=>crowd.add({x:i-3,seed:i,rest:'talk'}))
  assert.equal(crowd.add({}),null,'the street is full')
  const p=list[0],length=p.data.clips.walk.length*p.size
  const before=p.at
  for(let i=0;i<120;i++){p.z-=1.25/60;crowd.update(1/60)}
  assert.equal(p.clip,'walk');assert.equal(list[1].clip,'talk')
  let phase=0,last=p.at
  for(let i=0;i<240;i++){p.z+=1.25/60;crowd.update(1/60);phase+=((p.at-last)%1+1)%1;last=p.at}
  assert.ok(Math.abs(phase*length-5)<.02,'5 m are '+phase*length)
  for(let i=0;i<30;i++)crowd.update(1/60)
  assert.equal(p.clip,'talk')
  p.gait='load';p.hold='basket';p.rest='idle'
  for(let i=0;i<60;i++){p.x+=.01;crowd.update(1/60)}
  assert.equal(p.clip,'load')
  const basket=scene.children.find(m=>m.name.endsWith('basket')),m=new T.Matrix4(),v=new T.Vector3()
  assert.equal(basket.count,1);basket.getMatrixAt(0,m);v.setFromMatrixPosition(m)
  assert.ok(v.y>1.75&&v.y<2.05&&Math.hypot(v.x-p.x,v.z-p.z)<.2,'The basket is at '+v.toArray())
  assert.ok(crowd.play(p,'talk'));crowd.update(1/60);assert.equal(p.clip,'talk')
  for(let i=0;i<60*7;i++)crowd.update(1/60)
  assert.equal(p.clip,'idle')
  // Rows stay inside the table of movements, for everybody who is drawn.
  let drawn=0
  for(const mesh of scene.children)if(mesh.geometry.attributes.crowdPose&&mesh.count){
    drawn+=mesh.count
    const {array}=mesh.geometry.attributes.crowdPose,rows=p.data.joints.length/p.data.count/12
    for(let i=0;i<mesh.count;i++)assert.ok(array[i*4]>=0&&array[i*4+1]<rows&&array[i*4+2]>=0&&array[i*4+2]<=1)
  }
  assert.equal(drawn,6)
  // Behind the camera nobody is drawn, and yet everybody carries on.
  cam.position.set(0,2,-90);cam.lookAt(0,1,-200);cam.updateMatrixWorld();crowd.update(1/60)
  assert.equal(scene.children.reduce((n,m)=>n+m.count,0),0)
  assert.ok(crowd.remove(p)&&!crowd.remove(p));assert.ok(crowd.add({}))
  const shape=p.data.near.shape
  crowd.dispose();assert.equal(scene.children.length,0);assert.equal(shape.attributes.position,undefined)
  assert.ok(createWalker(3).children[0].geometry.attributes.position.count>1000,'pedestrians keep their points')
})
