// Light for an evening event. The picture pass of the game lights streets,
// people and walls from the lamps in scene.userData.streetLamps, four at a
// time and without a real light. While something is lit here, a longer list
// takes that place: all the lamps of the street first, then ours. With
// nothing lit it is the street's own list again.
import * as T from 'three'

export function createLamps(scene,room=12){
  const most=200,position=new T.BufferAttribute(new Float32Array((most+room)*3),3)
  const mine=new T.Points(new T.BufferGeometry().setAttribute('position',position)),groups=new Map()
  mine.name='Election lamps';mine.frustumCulled=false
  let street=null
  function release(){
    if(street&&scene.userData.streetLamps===mine)scene.userData.streetLamps=street
    street=null
  }
  return {
    // `points` are [x,y,z] in the world. An empty list puts them out.
    set(name,points){points?.length?groups.set(name,points):groups.delete(name)},
    update(){
      if(!scene.userData)return
      if(!groups.size)return release()
      if(scene.userData.streetLamps!==mine){street=scene.userData.streetLamps||null;scene.userData.streetLamps=mine}
      let n=0
      const from=street?.geometry?.attributes.position
      if(from&&street.visible){n=Math.min(most,street.geometry.drawRange.count,from.count);position.array.set(from.array.subarray(0,n*3))}
      for(const list of groups.values())for(const p of list)if(n<most+room)position.array.set(p,3*n++)
      mine.geometry.setDrawRange(0,n)
    },
    get lit(){return groups.size>0},
    dispose(){groups.clear();release();mine.geometry.dispose()}
  }
}
