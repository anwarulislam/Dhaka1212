import * as T from 'three'
import {streetReflections} from './vehicle-finish.js'

// The upper byte selects a surface finish. The lower three bytes are sRGB.
export const color=(slot,rgb)=>slot*0x1000000+rgb
export const body=color(21,0xffffff), black=color(18,0x111215), steel=color(20,0x63676c),
  chrome=color(16,0xc8ced0), bronze=color(26,0xbe9249), nickel=color(28,0x999695),
  rubber=color(18,0x1a1b1d), carbon=color(25,0x232528)
export const sides=[-1,1],tau=Math.PI*2
export const v=p=>new T.Vector3(...p)
export const between=(a,b,t)=>a.map((p,i)=>p+(b[i]-p)*t)
export const superpow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p)
const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp
export function smoothRows(rows,density=3){
  // Cubic Hermite interpolation with slope limiting keeps fine trim and
  // shoulder silhouettes tangent-continuous, without overshooting the ends.
  const out=[]
  for(let i=0;i<rows.length-1;i++) {
    const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)]
    for(let j=0;j<density;j++) {
      const t=j/density,k=t*t*(3-2*t)
      out.push(b.map((x,q)=>{
        const u=x-a[q],w=c[q]-x,v=d[q]-c[q]
        const m=u*w>0?2*u*w/(u+w):0,n=w*v>0?2*w*v/(w+v):0
        return x+k*w+t*(1-t)*((1-t)*m-t*n)
      }))
    }
  }
  out.push(rows.at(-1))
  return out
}
// A swept section can follow an elbow bend, a braided cable or a trim line.
// The side vector stays parallel-transported to avoid twists on steep bends.
export function sweep(g,rows,paint,n=12,axis=[1,0,0],offset=null,cap=true,exponent=1){
  const rings=[]
  let base=v(axis)
  for(let i=0;i<rows.length;i++){
    const row=rows[i],center=v(row),t=i/(rows.length-1)
    const tangent=v(rows[Math.min(rows.length-1,i+1)]).sub(v(rows[Math.max(0,i-1)])).normalize()
    if(Math.abs(base.dot(tangent))>.99)base.set(0,Math.abs(tangent.y)>.95?0:1,Math.abs(tangent.y)>.95?1:0)
    const cross=tangent.clone().cross(base).normalize()
    base=cross.clone().cross(tangent).normalize()
    const loop=[]
    for(let k=0;k<n;k++){
      const a=tau*k/n
      const dr=offset?offset(t,a,i):0
      const p=center.clone().addScaledVector(base,superpow(Math.cos(a),exponent)*(row[3]+dr))
        .addScaledVector(cross,superpow(Math.sin(a),exponent)*((row[4]??row[3])+dr))
      loop.push(p.toArray())
    }
    rings.push(loop)
  }
  g.skin(rings,paint,cap)
  return rings
}
export function pipe(g,points,r,paint,n=6,samples=0){
  const rows=samples?new T.CatmullRomCurve3(points.map(v)).getPoints(samples).map(p=>p.toArray()):points
  return sweep(g,rows.map((p,i)=>[...p,typeof r==='function'?r(i/(rows.length-1)):r]),paint,n,[1,0,0],null,false)
}
export function band(g,a,b,t,h,r,paint,n=10){
  g.rod(between(a,b,t),between(a,b,t+h),r,paint,n)
}
export function arc(g,x,ri,ro,paint,n=48,start=0,end=tau){
  const y=0,z=0
  const point=(a,r)=>[x,y+r*Math.cos(a),z+r*Math.sin(a)]
  for(let k=0;k<n;k++){
    const a=mix(start,end,k/n),b=mix(start,end,(k+1)/n)
    g.quad(point(a,ri),point(a,ro),point(b,ro),point(b,ri),paint)
  }
}
export function strip(g,a,b,paint){
  for(let i=1;i<a.length;i++)g.quad(a[i-1],a[i],b[i],b[i-1],paint)
}
export function rounded(g,axis,rows,c,n=20,p=.7,density=3){
  g.loft(axis,smoothRows(rows,density),c,n,p)
}
export function fastener(g,x,y,z,s,r=.009,metal=chrome){
  g.rod([x,y,z],[x+s*r*.75,y,z],r,metal,6)
  g.rod([x+s*r*.75,y,z],[x+s*r*.78,y,z],r*.48,black,6)
}
export function mirrored(points,s){return points.map(([x,y,z])=>[s*x,y,z])}
export function tubePath(g,points,paint,r=.005){pipe(g,points,r,paint,6,points.length*2)}
export function badge(g,x,y,z,w,h,slot,s=1){
  g.quad([x,y-h*.5,z+w*.5*s],[x,y-h*.5,z-w*.5*s],[x,y+h*.5,z-w*.5*s],[x,y+h*.5,z+w*.5*s],0xffffff,slot)
}

