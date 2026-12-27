// Light for a stall, a booth or an evening event. The picture pass of the game
// lights streets, people and walls from the lamps in scene.userData.streetLamps,
// four at a time and without a real light. While something is lit here, a
// longer list takes that place: the lamps of the street first, then ours. With
// nothing lit it is the street's own list again.
//
// Every part of the city that has lamps asks for its own createLamps(scene).
// Behind them stands one list per scene, so two parts never replace each other.
import * as T from 'three'

const most=200,room=64,lists=new WeakMap()
function makeList(scene){
  const position=new T.BufferAttribute(new Float32Array((most+room)*3),3),strength=new T.BufferAttribute(new Float32Array(most+room).fill(1),1)
  const mine=new T.Points(new T.BufferGeometry().setAttribute('position',position).setAttribute('strength',strength)),groups=new Map()
  mine.name='Living lamps';mine.frustumCulled=false
  let street=null,changed=true,seen=-1,count=-1
  function release(){
    if(scene.userData.streetLamps===mine)scene.userData.streetLamps=street
    street=null;changed=true
  }
  return {
    set(key,points){
      if(points?.length)groups.set(key,points)
      else if(!groups.delete(key))return
      changed=true
    },
    update(){
      if(!scene.userData)return
      if(!groups.size)return release()
      if(scene.userData.streetLamps!==mine){street=scene.userData.streetLamps||null;scene.userData.streetLamps=mine;changed=true}
      const from=street?.geometry?.attributes.position,n0=from&&street.visible?Math.min(most,street.geometry.drawRange.count,from.count):0
      if(!changed&&n0===count&&(from?.version??0)===seen)return
      changed=false;count=n0;seen=from?.version??0
      let n=n0
      if(n0)position.array.set(from.array.subarray(0,n0*3))
      strength.array.fill(1,0,n0)
      for(const list of groups.values())for(const p of list)if(n<most+room){position.array[3*n]=p[0];position.array[3*n+1]=p[1];position.array[3*n+2]=p[2];strength.array[n++]=p[3]??1}
      mine.geometry.setDrawRange(0,n)
    }
  }
}
export function createLamps(scene){
  if(!lists.has(scene))lists.set(scene,makeList(scene))
  const list=lists.get(scene),names=new Map()
  return {
    // `points` are [x,y,z] in the world, with a fourth number for a bulb that is
    // weaker than a street lamp. An empty list puts them out.
    set(name,points){
      if(!names.has(name))names.set(name,{})
      list.set(names.get(name),points)
      if(!points?.length)names.delete(name)
    },
    update:list.update,
    get lit(){return names.size>0},
    dispose(){for(const key of names.values())list.set(key,null);names.clear();list.update()}
  }
}
