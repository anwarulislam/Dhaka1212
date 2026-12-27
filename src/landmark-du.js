// University of Dhaka. Local metres on the existing Dhaka projection. Fronts
// face +Z. Dimensions follow the generalised OSM footprints in the city data.
// Arcade bays, court interiors, garden paths and carvings are hand-modelled.
import {publicSites} from './landmark-du-public.js'
import {curzon,doyel,minar,perch} from './landmark-du-south.js'
import {arts,library} from './landmark-du-west.js'
import {cafeteria} from './landmark-rooms.js'
import {auditorium} from './tsc-hall.js'
import {prepareHall} from './tsc-model.js'
import {drawSculpture,placeSculpture} from './campus-sculptures.js'
import {grainSteps} from './campus-sculptures-stone.js'
import {drawFoot} from './campus-sculptures-plinth.js'
import {cornerEdge,forecourt,tip} from './du-plan.js'
import {quad,path,lawn,bench,crowd,lattice,clay,stone,ivory,charcoal,bronze,steel,glass,paving} from './landmark-du-kit.js'
const pi=Math.PI, sides=[-1,1]
// Where the sculptures stand: middle of the plinth's top. Raju looks at the
// road from Shahbag, away from the metro (read off photographs of 2022).
const raju={u:2,v:64,y:1.86,yaw:.925},bangla={v:31,y:1.83}

export const sites=[
  {id:'curzon',name:'Curzon Hall',bn:'কার্জন হল',x:194,z:3610,yaw:pi,w:108,d:96,spawn:[0,42],meet:[2.6,39],build:curzon},
  {id:'tsc',name:'TSC',bn:'ছাত্র-শিক্ষক কেন্দ্র',x:-428,z:3112,yaw:pi+.155,w:96,d:144,spawn:[0,34],meet:[2.5,31],build:tsc,warm:grainSteps,prepare:(chunk,ready)=>{prepareHall(chunk,ready);placeSculpture(chunk,'raju',{...raju,ready})}},
  {id:'arts',name:'DU Arts Faculty',bn:'কলা ভবন',x:-736,z:2903,yaw:0,w:162,d:140,spawn:[-4,57],meet:[-6.5,54],build:arts,warm:grainSteps,prepare:(chunk,ready)=>placeSculpture(chunk,'aparajeyo',{...bangla,ready})},
  {id:'library',name:'DU Central Library',bn:'ঢাকা বিশ্ববিদ্যালয় গ্রন্থাগার',x:-533,z:2915,yaw:-pi/2,w:88,d:76,spawn:[0,34],meet:[2.5,31],build:library},
  {id:'doyel',name:'Doyel Chattar',bn:'দোয়েল চত্বর',x:30,z:3562,yaw:0,w:30,d:32,spawn:[0,12.6],meet:[2.4,10.9],build:doyel,warm:grainSteps,prepare:(chunk,ready)=>placeSculpture(chunk,'doyel',{...perch,ready})},
  {id:'minar',name:'Central Shaheed Minar',bn:'কেন্দ্রীয় শহীদ মিনার',x:-343,z:3619,yaw:pi,w:81,d:82,spawn:[0,22],meet:[3.1,18.5],build:minar},
  ...publicSites
]

// Student Centre, with the entrance block on the north and the long axis
// of the vaulted auditorium perpendicular to the arcade across the lawn.
// The corner between the two roads: paved in front of the gate, level with
// the footpaths except for the drive, and green beside the front lawn.
function corner(b){
  const {from,to,y,drop,west,east}=forecourt,n=8,step=(to-from)/n,tint=[0xa7937f,0xa08c79]
  for(let i=0;i<n;i++){
    const v=from+step*(i+.5),t=(i+1)/n,a=west[0]+(west[1]-west[0])*t,c=east[0]+(east[1]-east[0])*t
    for(const [p,q] of [[a,-drop],[drop,c]]){
      b.box((p+q)/2,y-.1,v,q-p,.1,step+.004,tint[i%2],'tile');b.floor((p+q)/2,y,v,q-p,step)
    }
  }
  b.box(0,-.06,(from+to)/2,drop*2,.1,to-from+.01,paving,'tile')
  for(const [i,end] of tip.ends.entries()){
    const u=tip.from+i+.5,d=end-to-.03,low=Math.abs(u)<drop
    b.box(u,low?-.06:y-.1,to+d/2,1.004,.1,d,low?paving:tint[0],'tile')
    if(!low)b.floor(u,y,to+d/2,1,d)
  }
  for(let v=-.5;v<from;v+=2){
    const [a,c]=cornerEdge(v+1),depth=Math.min(2,from-v)
    for(const [p,q] of v<4?[[a-.8,-34],[34,c+.8]]:[[a-.8,-13.9],[13.9,c+.8]])if(q-p>.3)b.box((p+q)/2,-.06,v+depth/2,q-p,.075,depth+.004,0x799349,'grass')
  }
}

