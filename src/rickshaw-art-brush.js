// Enamel brushes for the painted vehicle panels. Each panel owns its random
// stream and its canvas state, so one picture can never reshuffle another.
const tau=Math.PI*2
export const ink='#1c0f1c'

export function enamel(c,seed){
  let state=seed
  const rand=()=>(state=state*48271%2147483647)/2147483647
  const rect=(style,x,y,w,h)=>{c.fillStyle=style;c.fillRect(x,y,w,h)}
  function blend(x0,y0,x1,y1,...colours){
    const g=c.createLinearGradient(x0,y0,x1,y1)
    colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v))
    return g
  }
  function glow(x,y,r,...colours){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v))
    return g
  }
  // A smooth line through the points. A third value of 1 marks a hard corner.
  function trace(points,closed){
    const n=points.length,at=i=>points[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))]
    const lean=i=>at(i)[2]?[0,0]:[(at(i+1)[0]-at(i-1)[0])/6,(at(i+1)[1]-at(i-1)[1])/6]
    c.beginPath();c.moveTo(points[0][0],points[0][1])
    for(let i=0;i<(closed?n:n-1);i++){
      const p=at(i),q=at(i+1),s=lean(i),t=lean(i+1)
      c.bezierCurveTo(p[0]+s[0],p[1]+s[1],q[0]-t[0],q[1]-t[1],q[0],q[1])
    }
    if(closed)c.closePath()
  }
  function border(edge,w){
    if(!edge)return
    c.strokeStyle=edge;c.lineWidth=w*2;c.lineJoin='round';c.stroke()
  }
  function form(style,points,edge=ink,w=1.6){
    trace(points,true);border(edge,w);c.fillStyle=style;c.fill()
  }
  function poly(style,points,edge,w=1.6){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath()
    border(edge,w);c.fillStyle=style;c.fill()
  }
  function line(style,w,points){
    trace(points,false);c.strokeStyle=style;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()
  }
  function oval(style,x,y,rx,ry=rx,a=0,edge,w=1.4){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);border(edge,w);c.fillStyle=style;c.fill()
  }
  // The painter's comma: a loaded round head pulled out to nothing.
  function comma(style,x,y,dx,dy,w,bend=0){
    const l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,r=w/2,a=Math.atan2(ny,nx)
    const mx=x+dx*.45+nx*l*bend,my=y+dy*.45+ny*l*bend
    c.beginPath();c.moveTo(x+dx,y+dy)
    c.quadraticCurveTo(mx+nx*r,my+ny*r,x+nx*r,y+ny*r)
    c.arc(x,y,r,a,a+Math.PI)
    c.quadraticCurveTo(mx-nx*r,my-ny*r,x+dx,y+dy)
    c.fillStyle=style;c.fill()
  }
  function within(shape,draw){c.save();shape();c.clip();draw();c.restore()}
  function local(x,y,a,sx,sy,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()}
  const mirror=(axis,draw)=>{for(const s of [1,-1])local(axis,0,0,s,1,()=>draw(s))}

  // Petals grow from their root at x,y. Angle 0 points up.
  function petal(x,y,l,w,a,root,tip,edge=ink,vein='#fff6e0'){
    local(x,y,a,1,1,()=>{
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-w*.95,-l*.22,-w*.62,-l*.76,0,-l)
      c.bezierCurveTo(w*.62,-l*.76,w*.95,-l*.22,0,0)
      border(edge,1.3);c.fillStyle=blend(0,0,0,-l,root,root,tip);c.fill()
      if(vein)comma(vein,-w*.2,-l*.76,w*.1,l*.5,Math.max(1,w*.13),.08)
    })
  }
  // A split-tone leaf with light strokes along one side.
  function leaf(x,y,l,w,a,dark='#0b5a3a',light='#4fbf4a',edge=ink){
    local(x,y,a,1,1,()=>{
      const half=s=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*w*.9,-l*.2,s*w*.7,-l*.7,0,-l);c.quadraticCurveTo(s*w*.12,-l*.5,0,0)}
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*.9,-l*.2,-w*.7,-l*.7,0,-l);c.bezierCurveTo(w*.7,-l*.7,w*.9,-l*.2,0,0)
      border(edge,1.3);c.fillStyle=dark;c.fill()
      half(1);c.fillStyle=light;c.fill()
      for(let i=0;i<3;i++)comma('#f4f7b8',w*.42,-l*(.32+i*.17),-w*.34,l*.12,Math.max(.8,w*.1))
    })
  }
  // Shapla, the water lily: a back row, a fan of stamens and a front row.
  function lily(x,y,s,root='#e0216f',tip='#ffd3dc',edge=ink){
    for(const a of [-1.12,1.12,-.76,.76,-.4,.4,0])petal(x,y,s*(1-.13*Math.abs(a)),s*.25,a,root,tip,edge)
    for(let i=-4;i<5;i++)comma('#ffc62e',x+Math.sin(i*.14)*s*.62,y-Math.cos(i*.14)*s*.62,-Math.sin(i*.14)*s*.4,s*.4,s*.06)
    for(const a of [-1.42,1.42,-.98,.98,-.56,.56,-.19,.19])petal(x,y,s*(.72-.05*Math.abs(a)),s*.21,a,root,'#fff1ec',edge)
    form('#1d8a4a',[[x-s*.3,y-s*.05],[x,y-s*.12],[x+s*.3,y-s*.05],[x,y+s*.12]],edge,1.2)
  }
  // The street rose: three rounds of petals, each blended from a dark heart
  // to a pale lip, with a few loaded strokes on top.
  function rose(x,y,r,dark='#a40a35',mid='#ff2f5a',pale='#ffccd2',edge=ink){
    oval(dark,x,y,r*.93,r*.93,0,edge,1.6)
    for(const [n,d,s,turn] of [[5,.56,.5,.3],[5,.34,.38,.95],[3,.16,.27,.1]])for(let i=0;i<n;i++){
      const a=turn+i*tau/n,px=x+Math.sin(a)*r*d,py=y-Math.cos(a)*r*d
      local(px,py,a,1,1,()=>{
        c.beginPath();c.ellipse(0,0,r*s*1.02,r*s*.86,0,0,tau)
        border(dark,.9);c.fillStyle=blend(0,r*s*.9,0,-r*s*.86,dark,mid,pale);c.fill()
        c.beginPath();c.ellipse(0,r*s*.52,r*s*.95,r*s*.62,0,0,tau);c.fillStyle=mid;c.fill()
      })
    }
    oval(dark,x,y,r*.19);oval(mid,x-r*.03,y-r*.04,r*.12)
    for(let i=0;i<5;i++){
      const a=.3+i*tau/5
      local(x+Math.sin(a)*r*.93,y-Math.cos(a)*r*.93,a,1,1,()=>comma('#fffaf0',-r*.2,r*.07,r*.34,-r*.03,r*.09,-.2))
    }
  }
  // Traces of the hand and of the road: bristle marks, nicks and soft fading.
  // Everything here is thin and pale enough to vanish at street distance.
  function wear(w,h,marks=150){
    for(let i=0;i<marks;i++){
      const x=rand()*w,y=rand()*h,l=8+rand()*40
      rect(i%2?'#ffffff12':'#20081412',x,y,l,.5+rand()*.7)
    }
    for(let i=0;i<marks*.4;i++){
      const x=rand()*w,y=rand()**.6*h,r=.4+rand()*.9
      oval(i%3?'#e9d7b466':'#2a1a1a66',x,y,r*1.7,r,rand()*3)
    }
    rect(blend(0,0,0,h,'#00000000','#00000000','#2a14102e'),0,0,w,h)
  }
  return {c,rand,rect,blend,glow,trace,form,poly,line,oval,comma,within,local,mirror,petal,leaf,lily,rose,wear}
}
