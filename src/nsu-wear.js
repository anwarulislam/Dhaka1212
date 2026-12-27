// Years of feet, sun and dust on the NSU court. The paving, the steps and the
// alpona read the same small noise map in campus metres, so a worn patch runs
// on from the paint into the slabs beside it.
import * as T from 'three'

// Every channel is ranked, so its values are spread evenly from 0 to 1 and a
// threshold in the shader is also the share of ground it covers.
// R grit, G flakes, B drag marks, A broad patches.
export function wearPixels(n=256){
  const bytes=new Uint8Array(n*n*4),sum=new Float32Array(n*n)
  let seed=1992
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function layer(w,h,amount){
    const grid=Float32Array.from({length:w*h},random)
    for(let y=0;y<n;y++){
      const v=y*h/n,j=Math.floor(v),b=v-j,t=b*b*(3-2*b),a=j*w,c=(j+1)%h*w
      for(let x=0;x<n;x++){
        const u=x*w/n,i=Math.floor(u),q=(i+1)%w,f=u-i,s=f*f*(3-2*f)
        const top=grid[a+i]+s*(grid[a+q]-grid[a+i]),base=grid[c+i]+s*(grid[c+q]-grid[c+i])
        sum[y*n+x]+=amount*(top+t*(base-top))
      }
    }
  }
  const channels=[
    [[256,256,.6],[128,128,.4]],
    [[13,13,.27],[31,31,.26],[71,71,.26],[150,150,.21]],
    [[5,128,.6],[11,64,.4]],
    [[4,4,.45],[9,9,.33],[21,21,.22]]
  ]
  for(const [channel,layers] of channels.entries()){
    sum.fill(0)
    for(const l of layers)layer(...l)
    const count=new Uint32Array(4097)
    for(const v of sum)count[Math.floor(v*4095)+1]++
    for(let i=1;i<=4096;i++)count[i]+=count[i-1]
    for(let i=0;i<sum.length;i++)bytes[i*4+channel]=count[Math.floor(sum[i]*4095)]*255/sum.length
  }
  return bytes
}

export function wearMap(n=256){
  const map=new T.DataTexture(wearPixels(n),n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
  return map
}

export const wearing=`
  uniform sampler2D wearMap;
  uniform vec3 courtTone;
  const vec3 dustTone=vec3(.43,.35,.255);
  // slab: the finished paving. pigment: the paint above it, where painted.
  // edge: metres to the nearest joint. groove: the joint itself.
  // open: how much sky the ground sees.
  vec3 worn(vec3 slab,vec3 pigment,bool painted,vec2 q,float slabId,float edge,float groove,float open){
    vec4 broad=texture(wearMap,q*.049+vec2(.37,.11));
    vec4 fine=texture(wearMap,mat2(.8,.6,-.6,.8)*q*.27);
    float reach=length(fwidth(q));
    float seam=1.-smoothstep(.0,.05+reach,edge);
    // Everyone crosses between the west gate and the stairs, or cuts in from
    // the passage under SAC. Those lines meet on the flower.
    vec2 c=q-vec2(-17.2,4.4);
    float across=abs(c.y+.8*sin(c.x*.33))+.35*max(0.,abs(c.x)-9.);
    float inward=abs(c.x-.7*sin(c.y*.5))+3.*max(0.,-c.y);
    float tread=1.-smoothstep(.2,3.4,min(across,inward)+1.5*(broad.g-.5));
    float scuff=smoothstep(.86,.97,fine.b)*smoothstep(.35,.8,fine.a);

    slab*=.86+.2*broad.a+.12*(slabId-.5)+.1*(fine.r-.5);
    slab*=1.-.3*open*smoothstep(.72,.95,fine.g*.45+broad.g*.55);
    slab=mix(slab,slab*1.13+.012,tread*.6*open);
    vec3 ground=slab;
    if(painted){
      float score=.5*fine.g+.27*broad.a+.13*broad.g+.1*fine.r;
      score+=.1*tread+.15*(slabId-.5)+.17*seam*(.3+fine.a)+.1*scuff+.1*smoothstep(7.6,9.1,length(c));
      float soft=.022+min(.24,reach*2.2);
      float bare=smoothstep(.72-soft,.72+soft,score);
      float thin=smoothstep(.42,.78,score);
      float grey=dot(pigment,vec3(.3,.56,.14));
      vec3 chalk=mix(vec3(grey),vec3(.6,.53,.43),.3);
      vec3 coat=mix(pigment,chalk,.1+open*(.1+.34*broad.g));
      coat*=.9+.2*fine.r;
      coat=mix(coat,slab,.05+.32*thin);
      ground=mix(coat,slab,bare)*(1.-.5*bare*(1.-bare));
    }
    ground*=1.-.34*scuff*(1.-.5*tread);
    // Joints show through the paint, except where grit has filled them.
    ground*=1.-groove*(painted?.34:.12)*(.35+.65*fine.a);
    // Dust lies in the joints, in shallow dips and away from the busy lines.
    float dip=smoothstep(.56,.86,broad.a*.7+fine.a*.3);
    float dust=(.05+.3*dip+.2*seam*fine.g)*(1.-.55*tread);
    ground=mix(ground,dustTone*(.8+.3*fine.r),dust);
    return ground*(1.-.1*smoothstep(.0,.05,dip)*(1.-smoothstep(.05,.22,dip)));
  }
`
