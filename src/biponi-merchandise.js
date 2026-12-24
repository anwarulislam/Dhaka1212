import * as T from 'three'
import {speckle,text} from './shop-interior-kit.js'

const pi=Math.PI
const bengali='"Noto Sans Bengali"'
const spices=['তেঁতুল','জিরা','মরিচ','ধনিয়া','চাট মসলা','লবণ']
const titles=['বৃষ্টি','রূপকথা','ঢাকার পথ','পদ্মা','নকশা','শিউলি','শীতের দিন','স্মৃতির খাতা','নদীর বাঁক','শহর','কবিতা','অক্ষর','শরৎ']
const paper='#ffe4af',brass='#edbb6e'

// A pleated sheet with displacement in metres. The hem and the shadows stay
// attached to the folds even when the player walks right up to the rack.
function hanging(k,x,y,z,w,h,map,folds,depth) {
  const cloth=k.panel(x,y,z,w,h,map)
  const geometry=k.own(new T.PlaneGeometry(1,1,folds*7,14))
  const a=geometry.attributes.position
  for(let i=0;i<a.count;i++){
    const u=a.getX(i),v=a.getY(i)
    const f=(u*2*folds+.19*Math.sin(9*u+2*v))*pi
    const fall=.5-v
    a.setXYZ(i,u+.006*Math.cos(9*v+12*u)*fall,v+fall*.005*Math.sin(f),
      depth*(.7+.29*fall)*(.73*Math.sin(f)+.27*Math.sin(2*f+.8)))
  }
  geometry.computeVertexNormals()
  cloth.geometry=geometry
  cloth.material.alphaTest=.41
  cloth.material.side=T.DoubleSide
  cloth.material.roughness=.94
}

function flower(c,x,y,r,color){
  c.save();c.translate(x,y)
  c.fillStyle=color
  for(let i=0;i<8;i++){
    c.rotate(pi/4)
    c.beginPath();c.moveTo(0,0);c.lineTo(-r*.23,-r*.53)
    c.lineTo(0,-r);c.lineTo(r*.23,-r*.53);c.closePath();c.fill()
  }
  c.restore()
}

export function panjabi(k,x,z,color,style){
  const cloth=k.texture(384,576,(c,w,h)=>{
    c.beginPath()
    c.moveTo(166,3);c.lineTo(218,3);c.lineTo(221,22)
    c.quadraticCurveTo(265,29,309,60);c.lineTo(382,366);c.lineTo(325,381)
    c.lineTo(290,205);c.lineTo(313,564);c.quadraticCurveTo(214,579,71,567)
    c.lineTo(94,205);c.lineTo(59,381);c.lineTo(2,366);c.lineTo(75,60)
    c.quadraticCurveTo(126,24,163,22);c.closePath()
    c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fill();c.clip()
    c.strokeStyle='#1c142445';c.lineWidth=4
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(192+115*s,54)
      c.quadraticCurveTo(192+80*s,131,192+98*s,207);c.stroke()
      c.save();c.translate(192+153*s,350);c.rotate(-.225*s)
      for(let i=0;i<4;i++){
        c.fillStyle=brass;c.fillRect(-40,i*7,80,i%2?2:4)
      }
      c.restore()
    }
    const thread=style%2===0?'#ffd78cbb':'#fff5d892'
    for(let j=0;j<11;j++)for(let i=0;i<6;i++){
      const x=87+i*43+(j%2)*22,y=j*44+64
      if(y<206&&Math.abs(x-192)<35)continue
      if(style%3===0){
        c.strokeStyle=thread;c.lineWidth=2;c.beginPath()
        c.moveTo(x,y-14);c.lineTo(x+13,y);c.lineTo(x,y+14);c.lineTo(x-13,y);c.closePath();c.stroke()
      }
      flower(c,x,y,style%3===1?11:7,thread)
    }
    c.fillStyle=brass;c.fillRect(152,0,80,21)
    c.fillStyle='#201831';c.beginPath();c.ellipse(192,4,22,8,0,0,2*pi);c.fill()
    c.fillStyle='#32130770';c.fillRect(167,19,50,175)
    c.fillStyle=brass
    for(const d of [-24,-17,14,21])c.fillRect(192+d,18,3,174)
    for(let i=0;i<6;i++){
      c.beginPath();c.arc(192,i*27+41,5,0,2*pi);c.fill()
    }
    for(let i=0;i<5;i++)c.fillRect(0,526+i*8,w,i===2?5:2)
    for(let j=0;j<h;j+=3){c.fillStyle='#fff3cf14';c.fillRect(0,j,w,1)}
    speckle(c,w,h,10000)
  })
  hanging(k,x,1.566,z,.711,1.059,cloth,5,.017)
}

