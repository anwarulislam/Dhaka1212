import {act,times,fed} from './lane-story.js'
import {lanterns,plates,tables,tablesFor} from './lane-set.js'

// Eight plates, four tables, two hands. Halfway through the power fails,
// and nobody can be served until the three lanterns are lit.
export const patience=46
// Only tables with somebody at them: a late party leaves two in use.
export function newShift(w,time,late=true){
  const n=tablesFor(w,late),order=[0,2,1,3].filter(i=>i<n)
  while(order.length<4)order.push([0,1][order.length%2])
  return {order,index:0,carrying:0,served:0,due:time+patience,dark:false,lit:[false,false,false],note:''}
}
export const target=s=>s.dark?null:s.carrying?tables[s.order[s.index]]:plates
const near=([x,z],[a,b],r)=>Math.hypot(x-a,z-b)<r
export function options(s,at){
  if(s.dark){
    const i=lanterns.findIndex((p,i)=>!s.lit[i]&&near(p,at,1.75))
    if(i>=0)return {key:'lamp',i,text:'Light the lantern  ·  '+(s.lit.filter(Boolean).length+1)+' / 3'}
    return null
  }
  if(!s.carrying)return near(plates,at,1.9)?{key:'take',text:'Take two plates'}:null
  return near(tables[s.order[s.index]],at,2.15)?{key:'serve',text:'Serve table '+(s.index+1)}:null
}
export function use(s,option,time){
  if(option.key==='lamp'){
    s.lit[option.i]=true
    if(s.lit.every(Boolean)){s.dark=false;s.due=time+patience}
    return 'lamp'
  }
  if(option.key==='take'){s.carrying=2;return 'take'}
  // A table that waited too long has already borrowed from next door.
  s.served+=time<=s.due?2:1
  s.late=time>s.due;s.carrying=0;s.index++;s.due=time+patience
  if(s.index===2)s.dark=true
  return s.index===4?'done':'serve'
}
export const finish=(w,s,now,persona)=>act(w,'serve',now,persona,Math.max(1,s.served))
export const dinner=(w,now)=>w.food!=='none'||w.served>=6||fed(w)||now>=times(w).ceremony+105
