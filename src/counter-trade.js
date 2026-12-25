import * as T from 'three'

const sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>{const t=sat(x);return t*t*(3-2*t)}
const books=new Set(['design','memoir','atlas','guide','zine'])
const services=new Set(['rest','dusk','night','repair','tune','paint','tyres','wash','care','contact','dispatch','roadwork','dye','lining'])
const drinks=new Set(['chai','shake','sherbet'])

// A trade is visual feedback for an already settled sale. The controller
// can be closed, replaced or interrupted without ever touching inventory.
export function tradeScene(){
  let current
  const point=new T.Vector3(),toward=new T.Vector3(),startAt=new T.Vector3()
  function clear(){
    if(!current)return
    const {root}=current
    delete current.keeper.userData.exchange
    root.removeFromParent()
    root.traverse(obj=>{
      if(!obj.isMesh)return
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.dispose()
    })
    current=null
  }
  function start(scene,keeper,key,cost){
    clear()
    if(!keeper||!cost||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
    const root=new T.Group(),parcel=new T.Group()
    root.name='Over the counter'
    const box=(parent,color,x,y,z,w,h,d)=>{
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.89}))
      mesh.position.set(x,y,z)
      parent.add(mesh)
      return mesh
    }
    const note=new T.Group()
    // A green payment slip with narrow gold pinstripes.
    box(note,0xa0c694,0,0,0,.188,.002,.094)
    for(const side of [-1,1]){
      box(note,0x30674f,0,.0013,.037*side,.171,.0008,.003)
      box(note,0xeac477,.062*side,.0014,0,.008,.0008,.08)
    }
    box(note,0x226657,0,.00145,0,.043,.0009,.043).rotation.y=Math.PI/4
    if(books.has(key)){
      box(parcel,0xf1dfbe,0,0,0,.18,.027,.227)
      for(const s of [-1,1])box(parcel,0x963b38,0,.015*s,0,.188,.004,.232)
      box(parcel,0xf8c360,0,.018,0,.105,.002,.068)
      box(parcel,0x643234,-.091,0,0,.009,.034,.233)
    }else if(drinks.has(key)){
      const cup=new T.Mesh(new T.CylinderGeometry(.059,.044,.15,20),new T.MeshStandardMaterial({color:0xf7eee0}))
      parcel.add(cup)
      const rim=new T.Mesh(new T.CylinderGeometry(.063,.063,.012,20),new T.MeshStandardMaterial({color:0x245745}))
      rim.position.y=.079;parcel.add(rim)
      box(parcel,0xaf4d29,0,0,-.056,.057,.039,.006)
    }else if(services.has(key)){
      box(parcel,0xffedd6,0,0,0,.117,.003,.174)
      for(let i=0;i<6;i++)box(parcel,0x715244,0,.002,.06-i*.024,.088,.001,i===0?.008:.002)
    }else{
      // A folded kraft bag, including its gussets, red shop stamp and twine.
      box(parcel,0xd4a061,0,0,0,.183,.178,.102)
      for(const s of [-1,1])box(parcel,0xb07946,.093*s,0,0,.008,.178,.083)
      box(parcel,0xe4b77c,0,.072,-.052,.19,.042,.012)
      box(parcel,0xa83e2b,0,0,-.052,.084,.045,.005)
      box(parcel,0xf7e6c7,0,0,0,.006,.186,.117)
    }
    root.add(note,parcel)
    scene.add(root)
    const lift=(services.has(key)||books.has(key)) ? .025 : .09
    current={root,keeper,note,parcel,lift,elapsed:0,hand:keeper.getObjectByName('rightHand'),other:keeper.getObjectByName('leftHand')}
    update(0)
  }
  function update(dt){
    if(!current)return
    const {note,keeper,parcel,hand,other}=current
    const t=current.elapsed+=dt
    if(t>=1.75){clear();return}
    keeper.userData.exchange=t
    // Objects live in the room, following the moving palms. The receiving
    // point lies just below the first-person lens, across the counter.
    const yaw=keeper.rotation.y
    toward.set(-Math.sin(yaw),0,-Math.cos(yaw))
    startAt.copy(keeper.position).addScaledVector(toward,1.34)
    startAt.y+=1.02
    function palm(target,s){
      if(target)target.getWorldPosition(point)
      else point.set(s*.18,1.12,-.42).applyQuaternion(keeper.quaternion).add(keeper.position)
      return point.addScaledVector(toward,.069)
    }
    const pay=ease(t/.62),take=ease((t-.83)/.89)
    note.visible=t<.83
    note.position.copy(startAt).lerp(palm(hand,1),pay)
    note.position.y+=.17*Math.sin(Math.PI*pay)+.035
    note.rotation.set(.31-.52*pay,yaw+.16,.065)
    parcel.visible=t>.48
    parcel.position.copy(palm(other,-1)).lerp(startAt,take)
    parcel.position.y+=current.lift+.155*Math.sin(Math.PI*take)
    parcel.rotation.set(.09*Math.sin(Math.PI*take),yaw-.18*take,.05)
    parcel.scale.setScalar(ease((t-.48)/.28))
  }
  return {start,clear,update,get active(){return !!current}}
}
