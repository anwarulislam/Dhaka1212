import * as T from 'three'
import {Batch} from './streetlife-geometry.js'
import {bank,viaduct,normals} from './shoreline.js'
import {rippleField} from './river.js'


const stone=0x91877b, concrete=0xc2bda9, iron=0x394748, white=0xefe4cb
const point=(p,offset,height=0)=>[p.x+p.nx*offset,height,p.z+p.nz*offset]
function ribbon(b,a,c,left,right,y,shade,z=y){
  b.quad(point(a,left,y),point(a,right,z),point(c,right,z),point(c,left,y),shade)
}
function buildRibbon(line,bridge,rng,solid,lamps,paint,turf,paving,planter){
  const path=normals(line)
  let markDistance=0,span=0
  for(let i=1;i<path.length;i++){
    const a=path[i-1],p=path[i]
    const len=Math.hypot(a.x-p.x,a.z-p.z)
    markDistance+=len
    const skip=a.x<171||p.x<171
    if(skip)continue
    const join=bridge&&p.x>352
    const inCross=!bridge&&Math.abs((a.z+p.z)*.5)<10&&p.x>335
    if(!join){
      ribbon(paving,a,p,-8.05,8.05,bridge?-.005:0,0xffffff)
      for(const side of [-1,1]){
        if(inCross&&side===1)continue
        ribbon(solid,a,p,side*7.98,side*9.96,.145,concrete)
        ribbon(solid,a,p,side*7.98,side*7.98,.145,i%2?0x393932:0xe3c97a,-.19)
        ribbon(solid,a,p,side*9.96,side*9.96,.145,stone,bridge?-.85:-4.8)
        ribbon(paint,a,p,side*7.28,side*7.4,.011,white)
        ribbon(paint,a,p,side*.074,side*.164,.011,0xe5a441)
        if(i%2===0)ribbon(paint,a,p,side*3.7,side*3.84,.011,0xe6e6d9)
        if(!bridge&&side===-1) {
          ribbon(turf,a,p,-9.99,-32,0,i%3===0?0x63743e:0x67793e,-.65)
          ribbon(turf,a,p,-32,-74,-.65,0x495c36,-2.2)
          if(i%2===0)planter(...point(p,-12.6-rng()*8.5))
        }
        const outside=!bridge&&side===-1
        if(!outside){
          if(!inCross){
            solid.tube(point(p,side*9.65,.14),point(p,side*9.65,1.17),.067,iron,6)
            for(const h of [.32,.71,1.12])solid.tube(point(a,side*9.65,h),point(p,side*9.65,h),h===1.12?.074:.04,iron,5)
            lamps.tube(point(a,side*9.63,.28),point(p,side*9.63,.28),.035,bridge?0xffbe76:0x86d8d4,4)
          }
        }
        if(i%6===(side===-1?0:3)&&!inCross&&p.x>181){
          const pos=point(p,side*8.55,.14),neck=point(p,side*8.55,6.9)
          solid.tube(pos,neck,.14,iron,8,.074)
          solid.tube(neck,point(p,side*6.23,7.37),.067,iron,6)
          lamps.tube(point(p,side*6.85,7.3),point(p,side*5.68,7.45),.122,0xffdb95,8)
        }
      }
      if(bridge){
        ribbon(solid,a,p,-9.95,9.95,-.84,stone)
        if(span%8===0)solid.box(p.x,-2,0,2.75,3.8,15.8,stone)
        span++
      }
    }
  }
}
function arches(b,l){
  // Inclined steel bowstrings straddling the east-west crossing.
  for(const [x,size,h] of [[179,84,22],[263,84,22]]){
    for(const s of [-1,1]){
      let prev,lower
      for(let j=0;j<=40;j++){
        const t=j/40,u=4*t*(1-t),p=[x+size*t,h*u+.62,s*(8.68-u*3.17)]
        const low=[p[0],p[1]-.85,p[2]]
        if(j){
          b.tube(prev,p,.37,white,10)
          b.tube(lower,low,.24,concrete,8)
          const edge=s===1?0xff652d:0x18decd
          l.tube([prev[0],prev[1]+.36,prev[2]],[p[0],p[1]+.36,p[2]],.106,edge,5)
          l.tube([lower[0],lower[1]-.2,lower[2]],[low[0],low[1]-.2,low[2]],.096,edge,6)
          if(j%2===0)b.tube(low,[p[0],.32,s*8.77],.039,iron,6)
          b.tube(low,p,.11,white,5)
          if(j%5===0&&u>.68&&s===1)b.tube(p,[p[0],p[1],-p[2]],.13,white,7)
        }
        prev=p;lower=low
      }
    }
  }
}
function lakeWater(root,rng){
  const time={value:0}
  const waves=rippleField(rng)
  const mat=new T.MeshStandardMaterial({color:0x235759,roughness:.195,metalness:.34})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{waveMap:{value:waves},tick:time})
    shader.vertexShader='varying vec3 lakeP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlakeP=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader='uniform sampler2D waveMap; uniform float tick; varying vec3 lakeP;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec2 v0=texture2D(waveMap,lakeP.xz*vec2(.066,.102)+tick*vec2(.008,.018)).rg-.5;
      vec2 v1=texture2D(waveMap,lakeP.zx*vec2(.133,.18)-tick*.013).gr-.5;
      vec2 ripples=v0*vec2(.29,.51)+v1*.12;
      vec3 waterN=normalize(vec3(ripples.x,1.,ripples.y));
      normal=normalize(mat3(viewMatrix)*waterN);
      diffuseColor.rgb*=.28+.72*smoothstep(5.,12.,abs(lakeP.z));
    `).replace('#include <opaque_fragment>',`
      vec3 v=reflect(normalize(lakeP-cameraPosition),waterN);
      float shimmer=pow(max(0.,dot(v,normalize(vec3(-.03,.16,-1.)))),108.);
      outgoingLight+=vec3(2.3,1.3,.5)*shimmer;
      outgoingLight+=vec3(.13,.061,.02)*(1.-smoothstep(9.,18.,abs(lakeP.z)+ripples.y*7.));
      #include <opaque_fragment>
    `)
  }
  const water=new T.Mesh(new T.PlaneGeometry(405,359).rotateX(-Math.PI/2),mat)
  water.position.set(373,-2.52,-8.5);water.receiveShadow=true
  root.add(water)
  return t=>{time.value=t}
}
function flora(root,rng){
  const c=document.createElement('canvas');c.width=c.height=512
  const a=c.getContext('2d')
  for(let j=0;j<240;j++){
    const theta=rng()*Math.PI*2,r=Math.sqrt(rng())*206
    const u=256+r*Math.cos(theta),v=256+r*Math.sin(theta)
    for(let k=0;k<40;k++){
      const x=u+(rng()-.5)*65,y=v+(rng()-.5)*72
      a.fillStyle='hsl('+(74+rng()*24)+',37%,'+(25+rng()*18-y*.024)+'%)'
      a.beginPath();a.ellipse(x,y,3+rng()*7,1+rng()*5,rng()*Math.PI,0,Math.PI*2);a.fill()
    }
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const leaf=new Batch(),wood=new Batch()
  function plant(x,y,z){
    const h=4.3+rng()*6,r=h*.46
    wood.tube([x,-.8,z],[x,h*.72,z],.23,0x584630,6,.112)
    for(let i=0;i<5;i++){
      const t=rng()*6.28,dx=r*Math.cos(t),dz=r*Math.sin(t),cy=h*(.76+rng()*.28)
      wood.tube([x,h*.4,z],[x+dx*.6,cy,z+dz*.6],.137,0x564632,5,.049)
      const cx=x+dx*.37,cz=z+dz*.37
      leaf.quad([cx-dx,cy-r*.84,cz-dz],[cx+dx,cy-r*.84,cz+dz],[cx+dx,cy+r*.79,cz+dz],[cx-dx,cy+r*.79,cz-dz],0xffffff,[0,0,2048,2048])
    }
  }
  return {plant,finish(){
    root.add(leaf.mesh(new T.MeshLambertMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,vertexColors:true})),wood.mesh(new T.MeshLambertMaterial({vertexColors:true})))
  }}
}
function skyline(b,l,rng){
  for(let j=0;j<86;j++){
    const arc=j/85*3.4-1.7,x=239+Math.cos(arc)*(177+rng()*23),z=-12+Math.sin(arc)*(178+rng()*34)
    const h=13+Math.pow(rng(),2)*54,w=10+rng()*8
    b.box(x,h*.5-3,z,w,h+5,13,[0x525a5c,0xb3a894,0x747977,0x8e8277][j%4])
    const glass=[0x28363b,0x42555a,0x46545a,0x344950][j%4]
    for(let k=1;k<h/3.4;k++){
      const y=k*3.4-1
      b.box(x,y,z,w+.21,1.76,13.19,glass)
      for(let f=0;f<4;f++){
        if(rng()>.76){
          const light=rng()>.37?0xffcd85:0x98c3da
          const t=(f-1.5)*.25
          l.box(x+t*w,y,z-Math.sign(z)*6.61,w*.178,1.29,.04,light)
          l.box(x-w*.5-.122,y,z+t*13,.04,1.29,2.4,light)
        }
      }
    }
    for(let k=1;k<4;k++){
      b.box(x+(k-2)*w*.25,h*.5-2,z,.36,h,13.3,0x7c8281)
      b.box(x,h*.5-2,z+(k-2)*3.25,w+.28,h,.26,0x7c8281)
    }
    b.box(x,h,z,5,4,5,0x464c50)
  }
}
export function buildLake(scene,diff,norm,rough){
  const root=new T.Group();root.name='Hatirjheel · Lake drive'
  scene.add(root)
  let seed=191
  const rng=()=>((seed=seed*16807%2147483647)/2147483647)
  const b=new Batch(),l=new Batch(),paint=new Batch(),grass=new Batch(),deck=new Batch()
  const trees=flora(root,rng)
  for(const [line,span] of [[bank,false],[viaduct,true]])buildRibbon(line,span,rng,b,l,paint,grass,deck,trees.plant)
  // Continue the highway into the T intersection and finish its eastern verge.
  b.box(350,-.54,0,12,1.04,19.5,stone)
  for(const z of [-80,0,80])b.box(175,-.48,z,9,.94,16,0x505052)
  b.box(173,-2,0,3,3.98,342,stone)
  for(const [z1,z2] of [[-170,-90],[-70,-10],[10,70],[90,170]]){
    b.box(173,-1,(z1+z2)/2,4,2.26,z2-z1,stone)
    for(let z=z1;z<z2;z+=3.75){
      b.tube([174,.12,z],[174,1.18,z],.065,iron,6)
      b.tube([174,1.14,z],[174,1.14,Math.min(z+3.75,z2)],.07,iron,5)
    }
  }
  for(const x of [181,210,270,340])for(const z of [-80,0,80]){
    if(x===181&&z!==0)trees.plant(x+1,0,z-13)
  }
  // The curb at each approach spans the small interval between curve samples.
  for(const z of [-80,0,80])b.box(174.4,-.17,z,7.4,.325,16.01,0x4d4944)
  arches(b,l)
  skyline(b,l,rng)
  trees.finish()
  const layer=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const asphalt=deck.geometry()
  const pos=asphalt.attributes.position,uv=asphalt.attributes.uv
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/342,-pos.getZ(i)/342)
  const road=new T.Mesh(asphalt,new T.MeshStandardMaterial({color:0x817f7b,map:diff,normalMap:norm,normalScale:new T.Vector2(.24,.24),roughness:.49,roughnessMap:rough,side:T.DoubleSide}))
  road.receiveShadow=true
  const glow=l.mesh(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(1.9,1.6,1.47)}),false)
  root.add(b.mesh(layer),glow,paint.mesh(layer,false),grass.mesh(layer,false),road)
  const water=lakeWater(root,rng)
  let evening=0
  return function update(dt,t,blackout,p,crowd,night){
    root.visible=p.x>-15&&p.z<280
    if(!root.visible)return
    evening+=(Number(night)-evening)*(dt?1-Math.exp(-dt*2):1)
    glow.material.color.setRGB(1.3+evening*3.9,1.16+evening*3.5,1.04+evening*3.8)
    water(t);glow.visible=!blackout
  }
}
