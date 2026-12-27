// One system of signs for everybody who arrives: Bangla first, English below,
// an arrow that points where the thing really is. Navy is for passengers,
// yellow for everything on wheels, green for departures. Also the flight
// boards, which are painted again only when a line on them changes.
import * as T from 'three'
import {bays,canopies,kerb,portal,posts,rail,slipSign,third} from './arrivals-plan.js'
import {cities,clockTime,digits,listed,status} from './arrivals-timetable.js'

const {PI,ceil,cos,max,min,sin}=Math
const looks={navy:['#12304c','#ffffff','#ffc531'],yellow:['#f6bd2f','#14222b','#14222b'],green:['#0c6a58','#ffffff','#ffe08a'],
  white:['#f3f1e8','#12304c','#b5382f'],ink:['#1a2329','#ffffff','#ffc531'],red:['#a8322b','#ffffff','#ffe9c4']}
const bnFont='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif',enFont='"DM Sans Variable","Noto Sans Bengali",sans-serif'
// Signs that hang over people's heads are drawn finer than those by the road.
const fine=170

// Pictograms on a square of 100, in one colour.
const icons={
  arrow(c){c.beginPath();c.moveTo(50,12);c.lineTo(86,48);c.lineTo(72,62);c.lineTo(60,50);c.lineTo(60,90);c.lineTo(40,90);c.lineTo(40,50);c.lineTo(28,62);c.lineTo(14,48);c.closePath();c.fill()},
  car(c){c.beginPath();c.moveTo(10,70);c.lineTo(10,50);c.quadraticCurveTo(12,44,22,42);c.lineTo(32,26);c.lineTo(68,26);c.lineTo(80,42);c.quadraticCurveTo(90,44,90,52);c.lineTo(90,70);c.closePath();c.fill();for(const x of [28,72]){c.beginPath();c.arc(x,71,10,0,PI*2);c.fill()}},
  taxi(c){icons.car(c);c.fillRect(40,15,20,9)},
  bus(c){c.fillRect(20,14,60,64);c.fillRect(26,76,12,12);c.fillRect(62,76,12,12);c.save();c.globalCompositeOperation='destination-out';c.fillRect(27,24,46,26);c.beginPath();c.arc(32,66,5,0,PI*2);c.arc(68,66,5,0,PI*2);c.fill();c.restore()},
  train(c){c.beginPath();c.moveTo(24,20);c.quadraticCurveTo(50,8,76,20);c.lineTo(76,68);c.lineTo(24,68);c.closePath();c.fill();c.fillRect(20,78,60,6);c.beginPath();c.moveTo(30,68);c.lineTo(16,92);c.lineTo(26,92);c.lineTo(40,68);c.moveTo(70,68);c.lineTo(84,92);c.lineTo(74,92);c.lineTo(60,68);c.fill();c.save();c.globalCompositeOperation='destination-out';c.fillRect(32,26,36,18);c.restore()},
  info(c){c.beginPath();c.arc(50,20,11,0,PI*2);c.fill();c.fillRect(38,40,20,44);c.fillRect(30,40,20,9);c.fillRect(28,80,44,10)},
  tea(c){c.beginPath();c.moveTo(18,38);c.lineTo(68,38);c.quadraticCurveTo(68,78,43,78);c.quadraticCurveTo(18,78,18,38);c.fill();c.lineWidth=7;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(70,51,11,-1.4,1.7);c.stroke();c.fillRect(12,83,64,6);for(const x of [32,50]){c.beginPath();c.moveTo(x,30);c.quadraticCurveTo(x+8,22,x,14);c.lineWidth=5;c.stroke()}},
  landing(c){c.save();c.translate(50,46);c.rotate(.42);plane(c);c.restore();c.fillRect(10,84,80,7)},
  takeoff(c){c.save();c.translate(50,46);c.rotate(-.42);plane(c);c.restore();c.fillRect(10,84,80,7)},
  trolley(c){c.lineWidth=8;c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(12,20);c.lineTo(26,20);c.lineTo(36,74);c.lineTo(88,74);c.stroke();c.fillRect(40,40,40,28);c.fillRect(46,20,28,17);for(const x of [44,80]){c.beginPath();c.arc(x,86,8,0,PI*2);c.fill()}},
  P(c){c.font='900 100px '+enFont;c.textAlign='center';c.textBaseline='middle';c.fillText('P',50,56)},
  stop(c){c.lineWidth=13;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(50,50,36,0,PI*2);c.stroke();c.fillRect(26,43,48,14)},
  people(c){for(const [x,s] of [[32,1],[68,1]]){c.beginPath();c.arc(x,24,12*s,0,PI*2);c.fill();c.beginPath();c.moveTo(x-16,90);c.lineTo(x-16,50);c.quadraticCurveTo(x,34,x+16,50);c.lineTo(x+16,90);c.closePath();c.fill()}}
}
function plane(c){c.beginPath();c.moveTo(-40,-3);c.lineTo(30,-7);c.quadraticCurveTo(42,-4,40,3);c.quadraticCurveTo(36,8,22,7);c.lineTo(8,7);c.lineTo(-12,30);c.lineTo(-21,30);c.lineTo(-10,7);c.lineTo(-30,6);c.lineTo(-38,16);c.lineTo(-45,16);c.closePath();c.fill()}
const heading={up:0,right:PI/2,down:PI,left:-PI/2}

