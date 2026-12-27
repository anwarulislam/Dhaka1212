// The boards of the museum and the short words on its walls. All boards share
// one drawing that is good enough from a distance. The few next to the player
// get a sharp one of their own.
import * as T from 'three'
import {panels,panelById,about,rooms as names,labels} from './july-text.js'
import {boards,boardSize,rooms,roomById,screens,fields,props,levels,porch,poleSign} from './july-map.js'
import {inner,isLight} from './july-house.js'

const letters='"DM Sans Variable","Noto Sans Bengali",sans-serif'
const accents={event:'#2f4a57',found:'#8a3b26',today:'#3d6a55',ours:'#7f651f'}
const css=n=>'#'+n.toString(16).padStart(6,'0')
const {PI,sin,cos,min,max,ceil}=Math

function wrap(c,text,width){
  const lines=[];let line=''
  for(const word of text.split(' ')){
    const next=line?line+' '+word:word
    if(line&&c.measureText(next).width>width){lines.push(line);line=word}else line=next
  }
  lines.push(line)
  return lines
}
// Draws one board into the rectangle (x,y,w,h).
export function paint(c,x,y,w,h,p){
  const k=w/1024,H=h/k,accent=accents[p.about],margin=70,wide=1024-margin*2
  c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.rect(0,0,1024,H);c.clip()
  c.fillStyle='#f0eadd';c.fillRect(0,0,1024,H);c.fillStyle=accent;c.fillRect(0,0,1024,18)
  c.textBaseline='alphabetic';c.textAlign='left'
  const font=(weight,size)=>{c.font=weight+' '+size+'px '+letters}
  const source='সূত্র · Source: '+p.source
  // Smaller letters until everything fits.
  for(let f=1.3;f>.6;f-=.05){
    const jobs=[];let at=66
    const lay=(text,weight,size,step,col,gap=0)=>{font(weight,size*f);for(const l of wrap(c,text,wide)){at+=step*f;jobs.push([l,weight,size*f,at,col])}at+=gap*f}
    at+=52
    lay(p.title[0],800,68,80,'#1d2325',2);lay(p.title[1],600,38,48,'#4d5353',20)
    lay(p.date[0]+'  ·  '+p.date[1],700,30,42,accent,0);lay(p.place[0]+'  ·  '+p.place[1],500,26,38,'#5b605d',26)
    const rule=at
    at+=8;lay(p.text[0],500,37,60,'#1f2526',22);lay(p.text[1],450,29,43,'#41494a',0)
    font(400,20);const foot=wrap(c,source,wide)
    if(at>H-70-foot.length*28&&f>.65)continue
    font(650,24);const chip=about[p.about][0]+'  ·  '+about[p.about][1],cw=c.measureText(chip).width+36
    c.fillStyle=accent;c.beginPath();c.roundRect?.(margin,62,cw,46,6);c.fill();c.fillStyle='#fff';c.fillText(chip,margin+18,94)
    for(const [text,weight,size,line,col] of jobs){font(weight,size);c.fillStyle=col;c.fillText(text,margin,line)}
    c.fillStyle='#b9b2a2';c.fillRect(margin,rule-14,wide,2);c.fillRect(margin,H-52-foot.length*28,90,3)
    font(400,20);c.fillStyle='#6a6c64';for(const [i,l] of foot.entries())c.fillText(l,margin,H-40-(foot.length-1-i)*28)
    break
  }
  c.restore()
}

// ----- places -----
// Corners of a flat sign, w by h, whose foot stands at (u,y,v).
function face(list,u,y,v,yaw,w,h,out,[a,b,p,q]){
  const nx=-sin(yaw),nz=-cos(yaw),rx=nz*w/2,rz=-nx*w/2,x=u+nx*out,z=v+nz*out
  list.push([[x-rx,y,z-rz,a,q],[x+rx,y,z+rz,p,q],[x+rx,y+h,z+rz,p,b],[x-rx,y+h,z-rz,a,b]])
}
function sheet(list,map,options){
  const place=[],uv=[],index=[]
  for(const [i,corners] of list.entries()){for(const [x,y,z,s,t] of corners){place.push(x,y,z);uv.push(s,1-t)}const k=i*4;index.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
  return new T.Mesh(g,new T.MeshBasicMaterial({map,toneMapped:false,...options}))
}
const picture=(canvas,levels=8)=>{const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=levels;return t}
const paper=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}

