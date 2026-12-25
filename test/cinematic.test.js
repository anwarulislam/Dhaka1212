import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {dialogueDefaults,applyDialogue,captionLine,selectReply,counterPad} from '../src/cinematic.js'
import {tradeScene} from '../src/counter-trade.js'

test('Text keeps its own contrast as the backing changes, including a saved zero',()=>{
  const values={},root={style:{setProperty:(name,value)=>values[name]=value},dataset:{}}
  const settings={...dialogueDefaults}
  applyDialogue(settings,root)
  assert.equal(values['--backing'],'0.55')
  settings.dialogueSize='Large'
  settings.dialogueView='High contrast'
  for(const [input,expected] of [[0,'0'],[-50,'0'],[110,'1'],[NaN,'0.55']]){
    settings.backing=input
    applyDialogue(settings,root)
    assert.equal(values['--backing'],expected)
    assert.equal(values['--dialogue-scale'],'1.25')
    assert.equal(root.dataset.dialogue,'High contrast')
  }
  assert.equal(captionLine('দাম কত?', 'Tea & <coffee>'),'<span class="caption-pair"><span lang="bn">দাম কত?</span><span lang="en">Tea &amp; &lt;coffee&gt;</span></span>')
})

test('Numbered replies honor disabled stock and identify both keyboard layouts',()=>{
  let n=0
  const panel={querySelector:s=>s.includes('"1"')?{disabled:true}:s.includes('"2"')?{click:()=>n++}:null}
  for(const code of ['Digit1','Digit0','Numpad1','Digit9','ArrowLeft'])assert.equal(selectReply(panel,code),false)
  for(const code of ['Digit2','Numpad2'])assert.equal(selectReply(panel,code),true)
  assert.equal(n,2)
})

test('A held controller button cannot repeat a purchase or also select the next menu',()=>{
  const events=[],poll=counterPad()
  const g={type:'foot',shops:{inside:true,talking:true},input:(code,down)=>events.push([code,down]),dining:{menuKey:e=>events.push([e.code])}}
  const pad={mapping:'standard',buttons:[{pressed:true}]}
  poll(g,'',null,pad);poll(g,'',null,pad);poll(g,'dining',null,pad)
  poll(g,'dining',null,null);poll(g,'dining',null,pad)
  assert.deepEqual(events,[['Enter',true],['Enter',false],['Enter']])
})

test('The keeper takes cash before a parcel changes hands and interrupted sales release all props',()=>{
  const scene=new Scene(),keeper=new Group(),trade=tradeScene()
  for(const key of ['atlas','chai','wash','singara']){
    trade.start(scene,keeper,key,45)
    const [note,parcel]=scene.children[0].children
    assert.ok(note.visible&&!parcel.visible)
    trade.update(.9)
    assert.ok(!note.visible&&parcel.visible)
    assert.equal(keeper.userData.exchange,.9)
    assert.ok(parcel.position.toArray().every(Number.isFinite))
    trade.update(1)
    assert.equal(scene.children.length,0)
    assert.equal(keeper.userData.exchange,undefined)
  }
  trade.start(scene,keeper,'chai',20)
  trade.start(scene,keeper,'chai',20)
  assert.equal(scene.children.length,1)
  trade.clear();trade.clear()
  assert.ok(!trade.active&&!scene.children.length)
})
