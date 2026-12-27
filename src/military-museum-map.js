// The board at the way in: a plan of the grounds, drawn from the same numbers
// as the grounds themselves. North and the avenue are at the top.
import * as T from 'three'
import {land,face,front2,recess,bodyLine,bowl,bastion,upper,pond,plaza,lawn,strip,service,lake,promenade,ring,ramp,around,relics,soldiers,mural,ships,trench,bridge,board,entrance,arc} from './military-museum-plan.js'
import {digits} from './novotheatre-plan.js'

const {PI,cos,sin}=Math
const bangla='"Noto Sans Bengali Variable","Noto Sans Bengali","Anek Bangla",sans-serif',latin='"DM Sans Variable","DM Sans",sans-serif'
export const legend=[
  [28.1,63.6,'প্রবেশপথ','Way in'],[-19,37.6,'ধাতুর সৈনিক, ম্যুরাল','Metal soldiers, mural'],[58,31,'পানির চত্বর','Pond'],[bowl.u,bowl.v,'কাচের গম্বুজ','Glass dome'],
  [-14,14,'ঢালু পথ','Ramp'],[-86.4,-28,'ট্যাংক, কামান, বিমান','Tanks, guns, jets'],[-50,-26,'জাহাজের মডেল','Model ships'],[24,-24,'গ্যালারি (খেলায় বন্ধ)','Galleries (closed in the game)']]
