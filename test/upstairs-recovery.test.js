import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {Scene,Vector3} from 'three'
import {readCity} from '../src/city.js'
import {sitesFor} from '../src/landmarks.js'

test('after R, the lift restores the current office or rooftop step without advancing it',async t=>{
  // Only mock the browser surfaces. Exercise the actual task, prompt and lift.
  const hooks=registerHooks({load(url,context,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)
  }})
  t.after(()=>{hooks.deregister();delete globalThis.document;delete globalThis.Audio;delete globalThis.matchMedia})
  globalThis.document={body:{appendChild(){}},createElement:()=>({getContext:()=>({
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
  })})}
  globalThis.Audio=class {pause(){}}
  globalThis.matchMedia=()=>({matches:true})
  const {createOutings}=await import('../src/outings.js')
  const city=readCity(JSON.parse(readFileSync('public/dhaka/streets.json')))
  const byId=new Map(sitesFor(city).map(s=>[s.id,s]))
  const g={city,pos:new Vector3(),type:'foot',calendar:{skip(){}},landmarks:{byId,people:[]},mixer:{},
    playerActors:[],cash:1000,time:1,takeover:{},clock:{},shops:{},alert(){},clearKeys(){}}
  const outings=createOutings(g,new Scene(),null,()=>{})
  function select(out){
    const button={dataset:{out}}
    const board={querySelector(){},querySelectorAll:q=>q==='[data-out]'?[button]:[]}
    outings.render(board,()=>{})
    assert.ok(board.innerHTML.includes('data-out="'+out+'"'))
    button.onclick()
  }
  for(const [id,job,lift] of [['gulshan','contract',[-9,-22]],['banani','party',byId.get('banani').lift]]){
    const site=g.landmarks.current=byId.get(id),{x,z}=site.world(lift)
    g.pos.set(x,0,z)
    outings.reset()
    g.openActivities('work')
    select('run-'+job)
    for(const floor of id==='gulshan'?[3,1,2]:[null]){
      g.pos.set(x,g.target.y,z)
      outings.interact()
      if(floor)select('floor-'+floor)
      const objective=g.target
      assert.ok(objective.y>0)
      g.pos.set(x,0,z)
      assert.match(outings.prompt()[1],/Return to/)
      outings.interact()
      assert.equal(g.pos.y,objective.y)
      assert.equal(g.target,objective)
      g.pos.set(objective.x,objective.y,objective.z)
      assert.equal(outings.prompt()[1],objective.label)
      if(floor===3||floor===1)outings.interact()
    }
  }
})
