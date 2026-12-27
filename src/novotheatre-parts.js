// Shapes that both houses beside the Bijoy Sarani crossing are made of: domes
// of triangles, round bars and stepped windows. All of them are laid into the
// mason of the Parliament, so a whole building stays one mesh.
import {straight} from './sangsad-mason.js'

const {PI,abs,atan,cos,hypot,min,sin}=Math,TAU=PI*2
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const unit=v=>{const l=hypot(...v)||1;return v.map(n=>n/l)}
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const less=(a,b)=>a.map((v,i)=>v-b[i])

// A geodesic ball of radius 1 with a node on top: an icosahedron whose edges
// are cut into `f` pieces and blown up. Faces run anticlockwise from outside.
export function geodesic(f){
  const up=atan(.5),at=(a,h)=>[cos(h)*sin(a),sin(h),cos(h)*cos(a)],A=i=>at(i*TAU/5,up),B=i=>at((i+.5)*TAU/5,-up)
  const points=[],faces=[],edges=[],known=new Map(),seen=new Set()
  const node=p=>{
    const q=unit(p),key=q.map(v=>Math.round(v*1e4)+0).join()
    if(!known.has(key)){known.set(key,points.length);points.push(q)}
    return known.get(key)
  }
  const face=(...t)=>{
    faces.push(t)
    for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],key=min(a,b)+'/'+(a+b);if(!seen.has(key)){seen.add(key);edges.push([a,b])}}
  }
  for(let i=0;i<5;i++)for(const [p,q,r] of [[[0,1,0],A(i),A(i+1)],[A(i),B(i),A(i+1)],[B(i),B(i+1),A(i+1)],[[0,-1,0],B(i+1),B(i)]]){
    const n=(j,k)=>node(p.map((v,x)=>(v*(f-j-k)+q[x]*j+r[x]*k)/f))
    for(let j=0;j<f;j++)for(let k=0;k<f-j;k++){
      face(n(j,k),n(j+1,k),n(j,k+1))
      if(j+k<f-1)face(n(j+1,k),n(j+1,k+1),n(j,k+1))
    }
  }
  return {points,faces,edges}
}

// A round bar between any two points, without caps.
export function bar(m,p,q,r,kind,col,{n=5,shade=1,glow=0,cap=false}={}){
  const d=unit(less(q,p)),u=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u)
  const ring=(o,a)=>o.map((c,i)=>c+r*(cos(a)*u[i]+sin(a)*v[i])),out=a=>u.map((c,i)=>cos(a)*c+sin(a)*v[i])
  for(let i=0;i<n;i++){
    const a=i/n*TAU,b=(i+1)/n*TAU
    m.quad(ring(p,a),ring(p,b),ring(q,b),ring(q,a),kind,col,{n:[out(a),out(b),out(b),out(a)],uv:[[0,0],[r,0],[r,1],[0,1]],shade,glow})
    if(cap)m.quad(q,ring(q,a),ring(q,b),q,kind,col,{n:d,shade:shade*.8,glow})
  }
}
export const path=(m,list,r,kind,col,o)=>{for(let i=1;i<list.length;i++)bar(m,list[i-1],list[i],r,kind,col,o)}