let shared
export function siteMap(){
  if(shared)return shared
  const paper=document.createElement('canvas'),W=1250,H=810;paper.width=W;paper.height=H
  const c=paper.getContext('2d'),k=4.2,X=u=>34+(land.u+land.w/2-u)*k,Y=v=>112+(land.v+land.d/2-v)*k
  const line=list=>{c.beginPath();list.forEach(([u,v],i)=>i?c.lineTo(X(u),Y(v)):c.moveTo(X(u),Y(v)))}
  const fill=(list,col)=>{line(list);c.closePath();c.fillStyle=col;c.fill()},rect=(a,b,p,q)=>[[a,b],[p,b],[p,q],[a,q]]
  const arcs=(r0,r1,a,b,n=40)=>[...Array.from({length:n+1},(_,i)=>around(r0,a+(b-a)*i/n)),...Array.from({length:n+1},(_,i)=>around(r1,b-(b-a)*i/n))]
  c.fillStyle='#f1eee4';c.fillRect(0,0,W,H);c.fillStyle='#24433a';c.fillRect(0,0,W,88)
  c.textBaseline='middle';c.fillStyle='#fff';c.textAlign='left';c.font='700 44px '+bangla;c.fillText('বাংলাদেশ সামরিক জাদুঘর',34,37);c.font='500 23px '+latin;c.globalAlpha=.85;c.fillText('Bangladesh Military Museum',36,70);c.globalAlpha=1
  c.textAlign='right';c.font='700 38px '+bangla;c.fillText('সাইট ম্যাপ',W-34,37);c.font='500 23px '+latin;c.globalAlpha=.85;c.fillText('Site map',W-34,70);c.globalAlpha=1
  c.save();c.beginPath();c.rect(X(land.u+land.w/2),Y(land.v+land.d/2),land.w*k,land.d*k);c.clip()
  fill(rect(-95,-72,91,75.1),'#c5d3a4');fill(rect(-95,75.1,91,68),'#d9d5c9');for(const [a,b] of trench.parts)fill(rect(a,trench.in,b,trench.out),'#8fa56f')
  fill(strip,'#b2c987');fill(service,'#ddd8cc');fill(plaza,'#e8e3d6');fill(rect(bridge.from,57,bridge.to,75.1),'#e8e3d6');fill(lawn,'#9cc168')
  fill(pond.ring,'#5fb3a6');fill(arcs(0,lake.r,0,2*PI),'#6fbf84');fill(arcs(promenade.from,promenade.to,ring.start,ring.end+promenade.past),'#d9b9a4');fill(arcs(ring.from,ring.to,ring.start,ring.end),'#8fb562');fill(arcs(ramp.from-1.4,ramp.to,ramp.start,ramp.landing),'#c28a72')
  // The house: its long wall, the back, the box over the lake and the dome.
  const front=Array.from({length:25},(_,i)=>{const t=front2.to+(arc.to-front2.to)*i/24;return face(t,t<front2.from?front2.out:0)})
  fill([...front,[86,-34],...[...bodyLine].reverse(),[-32.5,-36.4],[-45.6,-24.6]],'#8b8a83');for(const {ring:r} of upper)fill(r,'#7d7c76');fill(bastion.ring,'#8b8a83')
  fill(Array.from({length:32},(_,i)=>[bowl.u+bowl.r*cos(i/32*2*PI),bowl.v+bowl.r*sin(i/32*2*PI)]),'#a9c7cb')
  c.fillStyle='#4a5a3c';for(const {a,r} of relics){const [u,v]=around(r,a);c.save();c.translate(X(u),Y(v));c.rotate(a);c.fillRect(-5,-11,10,22);c.restore()}
  c.fillStyle='#8a94a0';for(const {u,v,yaw,kind} of ships){c.save();c.translate(X(u),Y(v));c.rotate(yaw);c.beginPath();c.ellipse(0,0,7,kind==='frigate'?56:kind==='launch'?18:36,0,0,2*PI);c.fill();c.restore()}
  c.fillStyle='#6b5427';for(const [,u,v] of soldiers){c.beginPath();c.arc(X(u),Y(v),4.4,0,2*PI);c.fill()}
  c.fillStyle='#1b1d1f';c.save();c.translate(X(mural.u),Y(mural.v));c.rotate(mural.yaw);c.fillRect(-10,-3,20,6);c.restore()
  {const [u,v]=face(entrance.t,-recess+1);c.fillStyle='#f6d77a';c.beginPath();c.arc(X(u),Y(v),7,0,2*PI);c.fill()}
  c.restore()
  c.fillStyle='#5c5a52';c.textAlign='center';c.font='600 22px '+bangla;c.fillText('বিজয় সরণি  ·  Bijoy Sarani',X(land.u),Y(71.4))
  for(const [i,[u,v]] of legend.entries()){c.fillStyle='#24433a';c.beginPath();c.arc(X(u),Y(v),16,0,2*PI);c.fill();c.fillStyle='#fff';c.font='700 23px '+bangla;c.fillText(digits(i+1),X(u),Y(v)+1)}
  c.fillStyle='#c8322c';c.beginPath();c.moveTo(X(board.u),Y(board.v)+2);c.arc(X(board.u),Y(board.v)-15,10,PI*.86,PI*2.14);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X(board.u),Y(board.v)-15,4,0,2*PI);c.fill()
  const x=X(land.u-land.w/2)+30
  for(const [i,[,,bn,en]] of legend.entries()){
    const y=140+i*70;c.fillStyle='#24433a';c.beginPath();c.arc(x+16,y,16,0,2*PI);c.fill();c.fillStyle='#fff';c.textAlign='center';c.font='700 23px '+bangla;c.fillText(digits(i+1),x+16,y+1)
    c.fillStyle='#22302b';c.textAlign='left';c.font='600 28px '+bangla;c.fillText(bn,x+44,y-10,W-x-70);c.font='500 20px '+latin;c.fillStyle='#5a645f';c.fillText(en,x+45,y+18,W-x-70)
  }
  c.fillStyle='#c8322c';c.beginPath();c.arc(x+16,716,9,0,2*PI);c.fill();c.fillStyle='#22302b';c.font='600 26px '+bangla;c.fillText('আপনি এখানে',x+44,707);c.font='500 20px '+latin;c.fillStyle='#5a645f';c.fillText('You are here',x+45,733)
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return shared={paper,map}
}