export function velvet(k) {
  const material=k.texture(1024,384,(c,w,h)=>{
    const light=c.createLinearGradient(0,0,0,h)
    light.addColorStop(0,'#430e1d');light.addColorStop(.3,'#b61e33')
    light.addColorStop(.85,'#7b111e');light.addColorStop(1,'#350c1c')
    c.fillStyle=light;c.fillRect(0,0,w,h)
    for(let x=15;x<w;x+=32)for(let y=20;y<h;y+=42)flower(c,x,y,9,'#eb78851d')
    for(let i=0;i<3;i++){c.fillStyle='#de986c';c.fillRect(0,352+i*7,w,2)}
    speckle(c,w,h,24000)
  })
  hanging(k,0,1.559,-1.804,5.9,1.67,material,32,.05)
}

// Single transparent atlas aligned to the changing height of each spine.
// All the paper blocks retain their individual depth along the shelves.
export function spinePrint(k,books){
  const w=2048,h=576,s=w/5.8
  const atlas=k.texture(w,h,c=>{
    for(const [i,[x,y,bw,bh]] of books.entries()){
      const width=bw*s,top=h-(y+bh-.66)*s
      c.save();c.translate((x+2.9)*s,top)
      const tint=i%2?paper:brass
      c.fillStyle=tint;c.fillRect(-width*.45,4,width*.9,1.5)
      c.fillRect(-width*.45,9,width*.9,1.5)
      flower(c,0,bh*s-8,4,tint)
      c.translate(0,bh*s*.5);c.rotate(pi*.5)
      text(c,titles[(i*7)%titles.length],0,0,Math.min(width*.81,22),tint,bh*s-28,bengali)
      c.restore()
    }
  })
  k.panel(0,.66+h/(2*s),-1.946,5.8,h/s,atlas).material.alphaTest=.2
}

export function jarLabels(k){
  const labels=k.texture(2048,352,(c,w,h)=>{
    const pitch=w/19
    for(let i=0;i<19;i++)for(let j=0;j<2;j++){
      const x=pitch*(i+.5),y=264-j*175
      c.fillStyle='#e6bb69';c.fillRect(x-31,y-20,62,40)
      c.fillStyle='#53301b';c.fillRect(x-30,y-17,60,34)
      text(c,spices[(i+j)%spices.length],x,y+1,21,paper,55,bengali)
    }
  })
  k.panel(-.02,1.522,-2.009,5.586,.952,labels).material.alphaTest=.3
}

export function deviceScreen(k){
  return k.texture(144,272,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,'#00bda6');grad.addColorStop(.68,'#1a4459');grad.addColorStop(1,'#081225')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    text(c,'১২:১২',w/2,60,36,'white',125,bengali)
    text(c,'ঢাকা',w/2,93,23,paper,97,bengali)
    for(let i=0;i<12;i++){
      const x=13+i%4*32,y=137+Math.floor(i/4)*35
      c.fillStyle=['#e05331','#3296ce','#c9d9bf','#47c77a','#db9c4d'][i%5]
      c.beginPath();c.roundRect(x,y,23,23,5);c.fill()
      c.fillStyle='#fffef7ce';c.fillRect(x+6,y+6,11,11)
    }
    c.fillStyle='#fff9ef';c.fillRect(51,258,42,3)
  })
}

export function shopFront(k,style){
  const services={
    phone:['মোবাইল সার্ভিসিং','স্ক্রিন   •   ব্যাটারি   •   চার্জার','#143c52'],
    salon:['চুল কাটা  ৳৬০','শাপলা সেলুন   •   ০১','#322823'],
    books:['নতুন বই এসেছে','গল্প   •   কবিতা   •   ভ্রমণ','#562916'],
    fabric:['জামদানি','দেশি তাঁত','#661930']
  }[style]
  if(!services)return
  const map=k.texture(768,224,(c,w,h)=>{
    const [line,subtitle,bg]=services
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.strokeStyle=brass;c.lineWidth=5;c.strokeRect(7,7,w-14,h-14)
    text(c,line,w*.5,84,88,paper,680,bengali)
    text(c,subtitle,w*.5,168,39,brass,641,bengali)
    speckle(c,w,h,3000)
  })
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      k.box(s*(1.64+i*.15),.5,.336,.072,.592,.038,0x542914,k.wood)
      k.box(s*(1.644+i*.15),.5,.356,.017,.592,.008,0xda934c,k.metal)
    }
    if(style==='fabric')k.panel(s*1.54,.5,.391,1.178,.421,map)
  }
  if(style!=='fabric')k.panel(0,.5,.341,2.079,.607,map)
}