// One triangle. The mason lays quads, so the last corner counts twice.
export function facet(m,a,b,c,kind,col,o={}){
  m.quad(a,b,c,c,kind,col,{n:unit(cross(less(b,a),less(c,a))),...o})
}
// The panes, ribs and round plates of a dome. `y` is the middle of the ball,
// `foot` the floor it rises from, `paint(i,y)` the colour of a pane.
export function domeSkin(m,{r,y,foot,f,paint,rib,plate,glow=()=>0,kind='glass',bone='metal',thick=.075,lift=.06},fine){
  const {points,faces,edges}=geodesic(f),at=(i,k=0)=>points[i].map((v,x)=>v*(r+k)+(x===1?y:0)),above=i=>points[i][1]*r+y>foot-.05
  for(const [i,t] of faces.entries()){
    if(!t.some(above))continue
    const [a,b,c]=t.map(k=>at(k)),mid=(a[1]+b[1]+c[1])/3
    facet(m,a,b,c,kind,paint(i,mid),{glow:[a,b,c,c].map(p=>glow(p[1])),uv:[a,b,c,c].map(p=>[p[0]+p[2],p[1]])})
  }
  for(const [i,j] of edges){
    if(!above(i)&&!above(j))continue
    const p=at(i,lift),q=at(j,lift),d=unit(less(q,p)),n=unit(mix(points[i],points[j],.5)),w=cross(n,d),s=(v,k,o)=>v.map((c,x)=>c+w[x]*k+n[x]*o),g=[q,q,p,p].map(v=>glow(v[1]))
    if(!fine)m.quad(s(q,-thick,0),s(q,thick,0),s(p,thick,0),s(p,-thick,0),bone,rib,{n,glow:g})
    else for(const k of [-1,1])m.quad(...(k>0?[s(q,0,.05),s(q,thick,-.05),s(p,thick,-.05),s(p,0,.05)]:[s(q,-thick,-.05),s(q,0,.05),s(p,0,.05),s(p,-thick,-.05)]),bone,rib,{n:unit(mix(n,w,.45*k)),glow:g})
  }
  if(fine&&plate)for(const [i,p] of points.entries()){
    if(!above(i))continue
    const c=at(i,lift+.06),u=unit(cross(p,abs(p[1])>.9?[1,0,0]:[0,1,0])),v=cross(p,u),k=a=>c.map((o,x)=>o+plate*(cos(a)*u[x]+sin(a)*v[x])),o={n:p,glow:glow(c[1])}
    const ring=[0,1,2,3,4,5].map(a=>k(a*PI/3))
    if(cross(u,v).reduce((s,o,x)=>s+o*p[x],0)<0)ring.reverse()
    m.quad(ring[0],ring[1],ring[2],ring[3],bone,rib,o);m.quad(ring[0],ring[3],ring[4],ring[5],bone,rib,o)
  }
}