// Paint one sign. `parts` share its width; each is {go,icon,bn,en,no}.
function paint(c,x,y,w,h,{look='navy',parts,rim=true}){
  const [bg,fg,accent]=looks[look]
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  c.fillStyle=bg;c.fillRect(x,y,w,h)
  if(rim){c.fillStyle=accent;c.globalAlpha=look==='yellow'?.85:1;c.fillRect(x,y+h-max(2,h*.035),w,h*.05);c.globalAlpha=1}
  const total=parts.reduce((a,p)=>a+(p.wide||1),0);let left=x
  for(const [i,p] of parts.entries()){
    const pw=w*(p.wide||1)/total,pad=h*.14
    if(i){c.fillStyle=fg;c.globalAlpha=.35;c.fillRect(left-1,y+h*.16,2,h*.68);c.globalAlpha=1}
    let a=left+pad,b=left+pw-pad
    const square=(name,turn,at)=>{
      const s=h*(p.no?.52:.6),px=at?b-s:a,py=y+(h-s)/2-h*.01
      c.save();c.translate(px+s/2,py+s/2);if(turn)c.rotate(turn);c.scale(s/100,s/100);c.translate(-50,-50)
      // Icons with holes need a layer of their own.
      const layer=stamp(name,accent)
      c.drawImage(layer,0,0,100,100);c.restore()
      if(at)b=px-pad*.7;else a=px+s+pad*.7
    }
    if(p.go)square('arrow',heading[p.go],p.go==='right')
    if(p.icon)square(p.icon,0,p.go==='right')
    c.fillStyle=fg;c.textAlign=p.mid?'center':p.go==='right'?'right':'left';c.textBaseline='alphabetic'
    const tx=p.mid?(a+b)/2:p.go==='right'?b:a,room=b-a
    const text=(string,size,base,font,weight)=>{
      let px=size;c.font=weight+' '+px+'px '+font
      const wide=c.measureText(string).width
      if(wide>room){px=max(size*.62,size*room/wide);c.font=weight+' '+px+'px '+font}
      c.fillText(string,tx,base,room)
    }
    if(p.no){
      // A number to be found from far away, with its Latin twin below.
      text(p.no,h*.68,y+h*.6,bnFont,800)
      text(p.en,h*.215,y+h*.85,enFont,700)
    }else if(!p.en)text(p.bn,h*(p.big||.5),y+h*.64,bnFont,800)
    else if(!p.bn)text(p.en,h*.44,y+h*.63,enFont,700)
    else{
      text(p.bn,h*(p.big||.42),y+h*.5,bnFont,800)
      c.globalAlpha=.94;text(p.en,h*.25,y+h*.815,enFont,650);c.globalAlpha=1
    }
    left+=pw
  }
  c.restore()
}
const stamps=new Map()
function stamp(name,colour){
  const key=name+colour
  let layer=stamps.get(key)
  if(!layer){
    layer=document.createElement('canvas');layer.width=layer.height=128
    const c=layer.getContext('2d');c.scale(1.28,1.28);c.fillStyle=colour;icons[name](c)
    stamps.set(key,layer)
  }
  return layer
}