// ----- short words on walls, tables and the entrance -----
export function signs(){
  const list=[],add=(id,w,h,u,y,v,yaw,draw,out=.02)=>list.push({id,w,h,u,y,v,yaw,draw,out})
  const two=([bn,en],col='#26292a',size=.58,align='left')=>(c,w,h)=>{
    c.fillStyle=col;c.textAlign=align;const x=align==='center'?w/2:4
    c.font='800 '+h*size*.86+'px '+letters;c.textBaseline='alphabetic';c.fillText(bn,x,h*size*.84,w-8);c.globalAlpha=.88
    c.font='600 '+h*size*.46+'px '+letters;c.fillText(en,x,h*size*.84+h*size*.66,w-8);c.globalAlpha=1
  }
  const wall=(id,room,side,at,y,w,h,draw)=>{
    const r=roomById[room],f=inner(r,side),[u,,v]=f.p(f.s(at),0),yaw=Math.atan2(-f.n[0],-f.n[1]);add(id,w,h,u,levels[r.f]+y,v,yaw,draw)
  }
  const pale='#f0e8d8',ink=room=>isLight(roomById[room])?'#26292a':pale
  const title=(room,side,at,y=2.35)=>wall(room,room,side,at,y,4,1.08,two(names[room],ink(room)))
  wall('name','hall','s',-1.2,2.5,8.2,1.4,two(labels.name))
  title('call','s',-27.4,2.6);title('office','n',-30.6,2.55);wall('theatre','atrium','e',8.3,3.05,3.6,.94,two(names.theatre,pale,.58,'center'))
  title('first','s',-13.9,2.1);title('second','e',-9.4);title('dark','e',-14.6);title('corridor','s',38.6,2.3);title('august','s',11);title('counted','n',-37.4,2.3);title('after','e',4.4)
  wall('chalk','first','e',-8.1,1.5,3.1,1,(c,W,H)=>{
    c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#e9ecdf'
    c.font='700 '+H*.27+'px '+letters;c.fillText(labels.chalk[0],W/2,H*.32);c.font='700 '+H*.23+'px '+letters;c.fillText(labels.chalk[1],W/2,H*.63)
    c.globalAlpha=.85;c.font='500 '+H*.13+'px '+letters;c.fillText(labels.chalk[2],W/2,H*.86);c.globalAlpha=1
  })
  // Titles on the walls that stand free in a room.
  const free=(room,i,sideways,words=names[room],id=room,w=4.4,h=1.24)=>{
    const s=screens[i],y=levels[s.f]+1.55,long=s.w>s.d,yaw=long?(sideways>0?PI:0):(sideways>0?-PI/2:PI/2)
    add(id,w,h,s.u+(long?0:sideways*s.w/2),y,s.v+(long?sideways*s.d/2:0),yaw,two(words,room==='memory'?pale:'#26292a'),.015)
  }
  free('east',0,-1);free('third',1,-1);free('third',2,-1,labels.third,'aug3',5.2,1.5);free('fourth',2,1,labels.fourth,'aug4',5.2,1.5);free('fifth',3,-1);free('memory',4,1)
  wall('up','stairs','n',-20.8,2.6,3.6,.86,two(labels.up));wall('way','after','e',.5,2.3,2,.62,two(labels.out));wall('door','atrium','s',-7.2,2.3,1.9,.6,two(labels.out,pale))
  // The quotas: what the colours of the cubes stand for.
  for(const [k,w] of [['before',5.4],['now',5.4]]){
    const p=props[k]
    wall(k,'east','s',p.u,1.75,w,1.5,(c,W,H)=>{
      two(labels[k],'#26292a',.34)(c,W,H)
      labels.groups.forEach(([bn,en,col],i)=>{
        const share=labels.shares[k][i],x=(i%3)*W/3+4,y=H*(i<3?.6:.82);if(!share)return
        c.fillStyle=css(col);c.fillRect(x,y,H*.13,H*.13);c.strokeStyle='#0003';c.strokeRect(x,y,H*.13,H*.13);c.fillStyle='#26292a';c.textAlign='left';c.textBaseline='alphabetic'
        c.font='700 '+H*.092+'px '+letters;c.fillText(bn+' '+share[0],x+H*.17,y+H*.066,W/3-H*.2);c.font='500 '+H*.07+'px '+letters;c.globalAlpha=.8;c.fillText(en+' '+share[1],x+H*.17,y+H*.142,W/3-H*.2);c.globalAlpha=1
      })
    })
  }
  for(const t of fields){
    const yaw={n:0,s:PI,w:PI/2}[t.face],o={n:[0,-t.d/2],s:[0,t.d/2],w:[-t.w/2,0]}[t.face],w=min(2.5,(t.face==='w'?t.d:t.w)-.1),wide=t.all>t.lit
    add('field-'+t.id,w,.44,t.u+o[0],levels[t.f]+.09,t.v+o[1],yaw,(c,W,H)=>{
      const [bn,en]=labels.counts[t.id],small=wide?labels.range:labels.light
      c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#ffe2ae';c.font='800 '+H*.3+'px '+letters;c.fillText(bn+'  ·  '+en,6,H*.34,W-12)
      c.fillStyle='#d8d4c8';c.font='600 '+H*.18+'px '+letters
      c.fillText(labels.light[0]+(wide?'। '+small[0]:''),6,H*.62,W-12);c.fillText(labels.light[1]+(wide?'. '+small[1]:''),6,H*.86,W-12)
    },.008)
  }
  // The days of that July, seen on the way up. The light ones have a board.
  const marked=new Set([7,8,10,14,15,16,17,18,19,20,21,23,30,34,35,36]),digits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
  for(const half of [0,1])wall('days'+half,'landing','s',half?-27.2:-20.9,1.5,6.2,1.5,(c,W,H)=>{
    if(!half)two(labels.days,'#26292a',.33)(c,W,H)
    for(let i=0;i<18;i++){
      const day=half*18+i+1,x=i*W/18+3,w=W/18-6,late=day>31,on=marked.has(day)
      c.fillStyle=on?(late?'#8f2a22':'#2f4a57'):'#c4bdae';c.fillRect(x,H*.56,w,H*.4);c.fillStyle=on?'#fff':'#5b5a54';c.textAlign='center';c.textBaseline='alphabetic'
      const n=late?day-31:day;c.font='800 '+H*.15+'px '+letters;c.fillText(digits(n),x+w/2,H*.72);c.font='600 '+H*.085+'px '+letters;c.fillText(n,x+w/2,H*.81)
      if(n===1||i===0){const m=late?labels.august:labels.july;c.font='600 '+H*.062+'px '+letters;c.fillText(m[0],x+w/2,H*.9,w-2)}
    }
  })
  wall('steps','office','n',-33.4,1.15,10.6,1.15,(c,W,H)=>{
    const n=labels.steps.length
    c.fillStyle='#8f897b';c.fillRect(0,H*.2,W,H*.02)
    labels.steps.forEach(([a,b,bn,en],i)=>{
      const x=i*W/n+6,w=W/n-14;c.fillStyle=i===1?'#8a3b26':i===5?'#3d6a55':'#26292a';c.beginPath();c.arc(x+H*.07,H*.21,H*.07,0,7);c.fill()
      c.textAlign='left';c.textBaseline='alphabetic';c.font='800 '+H*.17+'px '+letters;c.fillText(a,x,H*.49,w);c.font='700 '+H*.1+'px '+letters;c.fillText(b,x,H*.62,w)
      c.fillStyle='#4a4e4d';c.font='600 '+H*.12+'px '+letters;c.fillText(bn,x,H*.79,w);c.font='500 '+H*.1+'px '+letters;c.fillText(en,x,H*.93,w)
    })
  })
  add('poles',1.6,.54,poleSign.u,.73,poleSign.v,poleSign.yaw,(c,W,H)=>{
    const [a,b,d,e]=labels.poles;c.fillStyle='#23292c';c.fillRect(0,0,W,H);c.textAlign='left';c.textBaseline='alphabetic'
    for(const [t,weight,size,y,col] of [[a,800,.24,.27,'#f3ecdc'],[b,700,.16,.46,'#f3ecdc'],[d,500,.115,.68,'#c9c6bb'],[e,500,.105,.86,'#c9c6bb']]){c.fillStyle=col;c.font=weight+' '+H*size+'px '+letters;c.fillText(t,H*.1,H*y,W-H*.2)}
  },.006);list.at(-1).open=true
  // The name over the entrance, between the beam and the top of the porch.
  add('porch',7.4,.9,(porch.box[0]+porch.box[2])/2,porch.h+.06,porch.box[1],0,(c,W,H)=>{
    c.fillStyle='#6b3d2f';c.fillRect(0,0,W,H);c.fillStyle='#f3ecdc';c.textAlign='center';c.textBaseline='alphabetic'
    c.font='800 '+H*.46+'px '+letters;c.fillText(labels.name[0],W/2,H*.5,W-20);c.font='700 '+H*.25+'px '+letters;c.fillText(labels.name[1],W/2,H*.86,W-20)
  },.012);list.at(-1).open=true
  const s=screens[1];add('curfew',4,.62,s.u+s.w/2,levels[1]+.42,s.v,-PI/2,two(labels.curfew,'#26292a',.6,'center'),.015)
  return list
}
// Shelves of signs in a square picture.
export function pack(list,size,scale){
  const sorted=[...list].sort((a,b)=>b.h-a.h);let x=4,y=4,row=0
  for(const s of sorted){
    const w=ceil(s.w*scale),h=ceil(s.h*scale)
    if(x+w+4>size){x=4;y+=row+6;row=0}
    if(y+h+4>size)return null
    s.at=[x,y,w,h];x+=w+6;row=max(row,h)
  }
  return list
}

