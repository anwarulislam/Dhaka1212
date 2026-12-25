// The wedding invitation is a real picture. The player has to look at it to
// notice the blank, and the framed copy shows what became of it.
const bnDigits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
const font='"Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
export function drawCard(canvas,{state='blank',date='',signatures=[],framed=false,portrait}={}){
  const W=canvas.width,H=canvas.height,c=canvas.getContext('2d')
  const u=W/640
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H)
  const m=framed?34*u:0
  if(framed){
    c.fillStyle='#4a2a17';c.fillRect(0,0,W,H)
    c.strokeStyle='#8d5a2c';c.lineWidth=8*u;c.strokeRect(9*u,9*u,W-18*u,H-18*u)
    c.fillStyle='#2b1810';c.fillRect(m-5*u,m-5*u,W-2*m+10*u,H-2*m+10*u)
  }
  const x0=m,y0=m,w=W-2*m,h=H-2*m
  c.fillStyle='#fbf1d8';c.fillRect(x0,y0,w,h)
  c.strokeStyle='#a3182b';c.lineWidth=5*u;c.strokeRect(x0+14*u,y0+14*u,w-28*u,h-28*u)
  c.strokeStyle='#c98f33';c.lineWidth=2*u;c.strokeRect(x0+23*u,y0+23*u,w-46*u,h-46*u)
  // Alpana corners
  for(const [sx,sy] of [[0,0],[1,0],[0,1],[1,1]]){
    c.save();c.translate(x0+23*u+sx*(w-46*u),y0+23*u+sy*(h-46*u));c.scale(sx?-1:1,sy?-1:1)
    c.fillStyle='#a3182b'
    c.beginPath();c.arc(0,0,58*u,0,Math.PI/2);c.lineTo(0,0);c.fill()
    c.strokeStyle='#fbe6b0';c.lineWidth=3*u
    for(const r of [22,36,49]){c.beginPath();c.arc(0,0,r*u,.08,Math.PI/2-.08);c.stroke()}
    c.restore()
  }
  const mid=x0+w/2
  const text=(s,y,size,color,weight=600,max=.82)=>{
    c.font=weight+' '+size*u+'px '+font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.fillText(s,mid,y0+y*h,w*max)
  }
  text('শুভ বিবাহ',.13,64,'#a3182b',800)
  text('SHUBHO BIBAHO  ·  WEDDING INVITATION',.2,17,'#9c7430',700)
  text('কনে  ·  Bride',.285,19,'#7a6137')
  text('জুঁই আক্তার  ·  Jui Akter',.345,40,'#2b2a2a',750)
  text('✦  ও  ✦',.415,27,'#a3182b',700)
  text('বর  ·  Groom',.475,19,'#7a6137')
  const y=y0+.54*h
  if(state==='printed')text('রাতুল রহমান  ·  Ratul Rahman',.54,40,'#2b2a2a',750)
  else{
    // The type never made it into the forme: only the dotted rule prints.
    c.strokeStyle='#cbb98e';c.lineWidth=2.5*u;c.setLineDash([3*u,7*u])
    c.beginPath();c.moveTo(mid-w*.31,y+22*u);c.lineTo(mid+w*.31,y+22*u);c.stroke();c.setLineDash([])
    if(state==='inked'){
      c.save();c.translate(mid,y);c.rotate(-.03)
      c.font='italic 600 '+46*u+'px '+font;c.fillStyle='#20449a';c.textAlign='center'
      c.fillText('রাতুল  ·  Ratul!',0,0,w*.7)
      c.restore()
    }
  }
  text(date||'সন্ধ্যা ৭টা  ·  7 in the evening',.655,27,'#2b2a2a',650)
  text('১২ নম্বর গলি, তাঁতীবাজার',.72,27,'#2b2a2a',650)
  text('Lane 12, Tatibazar, Old Dhaka',.768,20,'#5a5145')
  if(signatures.length){
    c.textAlign='center'
    signatures.slice(0,9).forEach((s,i)=>{
      c.save();c.translate(x0+w*(.23+(i%3)*.27),y0+h*(.845+Math.floor(i/3)*.045));c.rotate(((i*37)%7-3)*.018)
      c.font='italic 600 '+20*u+'px '+font;c.fillStyle=['#20449a','#8c1f38','#1e6b52','#4b2a78'][i%4]
      c.fillText(s,0,0,w*.25);c.restore()
    })
  }else text('ছাপা: হাসিব প্রেস  ·  Hasib Press',.89,16,'#9c7430')
  return canvas
}
export function cardDate(ordinal){
  const d=new Date(ordinal*86400000)
  const months=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর']
  return bnDigits(d.getUTCDate())+' '+months[d.getUTCMonth()]+', সন্ধ্যা ৭টা  ·  '+d.getUTCDate()+' '+d.toLocaleString('en-GB',{month:'short',timeZone:'UTC'})+', 7 pm'
}
const cache=new Map()
export function cardImage(options,w=640,h=900){
  const key=JSON.stringify(options)+w
  if(!cache.has(key)){
    if(cache.size>5)cache.clear()
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    cache.set(key,drawCard(canvas,options).toDataURL('image/jpeg',.88))
  }
  return cache.get(key)
}
export const signaturesFor=w=>{
  const list=['মিতা খালা','Hasib']
  if(w.cards==='inked')list.push('60 × রাতুল')
  if(w.food!=='none')list.push('Munir ★')
  if(w.guests==='whole')list.push('হান্নান','আম্মা, মিরপুর')
  else if(w.guests==='part')list.push('Hannan')
  ;['Rafi','Nila','Babu'].forEach((n,i)=>{if((w.blessed|w.seen>>3)&(1<<i))list.push(n)})
  return list
}