// ---- What hangs where ----------------------------------------------------
const span=list=>{const n=list.map(b=>b.no);return n.length>1?[digits(n[0])+'–'+digits(n.at(-1)),n[0]+'–'+n.at(-1)]:[digits(n[0]),''+n[0]]}
const sides=[-1,1],deep=.05
// The face sits on the front of its case, whose middle is (cx, y, cz).
const face=(x,y,z,w,h,yaw,sign)=>({x:x+sin(yaw)*deep,y,z:z+cos(yaw)*deep,w,h,yaw,cx:x,cz:z,...sign})
// The customs screen, seen from the canopy and from inside.
function screen(add,both){
  both(0,2.38,portal.z,2.9,.33,{look:'red',rim:false,parts:[{icon:'stop',bn:'শুধু বের হওয়ার পথ',mid:true}]},{look:'green',rim:false,parts:[{go:'up',bn:'গ্রিন চ্যানেল · বাহির',mid:true}]})
  for(const s of sides)add(s*3.45,1.3,portal.z+.03,3.1,.86,0,{look:'navy',parts:[s<0?{bn:'স্বাগতম',en:'Welcome to Dhaka',mid:true}:{icon:'stop',bn:'কাস্টমস হল',en:'Passengers only'}]})
}
// Terminal 3: over the way out and on the rail. Its shuttle and its taxis stand
// further along the building, on the left of whoever comes out.
export function thirdSigns(){
  const list=[],{u}=third,{z}=third.rail,add=(x,y,z,w,h,yaw,sign)=>list.push(face(u+x,y,z,w,h,yaw,sign))
  const both=(x,y,z,w,h,front,back)=>{add(x,y,z,w,h,0,front);add(x,y,z,w,h,PI,back||front)}
  // Low enough to leave the name over the door in sight.
  both(0,2.5,z,9.2,.66,{look:'navy',parts:[{icon:'landing',bn:'আগমন · টার্মিনাল ৩',en:'Arrivals · Terminal 3'},{icon:'people',bn:'রেলিংয়ের পেছনে অপেক্ষা করুন',en:'Relatives wait behind the rail',wide:1.25}]},
    {look:'navy',parts:[{go:'left',icon:'bus',bn:'শাটল বাস',en:'Airport shuttle'},{go:'left',icon:'taxi',bn:'ট্যাক্সি',en:'Taxi'},{go:'right',icon:'car',bn:'বাহির',en:'Way out'}]})
  for(const s of sides)both(s*6.1,.66,z,2.5,.27,{look:'white',rim:false,parts:[{bn:'যাত্রীপ্রতি সর্বোচ্চ ২ জন',mid:true,big:.62}]},{look:'white',rim:false,parts:[{en:'Max. 2 visitors per passenger',mid:true}]})
  screen(add,both)
  return list
}
// A passenger who walks out looks away from the building, so +x is on the left.
function signsOf(c){
  const list=[],u=c.u,add=(x,y,z,w,h,yaw,sign)=>list.push(face(u+x,y,z,w,h,yaw,sign))
  const both=(x,y,z,w,h,front,back)=>{add(x,y,z,w,h,0,front);add(x,y,z,w,h,PI,back||front)}
  const own=use=>c.bays.filter(b=>b.use===use)
  const cars=side=>own('pickup').filter(b=>Math.sign(b.u-u)===side)
  const [taxiBn,taxiEn]=span(own('taxi')),taxi={go:c.out>0?'left':'right',icon:'taxi',bn:'ট্যাক্সি '+taxiBn,en:'Taxi '+taxiEn}
  const car=side=>{const [bn,en]=span(cars(side));return {go:side>0?'left':'right',icon:'car',bn:'গাড়ি '+bn,en:'Pickup bays '+en}}
  const bus={go:'up',icon:'bus',bn:'শাটল বাস · রেলস্টেশন',en:'Shuttle bus · Rail station',wide:1.35}
  // Over the way out, both sides.
  both(0,2.95,20.35,9.4,.8,{look:'navy',parts:[{icon:'landing',bn:'আগমন · ক্যানোপি '+digits(c.id),en:'Arrivals · Canopy '+c.id},{icon:'people',bn:'রেলিংয়ের পেছনে অপেক্ষা করুন',en:'Relatives wait behind the rail',wide:1.25}]},
    {look:'navy',parts:c.out>0?[taxi,car(1),bus,car(-1)]:[car(1),bus,car(-1),taxi]})
  // Along the kerb, for those who have found their family, and for drivers.
  for(const s of sides){
    const near=c.bays.filter(b=>Math.sign(b.u-u)===s&&b.use==='pickup'),far=c.bays.filter(b=>Math.sign(b.u-u)===s&&b.use!=='pickup')
    const parts=[near,far].filter(a=>a.length).map(a=>{const [bn,en]=span(a),use=a[0].use;return {go:s>0?'left':'right',icon:use==='taxi'?'taxi':'car',bn:'বে '+bn,en:(use==='taxi'?'Taxi ':use==='ride'?'Ride-share ':'Pickup ')+en}})
    both(s*9,3.05,25.95,5.8,.62,{look:'red',parts:[{icon:'stop',bn:'গাড়ি থামবে সর্বোচ্চ ২ মিনিট',en:'Cars stop for two minutes at most'}]},{look:'yellow',parts})
  }
  add(c.taxi.x,2.33,16.42,2.9,.5,0,{look:'yellow',parts:[{icon:'taxi',bn:'অনুমোদিত ট্যাক্সি',en:'Authorised taxi'}]})
  add(c.info.x,2.33,16.42,2.6,.5,0,{look:'navy',parts:[{icon:'info',bn:'তথ্য ও সহায়তা',en:'Information'}]})
  add(c.tea.x,2.33,16.42,3,.5,0,{look:'green',parts:[{icon:'tea',bn:'চা · বিস্কুট',en:'Tea & biscuits'}]})
  add(c.taxi.x,.36,16.82,2.5,.42,0,{look:'yellow',rim:false,parts:[{bn:'আগে ভাড়া, পরে যাত্রা',en:'Pay here first',mid:true}]})
  // On the rail.
  for(const s of sides)both(s*7,.66,rail.z,2.5,.27,{look:'white',rim:false,parts:[{bn:'যাত্রীপ্রতি সর্বোচ্চ ২ জন',mid:true,big:.62}]},{look:'white',rim:false,parts:[{en:'Max. 2 visitors per passenger',mid:true}]})
  screen(add,both)
  for(const {x,z} of c.returns)both(x,2.12,z+.45,1.9,.5,{look:'navy',parts:[{icon:'trolley',bn:'ট্রলি ফেরত',en:'Trolley return'}]})
  // At the far end of the crossing: on to bus, trains and cars, and back.
  const {x,z}=c.finger
  add(x,2.75,z,3.7,.52,PI,{look:'yellow',parts:[{go:'up',icon:'bus',bn:'শাটল বাস · বিনা ভাড়ায়',en:'Shuttle bus · free'}]})
  add(x,2.2,z,3.7,.52,PI,{look:'navy',parts:[{go:'up',icon:'train',bn:'রেলস্টেশন · শাটলে',en:'Railway station, by shuttle'}]})
  add(x,1.65,z,3.7,.52,PI,{look:'navy',parts:[{go:'up',icon:'P',bn:'গাড়ি পার্কিং',en:'Car park, over the road'}]})
  add(x,1.24,z,3.7,.38,PI,{look:'white',rim:false,parts:[{bn:'মেট্রো এখানে নেই · উত্তরা সেন্টার ৪ কিমি',en:'No metro here · Uttara Center 4 km',big:.4,mid:true}]})
  add(x,2.51,z,3.7,.76,0,{look:'navy',parts:[{go:'up',icon:'landing',bn:'আগমন · ক্যানোপি '+digits(c.id),en:'Arrivals · Canopy '+c.id}]})
  add(x,1.72,z,3.7,.76,0,{look:'green',parts:[{go:'up',icon:'takeoff',bn:'বহির্গমন · ওপরতলা',en:'Departures · upstairs'}]})
  add(x,1.24,z,3.7,.45,0,{look:'navy',rim:false,parts:[{go:'up',icon:'info',bn:'তথ্য ও সহায়তা',en:'Information'}]})
  // The bus stop.
  add(c.shelter.x,2.66,c.shelter.z+1.16,5.4,.5,0,{look:'yellow',parts:[{icon:'bus',bn:'বিমানবন্দর শাটল',en:'Airport shuttle · free'},{icon:'train',bn:'রেলস্টেশন',en:'Railway station'}]})
  add(c.shelter.x,2.66,c.shelter.z-.66,5.4,.5,PI,{look:'yellow',parts:[{icon:'bus',bn:'বিমানবন্দর শাটল',en:'Airport shuttle · free'},{icon:'train',bn:'রেলস্টেশন',en:'Railway station'}]})
  both(c.shelter.x+1.3,1.2,c.shelter.z-.5,2.2,.62,{look:'white',parts:[{bn:'লাইনে দাঁড়ান',en:'Please queue',mid:true}]})
  // On the glass between the two canopies: how to get in, and up to the desks.
  const s=c.out
  add(-22*s,3.05,15.32,7.4,.92,0,{look:'green',parts:s<0?[{go:'left',bn:'প্রবেশ',en:'Entry',wide:.6},{go:'up',icon:'takeoff',bn:'বহির্গমন · ওপরতলা',en:'Departures · upstairs'}]:[{go:'up',icon:'takeoff',bn:'বহির্গমন · ওপরতলা',en:'Departures · upstairs'},{go:'right',bn:'প্রবেশ',en:'Entry',wide:.6}]})
  return list
}
// Bay plates across the kerb, for whoever walks along it and for the drivers.
function baySigns(){
  const list=[]
  for(const b of bays){
    const look=b.use==='pickup'?'navy':'yellow',icon=b.use==='taxi'?'taxi':'car'
    for(const s of sides)list.push(face(b.u+posts.at(-1),1.98,kerb,.96,.6,s*PI/2,{look,parts:[{icon,no:digits(b.no),en:'Bay '+b.no,mid:true}]}))
    // On the ground, to be read from the kerb.
    list.push({x:b.u+.6,y:.036,z:33.4,w:1.7,h:1.15,yaw:PI,flat:true,look:'ground',parts:[{no:digits(b.no)}]})
  }
  // For drivers who leave the airport road.
  list.push(face(slipSign.x,2.3,slipSign.z,3.5,.95,slipSign.yaw,{look:'navy',parts:[{go:'right',icon:'landing',bn:'আগমনী ক্যানোপি ১ · ২',en:'Arrivals, canopies 1 & 2'}]}))
  list.push(face(slipSign.x,1.62,slipSign.z,3.5,.62,slipSign.yaw,{look:'yellow',parts:[{bn:'সিএনজি: নামিয়ে চলে যান · সর্বোচ্চ ২ মিনিট',en:'CNGs: drop off only · 2 minutes',big:.38,mid:true}]}))
  return list
}

