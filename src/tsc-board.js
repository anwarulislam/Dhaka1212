// The programme board of the TSC hall: one at the gate, one in the foyer.
// Somebody has painted the frame and chalks the times in again every day.
// It is written from the same calendar as the hall itself.
import * as T from 'three'
import {boards} from './du-plan.js'
import {bangla,isAct,stampOf} from './programme-clock.js'

const face='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
const W=1024,H=696
export const kinds={debate:['বিতর্ক','Debate'],lecture:['বক্তৃতা','Public lecture'],rehearsal:['মহড়া','Rehearsal'],recital:['আবৃত্তি','Recital'],
  forum:['উন্মুক্ত ফোরাম','Open forum'],film:['চলচ্চিত্র আলোচনা','Film talk'],poetry:['কবিতা','Poetry reading'],drama:['নাটক','Drama club'],
  night:['রাতের মহড়া','After hours'],changeover:['মঞ্চ প্রস্তুত হচ্ছে','Setting up'],welcome:['স্বাগত','Welcome']}
export const kindOf=item=>kinds[item?.kind]||['অনুষ্ঠান','Programme']

// What a visitor needs: now, next, and the two after that.
export function listing(state,minute){
  const rows=[]
  if(state.slot&&state.slot.item.kind!=='changeover')rows.push({when:'now',...state.slot})
  for(const slot of state.plan){
    if(rows.length>3)break
    if(slot.start>=minute&&slot.item.kind!=='changeover')rows.push({when:rows.some(r=>r.when!=='now')?'later':'next',...slot})
  }
  return rows
}

function chalk(ctx,text,x,y,size,color,width,align='left',weight=600){
  ctx.font=weight+' '+size+'px '+face
  ctx.textAlign=align;ctx.fillStyle=color
  ctx.fillText(text,x,y,width)
}
export function drawBoard(ctx,state,minute,label=''){
  ctx.save()
  ctx.fillStyle='#17372f';ctx.fillRect(0,0,W,H)
  // Old chalk that never quite wiped off.
  for(let i=0;i<46;i++){
    const n=Math.sin(i*91.7)*43758.5,r=n-Math.floor(n),m=Math.sin(i*37.1)*9631.7,q=m-Math.floor(m)
    ctx.fillStyle='rgba(224,236,224,'+(.012+.02*q)+')'
    ctx.beginPath();ctx.ellipse(r*W,q*H,60+130*q,14+34*r,r*3,0,7);ctx.fill()
  }
  ctx.fillStyle='#8c2f2a';ctx.fillRect(0,0,W,112)
  ctx.textBaseline='middle'
  chalk(ctx,'টিএসসি মিলনায়তন',34,46,52,'#fff3d8',560,'left',800)
  chalk(ctx,'TSC AUDITORIUM  ·  TODAY',36,91,23,'#f3c98a',520,'left',700)
  chalk(ctx,'আজকের অনুষ্ঠান',W-34,48,36,'#ffe2ad',360,'right',700)
  chalk(ctx,label,W-34,91,22,'#f3c98a',420,'right',600)
  const rows=listing(state,minute),tags={now:['এখন','NOW','#ffd66b'],next:['এরপর','NEXT','#bfe8d0'],later:['পরে','LATER','#8fb8a6']}
  if(!rows.length){
    chalk(ctx,'আজকের মতো শেষ',W/2,360,62,'#fff7e6',900,'center',800)
    chalk(ctx,'That is all for today. See you tomorrow.',W/2,430,30,'#bfe8d0',900,'center')
  }
  for(const [i,row] of rows.entries()){
    const y=172+i*136,[bn,en,color]=tags[row.when],[kind,english]=kindOf(row.item)
    if(i){ctx.fillStyle='rgba(224,236,224,.16)';ctx.fillRect(34,y-66,W-68,2)}
    chalk(ctx,bn,36,y-14,39,color,150,'left',800)
    chalk(ctx,en,38,y+26,21,color,140,'left',700)
    chalk(ctx,row.item.bn,196,y-16,44,'#fff7e6',560,'left',800)
    chalk(ctx,row.item.en,198,y+24,26,'#cfe3d6',560)
    chalk(ctx,bangla(stampOf(row.start))+' – '+bangla(stampOf(row.end)),W-34,y-16,33,'#ffe2ad',236,'right',700)
    chalk(ctx,kind+' · '+english,W-34,y+24,22,'#a9cdbb',250,'right')
  }
  ctx.restore()
}