// Coasts of the globe in the hall, drawn by hand in degrees. Rough on purpose.
const coasts=[
  [-17,15,-16,21,-10,29,-6,35,10,37,11,33,20,31,25,32,33,31,35,28,37,21,43,12,51,12,48,5,41,-2,39,-7,40,-15,35,-20,35,-24,32,-29,27,-34,18,-34,15,-27,12,-18,13,-10,9,-1,9,4,4,6,-4,5,-8,4,-13,9],
  [-9,37,-9,43,-1,44,-4,48,2,51,8,54,11,54,10,57,6,58,5,62,14,68,25,71,41,67,44,68,60,69,70,73,80,73,104,78,113,74,140,73,160,70,180,69,178,65,163,60,162,56,156,51,155,59,142,59,135,55,141,52,140,48,130,43,127,39,129,36,126,34,125,39,121,40,118,39,122,37,120,34,122,30,118,24,110,21,106,19,109,13,105,9,100,13,103,1,99,8,98,16,94,17,91,22,87,21,80,15,80,10,77,8,73,17,72,21,67,24,61,25,57,27,50,30,48,30,51,25,56,26,59,22,52,16,43,13,39,21,35,28,34,31,36,36,30,36,27,37,26,40,23,38,22,36,19,42,13,45,18,40,16,38,12,42,8,44,3,43,0,39,-2,37,-6,36],
  [-5,50,1,51,0,53,-2,56,-4,58,-6,56,-3,54,-5,52],[131,32,135,34,140,35,142,39,145,43,141,45,140,41,136,37,131,34],[44,-25,47,-25,50,-15,49,-12,44,-17],[80,6,82,7,80,10],
  [95,5,104,-2,106,-6,100,-1],[106,-6,114,-7,114,-8,106,-7],[109,1,117,6,118,1,115,-4,110,-3],[131,-1,141,-3,148,-10,138,-8],[120,18,122,18,126,7,122,7],[167,-46,174,-41,178,-38,174,-35,173,-41],
  [114,-22,122,-18,130,-12,136,-12,136,-15,141,-17,142,-11,146,-19,153,-26,153,-31,150,-37,144,-38,138,-35,131,-31,124,-33,115,-34,114,-28],
  [-168,66,-165,61,-158,58,-152,60,-145,60,-135,58,-125,49,-124,40,-117,33,-110,23,-105,20,-95,16,-88,13,-83,9,-78,8,-83,10,-83,15,-88,16,-87,21,-91,19,-97,21,-97,27,-90,29,-83,29,-81,25,-80,31,-75,36,-70,42,-65,44,-60,46,-66,50,-56,52,-62,58,-70,61,-78,62,-79,55,-85,55,-94,59,-88,64,-95,68,-115,68,-130,70,-156,71],
  [-45,60,-40,65,-22,70,-20,76,-30,83,-55,82,-68,77,-55,70,-52,65],[-78,8,-72,12,-62,10,-51,4,-50,0,-35,-6,-39,-14,-41,-22,-48,-26,-54,-34,-58,-38,-65,-42,-68,-52,-74,-52,-73,-40,-71,-30,-70,-18,-76,-14,-81,-5,-80,2],
  [-180,-72,-120,-73,-60,-66,0,-70,60,-67,120,-67,180,-72,180,-90,-180,-90]]
