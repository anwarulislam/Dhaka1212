// The real drivers at Bijoy Sarani: they stop at red, leave the middle free
// and come out again. Two minutes with the player beside the crossing.
import test from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './march-lab.js'
import {order} from '../src/bijoy-plan.js'
import {createSignal,hold,stopLines} from '../src/bijoy-signal.js'

const {min,max,hypot}=Math
function run({seconds,seed,mode='auto',calls=()=>null,quality='High'}){
  const l=lab({march:false,seed,quality}),{g,city}=l,signal=createSignal(),lines=stopLines(city),nodes=new Set()
  g.settings.quality=quality;g.pos.set(-1101,.13,-512)
  for(const e of city.nearby(-1120,-490,120))for(const p of [e.start,e.end])if(p.x>-1183&&p.x<-1062&&p.z>-545&&p.z<-448)nodes.add(p)
  city.signal={has:p=>nodes.has(p),covers:p=>signal.mode!=='night'&&nodes.has(p),
    hold(c){const v=hold(c,lines,signal.lights);c.red=v<.5||v<4&&c.speed<1;return v}}
  const waiting={n:0,e:0,s:0,w:0},last=new Map(),stuck=new Map(),out={over:{n:0,e:0,s:0,w:0},red:[],stuck:0,hits:0,most:0,vehicles:0,call:0}
  let steps=0
  for(let t=0;t<seconds;t+=.05,steps++){
    signal.update(.05,{mode,queue:id=>waiting[id],call:calls(t)});l.step(.05)
    for(const id of order)waiting[id]=0
    const all=[...l.vehicles()];out.vehicles+=all.length
    for(const c of all){
      const line=lines.get(c.segment?.edge)
      if(line&&c.segment.a===line.from){
        // A nose a hand's breadth over the paint is not a driver on red.
        const front=c.station+c.l*.5-.6,was=last.get(c)
        if(front<line.at&&line.at-front<70&&c.speed<1)waiting[line.arm]++
        if(was?.e===c.segment.edge&&was.front<line.at&&front>=line.at){
          out.over[line.arm]++
          if(signal.lights[line.arm]==='red'&&!c.siren)out.red.push(+signal.waited[line.arm].toFixed(1))
          if(calls(t)===line.arm)out.call++
        }
        last.set(c,{e:c.segment.edge,front})
      }else last.delete(c)
      if(c.pos.x>-1155&&c.pos.x<-1088&&c.pos.z>-524&&c.pos.z<-440&&c.speed<.2){
        const s=(stuck.get(c)||0)+.05;stuck.set(c,s);out.stuck=max(out.stuck,s)
      }else stuck.delete(c)
    }
    for(const id of order)out.most=max(out.most,waiting[id])
    if(steps%20===0)for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)
      if(hypot(all[i].pos.x-all[j].pos.x,all[i].pos.z-all[j].pos.z)<min(all[i].w,all[j].w)*.8)out.hits++
  }
  l.end();out.vehicles/=steps;out.sum=order.reduce((n,id)=>n+out.over[id],0)
  return out
}

test('drivers stop at red, keep the middle free and get across from every side',()=>{
  const r=run({seconds:130,seed:1212})
  assert.ok(r.sum>=20,r.sum+' crossed the lines');assert.ok(order.filter(id=>r.over[id]>0).length>=3,JSON.stringify(r.over))
  // Whoever is on the line when the light changes still goes.
  assert.ok(r.red.every(t=>t<1.2),'over the line on red after '+r.red.join())
  assert.ok(r.stuck<25,'stood in the middle for '+r.stuck.toFixed(0)+' s');assert.equal(r.hits,0)
})
test('by hand it works as well, on Performance',()=>{
  const r=run({seconds:110,seed:77,mode:'hand',quality:'Performance'})
  assert.ok(r.sum>=12,r.sum+' crossed');assert.ok(r.red.every(t=>t<1.2),r.red.join());assert.equal(r.hits,0)
})
test('at night nobody has to wait at a lamp',()=>{
  const r=run({seconds:60,seed:5,mode:'night'})
  assert.ok(r.sum>=8,r.sum+' crossed');assert.equal(r.hits,0)
})
