import test from 'node:test'
import assert from 'node:assert/strict'
import {examWeeks,publicHoliday} from '../src/dhaka-calendar.js'
import * as campus from '../src/campus-west-day.js'
import * as uttara from '../src/uttara-hours.js'
import {gulshan,school} from '../src/gulshan-hours.js'
import {deskOpen} from '../src/sangsad-day.js'

const on=(y,m,d,minute=660,more={})=>({ordinal:Date.UTC(y,m-1,d)/86400000,minute,sunset:1080,dark:0,season:'Spring',...more})

test('a national holiday shuts the university, the schools, the offices and the visitors’ table alike',()=>{
  // Weekdays on which nothing else is wrong: 21 February 2028 and so on.
  for(const [y,m,d] of [[2028,2,21],[2029,3,26],[2027,4,14],[2030,12,16]]){
    const day=on(y,m,d),label=[y,m,d].join('-')
    assert.ok(![5,6].includes(uttara.weekday(day)),label+' is a working day')
    assert.equal(publicHoliday(day),true,label)
    assert.equal(campus.dayOf(day).classes,false);assert.equal(campus.libraryOpen(day),false)
    assert.equal(uttara.dayOf(day).school,false);assert.equal(school({...day,minute:760}).out,false)
    assert.equal(gulshan({...day,minute:540}).work,0);assert.equal(deskOpen(day),'off')
    const next=on(y,m,d+1)
    if(![5,6].includes(uttara.weekday(next)))assert.equal(deskOpen(next),'open',label+' the day after')
  }
  const chosen=on(2027,8,10,660,{boishakh:true})
  assert.equal(publicHoliday(chosen),true);assert.equal(deskOpen(chosen),'off');assert.equal(uttara.dayOf(chosen).school,false)
  assert.equal(publicHoliday(on(2027,8,10)),false)
})

test('the examinations are the same weeks for the library and for the march',()=>{
  for(let k=0;k<365;k++){const o=on(2027,1,1).ordinal+k;assert.equal(campus.dayOf({ordinal:o}).exams,examWeeks(o)&&!publicHoliday({ordinal:o}))}
})