function globe(){
  const map=paper(1024,512),c=map.getContext('2d')
  c.fillStyle='#3e5f6d';c.fillRect(0,0,1024,512);c.strokeStyle='#ffffff2e';c.lineWidth=1
  for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*42.67,0);c.lineTo(i*42.67,512);c.stroke()}
  for(let i=1;i<12;i++){c.beginPath();c.moveTo(0,i*42.67);c.lineTo(1024,i*42.67);c.stroke()}
  c.lineJoin='round'
  for(const l of coasts){
    c.beginPath();for(let i=0;i<l.length;i+=2)c.lineTo((l[i]+180)/360*1024,(90-l[i+1])/180*512);c.closePath()
    c.fillStyle='#f6d9a0';c.fill();c.strokeStyle='#f6d9a0';c.lineWidth=5;c.stroke()
  }
  const t=picture(map),p=props.globe,mesh=new T.Mesh(new T.SphereGeometry(p.r,44,26),new T.MeshBasicMaterial({map:t,toneMapped:false}))
  mesh.position.set(p.u,.6+p.r,p.v);mesh.rotation.set(.12,-1.5,.38);mesh.name='Globe'
  return mesh
}

export function createPanels(g){
  const node=new T.Group(),indoors=new T.Group();node.name='July boards'
  const W=160,H=Math.round(W*boardSize.h/boardSize.w),across=6,down=6
  let atlas,words,inside,outside,garden,ball,pool=[],size='',wait=0,ready=false,lit=-1
  const dir=b=>[-sin(b.yaw),-cos(b.yaw)]
  // One generator for both drawings, a few boards per step.
  function* build(){
    const low=g.settings.quality==='Performance',k=low?1:1.5,w=Math.round(W*k),h=Math.round(H*k)
    const a=paper(w*across,h*down),c=a.getContext('2d'),near=[],far=[]
    c.fillStyle='#f0eadd';c.fillRect(0,0,a.width,a.height)
    for(const [i,b] of boards.entries()){
      const x=i%across,y=Math.floor(i/across);paint(c,x*w,y*h,w,h,panelById[b.id])
      face(b.room?near:far,b.u,b.y+boardSize.low,b.v,b.yaw,boardSize.w,boardSize.h,0,[(x+.01)/across,(y+.01)/down,(x+.99)/across,(y+.99)/down])
      if(i%4===3)yield true
    }
    atlas=picture(a);yield true
    const list=signs();let edge=low?1536:2048,scale=low?120:196
    while(!pack(list,edge,scale))scale*=.94
    const p=paper(edge,edge),d=p.getContext('2d'),flat=[],air=[]
    for(const [i,s] of list.entries()){
      const [x,y,w,h]=s.at;d.save();d.translate(x,y);d.beginPath();d.rect(0,0,w,h);d.clip();s.draw(d,w,h);d.restore()
      face(s.open?air:flat,s.u,s.y,s.v,s.yaw,s.w,s.h,s.out,[x/edge,y/edge,(x+w)/edge,(y+h)/edge]);if(i%7===6)yield true
    }
    words=picture(p);garden=sheet(air,words,{})
    inside=sheet(near,atlas,{});outside=sheet(far,atlas,{});const text=sheet(flat,words,{transparent:true,depthWrite:false});text.renderOrder=2
    ball=globe();indoors.add(inside,text,ball);node.add(outside,garden,indoors);ready=true;lit=-1
  }
  function sharp(){
    for(const p of pool){p.mesh.geometry.dispose();p.mesh.material.dispose();p.map.dispose();p.mesh.removeFromParent()}
    const low=size==='Performance'
    pool=Array.from({length:low?2:4},()=>{
      const c=paper(low?768:1024,Math.round((low?768:1024)*boardSize.h/boardSize.w)),map=picture(c)
      const mesh=new T.Mesh(new T.PlaneGeometry(boardSize.w,boardSize.h),new T.MeshBasicMaterial({map,toneMapped:false}));mesh.visible=false;node.add(mesh)
      return {c,map,mesh,id:null}
    })
  }
  return {node,build,
    get ready(){return ready},
    // (u,v,y) is the player in the frame of the museum.
    update(dt,u,v,y){
      if(!ready)return
      if(size!==g.settings.quality){size=g.settings.quality;sharp()}
      // Lamps indoors, daylight in the garden.
      const power=g.blackout||g.clock?.blackout?.34:.96,dark=g.clock?.dark??0,level=power+dark*2
      if(level!==lit){lit=level;const day=max(.2,.95-.68*dark);inside.material.color.setScalar(power);for(const m of [indoors.children[1],ball])m.material.color.setScalar(power);for(const m of [outside,garden])m.material.color.setScalar(day);for(const p of pool)if(p.id)p.mesh.material.color.setScalar(p.room?power:day)}
      if((wait-=dt)>0)return
      wait=.12
      const seen=boards.map(b=>{const d=dir(b),x=u-b.u,z=v-b.v,far=Math.hypot(x,z);return [b,x*d[0]+z*d[1]>.05&&Math.abs(y-b.y)<2?far:99]}).filter(([,d])=>d<12).sort((a,b)=>a[1]-b[1]).slice(0,pool.length).map(([b])=>b)
      const next=seen.find(b=>!pool.some(p=>p.id===b.id));if(!next)return
      const p=pool.find(p=>!seen.some(b=>b.id===p.id));if(!p)return
      paint(p.c.getContext('2d'),0,0,p.c.width,p.c.height,panelById[next.id]);p.map.needsUpdate=true;p.id=next.id;p.room=next.room
      const d=dir(next);p.mesh.position.set(next.u+d[0]*.006,next.y+boardSize.low+boardSize.h/2,next.v+d[1]*.006);p.mesh.rotation.y=next.yaw+PI;p.mesh.visible=true
      p.mesh.material.color.setScalar(next.room?power:max(.2,.95-.68*dark))
    },
    // The rooms and their signs are only drawn near the house.
    rooms(on){indoors.visible=on;for(const p of pool)if(p.room)p.mesh.visible=on&&!!p.id},
    get sharp(){return pool.filter(p=>p.id).map(p=>p.id)},
    dispose(){
      node.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});for(const p of pool)p.map.dispose()
      atlas?.dispose();words?.dispose();ball?.material.map.dispose();node.removeFromParent();pool=[];size='';ready=false
    }}
}
export {panels,rooms}
