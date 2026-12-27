// The water of the museum: a pond that mirrors the glass dome, a green lake
// for the ships, and a fountain that plays now and then in the afternoon.
import * as T from 'three'
import {weather} from './landmark-surfaces.js'
import {createLake} from './sangsad-water.js'
import {pond,lake} from './military-museum-plan.js'

const {PI,cos,sin,floor}=Math
export const spring=[61,25]                                // read off a photograph, to within a few metres
// Little crowns of water stand about the pond as well.
const crowns=[[46,9],[53,2],[45,24],[47,41],[56,45],[66,44.6],[74.6,38],[75.4,21],[73,8]]
// The colour that comes back out of the depth. The pond is a dull bluish
// green, the lake of the ships has the brighter green of still water.
const deep={pond:'vec3(.046,.112,.086)',lake:'vec3(.072,.17,.088)'}

// Every jet is a ribbon along the curve that its water flies, and always turns
// its broad side to the eye. Lighter and darker lumps travel with the water.
// All of it follows from the time alone, so nothing has to be moved here.
function jets(few){
  const place=[],fly=[],own=[],index=[],wobble=i=>{const x=sin(i*12.9898)*43758.5453;return x-floor(x)}
  // One jet: where it leaves the water, how fast, how wide it is, in n pieces.
  const jet=(x,z,vx,vz,up,wide,n)=>{
    const from=place.length/3,seed=wobble(from+1)*40
    for(let i=0;i<=n;i++)for(const side of [-1,1]){place.push(x,i/n,z);fly.push(vx,vz,up);own.push(side,wide,seed)}
    for(let i=0;i<n;i++){const k=from+i*2;index.push(k,k+1,k+3,k,k+3,k+2)}
  }
  const inner=few?7:13,outer=few?14:26,n=few?7:12
  for(let i=0;i<inner;i++){const q=i*2.4,r=1.5*Math.sqrt(i/inner);jet(r*cos(q),r*sin(q),.16*cos(q),.16*sin(q),12.4-1.9*r+.8*wobble(i),.12,n)}
  for(let i=0;i<outer;i++){const q=i/outer*2*PI,c=cos(q),s=sin(q);jet(2.1*c,2.1*s,3.1*c,3.1*s,11.2+.4*wobble(i+50),.085,n)}
  for(const [i,[u,v]] of crowns.entries()){if(few&&i%2)continue;for(let k=0;k<8;k++){const q=k/8*2*PI+i;jet(u-spring[0],v-spring[1],.62*cos(q),.62*sin(q),3.3,.045,few?4:6)}}
  const g=new T.BufferGeometry();g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setAttribute('fly',new T.Float32BufferAttribute(fly,3));g.setAttribute('own',new T.Float32BufferAttribute(own,3));g.boundingSphere=new T.Sphere(new T.Vector3(0,3,0),34)
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime:{value:0},uPower:{value:0},uSize:{value:400},uWeather:weather},vertexShader:`
    attribute vec3 fly,own;uniform float uTime,uPower,uSize;varying vec4 vAt;
    void main(){
      float force=sqrt(uPower),up=fly.z*force,t=position.y*2.*up/9.81;
      vec4 p=modelViewMatrix*vec4(position.x+fly.x*force*t,up*t-4.905*t*t,position.z+fly.y*force*t,1.),v=modelViewMatrix*vec4(fly.x*force,up-9.81*t,fly.y*force,0.);
      vec2 way=normalize(v.xy+vec2(1e-5,0.));
      // Falling water comes apart. It never gets thinner than a pixel.
      float pixel=-p.z/uSize,wide=max(own.y*(.55+1.5*position.y),pixel*1.1);
      p.xy+=vec2(-way.y,way.x)*own.x*wide;
      vAt=vec4(own.x,position.y,(uTime-t)*(.8+.2*fly.z)+own.z,min(1.,own.y*(.55+1.5*position.y)/(pixel*1.1)));gl_Position=projectionMatrix*p;
    }`,fragmentShader:`
    uniform vec3 uWeather;uniform float uPower;varying vec4 vAt;
    float lump(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9898)*43758.5453),fract(sin((i+1.)*12.9898)*43758.5453),f);}
    void main(){
      float edge=1.-vAt.x*vAt.x,torn=mix(.8,smoothstep(.25,.85,lump(vAt.z*7.)*.6+lump(vAt.z*17.+vAt.x*2.)*.5),smoothstep(.08,.6,vAt.y));
      vec3 c=mix(vec3(.88,.92,.94),vec3(.4,.46,.5),uWeather.x);
      gl_FragColor=vec4(c,edge*torn*vAt.w*(1.-.55*vAt.y)*smoothstep(0.,.2,uPower)*.85);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})
  const water=new T.Mesh(g,m);water.name='Fountain';water.position.set(spring[0],pond.y,spring[1]);water.visible=false;water.renderOrder=3
  return water
}
// `house` is what the pond mirrors, drawn plainly. It has no rim, for the eye
// of the mirror lies below the ground and would only see that rim from behind.
export function createWater(scene,cam,house,quality){
  const group=new T.Group(),few=quality==='Performance',mid=pond.ring.reduce((s,p)=>[s[0]+p[0]/pond.ring.length,s[1]+p[1]/pond.ring.length],[0,0])
  const shore=pond.ring.map(([u,v])=>[u+(mid[0]-u)*.004,v+(mid[1]-v)*.004]),round=Array.from({length:44},(_,i)=>[lake.u+(lake.r+.5)*cos(i/44*2*PI),lake.v+(lake.r+.5)*sin(i/44*2*PI)])
  // Low rays meet trees and houses across the pond, and on the lake the wall
  // round it.
  const make=(outline,y,name,colour,rim)=>{
    const w=createLake(outline,house,cam,rim),m=w.water.material
    m.fragmentShader=m.fragmentShader.replace('vec3(.052,.071,.046)',colour);w.water.position.y=y;w.water.name=name;group.add(w.water)
    return w
  }
  const mirror=make(shore,pond.y,'Museum pond',deep.pond,{color:[.12,.15,.115],height:.11}),basin=make(round,lake.y,'Museum lake',deep.lake,{color:[.15,.125,.105],height:.2})
  const spray=jets(few);group.add(spray)
  let power=0
  return {group,spray,mirror,basin,get power(){return power},
    // `away` is how far the player is from the shore, `on` lets the water rise.
    // The lake shows no picture of the house: from there one sees only sky.
    update(dt,g,{away,on,height}){
      mirror.update(scene,g,quality,few?away*2.4:away);basin.update(scene,g,quality,1e3)
      power+=((on?1:0)-power)*(1-Math.exp(-dt*(on?1.1:2.2)));spray.visible=power>.02&&away<170
      const u=spray.material.uniforms;u.uTime.value=g.time%3600;u.uPower.value=power;u.uSize.value=height
    },
    dispose(){spray.geometry.dispose();spray.material.dispose();mirror.dispose();basin.dispose();group.removeFromParent()}}
}
// It plays for a quarter of an hour in every half, from four until closing.
export const plays=(clock,open)=>open&&!clock.rain&&clock.minute>=960&&clock.minute%30<15