function tsc(b){
  corner(b)
  lawn(b,0,-36,93,70)
  lawn(b,0,18.25,28,29.5)
  path(b,0,11,12,44)
  path(b,0,9,68,5.4)
  path(b,0,-9,77,5)
  path(b,-31,-34,4,53)
  path(b,0,-53,77,4)
  path(b,-3,-30,4,44)
  // Raised Raju memorial in the roundabout to the north.
  if(b.distant)drawSculpture(b,'raju',raju)
  b.with(2,0,64,pi,()=>{
    b.cyl(0,0,0,5.6,.2,0x6d7941,5.6,25,'grass')
    b.with(0,0,0,raju.yaw-pi,()=>drawFoot(b,'raju'))
    b.block(0,0,0,4.6,2.7,4.6)
  })
  const w=69,span=w/14,slab=0xd2d0bf
  for(const s of sides){
    b.solid(s*(w+13)/4,0,-.25,(w-13)/2,3.7,11.4,0xaba996,'plaster')
    for(let j=0;j<6;j++){
      const x=s*(span*(j+1.5))
      b.box(x,0,5.52,span-.2,1.3,.27,0x657169,'stone')
      b.box(x,1.32,5.52,span-.2,2.2,.28,0x564c42,'darkglass')
      lattice(b,x,1.42,5.75,span-.18,2.04)
      for(const y of [4,7.8]){
        if(y>5)b.box(x,y,-.54,span,3.8,10.46,0x656c65,'plaster')
        else b.solid(x,y,-.04,span,3.71,6.58,0x5f665d,'plaster')
        b.box(x,y+.2,4.71,span-.2,2.96,.12,glass,'darkglass')
        b.box(x,y+.2,-5.23,span-.2,2.96,.12,glass,'darkglass')
        for(let q=-2;q<=2;q++)b.box(x+q*.91,y+1.02,4.83,.069,1.93,.11,0x807567,'metal')
        b.box(x,y+2.39,4.83,span,.085,.11,0x807567,'metal')
      }
    }
  }
  for(let i=0;i<=14;i++){
    const x=(i-7)*span
    for(const z of [-5.86,5.98])b.solid(x,x===0?4:0,z,.29,x===0?9.77:13.77,.44,slab)
  }
  for(const y of [4,7.8,11.6]){
    b.box(0,y-.29,0,w+.64,.3,12.78,slab,'stone')
    if(y<5)b.floor(0,y,0,w+.64,12.78)
    for(const s of sides){
      b.box(0,y+2.91,s*5.82,w+.16,.23,1.03,slab)
      if(y>10)continue
      for(let i=0;i<14;i++){
        const x=(i-6.5)*span
        if(s<0&&y<5&&i===6)continue
        const col=i%4>1?0x77a6ba:0x526d82
        b.solid(x,y,5.92*s,span-.23,.97,.19,col,'tile')
        b.box(x,y+.96,5.92*s,span-.23,.13,.29,slab)
        if((i===6||i===7)&&s>0)lattice(b,x,y+1.08,5.88,span-.18,1.79)
      }
    }
  }
  for(const s of sides)b.solid(s*34.39,4,0,.33,3.78,12,slab)
  b.stairs(-2.46,0,-11.23,3.25,4,9.72,stone,pi)
  for(const s of sides){
    const x=-2.46+s*1.63
    b.beam(x,.87,-16.1,x,4.87,-6.36,.045,steel)
    for(let i=0;i<=6;i++)b.cyl(x,i*4/6,-16.07+i*1.61,.04,.89,steel,.04,8)
  }
  for(const s of sides){
    const outer=[s*36.6,14.88],inner=[0,13.53]
    const r=(p,z)=>[p[0],p[1],z],top=(p,z)=>[p[0],p[1]+.29,z]
    quad(b,r(inner,-7.7),r(inner,7.7),r(outer,7.7),r(outer,-7.7),slab)
    quad(b,top(inner,-7.7),top(inner,7.7),top(outer,7.7),top(outer,-7.7),stone)
    for(const z of [-7.7,7.7])quad(b,r(inner,z),r(outer,z),top(outer,z),top(inner,z),slab)
    for(let j=1;j<=7;j++)b.box(s*span*j,13.69,0,.23,.05+j*.17,13.45,slab)
  }
  studentArcade(b,span)
  b.sign(0,2.96,6.45,10.82,.87,'ছাত্র-শিক্ষক কেন্দ্র · ঢাকা বিশ্ববিদ্যালয়',0x213d54,ivory)
  b.sign(-17.25,1.99,5.95,4.39,1.08,'জনতা ব্যাংক',0x25507b,ivory)
  b.sign(12.32,2.536,6.568,4.28,.81,'চলচ্চিত্র সংসদ',0x86492b,ivory)
  b.sign(2,2.71,-6.47,7.5,.96,'ঢাকা বিশ্ববিদ্যালয়  •  টি এস সি',0x184541,ivory,pi)
  // Brick vault seen from the lawn. The roof is a parabola extruded on
  // its axis, with a deep overhang and visible fascia at both gable ends.
  // The doors are open and the hall inside is walkable, see tsc-hall.js.
  b.with(22.7,0,-33.5,-pi/2,()=>auditorium(b))
  b.with(-13.5,0,-59.7,0,()=>{
    cafeteria(b)
    for(let i=-4;i<=4;i++){
      b.box(i*4,3.26,4.5,3.84,.38,.2,glass,'darkglass')
      if(i!==0)b.solid(i*4,0,7.1,.14,3.66,.14,steel,'metal')
      for(const s of sides){
        const x=i*4
        quad(b,[x,3.69,7.8],[x,3.69,-7.7],[x+s*2,4.48,-7.7],[x+s*2,4.48,7.8],slab)
        b.beam(x,3.69,7.8,x+s*2,4.48,7.8,.11,slab)
      }
    }
    b.sign(.18,3.21,7.83,5.36,.81,'ক্যাফেটেরিয়া',0x245449,ivory)
  })
  for(const [x,z,h] of [[-16,14,10],[17,13,9],[-27,11,10],[31,5,8],[-25,-27,10],[-39,-39,13],[-26,-45,8],[38,-14,12],[23,-60,11]])b.tree(x,z,h)
  for(const s of sides){
    bench(b,s*8,18,s*pi/2)
    bench(b,s*13,13,pi)
    bench(b,-15+s*7,-20)
    bench(b,-15+s*7,-47,pi)
  }
  crowd(b,[[7.6,9,.93],[8.51,9.5,-2.12],[-4.5,15,1.36],[-3.41,15.1,-1.79],[-2,2.7,.25],[1.4,-2.46,2.9],[-8,-21,-1.09],[-9.06,-20.48,1.78],[-10.2,-23,.78],[-1.29,-45,pi],[-12,-51,-2],[.79,4.46,.1,4]])
}