// Pack all signs on one sheet, equal ones only once, and hang them up as one
// piece of geometry.
export function createSigns(parent,list,{size=2048}={}){
  const cells=new Map(),keyOf=s=>JSON.stringify([s.look,s.parts,s.w,s.h,s.rim])
  for(const s of list){
    const key=s.key=keyOf(s)
    if(cells.has(key))continue
    const scale=min(fine,900/s.w)
    cells.set(key,{sign:s,w:ceil(s.w*scale),h:ceil(s.h*scale)})
  }
  const order=[...cells.values()].sort((a,b)=>b.h-a.h)
  let x=2,y=2,row=0
  for(const c of order){
    if(x+c.w+2>size){x=2;y+=row+3;row=0}
    c.x=x;c.y=y;x+=c.w+3;row=max(row,c.h)
  }
  const height=[256,512,1024,2048,4096].find(n=>n>=y+row+2)||4096
  const paper=document.createElement('canvas');paper.width=size;paper.height=height
  const ctx=paper.getContext('2d')
  for(const {sign,x,y,w,h} of order){
    if(sign.look==='ground'){
      ctx.fillStyle='#f4d36a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 '+h*.92+'px '+bnFont
      ctx.fillText(sign.parts[0].no,x+w/2,y+h*.56,w*.94)
    }else paint(ctx,x,y,w,h,sign)
  }
  const positions=[],uv=[],index=[]
  for(const [i,s] of list.entries()){
    const c=cells.get(s.key),k=cos(s.yaw),a=sin(s.yaw)
    for(const [p,q] of [[0,0],[1,0],[1,1],[0,1]]){
      const along=(p-.5)*s.w
      if(s.flat)positions.push(s.x+along*k,s.y,s.z-(q-.5)*s.h*k)
      else positions.push(s.x+along*k,s.y+q*s.h,s.z-along*a)
      uv.push((c.x+.75+p*(c.w-1.5))/size,1-(c.y+.75+(1-q)*(c.h-1.5))/height)
    }
    const n=i*4;index.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  g.computeBoundingSphere()
  const map=new T.CanvasTexture(paper);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.4}))
  mesh.name='Arrivals signs';parent.add(mesh)
  return {mesh,sheet:[size,height],dispose(){mesh.removeFromParent();g.dispose();map.dispose();mesh.material.dispose()}}
}

