// Walls with holes cut through them, for the Parliament and the museum. The
// site kit builds in boxes, and Kahn's circles and triangles cannot be made
// of boxes. Everything one builder lays becomes a single mesh and draw call.
//
// Positions and texture coordinates are metres. A wall's u runs along it and
// its v is the height above the ground, so that the marble lines of separate
// blocks meet at the same level all the way round the building.
import * as T from 'three'
import {weather} from './landmark-surfaces.js'

export const kinds={plain:0,concrete:1,brick:2,paving:3,glass:4,grass:5,marble:6,rooms:7,lamp:8,metal:9,timber:10,soil:11,flowers:12,bark:13,worn:14,scrim:15,names:16,rain:17,plank:18}
// Seconds, for the rain of light in the museum's round room.
export const clock={value:0}

// ----- openings -----
// Each one knows how far it reaches along the wall and, at any point there,
// where it starts and ends in height. That is all a wall needs to go round it.
const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
export function circle(s,y,r,n=18){
  return {from:s-r,to:s+r,low:y-r,high:y+r,
    // More cuts towards the sides, where the edge runs steeply.
    cuts:steps(-Math.PI/2,Math.PI/2,n).map(a=>s+r*Math.sin(a)),
    span:x=>{const h=Math.sqrt(Math.max(0,r*r-(x-s)**2));return [y-h,y+h]}}
}
export function triangle(s,y,w,h){
  return {from:s-w/2,to:s+w/2,low:y,high:y+h,cuts:[s-w/2,s,s+w/2],
    span:x=>[y,y+h*Math.max(0,1-Math.abs(x-s)*2/w)]}
}
export function hole(s,y,w,h){
  return {from:s-w/2,to:s+w/2,low:y,high:y+h,cuts:[s-w/2,s+w/2],span:()=>[y,y+h]}
}
export function archway(s,y,w,h,n=12){
  const r=Math.min(w/2,h)
  return {from:s-w/2,to:s+w/2,low:y,high:y+h,cuts:steps(-Math.PI/2,Math.PI/2,n).map(a=>s+w/2*Math.sin(a)),
    span:x=>[y,y+h-r+r*Math.sqrt(Math.max(0,1-((x-s)*2/w)**2))]}
}
// A slice of a circle, cut by a level line. `up` keeps the part above it.
export function segment(s,y,r,cut,up=true,n=18){
  const half=Math.sqrt(Math.max(0,r*r-cut*cut)),wide=up===cut<0?r:half
  return {from:s-wide,to:s+wide,low:up?y+cut:y-r,high:up?y+r:y+cut,
    cuts:steps(-Math.PI/2,Math.PI/2,n).map(a=>s+wide*Math.sin(a)),
    span(x){
      const h=Math.sqrt(Math.max(0,r*r-(x-s)**2))
      return up?[Math.max(y+cut,y-h),Math.max(y+cut,y+h)]:[Math.min(y+cut,y-h),Math.min(y+cut,y+h)]
    }}
}

// ----- lines a wall can follow -----
// The outside is on the right of a line drawn from a to b.
export function straight(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),n=[-dz/length,dx/length]
  return {length,cuts:[],point:s=>[a[0]+dx*s/length,a[1]+dz*s/length],normal:()=>n}
}
// Angles turn from +x towards +z. A falling angle shows the outside of a drum,
// a rising one the hollow side.
export function round(x,z,r,from,to,pitch=.22){
  const turn=to-from,length=Math.abs(turn)*r,sign=Math.sign(turn)
  const angle=s=>from+sign*s/r
  return {length,cuts:steps(0,length,Math.max(3,Math.ceil(Math.abs(turn)/pitch))),smooth:true,
    point:s=>[x+r*Math.cos(angle(s)),z+r*Math.sin(angle(s))],
    normal:s=>[-sign*Math.cos(angle(s)),-sign*Math.sin(angle(s))]}
}
// Walls all the way round an outline, whichever way it was drawn.
export function outline(points){
  let area=0
  points.forEach(([x,z],i)=>{const [a,b]=points[(i+1)%points.length];area+=x*b-a*z})
  const list=area>0?[...points].reverse():points
  return list.map((p,i)=>[p,list[(i+1)%list.length]]).filter(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])>.05)
}

