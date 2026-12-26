import test from 'node:test'
import assert from 'node:assert/strict'
import {promptOrder} from '../src/prompt-order.js'

test('the hint and the action always come from the same system',()=>{
  const names=['lift','resident','lane','stands','moholla','passer-by'],on=new Set(),done=[]
  const order=promptOrder(names.map(name=>({name,prompt:()=>on.has(name)?['E',name]:null,interact:()=>done.push(name)})))
  assert.equal(order.prompt(),null);assert.equal(order.interact(),false)
  for(let mask=1;mask<1<<names.length;mask++){
    on.clear();names.forEach((n,i)=>{if(mask&(1<<i))on.add(n)})
    const first=names.find(n=>on.has(n))
    assert.deepEqual(order.prompt(),['E',first])
    assert.equal(order.owner(),first)
    order.interact()
    assert.equal(done.at(-1),first)
  }
})
