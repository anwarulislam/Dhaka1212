// What is written and drawn on the walls of the lobby: the shows of the day
// and three charts of the sky, drawn from the same stars that the dome shows.
import * as T from 'three'
import {names,sages,lines,stars} from './novotheatre-sky.js'
import {digits,time,spoken,dayName,price} from './novotheatre-plan.js'

const {PI,hypot,max,min}=Math
const bangla='"Noto Sans Bengali Variable","Noto Sans Bengali","Anek Bangla",sans-serif',latin='"DM Sans Variable","DM Sans",sans-serif'
function canvas(w,h){
  const paper=document.createElement('canvas');paper.width=w;paper.height=h
  const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return {paper,c:paper.getContext('2d'),map}
}
const months=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর']

// White letters on dark blue, one line a show. Bangla above, English below.
export function showBoard(){
  const {paper,c,map}=canvas(1200,648);let shown=''
  return {map,
    draw(clock,state){
      const key=[clock.ordinal,state.state,state.next?.at,state.off].join()
      if(key===shown)return
      shown=key
      const d=new Date(clock.ordinal*864e5),[bn,en]=dayName(clock.ordinal),W=paper.width
      c.fillStyle='#10233f';c.fillRect(0,0,W,648);c.fillStyle='#1f5bb5';c.fillRect(0,0,W,122)
      c.textBaseline='middle';c.fillStyle='#fff';c.textAlign='left';c.font='700 54px '+bangla;c.fillText('আজকের প্রদর্শনী',40,50)
      c.font='500 29px '+latin;c.globalAlpha=.85;c.fillText('Today’s shows',42,98)
      c.textAlign='right';c.font='600 36px '+bangla;c.fillText(bn+', '+digits(d.getUTCDate())+' '+months[d.getUTCMonth()],W-40,50);c.font='500 28px '+latin;c.fillText(en+' '+d.getUTCDate()+'.'+(d.getUTCMonth()+1)+'.',W-40,98);c.globalAlpha=1
      if(!state.shows.length){
        c.textAlign='center';c.font='600 52px '+bangla;c.fillText('আজ বন্ধ',W/2,340);c.font='500 34px '+latin;c.globalAlpha=.8;c.fillText('Closed today',W/2,410);c.globalAlpha=1
      }
      for(const [i,s] of state.shows.entries()){
        const y=172+i*73,next=s===state.next,past=clock.minute>s.at+1&&!next
        if(next){c.fillStyle='#1d4a86';c.fillRect(20,y-36,W-40,72)}
        c.fillStyle=past?'#7d8da6':'#fff';c.textAlign='left';c.font='700 38px '+bangla;c.fillText(spoken(s.at),40,y-1)
        c.font='600 36px '+bangla;c.fillText(s.title[0],400,y-11);c.font='500 24px '+latin;c.globalAlpha=.78;c.fillText(s.title[1],402,y+21);c.globalAlpha=1
        c.textAlign='right';c.font='600 33px '+latin;c.fillText(time(s.at),W-42,y)
      }
      c.fillStyle='#c5d4ea';c.textAlign='left';c.font='500 27px '+bangla;c.fillText('টিকিট ৳'+digits(price)+'  ·  ২ বছরের নিচে ফ্রি  ·  বুধবার বন্ধ',40,616)
      c.textAlign='right';c.font='500 24px '+latin;c.fillText('Ticket ৳'+price+'  ·  under 2 free  ·  closed on Wednesdays',W-40,616)
      map.needsUpdate=true
    },
    dispose(){map.dispose()}
  }
}

// Three constellations as they stand in the sky, north up and east to the left.
const plates=[['seven','সপ্তর্ষি','The Seven Sages'],['hunter','কালপুরুষ','Orion'],['scorpion','বৃশ্চিক','Scorpius']]
export function charts(){
  const w=512,h=640,{c,map}=canvas(w*3,h)
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=hypot(...v)||1;return v.map(n=>n/l)}
  for(const [i,[id,bn,en]] of plates.entries()){
    const own=[...new Set(lines[id].flat())],mid=unit([0,1,2].map(k=>own.reduce((s,q)=>s+q.at[k],0)))
    const up=unit([0,0,1].map((v,k)=>v-mid[k]*mid[2])),east=[up[1]*mid[2]-up[2]*mid[1],up[2]*mid[0]-up[0]*mid[2],up[0]*mid[1]-up[1]*mid[0]]
    const flat=s=>{const d=dot(s.at,mid);return d>.6?[-dot(s.at,east)/d,-dot(s.at,up)/d]:null}
    const pts=own.map(flat),x0=min(...pts.map(p=>p[0])),x1=max(...pts.map(p=>p[0])),y0=min(...pts.map(p=>p[1])),y1=max(...pts.map(p=>p[1]))
    const k=min((w-150)/(x1-x0),(h-250)/(y1-y0)),at=s=>{const p=flat(s);return p&&[i*w+w/2+(p[0]-(x0+x1)/2)*k,262+(p[1]-(y0+y1)/2)*k]}
    c.save();c.beginPath();c.rect(i*w,0,w,h);c.clip()
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1a35');g.addColorStop(1,'#14305a');c.fillStyle=g;c.fillRect(i*w,0,w,h)
    c.strokeStyle='#8fb0dc';c.lineWidth=2.4;c.globalAlpha=.7;for(const [a,b] of lines[id]){const p=at(a),q=at(b);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()}c.globalAlpha=1
    for(const s of stars){
      const p=at(s);if(!p||p[1]>h-110||p[0]<i*w||p[0]>i*w+w)continue
      const r=max(2.2,8.4-1.75*s.mag);c.fillStyle=s.tone>.9?'#ffd9a8':s.tone<-.05?'#d6e4ff':'#fff';c.beginPath();c.arc(p[0],p[1],r,0,2*PI);c.fill()
      const name=(own.includes(s)&&sages[s.id]||names[s.id])?.[0]
      if(name){c.fillStyle='#e8f0fc';c.textAlign=p[0]>i*w+w-120?'right':'left';c.textBaseline='middle';c.font='500 25px '+bangla;c.fillText(name,p[0]+(p[0]>i*w+w-120?-r-8:r+8),p[1]-4)}
    }
    c.fillStyle='#0b1a35';c.fillRect(i*w,h-104,w,104);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 46px '+bangla;c.fillText(bn,i*w+w/2,h-64);c.font='500 25px '+latin;c.globalAlpha=.8;c.fillText(en,i*w+w/2,h-24);c.globalAlpha=1
    c.restore()
  }
  map.needsUpdate=true
  return {map,plates}
}
// A picture with a thin frame, `i` of `n` across the texture.
export function plate(i,n,w,h){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let k=0;k<uv.count;k++)uv.setX(k,(i+uv.getX(k))/n)
  return g
}
