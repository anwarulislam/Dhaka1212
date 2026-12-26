// Bangla sign lettering. The font keeps every conjunct and vowel sign correct.
// A flat brush, an arch and layers of enamel turn it into painted letters.
const scale=2
function sheet(w,h){
  const s=document.createElement('canvas')
  s.width=w;s.height=h
  return [s,s.getContext('2d')]
}
// x,y is the middle of the word. Arch lifts the middle above both ends.
export function painted(k,text,x,y,h,options={}){
  const {weight=600,nib=.065,arch=0,swell=0,max=460,fill=['#ffe45c','#ffb01f','#f2471f'],
    edge='#3b0a1c',contour=.05,depth=.09,shade='#12100f',shine='#fffbe0'}=options
  const w=(max+40)*scale,t=Math.ceil(h*2)*scale,[mask,m]=sheet(w,t)
  const write=(p,words)=>{
    p.font=weight+' '+h*scale+'px "Noto Sans Bengali", Arial, sans-serif'
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff'
    return (dx=0,dy=0)=>p.fillText(words,w/2+dx,t/2+dy,max*scale)
  }
  // Drag a flat nib held at 35 degrees: thin rising strokes, fat falling ones.
  const drag=draw=>{
    for(let i=0;i<11;i++){
      const d=(i/10-.5)*nib*h*scale
      draw(d*.82,-d*.57)
    }
  }
  // A dot tells য় from য and র from ব. The wide nib would close the gap above
  // it, so the letters come first and the dots go on by themselves, lower.
  const whole=text.normalize('NFD'),bare=whole.replace(/\u09bc/g,'').replace(/র/g,'ব')
  drag(write(m,bare))
  if(bare!==whole){
    const [dots,p]=sheet(w,t)
    write(p,whole)()
    p.globalCompositeOperation='destination-out'
    const erase=write(p,bare)
    for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]])erase(dx,dy)
    drag((dx,dy)=>m.drawImage(dots,dx,dy+h*.07*scale))
  }
  const [bent,b]=sheet(w,t),step=2
  for(let i=0;i<w;i+=step){
    const u=i/w*2-1,lift=(arch*(1-u*u)-arch*.5)*scale,s=1+swell*(1-u*u)
    b.drawImage(mask,i,0,step,t,i,t/2-t*s/2-lift,step,t*s)
  }
  const tint=(style,shape=bent)=>{
    const [s,p]=sheet(w,t)
    p.drawImage(shape,0,0);p.globalCompositeOperation='source-in';p.fillStyle=style;p.fillRect(0,0,w,t)
    return [s,p]
  }
  const {c}=k,stamp=(s,d=0)=>c.drawImage(s,x-w/scale/2+d,y-t/scale/2+d,w/scale,t/scale)
  // Spread the letters once for the outline. The block shadow drags that shape
  // down and to the right.
  if(contour){
    const [wide,o]=sheet(w,t),r=contour*h*scale
    for(let a=0;a<16;a++)o.drawImage(bent,Math.sin(a*Math.PI/8)*r,Math.cos(a*Math.PI/8)*r)
    const [dark]=tint(shade,wide),[line]=tint(edge,wide)
    if(depth)for(let i=6;i>0;i--)stamp(dark,i/6*depth*h)
    stamp(line)
  }
  const g=m.createLinearGradient(0,t/2-h*.5*scale,0,t/2+h*.42*scale)
  fill.forEach((v,i)=>g.addColorStop(i/(fill.length-1),v))
  const [face,f]=tint(g)
  // Bristle streaks stay inside the letters.
  f.globalCompositeOperation='source-atop'
  for(let i=0;i<90;i++){
    f.fillStyle=i%2?'#ffffff2e':'#a02c1026'
    f.fillRect(k.rand()*w,k.rand()*t,(20+k.rand()*60)*scale,(.5+k.rand())*scale)
  }
  stamp(face)
  if(!shine)return
  // A loaded highlight along the upper left of each stroke.
  const [rim,q]=tint(shine)
  q.globalCompositeOperation='destination-out'
  q.drawImage(bent,h*.034*scale,h*.034*scale)
  stamp(rim)
}