const color=new T.Color()
export function mason(){
  const place=[],face=[],metre=[],tint=[],sort=[],index=[]
  let ox=0,oy=0,oz=0,c=1,s=0,bake=null
  const at=(x,y,z)=>[ox+c*x+s*z,oy+y,oz-s*x+c*z]
  const along=(x,y,z)=>[c*x+s*z,y,-s*x+c*z]
  function vertex(p,n,u,v,kind,glow){
    const spot=at(...p),out=along(...n)
    place.push(...spot);face.push(...out);metre.push(u,v);tint.push(color.r,color.g,color.b);sort.push(kind,bake&&glow>=0?Math.max(glow,bake(spot,out)):glow)
  }
  // Everything laid by `make` gets its light from `fn(place,normal)`.
  function lit(fn,make){
    const old=bake
    bake=fn
    try{make(api)}finally{bake=old}
  }
  // A large face cut into cells of about `pitch`, so that baked light can
  // fall off across it. Corners run as for quad. `edge` adds two rows of
  // narrow cells all round, where a corner of a room gets darker.
  function patch(a,b,d,e,kind,col,pitch,{n,uv,shade=1,edge=0}={}){
    const far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
    const cells=l=>{
      const rim=edge&&l>edge*3?edge/l:0,k=Math.max(1,Math.round(l*(1-2*rim)/pitch)),list=steps(rim,1-rim,k)
      return rim?[0,rim*.34,...list,1-rim*.34,1]:list
    }
    const xs=cells(far(a,b)),ys=cells(far(a,e)),nx=xs.length-1,ny=ys.length-1,first=place.length/3
    if(!n){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],p=e[0]-a[0],q=e[1]-a[1],r=e[2]-a[2]
      n=[y*r-z*q,z*p-x*r,x*q-y*p];const l=Math.hypot(...n)||1;n=n.map(k=>k/l)
    }
    uv??=metric(n,a,b,d,e)
    color.set(col).multiplyScalar(shade)
    const mix=(list,x,y,k)=>(list[0][k]*(1-x)+list[1][k]*x)*(1-y)+(list[3][k]*(1-x)+list[2][k]*x)*y,list=[a,b,d,e]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const x=xs[i],y=ys[j]
      vertex([mix(list,x,y,0),mix(list,x,y,1),mix(list,x,y,2)],n,mix(uv,x,y,0),mix(uv,x,y,1),kinds[kind]??0,0)
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=first+j*(nx+1)+i;index.push(k,k+1,k+nx+2,k,k+nx+2,k+nx+1)}
  }
  // Corners run anticlockwise as seen from the side that shows.
  function quad(a,b,d,e,kind,col,{uv,n,shade=1,glow=0}={}){
    const first=place.length/3
    if(!n){
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],p=e[0]-a[0],q=e[1]-a[1],r=e[2]-a[2]
      n=[y*r-z*q,z*p-x*r,x*q-y*p]
      const l=Math.hypot(...n)||1
      n=n.map(k=>k/l)
    }
    uv??=metric(n,a,b,d,e)
    const list=[a,b,d,e]
    for(let i=0;i<4;i++){
      color.set(col).multiplyScalar(Array.isArray(shade)?shade[i]:shade)
      vertex(list[i],Array.isArray(n[0])?n[i]:n,uv[i][0],uv[i][1],kinds[kind]??0,Array.isArray(glow)?glow[i]:glow)
    }
    index.push(first,first+1,first+2,first,first+2,first+3)
  }
  function metric(n,...list){
    if(Math.abs(n[1])>.7)return list.map(p=>[p[0],p[2]])
    const l=Math.hypot(n[0],n[2])||1,x=n[2]/l,z=-n[0]/l
    return list.map(p=>[p[0]*x+p[2]*z,p[1]])
  }
  function group(x,y,z,yaw,make){
    const old=[ox,oy,oz,c,s]
    ;[ox,oy,oz]=at(x,y,z)
    const cc=Math.cos(yaw),ss=Math.sin(yaw)
    ;[c,s]=[c*cc-s*ss,s*cc+c*ss]
    try{make(api)}finally{[ox,oy,oz,c,s]=old}
  }
  // A wall along `line`, from y0 to y1, with openings. `thick` is what you see
  // of the wall in an opening. `cave` closes the opening some metres further
  // in, so that it stays dark and deep from every side. `inside` lays the
  // room's face of the same wall. `wash` is lamplight on it after dark, by height.
  function wall(line,y0,y1,{holes=[],kind='concrete',col=0xffffff,thick=.5,cave=0,inside,start=0,rim,shade=1,wash}={}){
    const marks=new Set([0,line.length,...line.cuts])
    for(const o of holes)for(const x of o.cuts)if(x>0&&x<line.length)marks.add(x)
    const list=[...marks].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.004)
    const P=(x,y,d=0)=>{const [a,b]=line.point(x),n=line.normal(x);return [a-n[0]*d,y,b-n[1]*d]}
    const N=(x,k=1)=>{const n=line.normal(x);return [n[0]*k,0,n[1]*k]}
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i],mid=(a+b)/2
      const open=holes.filter(o=>o.from<mid&&o.to>mid).sort((p,q)=>p.low-q.low)
      let la=y0,lb=y0
      const lay=(ta,tb)=>{
        if(ta-la<.002&&tb-lb<.002)return
        quad(P(a,la),P(b,lb),P(b,tb),P(a,ta),kind,col,{n:line.smooth?[N(a),N(b),N(b),N(a)]:N(mid),
          uv:[[start+a,la],[start+b,lb],[start+b,tb],[start+a,ta]],shade,glow:wash?[wash(la),wash(lb),wash(tb),wash(ta)]:0})
        if(inside)quad(P(b,lb,thick),P(a,la,thick),P(a,ta,thick),P(b,tb,thick),inside.kind??kind,inside.col??col,
          {n:line.smooth?[N(b,-1),N(a,-1),N(a,-1),N(b,-1)]:N(mid,-1),uv:[[start+b,lb],[start+a,la],[start+a,ta],[start+b,tb]],shade:inside.shade??1,glow:inside.glow??0})
      }
      for(const o of open){
        const [pa,qa]=o.span(a),[pb,qb]=o.span(b)
        lay(Math.max(la,pa),Math.max(lb,pb));la=qa;lb=qb
        const edge={kind:rim?.kind??kind,col:rim?.col??col},dim=rim?.shade??.74,glow=inside?.glow?inside.glow*.6:0
        // Sill and head. The sloping sides of a triangle belong to its head.
        quad(P(a,pa),P(b,pb),P(b,pb,thick),P(a,pa,thick),edge.kind,edge.col,{shade:[dim*1.1,dim*1.1,dim*.8,dim*.8],glow:[0,0,glow,glow],uv:[[start+a,0],[start+b,0],[start+b,thick],[start+a,thick]]})
        quad(P(b,qb),P(a,qa),P(a,qa,thick),P(b,qb,thick),edge.kind,edge.col,{shade:[dim*.8,dim*.8,dim*.55,dim*.55],glow:[0,0,glow,glow],uv:[[start+b,0],[start+a,0],[start+a,thick],[start+b,thick]]})
        if(Math.abs(a-o.from)<.004&&qa-pa>.02)
          quad(P(a,pa),P(a,pa,thick),P(a,qa,thick),P(a,qa),edge.kind,edge.col,{shade:[dim,dim*.7,dim*.7,dim],glow:[0,glow,glow,0],uv:[[0,pa],[thick,pa],[thick,qa],[0,qa]]})
        if(Math.abs(b-o.to)<.004&&qb-pb>.02)
          quad(P(b,pb,thick),P(b,pb),P(b,qb),P(b,qb,thick),edge.kind,edge.col,{shade:[dim*.7,dim,dim,dim*.7],glow:[glow,0,0,glow],uv:[[thick,pb],[0,pb],[0,qb],[thick,qb]]})
      }
      lay(y1,y1)
    }
    if(cave)for(const o of holes){
      if(o.open)continue
      const reach=(cave-thick)*.9
      const a=Math.max(.05,o.from-reach),b=Math.min(line.length-.05,o.to+reach)
      const p=Math.max(y0,o.low-reach*.4),q=Math.min(y1,o.high+reach*.4)
      const deep=.17,near=.34
      // Seen from outside: the back wall, then the four sides of the recess.
      const n=steps(a,b,line.smooth?Math.max(2,Math.ceil((b-a)/2)):1)
      for(let i=1;i<n.length;i++){
        const x=n[i-1],y=n[i]
        quad(P(x,p,cave),P(y,p,cave),P(y,q,cave),P(x,q,cave),o.back??'rooms',col,{n:N((x+y)/2),uv:[[start+x,p],[start+y,p],[start+y,q],[start+x,q]],shade:o.dark??deep*1.7})
        quad(P(x,p,thick),P(y,p,thick),P(y,p,cave),P(x,p,cave),'plain',col,{shade:[near*.8,near*.8,deep*.7,deep*.7],n:[0,1,0]})
        quad(P(y,q,thick),P(x,q,thick),P(x,q,cave),P(y,q,cave),'plain',col,{shade:[near*.4,near*.4,deep*.4,deep*.4],n:[0,-1,0]})
      }
      quad(P(a,p,thick),P(a,p,cave),P(a,q,cave),P(a,q,thick),'plain',col,{shade:[near*.7,deep*.7,deep*.7,near*.7]})
      quad(P(b,p,cave),P(b,p,thick),P(b,q,thick),P(b,q,cave),'plain',col,{shade:[deep*.7,near*.7,near*.7,deep*.7]})
    }
  }
  // A flat piece of ground or roof with any outline and with holes in it.
  function sheet(outline,y,kind,col,{holes=[],shade=1,glow=0,down=false}={}){
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
    for(const o of holes)shape.holes.push(new T.Path(o.map(([x,z])=>new T.Vector2(x,-z))))
    const flat=new T.ShapeGeometry(shape),p=flat.attributes.position,first=place.length/3
    color.set(col).multiplyScalar(shade)
    for(let i=0;i<p.count;i++)vertex([p.getX(i),y,-p.getY(i)],[0,down?-1:1,0],p.getX(i),-p.getY(i),kinds[kind]??0,glow)
    const order=flat.index.array
    for(let i=0;i<order.length;i+=3)index.push(first+order[i],first+order[i+(down?2:1)],first+order[i+(down?1:2)])
    flat.dispose()
  }
  function box(x,y,z,w,h,d,kind,col,{yaw=0,shade=1,glow=0,top=true}={}){
    group(x,y,z,yaw,()=>{
      const a=w/2,b=d/2,o={shade,glow}
      quad([-a,0,b],[a,0,b],[a,h,b],[-a,h,b],kind,col,o)
      quad([a,0,-b],[-a,0,-b],[-a,h,-b],[a,h,-b],kind,col,o)
      quad([a,0,b],[a,0,-b],[a,h,-b],[a,h,b],kind,col,o)
      quad([-a,0,-b],[-a,0,b],[-a,h,b],[-a,h,-b],kind,col,o)
      if(top)quad([-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b],kind,col,o)
    })
  }
  // Broad steps rising towards -z, w wide and centred on x.
  function flight(x,y,z,w,rise,run,kind,col,{n=Math.max(1,Math.round(rise/.155)),nose}={}){
    const h=rise/n,d=run/n
    for(let i=0;i<n;i++){
      const lo=y+i*h,hi=lo+h,f=z-i*d,b=f-d,l=x-w/2,r=x+w/2
      quad([l,lo,f],[r,lo,f],[r,hi,f],[l,hi,f],kind,col,{shade:.8})
      quad([l,hi,f],[r,hi,f],[r,hi,b],[l,hi,b],kind,nose&&i===n-1?nose:col)
    }
  }
  function tube(x,y,z,r,h,kind,col,{n=10,top=r,shade=1,glow=0,cap=true}={}){
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
      quad([x+r*cb,y,z+r*sb],[x+r*ca,y,z+r*sa],[x+top*ca,y+h,z+top*sa],[x+top*cb,y+h,z+top*sb],kind,col,
        {n:[[cb,0,sb],[ca,0,sa],[ca,0,sa],[cb,0,sb]],uv:[[b*r,y],[a*r,y],[a*r,y+h],[b*r,y+h]],shade,glow})
    }
    if(cap&&top>.01)sheet(Array.from({length:n},(_,i)=>{const a=-i/n*Math.PI*2;return [x+top*Math.cos(a),z+top*Math.sin(a)]}),y+h,kind,col,{shade,glow})
  }
  const api={quad,patch,wall,sheet,box,flight,tube,lit,with:group,
    get count(){return index.length/3},
    geometry(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(place,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(face,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(metre,2))
      g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
      g.setAttribute('sort',new T.Float32BufferAttribute(sort,2))
      g.setIndex(index)
      g.computeBoundingSphere()
      return g
    }}
  return api
}