// ---- Flight boards -------------------------------------------------------
export const boardRows=6
function boardText(now,options){
  return listed(now,boardRows,options).map(f=>({f,...status(f,now)}))
}
const tint={closed:'#8fa3ab',out:'#86efac',belt:'#fde68a',landed:'#fde68a',late:'#fca5a5',away:'#fca5a5',soon:'#bfe3ff',time:'#dfeaf0'}
export function createBoards(parent,places,{title=['আগমন','ARRIVALS']}={}){
  const paper=document.createElement('canvas');paper.width=1024;paper.height=420
  const c=paper.getContext('2d'),map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const glass=new T.MeshBasicMaterial({map,toneMapped:false}),plane=new T.PlaneGeometry(1,1),box=new T.BoxGeometry(1,1,1)
  const case_=new T.MeshStandardMaterial({color:0x1b262c,roughness:.6,metalness:.4}),group=new T.Group()
  group.name='Arrivals boards'
  for(const {x,y,z,w,h,yaw=0} of places){
    const face=new T.Mesh(plane,glass),back=new T.Mesh(box,case_)
    face.scale.set(w,h,1);back.scale.set(w+.12,h+.12,.09)
    for(const [m,d] of [[face,.051],[back,0]]){m.position.set(x+sin(yaw)*d,y,z+cos(yaw)*d);m.rotation.y=yaw;group.add(m)}
  }
  parent.add(group)
  let shown=''
  function update(now,note,options,english){
    const rows=boardText(now,options),key=JSON.stringify([rows.map(r=>[r.f.no,r.en,r.f.sched]),note,english,clockTime(now)])
    if(key===shown)return false
    shown=key
    c.fillStyle='#0b161d';c.fillRect(0,0,1024,420)
    c.fillStyle='#12304c';c.fillRect(0,0,1024,62)
    c.drawImage(stamp('landing','#ffc531'),14,8,46,46)
    c.textBaseline='alphabetic';c.fillStyle='#fff';c.textAlign='left'
    c.font='800 36px '+bnFont;c.fillText(title[0],74,43);const wide=c.measureText(title[0]).width
    c.font='700 29px '+enFont;c.fillStyle='#cfe0ea';c.fillText(title[1],74+wide+20,42)
    c.textAlign='right';c.fillStyle='#ffc531';c.font='800 34px '+(english?enFont:bnFont);c.fillText(english?clockTime(now):digits(clockTime(now)),1008,43)
    for(let i=0;i<boardRows;i++){
      const y=62+i*52,r=rows[i]
      c.fillStyle=i%2?'#10212b':'#0d1b23';c.fillRect(0,y,1024,52)
      if(!r)continue
      const [en,bn]=cities[r.f.city],font=english?enFont:bnFont
      c.textAlign='left';c.fillStyle='#ffd98a';c.font='700 30px '+font;c.fillText(english?clockTime(r.f.sched):digits(clockTime(r.f.sched)),18,y+37)
      c.fillStyle='#fff';c.font='700 '+(english?29:31)+'px '+font;c.fillText(english?en:bn,126,y+37,266)
      c.fillStyle='#b9cbd4';c.font='600 25px '+enFont;c.fillText(r.f.no,404,y+36,132)
      c.fillStyle=tint[r.key];c.textAlign='right';c.font='700 '+(english?26:28)+'px '+font;c.fillText(english?r.en:r.bn,1008,y+37,452)
    }
    c.fillStyle='#f6bd2f';c.fillRect(0,374,1024,46)
    c.fillStyle='#14222b';c.textAlign='center';c.font='700 25px '+(english?enFont:bnFont);c.fillText(english?note[1]:note[0],512,405,990)
    map.needsUpdate=true
    return true
  }
  return {group,update,dispose(){group.removeFromParent();plane.dispose();box.dispose();map.dispose();glass.dispose();case_.dispose()}}
}
export const allSigns=()=>[...canopies.flatMap(signsOf),...baySigns()]