let detailMap
const finishes=new Map()
function makeDetailMap(){
  const n=512,data=new Uint8Array(n*n*4)
  let seed=5438
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const noise=Array.from({length:n*n},rand)
  const sample=(x,y,p)=>{
    const i=Math.floor(x/p),j=Math.floor(y/p)
    const read=(a,b)=>noise[(a%(n/p))+(b%(n/p))*n]
    const t=x/p-i,s=y/p-j
    return mix(mix(read(i,j),read(i+1,j),t),mix(read(i,j+1),read(i+1,j+1),t),s)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(y*n+x)*4
    data[k]=Math.round(255*(.4*noise[y*n+x]+.35*sample(x,y,4)+.25*sample(x,y,8)))
    data[k+1]=Math.round(255*(.2*sample(x,y,8)+.35*sample(x,y,32)+.45*sample(x,y,64)))
    data[k+2]=Math.round(127+54*Math.cos((x+y)*tau/4)+43*Math.sin(x*tau/2.56)+30*rand())
    data[k+3]=255
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.anisotropy=4
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
  return map
}
// Nine surface states share a shader and the original material atlas. Never
// mutate another car's finish just because the paint colours happen to match.
export function heroMaterial(stock,paintColor,dirtLevel=0){
  const key=paintColor+'-'+dirtLevel
  if(finishes.has(key))return finishes.get(key)
  if(!detailMap)detailMap=makeDetailMap()
  const m=new T.MeshPhysicalMaterial({
    vertexColors:true,map:stock.map,roughnessMap:stock.roughnessMap,metalnessMap:stock.metalnessMap,
    roughness:1,metalness:1,clearcoat:1,clearcoatMap:stock.roughnessMap,clearcoatRoughness:.115,
    side:T.DoubleSide,envMapIntensity:1.12
  })
  m.name='Automotive finishes'
  m.onBeforeCompile=shader=>{
    streetReflections(shader)
    shader.uniforms.detailTex={value:detailMap}
    shader.uniforms.lacquer={value:new T.Color(paintColor)}
    shader.uniforms.roadDirt={value:dirtLevel/8}
    shader.vertexShader='varying vec3 localPos; varying vec3 localN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      localPos=position;localN=normal;
    `)
    shader.fragmentShader='varying vec3 localPos; varying vec3 localN; uniform sampler2D detailTex;uniform vec3 lacquer; uniform float roadDirt;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float matID=floor(vMapUv.x*4.)+floor((1.-vMapUv.y)*10.)*4.;
      vec3 aN=abs(localN);
      vec2 grainUv=aN.x>aN.y&&aN.x>aN.z ? localPos.zy : aN.y>aN.z ? localPos.xz : localPos.xy;
      vec3 grain=texture2D(detailTex,grainUv*2.65).rgb-.5;
      vec3 coarse=texture2D(detailTex,grainUv*.88).rgb-.5;
      float bumpStrength=.012;
      if(matID==21.)diffuseColor.rgb*=lacquer;
      if(matID==23.||matID==24.||matID==25.||matID==17.){
        bool woven=matID==24.||matID==17.;
        float thread=woven?grain.b:grain.r;
        diffuseColor.rgb*=1.+thread*.68+coarse.g*.26+coarse.r*.13;
        roughnessFactor+=grain.r*.18;
        bumpStrength=woven?.14:.117;
      }else if(matID==18.||matID==27.){
        diffuseColor.rgb*=1.+grain.r*.34+coarse.g*.41;
        bumpStrength=.092;
      }else if(matID>=15.&&matID!=19.){
        float grime=(1.-smoothstep(.11,.71,localPos.y))*(.39+coarse.g*.76+grain.r*.51);
        vec3 speck=texture2D(detailTex,grainUv*1.36).rgb;
        float dust=smoothstep(.535,.69,speck.r+.23*coarse.g-.19*localPos.y);
        float run=texture2D(detailTex,grainUv*vec2(.84,.102)).g;
        float collected=smoothstep(.49,.89,run)*smoothstep(.88,.97,abs(localN.x)+abs(localN.z));
        grime+=(dust+.32*collected)*.62;
        if(matID==21.){
          float flake=smoothstep(.62,.77,speck.r);
          diffuseColor.rgb*=.82+flake*.19+coarse.g*.084;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.08,.054),collected*.1);
          roughnessFactor=.186+coarse.g*.067+grain.r*.078;
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.093,.068,.047),max(0.,grime)*.29);
        diffuseColor.rgb*=1.+grain.r*.056;
        roughnessFactor+=grime*.12+coarse.g*.021;
      }
      if(roadDirt>0. && matID!=19. && matID!=31.){
        float edge=1.-smoothstep(.12,1.06,localPos.y-.32*coarse.g);
        float mud=roadDirt*edge*(.44+.56*smoothstep(.03,.29,coarse.r+grain.r));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.189,.108,.056)*(.9+coarse.g),mud);
        roughnessFactor=mix(roughnessFactor,.97,mud);
      }
      vec3 dpdx=dFdx(vViewPosition),dpdy=dFdy(vViewPosition);
      vec3 ta=cross(normal,dpdy),bt=cross(dpdx,normal);
      vec2 detail=vec2(dFdx(grain.r+grain.b*.25),dFdy(grain.r+grain.b*.25));
      vec3 gradient=normalize(ta+1e-8)*detail.x+normalize(bt+1e-8)*detail.y;
      normal=normalize(normal+bumpStrength*gradient);
    `)
  }
  finishes.set(key,m)
  return m
}
// Indexed parametric sheet for smooth clearcoat highlights on curved glass.
export function sheet(g,point,width,height,paint,tile=15){
  const base=g.pos.length/3
  for(let j=0;j<=height;j++)for(let k=0;k<=width;k++) {
    const u=k/width,w=j/height
    const i=g.add(point(u,w),paint,tile,u,w)
    if(k&&j)g.indices.push(i-width-2,i-width-1,i, i,i-1,i-width-2)
  }
}