// ----- the surface -----
// Fine grain, broad blotches and runs of rain, all in one small tile.
let grain
export function noise(){
  if(grain)return grain
  const n=128,data=new Uint8Array(n*n*4)
  let seed=208
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [k,w,h] of [[0,128,128],[1,16,16],[2,40,3],[3,5,5]]){
    const grid=Float32Array.from({length:w*h},rand)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=x*w/n,v=y*h/n,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g)
      const p=grid[j*w+i],q=grid[j*w+(i+1)%w],r=grid[(j+1)%h*w+i],t=grid[(j+1)%h*w+(i+1)%w]
      data[(y*n+x)*4+k]=255*(p+(q-p)*a+(r+(t-r)*a-p-(q-p)*a)*b)
    }
  }
  grain=new T.DataTexture(data,n,n)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true;grain.needsUpdate=true
  return grain
}
const head=`
  varying vec2 vMetre;
  varying vec2 vSort;
  varying vec3 vSpot;
`
const paint=`
  #include <color_fragment>
  int look=int(vSort.x+.5);
  float dark=uWeather.x,power=uWeather.z;
  vec4 fine=texture2D(uGrain,vMetre*.19),broad=texture2D(uGrain,vMetre*.021+vec2(.31,.17));
  vec2 step2=fwidth(vMetre);
  float wetness=uWeather.y*(1.-step(.001,vSort.y));
  float gloss=0.;
  vec3 shine=vec3(0.);
  if(look==1){
    // Concrete poured five feet a day, with a six inch marble line over every
    // lift. Box filtered, so the lines thin out with distance and never crawl.
    float line=strip(vMetre.y/1.524,.0984,step2.y/1.524);
    float joint=strip(vMetre.x/5.48+.5,.019,step2.x/5.48);
    vec2 cell=floor(vMetre/vec2(5.48,1.524));
    float lift=cell2(cell)-.5;
    float run=(fine.b-.5)*(1.-.5*fract(vMetre.y/1.524));
    vec3 grey=diffuseColor.rgb*vec3(.262,.258,.247)*(1.+.13*lift+.3*(broad.g-.5)+.24*run+.12*(fine.r-.5));
    vec3 white=diffuseColor.rgb*vec3(.68,.665,.63)*(.96+.1*fine.r);
    diffuseColor.rgb=mix(grey,white,max(line,joint));
  }else if(look==2||look==3||look==14){
    vec2 size=look==2?vec2(.25,.079):vec2(.23,.115);
    vec2 p=vMetre/size;
    p.x+=.5*mod(floor(p.y),2.);
    vec2 aa=step2/size,gap=min(fract(p),1.-fract(p));
    float fade=1.-smoothstep(.25,1.1,max(aa.x,aa.y));
    float mortar=(1.-min(smoothstep(.0,.05+aa.x,gap.x),smoothstep(0.,.1+aa.y,gap.y)))*fade;
    float each=(cell2(floor(p))-.5)*fade;
    diffuseColor.rgb*=1.+.3*each+.24*(broad.g-.5)+.13*(fine.g-.5)+.1*(fine.b-.5);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.29,.25)*(.6+.4*max(diffuseColor.r,.2)),mortar*(look==3?.45:.62));
    if(look==3)diffuseColor.rgb*=.78+.42*broad.a+.16*(broad.g-.5)-.2*max(strip(vMetre.x/3.05,.012,step2.x/3.05),strip(vMetre.y/3.05,.012,step2.y/3.05));
    if(look==14){
      // Plaster that came off the brick in large pieces, less of it low down.
      vec4 torn=texture2D(uGrain,vMetre*.047+vec2(.13,.4));
      float left=torn.g*.62+torn.a*.3+fine.g*.16+.05*fine.r+.055*vMetre.y;
      float skin=smoothstep(.545,.56,left),lip=smoothstep(.5,.548,left)*(1.-skin);
      vec3 plaster=vec3(.62,.59,.52)*(.9+.2*fine.r-.24*smoothstep(.55,.62,fine.b)*(1.-smoothstep(.62,.68,fine.b)));
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.45*lip),plaster,skin);
    }
  }else if(look==4){
    gloss=.75;
    vec2 ray=vec2(fine.g,broad.g);
    diffuseColor.rgb*=.75+.5*ray.y;
  }else if(look==5){
    vec4 turf=texture2D(uGrain,vMetre*.61);
    float blade=(turf.r-.5)*(1.-smoothstep(.03,.4,step2.x+step2.y));
    diffuseColor.rgb*=.86+.34*blade+.42*(broad.a-.35)+.2*(fine.g-.5);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.42,1.13,.72),smoothstep(.5,.92,broad.g*.55+fine.a*.45));
  }else if(look==6){
    float vein=smoothstep(.44,.5,fine.b)*(1.-smoothstep(.5,.6,fine.b));
    float seam=max(strip(vMetre.x/1.2,.012,step2.x/1.2),strip(vMetre.y/.6,.02,step2.y/.6));
    diffuseColor.rgb*=.95+.09*(broad.g-.5)-.07*vein-.2*seam;
    gloss=.25;
  }else if(look==7){
    // Offices far inside the opening: storeys of glass in dark concrete.
    vec2 bay=vMetre/vec2(2.74,3.35),q=fract(bay),aa=step2/vec2(2.74,3.35);
    float pane=min(smoothstep(.14-aa.x,.14+aa.x,q.x)*(1.-smoothstep(.86-aa.x,.86+aa.x,q.x)),
      smoothstep(.27-aa.y,.27+aa.y,q.y)*(1.-smoothstep(.86-aa.y,.86+aa.y,q.y)));
    float mullion=strip(bay.x*2.+.03,.06,aa.x*2.);
    pane*=1.-mullion;
    float home=cell2(floor(bay)+floor(vSpot.xz*.09));
    diffuseColor.rgb*=mix(vec3(.31,.305,.29),vec3(.13,.165,.185)*(.7+.7*home),pane);
    shine=vec3(1.,.72,.41)*pane*step(.74,home)*dark*power*(.34+.4*home);
  }else if(look==8){
    shine=diffuseColor.rgb*(.12+1.6*dark)*power;
  }else if(look==10){
    float ring=sin((vMetre.y*52.)+fine.b*9.)*(1.-smoothstep(.05,.3,step2.y*8.));
    diffuseColor.rgb*=.93+.07*ring+.2*(fine.b-.5);
    gloss=.16;
  }else if(look==11){
    diffuseColor.rgb*=.8+.4*fine.r*(1.-smoothstep(.05,.5,step2.x))+.36*(broad.g-.5)+.1;
  }else if(look==15){
    // Thin cloth over a window. Daylight comes through it.
    float weave=(1.-smoothstep(.01,.06,step2.x))*.05*sin(vMetre.x*420.)*sin(vMetre.y*420.);
    diffuseColor.rgb*=.55+weave;
    shine=vec3(.84,.91,1.)*(1.-dark)*(1.-.35*uWeather.y)*(.6+weave+.1*(broad.g-.5));
  }else if(look==16){
    // Rows of marks that look like names from afar and cannot be read.
    float row=floor(vMetre.y/.062),fy=fract(vMetre.y/.062),x=vMetre.x/.57+cell2(vec2(row,4.))*5.;
    float home=cell2(vec2(floor(x),row)),word=step(.06,fract(x))*step(fract(x),.42+.5*home)*step(.05,home);
    float body=step(.44,texture2D(uGrain,vMetre*vec2(7.3,3.1)+home).r)*step(.2,fy)*step(fy,.62);
    float mark=word*max(body,step(.62,fy)*step(fy,.72));
    float far=smoothstep(.012,.05,step2.y);
    mark=mix(mark,.27*step(.1,fy),far);
    diffuseColor.rgb*=.94+.1*(broad.g-.5);
    vec3 ink=dot(diffuseColor.rgb,vec3(.33))<.18?vec3(.5,.47,.4):diffuseColor.rgb*.2;
    diffuseColor.rgb=mix(diffuseColor.rgb,ink,mark);
    gloss=.3;
  }else if(look==17){
    // Threads of light that fall slowly down a dark wall.
    float lane=floor(vMetre.x*7.),r=cell2(vec2(lane,7.)),fall=fract(vMetre.y*(.16+.1*r)+uClock*(.07+.1*r)+r*9.);
    float thread=(1.-smoothstep(.03,.12+step2.x*4.,abs(fract(vMetre.x*7.)-.5)))*smoothstep(0.,.55,1.-fall)*step(fall,.55)*step(.38,r);
    shine=vec3(.5,.62,.78)*thread*power*(.35+.65*r);
  }else if(look==18){
    // Floorboards: each has its own tone, a dark joint and a little grain.
    vec2 p=vMetre/vec2(2.2,.145),aa=step2/vec2(2.2,.145);
    p.x+=cell2(vec2(floor(p.y),3.))*7.;
    float fade=1.-smoothstep(.3,1.2,aa.y),tone=(cell2(floor(p))-.5)*fade;
    float joint=max(strip(p.y,.04,aa.y),strip(p.x,.0035,aa.x));
    diffuseColor.rgb*=1.+.36*tone+.2*(texture2D(uGrain,vMetre*vec2(.31,5.3)).r-.5)*fade+.12*(broad.g-.5);
    diffuseColor.rgb*=1.-.55*joint;
    gloss=.32;
  }else if(look==13){
    // Scars of old leaves on a palm. The trunk is one metre high and scaled.
    vec2 p=vMetre*vec2(45.,46.);
    vec2 q=vec2(p.x+p.y,p.x-p.y)*.5,gap=abs(fract(q)-.5);
    float ridge=smoothstep(.3,.47,max(gap.x,gap.y));
    diffuseColor.rgb*=.72+.4*cell2(floor(q))-.38*ridge+.3*(fine.g-.5);
  }else if(look==12){
    // Marigolds: heads of orange and yellow over dark leaves.
    vec2 p=vMetre*7.5,home=floor(p);
    float at=cell2(home),bloom=1.-smoothstep(.2,.42,length(fract(p)-.5+.2*(at-.5)));
    vec3 petal=mix(vec3(.86,.29,.02),vec3(.93,.58,.05),step(.6,fract(at*7.)));
    float far=smoothstep(.3,1.2,step2.x*7.5);
    diffuseColor.rgb*=mix(mix(vec3(.07,.13,.03),petal,bloom*step(.3,at)),vec3(.33,.2,.03),far);
  }else diffuseColor.rgb*=.97+.1*(broad.g-.5)+.05*(fine.r-.5);
  diffuseColor.rgb*=1.-.28*wetness*(look==4||look==8?0.:1.);
  if(vSort.y<0.)shine+=diffuseColor.rgb*vec3(1.,.84,.62)*-vSort.y*dark*power;
  if(vSort.y>0.){
    // Rooms keep their own light. Daylight from the sky is held back.
    shine+=diffuseColor.rgb*vSort.y*mix(vec3(.92,.96,1.)*.17,vec3(1.,.9,.76),power);
    diffuseColor.rgb*=.3;
  }
`
const made=new Map()
// One material does it all. `haze` below 1 lets a very large building stand
// out of the city's thick air, as it does from the far side of the avenue.
export function mortar(haze=1){
  if(made.has(haze))return made.get(haze)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0})
  material.onBeforeCompile=s=>{
    s.uniforms.uWeather=weather
    s.uniforms.uClock=clock
    s.uniforms.uGrain={value:noise()}
    s.vertexShader='attribute vec2 sort;'+head+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMetre=uv;vSort=sort;vSpot=position;')
      .replace('#include <fog_vertex>','#ifdef USE_FOG\nvFogDepth=-mvPosition.z*'+haze.toFixed(3)+';\n#endif')
    s.fragmentShader=head+`
      uniform vec3 uWeather;
      uniform float uClock;
      uniform sampler2D uGrain;
      float cell2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      // Share of one pixel that a repeating line of width w covers.
      float strip(float x,float w,float size){
        size=max(size,.0001);
        float a=x-size*.5,b=x+size*.5;
        return clamp((floor(b)*w+min(fract(b),w)-floor(a)*w-min(fract(a),w))/size,0.,1.);
      }
    `+s.fragmentShader
      .replace('#include <color_fragment>',paint)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,gloss),.34,wetness*(look==5?.2:.75));')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=shine;')
  }
  material.customProgramCacheKey=()=>'mason'+haze
  made.set(haze,material)
  return material
}
