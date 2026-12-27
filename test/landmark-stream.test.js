// Sites far off are built on the side while the old picture stays (landmarks.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'

const ctx=canvas=>new Proxy({},{set:()=>true,get:(o,k)=>k==='canvas'?canvas:k==='measureText'?t=>({width:t.length*8}):
  k==='getImageData'||k==='createImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(4*(w||x)*(h||y)),width:w||x,height:h||y}):/^create/.test(String(k))?()=>({addColorStop(){}}):()=>{}})
globalThis.document??={createElement:()=>{const c={width:300,height:150,style:{},addEventListener(){}};c.getContext=()=>c.ctx??=ctx(c);return c}}
const {readCity}=await import('../src/city.js'),{createLandmarks}=await import('../src/landmarks.js')
const {resume,waiting,work}=await import('../src/build-ahead.js')
const data=JSON.parse(readFileSync('public/dhaka/streets.json'))
function world(){
  const scene=new Scene(),g={city:readCity(data),pos:{x:0,y:0,z:0},settings:{quality:'High',weather:'Daylight'},time:0,type:'foot',keys:new Set(),
    traffic:{walkers:[],drivers:[],parked:[],lake:[]},clock:{minute:700,ordinal:20000,dark:0,wet:0},ledger:{},alert(){}}
  g.landmarks=createLandmarks(g,scene)
  const nodes=name=>scene.children.filter(o=>o.name===name)
  return {g,scene,nodes,frame(drawn=true){if(drawn)resume();g.time+=1/60;g.landmarks.update(1/60);if(drawn)work(2,4.5)}}
}

test('a site far off comes on the side, and its place is never empty in between',()=>{
  const w=world(),{g}=w,a=g.landmarks.byId.get('tsc'),at=d=>{g.pos.x=a.x+a.radius+d;g.pos.z=a.z}
  // Nobody draws frames before the game starts: everything at once.
  at(200);for(let i=0;i<40;i++)w.frame(false)
  let [shell]=w.nodes(a.name);assert.ok(shell?.visible,'the far shape stands');assert.equal(waiting(),0)
  const all=shell.children.length
  // Nearer, step by step: always one shape of it, and it is seen.
  let frames=0,most=0
  for(let d=200;d>62;d-=.4){
    at(d);w.frame();const list=w.nodes(a.name).filter(n=>n.visible)
    assert.equal(list.length,1,'at '+d.toFixed(0)+' m: '+list.length);if(list[0]!==shell){shell=list[0];most++}
    if(waiting())frames++
  }
  assert.equal(most,1,'the full shape has come once');assert.ok(frames>1,'over several frames');assert.ok(shell.children.length>all)
  assert.equal(w.nodes(a.name).length,1,'and the far one is gone')
})
test('whoever needs the ground gets it at once, also when half of the site is done',()=>{
  const w=world(),{g}=w,a=g.landmarks.byId.get('curzon');g.pos.x=a.x+a.radius+90;g.pos.z=a.z
  for(let i=0;i<3;i++)w.frame()
  const h=g.landmarks.height(a.x,a.z,.1,.24);assert.ok(h===null||typeof h==='number')
  assert.equal(w.nodes(a.name).length,1);assert.ok(w.nodes(a.name)[0].visible)
})
test('a site that is finished after the player has gone stays out of sight',()=>{
  const w=world(),{g}=w,a=g.landmarks.byId.get('tsc');g.pos.x=a.x+a.radius+200;g.pos.z=a.z
  w.frame();g.pos.x+=6000
  for(let i=0;i<120;i++){w.frame();assert.ok(!w.nodes(a.name).some(n=>n.visible),'frame '+i)}
})