export function createBoards(site,parent){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const paper=new T.MeshStandardMaterial({map,roughness:.94,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12})
  const wood=new T.MeshStandardMaterial({color:0x6b4128,roughness:.8}),steel=new T.MeshStandardMaterial({color:0x4b4f4c,roughness:.55,metalness:.5})
  const plane=new T.PlaneGeometry(1,1),box=new T.BoxGeometry(1,1,1),group=new T.Group()
  group.name='TSC programme boards'
  let key=''
  for(const b of boards){
    const node=new T.Group(),w=site.world([b.u,b.v])
    node.position.set(w.x,0,w.z);node.rotation.y=site.yaw+b.yaw
    const add=(geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);node.add(m);return m}
    add(plane,paper,0,b.y+b.h/2,.036,b.w,b.h,1)
    add(box,wood,0,b.y+b.h/2,0,b.w+.05,b.h+.05,.055).castShadow=true
    for(const s of [-1,1])add(box,wood,s*(b.w/2+.04),b.y+b.h/2,.012,.08,b.h+.18,.1)
    for(const s of [0,1])add(box,wood,0,b.y+s*b.h+(s?.045:-.045),.012,b.w+.16,.09,.1)
    if(!b.hall){
      // On two pipes with a small tin roof, because of the rain.
      for(const s of [-1,1])add(box,steel,s*(b.w/2-.12),(b.y+b.h)/2,-.07,.06,b.y+b.h+.1,.06)
      const roof=add(box,steel,0,b.y+b.h+.21,.1,b.w+.5,.03,.62);roof.rotation.x=.2;roof.castShadow=true
    }
    group.add(node)
  }
  parent.add(group)
  return {
    group,
    update(state,clock){
      const rows=listing(state,clock.minute),next=clock.ordinal+rows.map(r=>r.when+r.item.id+Math.round(r.start)).join()
      if(next===key)return
      key=next
      drawBoard(ctx,state,clock.minute,clock.label||'')
      map.needsUpdate=true
    },
    dispose(){group.removeFromParent();for(const v of [plane,box,paper,wood,steel,map])v.dispose()}
  }
}

// The same board as a page to read. A visitor can also wait for an item.
export function boardPage(g,state,{wait,go,here}){
  const clock=g.clock,rows=listing(state,clock.minute)
  // While the stage is being set nothing is on, but the doors are open.
  const early=!here&&state.slot?.item.kind==='changeover'&&rows[0]
  return {
    title:'TSC auditorium',caption:'টিএসসি মিলনায়তন',cash:false,area:state.slot?.item.kind==='changeover'?'মঞ্চ প্রস্তুত হচ্ছে · Setting up':rows[0]?.when==='now'?'এখন চলছে · On now':'আজকের অনুষ্ঠান · Today',
    note:'Free entry · Come and go as you like',
    rows:[...early?[{id:'enter',label:'ভেতরে গিয়ে বসুন  ·  Go in and take a seat',tag:'Open',
      description:'They are setting the stage. It starts at '+stampOf(rows[0].start)}]:[],...rows.map(r=>({id:r.when==='now'?'enter':'wait:'+Math.round(r.start*4),
      label:r.item.bn+'  ·  '+r.item.en,tag:stampOf(r.start)+'–'+stampOf(r.end),
      description:kindOf(r.item).join(' · ')+(r.item.note?'  —  '+r.item.note[1]:'')+(r.when==='now'?(here?'  ·  Take a seat':'  ·  Go to the hall'):'  ·  Wait here until it starts')}))],
    foot:'Original scripts · Fictional speakers',
    act(id){
      if(id==='enter')return go()
      const at=/^wait:(\d+)$/.exec(id)
      if(at)wait(Number(at[1])/4)
    }
  }
}
export {isAct}
