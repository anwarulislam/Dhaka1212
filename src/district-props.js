import {Batch} from './streetlife-geometry.js'
import {cable} from './streetlife.js'

// The street atlas reserves a strip below the leaf clusters. Keep district
// signage and the cutout palm fronds on that same sheet for all blocks.
const frond=[512,1548,830,326],cricket=[1354,1546,278,446],estate=[1644,1546,252,446]
const tea=[514,1885,820,136],tau=Math.PI*2
export function paintDistrictProps(map,random){
  const ctx=map.image.getContext('2d')
  ctx.save()
  ctx.translate(518,1704)
  function point(x,y){return [x,3*Math.sin(x*.009)+y]}
  ctx.lineWidth=5;ctx.strokeStyle='#556329'
  ctx.beginPath();ctx.moveTo(...point(0,0));ctx.lineTo(...point(805,0));ctx.stroke()
  for(const side of [1,-1])for(let i=0;i<89;i++){
    const base=7.4*i+6,y=(.64+Math.sin(i/89*3.4)*.36)*(98+random()*57)*side
    const reach=(.49+i/89*.51)*(88+random()*61)
    ctx.fillStyle=['#6d922e','#264526','#648337','#819e36','#425e1c'][Math.floor(random()*5)]
    ctx.beginPath();ctx.moveTo(...point(base,1))
    ctx.quadraticCurveTo(...point(base+43,y*.86),...point(base+reach,y))
    ctx.quadraticCurveTo(...point(base+52,y*.63),...point(base+12,0))
    ctx.fill()
  }
  ctx.restore()
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const type=(s,x,y,h,col,w,font='"Noto Sans Bengali"')=>{
    ctx.fillStyle=col;ctx.font='bold '+h+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(s,x,y,w)
  }
  ctx.save()
  rect(...cricket,'#086554')
  rect(1354,1546,278,52,'#ba2925')
  rect(1354,1920,278,72,'#f7ca56')
  type('মিরপুর',1493,1576,41,'#fff',243)
  for(let j=0;j<32;j++){
    rect(1354,1611+j*9.4,278,2,'#99f8d526')
  }
  // Hand-painted cricket ball with paired stitched seams.
  ctx.beginPath();ctx.arc(1493,1722,89,0,tau);ctx.fillStyle='#ed422c';ctx.fill()
  ctx.strokeStyle='#ffe7ab';ctx.lineWidth=6
  for(const x of [-14,0,14]){
    ctx.setLineDash(x?[4,5]:[])
    ctx.beginPath();ctx.moveTo(1454+x,1646);ctx.quadraticCurveTo(1552+x,1689,1529+x,1798);ctx.stroke()
  }
  ctx.setLineDash([])
  type('ক্রিকেট',1493,1858,72,'#fff',236)
  type('স্টেডিয়াম',1493,1961,43,'#1c3634',236)
  rect(...estate,'#063135')
  for(let j=0;j<6;j++){
    ctx.lineWidth=2;ctx.strokeStyle='#d6b785'
    ctx.beginPath();ctx.ellipse(1770,1690,43,95,j*Math.PI/6,0,tau);ctx.stroke()
  }
  type('G U L S H A N',1770,1847,35,'#ffe7ad',225,'serif')
  rect(1708,1881,124,2,'#d09d6f')
  type('গুলশান',1770,1926,38,'#eee7cc',212)
  rect(...tea,'#146053')
  rect(522,1892,804,122,'#f5b632')
  rect(530,1900,788,106,'#a82e13')
  type('সুলতান চা ঘর  •  পুরান ঢাকা',923,1963,74,'#fff6c8',748)
  ctx.restore()
  map.needsUpdate=true
}
const steel=0x283436,ivory=0xede2c2,gold=0xc79653
function placard(b,x,y,z,w,h,tile){
  const l=x-w*.5,r=x+w*.5,a=y-h*.5,t=y+h*.5
  b.quad([l,a,z+.01],[r,a,z+.01],[r,t,z+.01],[l,t,z+.01],0xffffff,tile)
  b.quad([r,a,z-.01],[l,a,z-.01],[l,t,z-.01],[r,t,z-.01],0xffffff,tile)
}
function streetLamp(b,e,style){
  const green=style==='garden'
  b.tube([0,.14,0],[0,.44,0],.198,steel,10,.14,true)
  b.tube([0,.42,0],[0,7.49,0],.11,green?0x1e3736:0x697878,10,.061,true)
  for(const h of [.48,.55,1.21,4.78,6.76])b.tube([0,h,0],[0,h+.042,0],h<2?.12:.093,green?gold:0xe2d5bc,8)
  b.tube([0,6.39,0],[-1.61,7.41,0],.037,steel)
  b.tube([0,7.4,0],[-3.46,7.55,0],.081,steel,7,.048)
  b.box(-3.46,7.52,0,.98,.113,.36,steel)
  e.box(-3.46,7.46,0,.91,.044,.33,0xffe3a1)
  for(const y of [2.35,3.91])b.tube([-.03,y,0],[-1.08,y,0],.028,gold)
  placard(b,-.57,3.13,0,.906,1.52,green?estate:cricket)
}
function garden(b,l,random,palm){
  const len=palm?1.95:4.17
  b.box(0,.358,0,.94,.47,len,0x9a9a90)
  b.box(0,.528,0,.99,.091,len+.06,0xd7d0bf)
  b.box(0,.583,0,.82,.092,len-.06,0x473b2b)
  for(let i=0;i<10;i++)b.box(-.47,.32,(i-4.5)*len/10,.058,.376,.043,0xd3c6b6)
  const leaf=(x,y,z,w,h,rot,light)=>{
    const dx=Math.cos(rot)*w,dz=Math.sin(rot)*w
    l.quad([x-dx,y-h,z-dz],[x+dx,y-h,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],light,[0,512,1024,1024])
  }
  for(let j=0;j<len*2.23;j++){
    const z=-(len-.38)/2+j*.39
    for(let k=0;k<3;k++)leaf(0,.83,z,.56,.36+random()*.19,k*1.02,0xaadc9e)
    if(j%2)for(let j=0;j<13;j++)b.oval(-.24+random()*.45,1.05+random()*.19,z+random()*.39,.042,.037,.052,palm?0xffcbb2:0xeb5480,4)
  }
  if(!palm)return
  const height=5.32
  for(let j=0;j<21;j++){
    const h=.6+(height-.6)*j/21
    b.tube([-.07*j/21,h,0],[-.07*(j+1)/21,h+.236,0],.185-j*.004,j>16?0x658133:0x86684e,7,.163-j*.004)
  }
  for(let j=0;j<18;j++){
    const a=j*2.4,x=Math.cos(a),z=Math.sin(a),angle=(j/17-.46)*1.65,dist=2.3+random()*.86
    const p=(t,s)=>[x*t*dist-z*s,height+Math.sin(angle)*t*1.71+Math.sin(t*2.83)*1.02,z*t*dist+x*s]
    for(let k=0;k<4;k++){
      const left=k*.25,right=left+.25,span=.57
      l.quad(p(left,-span),p(right,-span),p(right,span),p(left,span),j<6?0xb9cf83:0xfaffda,[frond[0]+k*207,frond[1],207,frond[3]])
    }
  }
}
function festive(b,lit,r){
  for(let j=0;j<6;j++){
    const y=6.65+r()*1.4
    cable(b,0,y,0,-10,6.32+r()*1.4,(r()-.42)*2,.4+r()*.57,j<2?.046:.023,13)
  }
  for(let i=0;i<23;i++){
    const t=i/22,y=6.68-4*t*(1-t)*1.05
    const h=r()*.23+.16
    b.tube([-10*t,y,0],[-10*t,y-h,0],.013,steel,3)
    lit.oval(-10*t,y-h-.07,0,.065,.087,.065,i%4?0xffcf50:0xeb653b,5)
  }
  cable(b,0,6.68,0,-10,6.68,0,1.05,.019,10)
}
function market(b,lit,r,tea){
  const wood=0x804527
  b.box(.06,.876,0,1.1,.18,2.74,wood)
  for(const s of [-1,1]){
    for(const x of [-.427,.53])b.tube([x,.138,s*1.22],[x,2.54,s*1.22],.047,wood,6)
    b.box(.04,.37,1.21*s,.99,.066,.072,0xd39a61)
    b.box(.04,2.46,1.22*s,1.43,.061,.088,wood)
  }
  for(let i=0;i<12;i++){
    const z=(i-6)*.26
    const col=i%2?ivory:tea?0xb73518:0x006156
    const f=.032*r()
    b.quad([-.77,2.41,z],[-.77,2.41,z+.26],[.85,2.83,z+.26],[.85,2.83,z],col)
    b.quad([-.77,2.41,z],[-.77,2.41,z+.26],[-.8,2.18-f,z+.26],[-.8,2.18-f,z],col)
  }
  if(tea){
    b.sign(-.78,2.46,0,2.84,.48,[514,1885,820,136])
    for(let j=0;j<4;j++)b.box(.11,.265,j*.595-.9,.78,.3,.54,0xc3966a)
    for(let i=0;i<8;i++){
      b.sign(-.52,1.956,(i-3.5)*.288,.223,.289,[1350,0,180,242])
      b.tube([-.17,1,(i-5)*.188],[-.17,1.25,(i-5)*.188],.058,i%2?0xd9cfad:0xe7a82a,7,.071,true)
    }
    for(const z of [.65,1.06]){
      b.tube([-.06,.96,z],[-.06,1.31,z],.155,0xa9b1a8,10,.13,true)
      b.tube([-.06,1.31,z],[-.06,1.37,z],.131,0x697475,10,.023,true)
      b.tube([-.16,1.1,z],[-.36,1.29,z],.05,0x9fa5a3,7,.034)
    }
  }else{
    for(let i=0;i<5;i++){
      for(const x of [-.204,.298]){
        const z=(i-2)*.51
        b.tube([x,.959,z],[x,1.16,z],.183,0xa58251,10,.244,true)
        b.tube([x,1.144,z],[x,1.194,z],.257,0xd7b174,11,.259,true)
        b.tube([x,1.194,z],[x,1.39+r()*.15,z],.218,[0xb04618,0xe69d10,0xb79b73,0xa06430,0x7a8a40][i],13,.028,true)
      }
    }
    for(let i=0;i<8;i++){
      const z=(i-3.5)*.31
      b.tube([-.4,1.96,z],[-.4,2.466,z],.031,wood)
      for(let k=0;k<5;k++)b.oval(-.4+r()*.18,1.69+r()*.34,z+r()*.093,.056,.113,.046,i%3?0xb22f14:0xe9a226,5)
    }
  }
  lit.box(.02,2.34,0,.058,.064,1.1,0xffdb9d)
}

export function districtKits(instances,solid,leaf,glow,random){
  const groups={}
  const lit=[]
  for(const [key,capacity] of Object.entries({garden:42,sports:42,strings:19,spice:12,tea:12,palm:42,bed:56})){
    const b=new Batch(),l=new Batch(),e=new Batch()
    if(key==='garden'||key==='sports')streetLamp(b,e,key)
    if(key==='strings')festive(b,e,random)
    if(key==='spice'||key==='tea')market(b,e,random,key==='tea')
    if(key==='palm'||key==='bed')garden(b,l,random,key==='palm')
    const list=groups[key]=[]
    if(b.i.length)list.push(instances(b,solid,capacity,true))
    if(l.i.length)list.push(instances(l,leaf,capacity,true))
    if(e.i.length){
      const mesh=instances(e,glow,capacity)
      list.push(mesh);lit.push(mesh)
    }
  }
  return {groups,lit}
}