// Student-built noticeboards, ceramic murals and folded concrete brise-soleil
// tucked inside the TSC grid. The shaded entrance and both gallery floors
// retain the same clearances as the walkable collision plan.
function studentArcade(b,span){
  const cool=0x226e80,hot=0xb84027,deep=0x193f45,gold=0xf2ae42
  const scripts=['আবৃত্তির আসর','ছবি উৎসব','বিতর্ক  /  নবীনবরণ','পাঠচক্র','নাট্য উৎসব','রক্তদান কর্মসূচি']
  // Alpona petals and an original sunrise-and-river composition. Use
  // flat triangles for the coloured inlays rather than extra materials.
  function river(s,x,z){
    b.with(x,0,z,0,()=>{
      b.box(0,.136,0,4.43,.98,.065,deep,'tile')
      const at=(i,h,d=.039)=>[(i-8)*.27,h+.045*Math.sin(i*.84+s),d]
      for(let i=0;i<16;i++){
        for(let j=0;j<3;j++){
          const h=.248+j*.071
          quad(b,at(i,h),at(i+1,h),at(i+1,h+.052),at(i,h+.052),[cool,ivory,clay][j])
        }
        const t=pi*2*i/16,u=t+pi/8
        const petal=(a,r)=>[s*1.26+Math.sin(a)*r,.757+Math.cos(a)*r,.046]
        b.tri(petal(t,0),petal(t,.246),petal(u,.246),gold)
        b.tri(petal(t,.246),petal(t+.18,.336),petal(u,.246),i%2?ivory:hot)
      }
      const a=(x,y)=>[x*s,y,.049]
      quad(b,a(-1.52,.55),a(.51,.55),a(.19,.416),a(-1.25,.416),charcoal)
      b.tri(a(-.48,1.04),a(-1.2,.59),a(-.48,.59),hot)
      b.tri(a(-.45,1.04),a(.23,.59),a(-.45,.59),ivory)
      for(let i=-5;i<=5;i++)b.box(i*.392,.14,.052,.011,.965,.003,0x97765c)
    })
  }
  for(const s of sides){
    const x=s*20.9
    // Recessed projecting shade blades cap each of the two upper galleries.
    for(const y of [7.05,10.86]){
      b.box(x,y,5.82,28.9,.117,1.87,0xd6d4c6,'stone')
      b.box(x,y-.052,6.688,28.92,.19,.144,ivory)
      for(let i=0;i<6;i++){
        const u=s*(i+1.5)*span
        b.box(u,y-.093,5.49,1.8,.065,.11,0xffdfa2,'light')
      }
    }
    if(b.distant)continue
    for(let i=0;i<6;i++){
      const u=s*(i+1.5)*span
      if(i%2===0)river(s,u,5.701)
      else{
        b.box(u,.159,5.688,4.361,.935,.04,deep,'tile')
        for(let j=-4;j<=4;j++){
          const left=[u+j*.486-.23,.612,5.71],right=[u+j*.486+.23,.612,5.71]
          b.tri(left,right,[u+j*.486,.261,5.71],j%2?cool:hot)
          b.tri(right,left,[u+j*.486,.957,5.71],j%2?ivory:gold)
        }
      }
      b.box(u,3.484,6,4.62,.13,1.01,stone,'stone')
      b.box(u,3.4,6.294,2.4,.107,.121,0xffde9e,'light')
      if(i===1||i===4){
        b.box(u+1.41,1.29,6.12,1.49,1.79,.087,bronze,'wood')
        for(let k=0;k<3;k++){
          const label=scripts[(i+k+(s>0?1:3))%6]
          b.sign(u+1.41,1.44+k*.491,6.171,1.34,.433,label,[hot,deep,cool][k],ivory)
        }
      }
      for(const y of [5.1,8.93]){
        for(let q=-1;q<=1;q++)b.box(u+q*1.29,y,5.374,.071,1.81,1.33,0xc9cfbc,'plaster',s*.39)
      }
    }
    // Prints stitched to the inner reveals at either side of the passage.
    const face=-s*pi/2
    b.with(s*6.453,0,-1.29,face,()=>{
      b.box(0,.713,0,5.22,1.83,.076,bronze,'wood')
      for(let i=-2;i<=2;i++){
        const tint=[0x244a41,0x9c352b,0x343c73,0x82476e,0xb77932][i+2]
        b.box(i*1.014,.78,.044,.972,1.669,.034,ivory)
        b.sign(i*1.014,1.84,.076,.931,.566,scripts[i+2],tint,ivory)
        for(let j=0;j<6;j++)b.box(i*1.014,1.061+j*.11,.075,.76-.063*((i+4+j)%3),.04,.015,j===0?tint:bronze)
      }
    })
  }
  for(let i=-2;i<=2;i++){
    const z=i*2.35
    b.box(0,3.477,z,12.81,.19,.25,0x989b8c)
    for(const s of sides)b.box(2.91*s,3.366,z,2.72,.094,.15,0xffdda4,'light')
  }
  b.room(0,0,0,12.91,3.7,11,3,.78)
  b.sign(-2.26,2.695,-4.8,4.39,.59,'← ক্যাফেটেরিয়া',deep,ivory)
  b.sign(2.28,2.695,-4.8,4.39,.59,'মিলনায়তন →',deep,ivory)
  for(const x of [-4.38,0,4.38])b.box(x,3.255,-4.8,.045,.42,.041,steel)
}
