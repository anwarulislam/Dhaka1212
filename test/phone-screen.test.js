import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gamePixelRatio,phoneScreen} from '../src/render-profile.js'

test('new small touch screens start on Performance in either orientation',()=>{
  assert.equal(phoneScreen(390,844,true),true)
  assert.equal(phoneScreen(844,390,true),true)
  assert.equal(phoneScreen(800,1280,true),false)
  assert.equal(phoneScreen(390,844,false),false)
})

test('3D pixels on phone Performance follow an area and long-edge limit across rotation',()=>{
  for(const [w,h] of [[390,844],[390,780],[430,956],[412,915],[320,480]]){
    const scale=gamePixelRatio('Performance',true,w,h,3,true)
    assert.equal(scale,gamePixelRatio('Performance',true,h,w,3,true))
    assert.ok(scale*h<=1240.0001&&w*h*scale*scale<=720000.01)
    assert.ok(scale>=1&&scale<=2)
    assert.equal(gamePixelRatio('Performance',true,w,h,1,true),1)
    assert.equal(gamePixelRatio('High',true,w,h,3,true),2)
    assert.equal(gamePixelRatio('Ultra',true,w,h,3,true),2)
  }
})

test('desktop draw limits stay identical on all presets, including the story district',()=>{
  for(const [level,metro,limit] of [['High',true,1600],['High',false,1900],['Performance',true,1240],['Ultra',true,2880]]){
    assert.equal(gamePixelRatio(level,metro,1920,1080,2,false),limit/1920)
  }
})