// ----- windows that go up in steps -----
// `list` holds [from,to,top] along the wall. The mason would lay a fin between
// two of them, so inner edges are moved a hair out of its way.
export function stairs(list,low){
  return list.map(([a,b,high],i)=>({from:i?a-.01:a,to:i<list.length-1?b+.01:b,low,high,cuts:[a,b],span:()=>[low,high],open:true,pane:[a,b]}))
}
export const run=(s,p,q)=>s>0?straight(p,q):straight(q,p)
// Glass and glazing bars in such openings, `deep` behind the face of the wall.
export function panes(m,line,holes,{deep=.24,col=0x2f5a68,bar:frame=0x1f3138,w=1.15,h=.95,glow=0,bars=true,back=false}={}){
  const P=(s,y,d)=>{const [a,b]=line.point(s),n=line.normal(s);return [a-n[0]*d,y,b-n[1]*d]},N=s=>{const n=line.normal(s);return [n[0],0,n[1]]}
  for(const [i,o] of holes.entries()){
    const [a,b]=o.pane||[o.from,o.to],n=N((a+b)/2)
    m.quad(P(a,o.low,deep),P(b,o.low,deep),P(b,o.high,deep),P(a,o.high,deep),'glass',col,{n,glow,shade:.92+.1*(i%2)})
    // The upright edge where one opening is higher than its neighbour.
    for(const [e,other] of [[a,holes[i-1]],[b,holes[i+1]]]){
      if(!other||other.high>=o.high-.01||abs((e===a?other.to:other.from)-e)>.05)continue
      const q=[P(e,other.high,0),P(e,other.high,deep),P(e,o.high,deep),P(e,o.high,0)]
      m.quad(...(e===a?q:[q[1],q[0],q[3],q[2]]),'plain',frame)
    }
    if(!bars)continue
    const strip=(x0,x1,y0,y1)=>{
      m.quad(P(x0,y0,deep-.05),P(x1,y0,deep-.05),P(x1,y1,deep-.05),P(x0,y1,deep-.05),'metal',frame,{n})
      if(back)m.quad(P(x1,y0,deep+.05),P(x0,y0,deep+.05),P(x0,y1,deep+.05),P(x1,y1,deep+.05),'metal',frame,{n:n.map(v=>-v)})
    }
    const nx=Math.max(1,Math.round((b-a)/w)),ny=Math.max(1,Math.round((o.high-o.low)/h))
    for(let k=0;k<=nx;k++){const x=a+(b-a)*k/nx;strip(Math.max(a,x-.035),Math.min(b,x+.035),o.low,o.high)}
    for(let k=0;k<=ny;k++){const y=o.low+(o.high-o.low)*k/ny;strip(a,b,Math.max(o.low,y-.03),Math.min(o.high,y+.03))}
  }
}
// Upright walls round an outline with a lid on it.
export function prism(m,ring,y0,y1,kind,col,{lid=col,shade=1,glow=0,top=true}={}){
  let area=0
  ring.forEach(([x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];area+=x*b-a*z})
  const list=area>0?[...ring].reverse():ring
  list.forEach((p,i)=>{const q=list[(i+1)%list.length];if(hypot(p[0]-q[0],p[1]-q[1])>.02)m.wall(straight(p,q),y0,y1,{kind,col,shade,wash:glow?()=>glow:undefined})})
  if(top)m.sheet(ring,y1,kind,lid,{shade,glow})
}
// A rim along a line of points: two faces and a flat top. For kerbs and basins.
export function kerb(m,ring,w,y0,y1,kind,col,{closed=true,lid=col,shade=1}={}){
  let area=0
  ring.forEach(([x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];area+=x*b-a*z})
  const list=closed&&area>0?[...ring].reverse():ring,n=list.length
  const dir=i=>{const p=list[(i+n)%n],q=list[(i+1+n)%n],l=hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[0]-p[0])/l,(q[1]-p[1])/l]}
  // The inner line, moved in by w corner by corner.
  const inner=list.map((p,i)=>{
    const a=closed||i?dir(i-1):dir(i),b=closed||i<n-1?dir(i):dir(i-1),k=Math.max(.35,1+a[0]*b[0]+a[1]*b[1])
    return [p[0]+(a[1]+b[1])*w/k,p[1]-(a[0]+b[0])*w/k]
  })
  for(let i=0;i<n-(closed?0:1);i++){
    const j=(i+1)%n,p=list[i],q=list[j],r=inner[i],s=inner[j]
    m.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],kind,col,{shade})
    m.quad([s[0],y0,s[1]],[r[0],y0,r[1]],[r[0],y1,r[1]],[s[0],y1,s[1]],kind,col,{shade:shade*.86})
    m.quad([p[0],y1,p[1]],[q[0],y1,q[1]],[s[0],y1,s[1]],[r[0],y1,r[1]],kind,lid,{shade:shade*1.04})
  }
  return inner
}
// A ball of rings, for globes and lamps.
export function globe(m,x,y,z,r,kind,col,{n=16,k=8,glow=0,shade=1}={}){
  const P=(a,t)=>[cos(t)*cos(a),sin(t),cos(t)*sin(a)]
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
    const a=i/n*TAU,b=(i+1)/n*TAU,s=-PI/2+PI*j/k,t=-PI/2+PI*(j+1)/k,q=[P(b,s),P(a,s),P(a,t),P(b,t)],c=typeof col==='function'?col(j/(k-1),i/n):col
    m.quad(...q.map(v=>[x+v[0]*r,y+v[1]*r,z+v[2]*r]),kind,c,{n:q,glow,shade})
  }
}
// A facet is a quad whose last corner counts twice. Its second half has no
// area, so it need not go to the graphics card.
export function trim(g){
  const i=g.index.array,p=g.attributes.position.array,out=[],same=(a,b)=>p[a*3]===p[b*3]&&p[a*3+1]===p[b*3+1]&&p[a*3+2]===p[b*3+2]
  for(let k=0;k<i.length;k+=3)if(!same(i[k],i[k+1])&&!same(i[k+1],i[k+2])&&!same(i[k],i[k+2]))out.push(i[k],i[k+1],i[k+2])
  if(out.length<i.length)g.setIndex(out)
  return g
}
