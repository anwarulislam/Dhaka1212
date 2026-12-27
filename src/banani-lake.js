// The footpath on the west shore of the Banani lake: a man with three flasks,
// benches, water that moves. When the call to prayer comes he covers the
// flasks, folds his hands and pours nothing for a quarter of an hour.
import * as T from 'three'
import {createFood} from './gulshan-food.js'
import {hush,orders} from './gulshan-lines.js'
import {lake} from './gulshan-plan.js'
import {thing} from './gulshan-props.js'
import {outlineOf} from './nikunja-scenes.js'
import {createLake} from './sangsad-water.js'

const {PI,min,round}=Math
export const surface=-.012
// The water of the city is one flat colour. Close to it this one has small
// waves and the sky in it, and comes in softly.
export function createWater(w){
  const {g,root,cam,site}=w,middle=site.world([2,-32]),ring=outlineOf(g.city,middle.x,middle.z)
  if(!ring||!cam)return null
  const pool=createLake(ring.map(p=>w.local(...p)),{geometry:new T.BufferGeometry(),matrixWorld:new T.Matrix4()},cam,{color:[.17,.27,.21],height:.3}),{water:mesh}=pool,{material:m}=mesh
  const blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
  m.uniforms.uFade={value:0};m.fragmentShader='uniform float uFade;'+m.fragmentShader.replace('mix(c,uAir,fog),1.)','mix(c,uAir,fog),uFade)')
  Object.assign(m,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  mesh.name='The lake of Banani';mesh.position.y=surface;mesh.renderOrder=-3;root.add(mesh)
  return {mesh,update(dt){
    const f=m.uniforms.uFade;f.value=min(1,f.value+dt*.8)
    pool.update(root.parent,g,g.settings.quality,1e4);m.uniforms.uPicture.value=blank
  },dispose(){mesh.removeFromParent();pool.dispose();blank.dispose()}}
}

const [tu,tv]=lake.tea
// A seat on a bench of the lake, `dx` along it from the middle, with the water
// in front.
export const onBench=(i,dx)=>{const [u,v]=lake.benches[i];return {at:[u-dx,v-.04],yaw:0}}
export const teaMenu=[{name:'Milk tea',price:20,heal:6,sprint:8,info:'Sweet, from the red flask',in:'cup'},{name:'Black tea with ginger',price:10,heal:5,sprint:7,info:'Lemon if he finds one',in:'cup'},{name:'Tea and a bun',price:30,heal:12,sprint:8,info:'The bun is from this morning. He says which morning.',in:'cup'}]
export function createFlaskTea(w){
  const crate=thing('flasks',{shadow:!w.few});crate.position.set(tu,.0,tv-.62);crate.rotation.y=PI;crate.name='Crate with flasks';crate.visible=false;w.root.add(crate)
  let said=false
  const food=createFood(w,{id:'banani-lake',name:'Banani Lakeside',
    stalls:[{id:'tea',who:'teaman',lines:orders.tea,title:'Tea from the flask',caption:'রং চা • দুধ চা',note:'He pours when the one before you has his cup.',short:'the tea man',prompt:'Order tea',menu:teaMenu,seconds:3.6,
      counter:[tu,tv-1.15],vendor:[tu,tv],queue:[[tu-.1,tv-1.55],[tu+.75,tv-1.9],[tu+1.5,tv-1.75],[tu+2.2,tv-1.6]],open:t=>t.tea&&!t.prayer}],
    spots:[{at:[-3.4,-9.5],yaw:-1.9},{at:[-4.3,-9.8],yaw:1.4},{at:[1.9,-8.8],yaw:.4},{at:[2.4,-9.7],yaw:2.4},
      // The bench in front of him is for whoever comes; the others have people.
      ...[-.7,.05,.8].map(dx=>({...onBench(1,dx),seat:true,height:.51,out:true,label:'Sit down by the water'})),...[-.7,.7].map(dx=>({...onBench(2,dx),seat:true,height:.51,out:true,free:w=>!w.folk('couple'),label:'Sit down by the water'}))],
    routes:[[...lake.path.map(p=>[...p])],[[0,24],[0,6],[0,-4],[1,-9.4]]],
    want:(t,few)=>t.tea&&!t.prayer?round((few?2:4)*(.3+.7*min(1,t.k*1.3))):0,
    cast:(t,i)=>({who:['man','elder','man','woman','man'][i%5],cap:i%4===2?['gbBag']:[],roles:[]})})
  return {...food,crate,
    // Getters of the kitchen, handed on.
    get order(){return food.order},get plate(){return food.plate},get seated(){return food.seated},get help(){return food.help},
    set(){crate.visible=!!w.state.tea;said=w.state.prayer;food.set()},
    update(dt){
      const p=w.folk('teaman'),on=!!w.state.tea&&(!!p||crate.visible)
      if(crate.visible!==!!w.state.tea&&(on||w.hidden(tu,tv)||!p))crate.visible=!!w.state.tea
      if(p){
        // Fifteen minutes of nothing, and nobody minds.
        const still=!!w.state.prayer;p.usual=still?'gbStill':'gbFlask'
        if(still&&!said&&!p.talks){said=true;if(w.off(tu,tv)<13)w.tell(hush[0],[tu,tv],13)}
        if(!still)said=false
        if(!p.talks&&p.rest!==p.usual&&p.settled!==false)p.rest=p.usual
      }
      food.update(dt)
    },
    blocked:(u,v)=>crate.visible&&Math.abs(u-tu)<.55&&Math.abs(v-tv+.55)<.62,
    dispose(){food.dispose();crate.removeFromParent()}
  }
}
// What the lamps of the path leave on the water, drawn as soft streaks.
export const shimmer=lake.lamps.map(([u])=>({at:[u,lake.shore-4.5],y:surface+.03,size:5,flat:.5,level:.2}))
