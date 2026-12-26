import {headwear} from './human-uniforms.js'
import {anatomy} from './human-anatomy.js'
import {complete} from './build-ahead.js'
import {PI,TAU,sin,cos,mix,sat,smooth,rng,shade,skin,hair,glass,metal,groom,cloth} from './human-geometry.js'

// Coordinates in this module use millimetres relative to the eye line, +Z
// toward the face. Only the adapter writes game-space metres, facing -Z.
function local(b,sx,sy,sz,y0,z0){
  const p=([x,y,z])=>[-x*sx*.001,y0+y*sy*.001,z0-z*sz*.001]
  return {
    p,stroke:(pts,r,c,n=5,steps=pts.length-1)=>b.path(pts.map(p),typeof r==='number'?r*.001:t=>r(t)*.001,c,n,steps),
    oval:(x,y,z,w,h,d,c,n=10)=>b.oval(...p([x,y,z]),w*.001*sx,h*.001*sy,d*.001*sz,c,n),
    line:(a,q,r,c,s=r,n=5)=>b.tube(p(a),p(q),r*.001,c,n,s*.001,true)
  }
}

// A small orthographic depth buffer projects brows, scars and whiskers onto
// the actual cheek and forehead planes of each sculpt, including side views.
function* depthField(vertices,triangles) {
  const z=new Float32Array(161*221).fill(-160)
  for(let i=0;i<triangles.length;i+=3) {
    if(i%6000===5997)yield
    const a=4*triangles[i],b=4*triangles[i+1],c=4*triangles[i+2]
    const x0=80+vertices[a]/100,y0=130+vertices[a+1]/100,z0=vertices[a+2]/100
    const dx=(vertices[b]-vertices[a])/100,dy=(vertices[b+1]-vertices[a+1])/100,dz=(vertices[b+2]-vertices[a+2])/100
    const ex=(vertices[c]-vertices[a])/100,ey=(vertices[c+1]-vertices[a+1])/100,ez=(vertices[c+2]-vertices[a+2])/100
    const area=dx*ey-dy*ex
    if(area<.0001)continue
    for(let y=Math.max(0,Math.ceil(y0+Math.min(0,dy,ey)));y<=Math.min(220,y0+Math.max(0,dy,ey));y++){
      for(let x=Math.max(0,Math.ceil(x0+Math.min(0,dx,ex)));x<=Math.min(160,x0+Math.max(0,dx,ex));x++){
        const u=((x-x0)*ey-(y-y0)*ex)/area,v=(dx*(y-y0)-dy*(x-x0))/area
        if(u>=0&&v>=0&&u+v<=1)z[y*161+x]=Math.max(z[y*161+x],z0+u*dz+v*ez)
      }
    }
  }
  return (x,y)=>{
    const px=x+80,py=y+130
    if(px<0||px>=160||py<0||py>=220)return -160
    const i=Math.floor(px),j=Math.floor(py),k=j*161+i
    return mix(mix(z[k],z[k+1],px-i),mix(z[k+161],z[k+162],px-i),py-j)
  }
}

const gauss=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
function beard(x,y,z,style) {
  if(style===0||z< -77||y< -123)return 0
  const t=Math.abs(x)
  const top=-91+Math.max(0,t-14)*1.056+Math.max(t-49,0)*1.312
  const cheek=smooth(10,-13,y-top)*smooth(-74,-36,z)
  const chin=smooth(-86,-98,y)*smooth(-38,-3,z)
  const moustache=smooth(30,19,t)*smooth(-52,-61,y+t*.26)*smooth(-68,-61,y+t*.175)*smooth(16,22,z)*(.73+.27*smooth(0,6,t))
  if(style===3)return sat(moustache)
  const lip=gauss(t,-82-y,17,8)
  return sat(Math.max(cheek*.87,chin,moustache,gauss(t,y+87,9,5))*smooth(-125,-109,y)*(1-lip*.63)*(style===2?1:.59))
}

// Variations are local millimetre displacements, not whole-head scaling.
// Keep the eye centres and lips registered for both levels of detail.
const cast=[
  // brow, nose bridge, nostril spread, cheek, chin length, jaw, lip width, age
  [ 1.2, 1.2, .4, 1.1, 1.5, 1.8, 1.5,.16],
  [  .3, 1.6,-.9, 1.2, -.6,-1.5,  .6,.12],
  [ 1.8, -.4,1.8,  .4, 2.5, 2.8, 1.1,.42],
  [  .2,  -.9, 1, 2.3,-3.5,-1.8,-1.7,.12],
  [  .4, -1.6, 2, 2.9,-1.5, 2.3, 2.1,.22],
  [ 2.1,  1.4, 2, 2.6,  .6, 2.5,-.1,.48],
  [  .6,  .35,-1,  .5, 1.2,-1.6,-1.4,.18],
  [ -.2, -1.7,.4, 3.0,-3.7, 1.2, 2.2,.19],
  [ 1.1,  1.8,-1,-.5,  2.7,-2.1,-1.9,.37],
  [ 1.9,  1.7, 2, .9,  2.9, 3.7, 1.8,.53],
  [  .8,  -.7, 1,2.2, -1.8,-2.1,-1.6,.29],
  [  .8,  .5,1.8, .6,  1.9, 2.1, 1.4,.42],
  [ 2.2,  1.9, 2, -1,  1.8, 2.1,-.8,.98],
  [ 1.4,  2.4,-1,-.8,  2.7,-1.8,-1.3,.76]
]

export const addHead=(b,look)=>complete(head(b,look))
export function* head(b,look) {
  const {id,detail:hero,woman,large,tone,form,hairColor}=look
  const rand=rng(id*782+2781)
  const n=form+(hero?0:3)
  const geometry=anatomy(n)
  const {vertices:v,triangles:f}=geometry
  const sx=woman?1.092:large?1.169:1.103,sy=woman?1.076:1.064,sz=woman?1.052:1.044
  const y0=woman?1.61:1.617,z0=woman?-.083:-.091
  const {p,line,stroke,oval}=local(b,sx,sy,sz,y0,z0)
  const [brow,nose,ala,malar,chinLength,jawWidth,mouthWidth,baseAge]=cast[id]
  const age=look.senior?.84:baseAge
  const asymmetry=sin(id*4.79+.31)
  const smile=(look.portrait?3.23:woman?2.47:id===2?1.84:1.92)+.49*sin(id*1.85)
  // Project the details onto the deformed face, not the template. Otherwise
  // the brows, beard and piercings disappear on a larger cheek or forehead.
  const sculpted=new Int16Array(v.length)
  // From afar a white beard is one tone.
  const down=!hero&&id===12?[178,172,162]:[20,17,16]
  const style=!hero?id===12?2:id===5?3:0:woman||id===3||id===13||id===6?0:id===2||id===12||id===5?2:1
  const eyeX=woman?28.46:29.56
  const lipsY=woman?-61.46:-71.34
  const k=b.p.length/3
  b.kind=skin
  for(let i=0;i<v.length;i+=4) {
    if(i%3200===3196)yield
    const x=v[i]/100,y=v[i+1]/100,z=v[i+2]/100,a=Math.abs(x)
    const occlusion=v[i+3]/255
    const eye=gauss(a-eyeX,y,18,12),cheek=gauss(a-41,y+27,22,16)
    const lips=smooth(25,21,a)*smooth(10.6,6.4,Math.abs(y-lipsY))*smooth(14,23,z)
    const occlude=smooth(19,3,Math.abs(y-11))*smooth(29,8,Math.abs(a-eyeX))*smooth(4,16,z)
    const warmEar=smooth(60,75,a)*smooth(35,2,Math.abs(y+32))
    const orbital=gauss(a-eyeX,y+7.35,14,2.1)*smooth(0,13,z)
    const fold=gauss(a-14+.37*(y+44),y+46,2,16)*smooth(7,23,z)
    const crease=Math.min(.94,gauss(a,y-lipsY,24,1.58))*smooth(15,24,z)
    const nasal=gauss(a-9,y+(woman?38:46),6,4)*smooth(11,31,z)
    const forehead=gauss(a-18,y-30-.03*x,28,1.13)+gauss(a-24,y-36,29,1.36)
    const trough=gauss(a-eyeX,y+11.46+.037*x,14,2.9)*smooth(0,10,z)
    const bridgeTip=gauss(a,y+32,11,13)*smooth(16,37,z)
    const wrinkle=gauss(a-41,y+12-.28*(a-41),14,1.46)+gauss(a-36,y+10,14,1.13)
    const laugh=gauss(a-15+.346*(y+44),y+49,3.32,21)
    const philtrum=gauss(a,y-lipsY-13,2.08,5.4)*smooth(14,23,z)
    const underLip=gauss(a,y-lipsY+13,13.5,3.2)*smooth(16,24,z)
    const pore=gauss(a-12,y+25,15,9)*smooth(10,25,z)
    const cl=shade(tone,(1-.18*age*wrinkle-.112*age*laugh-.106*age*forehead-.096*philtrum-.12*underLip+.04*pore)
      *(1+.015*sin(.292*y+.532*x)+.049*bridgeTip-.048*trough))
    const beardWeight=beard(x,y,z,style)
    const shadeBase=(1+.023*(rand()-.5))*(.52+.48*occlusion)*(1-.076*eye-.069*occlude-.052*orbital-.056*fold)*(1-.71*crease)*(1-.44*nasal)
    const shadow=1-beardWeight*(.83+rand()*.14)
    const clr=[
      ((cl[0]*(1+.063*cheek+.082*warmEar)-lips*(woman?18:15))*shadow+(1-shadow)*down[0])*shadeBase,
      (cl[1]*(1-.064*cheek-.066*warmEar)*(1-lips*(woman?.374:.21))*shadow+(1-shadow)*down[1])*shadeBase,
      (cl[2]*(1-.054*cheek-.054*warmEar)*(1-lips*.211)*shadow+(1-shadow)*down[2])*shadeBase
    ]
    // Fade the lower neck into the clothing rig rather than exposing a
    // cut mesh boundary as the head turns.
    const seam=smooth(woman?-56:-68,woman?-119:-128,y)*smooth(-3,-44,z)
    // Resting lips sit together. Lift the commissure slightly, soften the
    // upper lip projection and differentiate the jaw silhouettes.
    const lipBand=smooth(33,19,a)*smooth(9,22,z)
    const part=(woman?1.84:1.65)+.22*gauss(a-8,0,7,1)
    const dy=(part*Math.tanh((lipsY-y)*.67)+smile*smooth(7,26,a)+.47*x/20)*lipBand*smooth(19,5,Math.abs(y-lipsY))
    const jaw=smooth(-24,-78,y)*smooth(-120,-81,y)*smooth(29,50,a)
    const side=Math.sign(x)
    const oral=gauss(a-21,y-lipsY,13.5,13.1)*smooth(4,18,z)
    const wing=gauss(a-14,y+(woman?33:39),8,8)*smooth(10,22,z)
    const chinTip=gauss(a,y+98,33,19)*smooth(-11,18,z)
    const bridge=gauss(x,y+27,14,24)*smooth(13,31,z)
    const chin=gauss(a,y+92,24,11)*smooth(8,20,z)
    const browPlane=gauss(a-30,y-15,23,9)*smooth(-2,12,z)
    const zygoma=gauss(a-46,y+24,18,12)*smooth(-12,8,z)
    const temple=gauss(a-61,y-10,13,25)*smooth(-21,4,z)
    const jawLine=gauss(a-51,y+67,14,21)*smooth(-47,-21,z)
    const width=1+((large?-.005:woman?-.021:-.016)+.046*sin(id*1.38))*jaw
      +.031*zygoma*cos(id*3.816)+.021*jawLine*sin(id*1.183)-temple*(.014+.024*cos(id*2.817))
    const edge=smooth(16,48,a)*smooth(79,56,a)*smooth(-11,-57,y)*smooth(-114,-66,y)
    const q=[
      x*width+side*((woman?.63:.91)*jawWidth*edge+mouthWidth*oral+(ala+1.38)*wing+(.67*malar+1.33)*zygoma),
      y+dy-2*age*cheek+.58*asymmetry*side*cheek-.88*chin-chinLength*chinTip
        +smooth(lipsY-8,lipsY-46,y)*(woman?4.2:6.15)*smooth(-66,-8,z),
      z+zygoma*(1.07+.56*sin(id*2.43)+malar)+browPlane*(brow+.58)
        -(woman?1.72:.72)*lips*sat((y-lipsY)*.21)+bridge*(nose-1.19)+chin*asymmetry*1.6+wing*.38*ala
    ]
    for(let j=0;j<3;j++)sculpted[i+j]=Math.round(q[j]*100)
    const point=p(q)
    point[0]*=1-seam*.32
    point[2]=mix(point[2],-.016,.43*seam)
    if(seam>.22&&style===0){
      const skinTone=shade(tone,.97)
      for(let k=0;k<3;k++)clr[k]=mix(clr[k],skinTone[k],.56*seam)
    }
    // Keep the colour of the underlying cropped hair through the crown.
    const stubble=smooth(57,78,y)*smooth(-15,-51,z)+smooth(17,43,y)*smooth(-96,-141,z)
    if(stubble>0)for(let k=0;k<3;k++)clr[k]=mix(clr[k],19-k*2,sat(stubble))
    // Retain unposed sculpt coordinates through speech, gaze and blinking.
    b.point(...point,clr,.5+x/190,10+(y+132)/236)
  }
  for(let i=0;i<f.length;i+=3)b.tri(k+f[i],k+f[i+1],k+f[i+2])
  yield
  const depth=yield* depthField(sculpted,f)
  yield
  for(const s of [-1,1]){
    const ex=s*eyeX,ey=woman?-.48:-1.437
    if(hero){
      // Nested sclera, limbal ring, warm radial iris, pupil and highlights.
      b.kind=glass
      const radius=woman?14.47:14.944
      const at=(x,y)=>Math.sqrt(Math.max(0,radius**2-x*x-y*y))
      b.grid(28,14,(u,t)=>{
        const a=TAU*u,h=(t-.5)*PI,ix=radius*cos(a)*cos(h),iy=radius*sin(h),iz=radius*sin(a)*cos(h)
        const rim=smooth(5,12,Math.abs(ix))
        const q=(.752+.023*rand())*(1-.31*smooth(-1,7,iy)-.25*rim)
        b.point(...p([ex+ix,ey+iy,iz]),shade(0xf5e6d5,q*(1+rim*.13),q,q),ix/radius,5+iy/radius)
      },true,true)
      b.joint=look.gaze[s<0?1:0]
      const irisRadius=(woman?6.89:6.72)+.11*sin(id*2.7)
      b.grid(52,10,(u,t,i,j)=>{
        const a=TAU*u,x=irisRadius*t*cos(a),y=irisRadius*t*sin(a)+.067
        const spoke=.19*sin(17*a+.47*t)+.13*cos(11*a)+.08*sin(23*a)
        const irides=[0x4b3022,0x593525,0x55301a,0x603a24]
        const c=j<5?0x080705:j>=9?0x211612:shade(irides[id%4],
          (1.13+spoke+rand()*.24)*(1-.38*smooth(-1,4,y))*(j===5?1.06:1))
        // Iris UVs carry a signed disk coordinate, so the limbal ring and
        // radial fibres follow the globe independently of the waterline.
        b.point(...p([ex+x,ey+y,at(x,y)+.383+.135*(1-t*t)]),c,x/irisRadius,2+y/irisRadius)
      },true,true)
      yield
      oval(ex-1.752,ey+1.573,radius+.48,.734,.726,.39,0xfff5d8,7)
      oval(ex+.75,ey+.824,radius+.495,.23,.24,.173,0xefceae,6)
      // Eyelids rotate around the eyeball centres independently of the head.
      b.kind=skin
      b.joint=look.lids[s<0?1:0]
      b.grid(21,13,(u,t)=>{
        const lon=(u-.5)*2.322,lat=.38-.046*age+.022*sin(id*2.12)+t*1.088
        const r=radius+1.015
        const x=ex+sin(lon)*r*cos(lat),y=ey+r*sin(lat),z=r*cos(lat)*cos(lon)
        b.point(...p([x,y,z]),shade(tone,(.677+.14*t)*(.36+.64*smooth(0,.084,t))))
      })
      b.joint=2
      b.kind=hair
      const upper=[
        [woman?16.8:18.5,woman?-1.3:-2.8,14.17],
        [woman?21.1:23,woman?1.69:.11,woman?13.9:14.81],
        [woman?28.4:30.9,woman?3.7:2.08,woman?14.9:15.386],
        [woman?35.4:37.7,woman?3.12:1.4,woman?13:12.8],
        [woman?40.83:43.1,woman?.076:-2.22,9.12]]
      // Anchor the lashes at both corners while the centre of the fringe
      // rolls down over the cornea and rests against the lower waterline.
      const lash=upper.map(([x,y,z])=>[x*s,y-.44*age+.23*sin(id*2.12),z+2.14])
      const anchor=x=>[2,.379+.535*sat(Math.abs(x*1000/sx+ex)/12.3)**2.55]
      b.joint=look.lids[s<0?1:0]
      b.blend=anchor
      stroke(lash,t=>(woman?.732:.481)*(.3+.7*sin(PI*t*.9)),0x2a160f,5,14)
      b.blend=null
      // Thin lower eyelid and waterline, independent of the moving upper lid.
      b.joint=look.lowerLids[s<0?1:0]
      b.kind=skin
      b.grid(22,6,(u,t)=>{
        const lon=(u-.5)*1.74,lat=-.295+.044*age+.115*Math.abs(lon)-.49*t
        const r=radius+.64
        const x=ex+sin(lon)*r*cos(lat),y=ey+r*sin(lat),z=r*cos(lat)*cos(lon)
        b.point(...p([x,y,z]),shade(tone,.83-.18*t,.77-.16*t,.71-.16*t))
      })
      const lower=[[-10,-2.21,10.62],[-6,-3.42,13.79],[0,-4.19,14.51],[7,-3.89,13.4],[10,-2.27,10.91]]
        .map(([x,y,z])=>[ex+s*x,ey+y+.8*age,z])
      stroke(lower,t=>.49*sin(PI*t),0x9d5d46,5,12)
      // Tear meniscus and inner canthus, on the lower lid instead of the
      // moving iris. These narrow arcs preserve a wet edge at portrait zoom.
      b.kind=glass
      stroke(lower.map(([x,y,z])=>[x,y+.32,z+.24]),t=>.181*sin(t*PI),0xc18f6f,4,13)
      b.kind=skin
      oval(ex-10.4*s,ey-1.4,11.8,1.05,.72,.52,0x925740,6)
      b.kind=hair
      b.joint=look.lids[s<0?1:0]
      b.blend=anchor
      for(let j=1;j<24;j++){
        const u=j/6,l=Math.floor(u),f=u-l
        const [x,y,z]=lash[l].map((a,j)=>mix(a,lash[l+1][j],f))
        line([x,y,z],[x+s*(.6+rand()*1.5),y+rand()*(woman?2.12:.98),z+(woman?3.2:1.63)*rand()],.204,0x2b1710,.036,3)
      }
      b.blend=null
      yield
      // The outer fold stays on the socket through a blink.
      b.joint=2
      b.kind=skin
      const fold=[],bag=[]
      for(let j=0;j<=15;j++){
        const u=j/15, x=ex+s*(u-.5)*25
        const y=ey+2.14+4.2*sin(PI*u)-.2*age
        fold.push([x,y,depth(x,y)+.27])
        const a=ey-5.36-(2.15+age)*sin(PI*u)
        bag.push([x,a,depth(x,a)+.18])
      }
      stroke(fold,t=>.37*sin(PI*t),shade(tone,.65,.56,.54),4)
      stroke(bag,t=>(.17+.28*age)*sin(PI*t),shade(tone,.72,.69,.68),4)
      b.kind=hair
      b.joint=look.brows[s<0?1:0]
      // Tapered brow with individually swept fibres.
      const curve=u=>[10+u*44,(look.portrait?10.31:woman?9.47:9.1)+sin(PI*u*.918)*(woman?6.5:5.31)
        -4.18*u**4+.73*s*u+sin(id*3.13+s)*1.12+cos(id*1.87)*(3.2*u-1.4)]
      b.grid(35,5,(u,t)=>{
        const [q,r]=curve(u),x=q*s,y=r+(t-.5)*(woman?4.31:6.32)*(.16+Math.max(0,sin(PI*u))**.58)*(1-u*.417)
        b.point(...p([x,y,depth(x,y)+1.44]),shade(hairColor,.93+rand()*.61+.71*Math.abs(2*t-1)))
      })
      for(let j=0;j<(look.passer?52:173);j++){
        const u=rand()*.93,[a,h]=curve(u)
        const x=a*s,y=h+(rand()-.67)*(woman?6.5:8.72)*(1-u*.682)
        const x2=x+s*(1.39+u*3.599),y2=y+3.05*(1-u)-1.81*u
        line([x,y,depth(x,y)+1.61],[x2,y2,depth(x2,y2)+1.78],.202,rand()>.5?0x201710:0x392a21,.032,3)
      }
    }else{
      b.joint=2
      b.kind=glass
      oval(ex,ey,0,14.3,13.12,14.896,0x92816c,8)
      b.joint=look.gaze[s<0?1:0]
      oval(ex,ey,13.6,6.02,5.7,1.8,0x241811,7)
      oval(ex-1.85,ey+1.5,15.5,.83,.68,.31,0xfef7e4,4)
      b.joint=look.lids[s<0?1:0]
      b.kind=skin
      b.grid(8,4,(u,t)=>{
        const lon=(u-.5)*2.3,lat=.411+t*1.1,r=15.76
        b.point(...p([ex+sin(lon)*r*cos(lat),ey+r*sin(lat),r*cos(lat)*cos(lon)]),shade(tone,.76))
      })
      b.kind=hair
      b.joint=look.brows[s<0?1:0]
      b.grid(9,2,(u,t)=>{
        const x=s*(10+44*u),y=10+6*sin(PI*u)-u+(2*t-1)*(3.5-2*u)
        b.point(...p([x,y,depth(x,y)+.91]),hairColor)
      })
    }
    b.joint=2
    yield
  }
  look.oralStart=b.p.length/3
  // The dental arch stays in the skull, with its lower counterpart
  // following the jaw. Set the incisors slightly behind the lip seam to
  // keep a relaxed or bilabial closure free from bright enamel flecks.
  b.kind=skin
  oval(0,lipsY-4,11.8,22.1,13.6,7.35,0x321217,hero?18:7)
  if(hero){
    for(const bottom of [false,true]){
      b.joint=bottom?look.jaw:2
      for(const sign of [-1,1]){
        let cursor=.05
        for(let i=0;i<3;i++){
          const width=(bottom?[5.5,5.9,6.4]:[7.7,6.55,5.64])[i]
          const x=sign*(cursor+width/2)
          const rim=bottom?-2.52:-2.12
          b.grid(6,5,(u,v)=>{
            const X=x+width*(u-.5),edge=1-Math.cos(PI*(u-.5))
            const wear=.14*sin(id*7.13+i*2.1+sign)+.11*(u-.5)*sign
            const y=lipsY+rim+(bottom?-1:1)*(.48*edge+v*6.47+.16*i+.12*sin(x)+wear)
            const z=(bottom?23.31:24.29)-.014*X*X+.23*(woman?1:0)-.28*edge+.21*sin(PI*v)
            const shadow=(bottom?.46:.74)*(.99-.112*i)*(.85+.15*sin(v*PI)-.194*edge)
            b.point(...p([X,y,z]),shade(0xedd9c5,shadow,shadow*(1-.061*age),shadow*(1-.134*age)),u,v+7)
          },false,bottom)
          cursor+=width+.053
        }
      }
    }
    b.joint=look.tongue
    oval(0,lipsY-6.94,15.8,14.5,4.7,5.95,0x672d31,13)
    b.joint=2
  }
  look.oralEnd=b.p.length/3
  yield
  if(hero&&style){
    b.kind=hair
    // Whiskers emerge directly from the skin surface, with longer hairs at
    // the chin. The underlying face retains its ambient beard shading.
    for(let j=0;j<(look.passer?2140:9200);j++){
      if(j%700===699)yield
      const x=rand()*135-67.5,y=rand()*110-118,z=depth(x,y)
      const density=beard(x,y,z,style)
      if((Math.abs(x)<24&&y< -61&&y> -83)||z<-57||density<rand()*.978||density<.14||(y< -76&&z< -4))continue
      const side=Math.sign(x),len=(.81+rand()*(style===2?6.79:3.26))*(.81+.45*smooth(-61,-91,y))
      const dx=side*(rand()-.33)*len*(Math.abs(x)>26?.45:.87)
      const tip=[x+dx,y-len,z+.42+rand()*1.13]
      const base=[x,y,z+.122]
      const color=id===12?(rand()<.5?0x93877c:0x594e46):rand()>.94?0x47382c:rand()<.46?0x2d2018:0x181411
      b.quad(p([x-.16,y,z+.147]),p([x+.151,y,z+.226]),p(tip),p(tip),shade(color,1.38))
    }
    for(const side of [-1,1])for(let k=0;k<135;k++){
      const t=rand(),x=(.41+t*22)*side,y=-54.9-6.21*t-rand()*3.94,z=depth(x,y)
      const q=(Math.abs(x)+1.14+2.65*t)*side,v=Math.max(-68.1,y-(1-t)*3.91-3.75)
      const tip=[q,v,Math.max(z,depth(q,v))+.617]
      if(z>12)b.quad(p([x-.272,y,z+.3]),p([x+.26,y,z+.381]),p(tip),p(tip),hairColor)
    }
  }
  if(id===2||id===12){
    yield
    b.kind=hair
    // The fuller beard follows the jaw and fills out at the chin.
    for(let k=0;k<930;k++){
      const x=(rand()-.5)*101,y=-89-rand()*15,z=depth(x,y)
      if(z<0||beard(x,y,z,style)<.45)continue
      const tip=[x+(rand()-.53)*3,y-3-rand()*(id===12?14:5),z+rand()*.8]
      b.quad(p([x-.23,y,z+.16]),p([x+.23,y,z+.14]),p(tip),p(tip),id===12?(rand()<.7?0x6a5e54:0xa3917d):rand()>.32?0x211713:0x372821)
    }
  }
  if(hero){
    // Project forehead creases and crow’s feet onto each individual face.
    if(age>.31){
      b.kind=skin
      for(let j=0;j<3;j++){
        const points=[]
        for(let i=-11;i<=11;i++){
          const x=i*3.36
          const y=26+6*j+1.18*sin(.124*x+.63*j+id*.13)+.77*cos(.173*x)+.043*x
          points.push([x,y,depth(x,y)+.07])
        }
        stroke(points,t=>age*(j===1?.328:.241)*sin(PI*t),shade(tone,1-.32*age),4)
      }
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const fold=[]
          for(let k=0;k<=9;k++){
            const x=s*(43.1+k*1.58),y=-1.42-1.47*j+(1-j)*k*.456-.24*k+sin(k*.4)*.59
            fold.push([x,y,depth(x,y)+.15])
          }
          stroke(fold,t=>age*.327*sin(PI*t),shade(tone,1-.34*age),4)
        }
      }
    }
    yield
    // Individually placed pigmentation, avoiding the lid and lip seams.
    // This seed is independent from the hair seed so the face stays the
    // same across a change of haircut.
    const fleck=rng(id*619+434)
    b.kind=skin
    for(let i=0;i<42;i++){
      const x=(fleck()>.5?1:-1)*(22+fleck()*30)
      const y=-13-fleck()*29,z=depth(x,y)
      if(z<1)continue
      const size=.19+.42*fleck()**2
      oval(x,y,z+1.13,size,size*.81,.36,shade(tone,.64+fleck()*.26),4)
    }
  }
  if(id===0) {
    // Healed diagonal scar on the cheek and a shallow nick across the brow.
    for(let j=0;j<2;j++){
      const pts=[]
      for(let i=0;i<12;i++){
        const x=-(31+i*1.49),y=-27+i*1.084+j*.77
        pts.push([x,y,depth(x,y)+.35])
      }
      stroke(pts,t=>.49*sin(PI*t),j?0x804930:0xb77557,4)
    }
  }
  if(woman){
    b.kind=metal
    if(hero&&id!==4&&id!==8){
      const z=depth(12,-35.1)
      oval(12,-35.1,z+.52,1.33,1.21,.98,0xf3bb6c,9)
      oval(12,-34.91,z+1.34,.59,.61,.51,0xffe7c5,7)
    }
    for(const s of [-1,1]){
      const a=[s*72,-45,-61]
      const colour=(id===4||id===8)?0xc2c9cb:0xefbb62
      oval(...a,3.6,3.77,3.12,colour,9)
      if(hero&&(id===4||id===8)){
        const hoop=id===4?7.9:10.5
        const ring=Array.from({length:19},(_,i)=>[a[0]+s*hoop*cos(i*TAU/18),a[1]-hoop+hoop*sin(i*TAU/18),a[2]+2*cos(i*TAU/18)])
        stroke(ring,.84,colour,5)
        if(id===8)oval(a[0],a[1]-2*hoop-3,a[2],3.64,4.51,3,0xcc5451)
        continue
      }
      if(hero){
        line(a,[a[0],-56,-61],.767,0xdeaf51)
        line([a[0],-56,-61],[a[0],-62,-61],1.47,0xb88d50,6.147,12)
        for(let k=0;k<8;k++)oval(a[0]+cos(k*PI/4)*5,-63,-61+sin(k*PI/4)*5,1.1,1.86,1.12,0xe2d1a8,5)
      }
    }
  }
  if(id===2) {
    b.kind=glass
    for(const s of [-1,1]){
      const rim=t=>{
        const dx=cos(t),dy=sin(t)
        const x=36.76+27*Math.sign(dx)*Math.pow(Math.abs(dx),.67)*(1+dy*.064)
        const y=17.61*Math.sign(dy)*Math.pow(Math.abs(dy),.682)-1.828
        return [x*s,y,36-(x-30)*.352+y*.089]
      }
      const points=[]
      for(let i=0;i<=30;i++)points.push(rim(i*TAU/30))
      b.grid(30,6,(u,t)=>{
        const [x,y,z]=rim(u*TAU)
        b.point(...p([mix(36.76*s,x,t),mix(-1.83,y,t),mix(37,z,t**1.321)]),shade(0x29312d,.68+.032*y*t))
      },true)
      b.kind=hair
      stroke(points,2.342,0x151413,7)
      stroke([[s*61,9.9,24.9],[s*70,11,18],[s*79,6,-33],[s*75,3,-84]],2.33,0x191917,7,8)
      b.kind=metal
      oval(s*61,10,27.169,1.471,1.313,1.441,0xe6bc73)
      b.kind=glass
    }
    stroke([[-11,7.8,43],[0,9.311,44],[11,7.8,43]],2.742,0x181718,8)
    b.kind=metal
    stroke([[-12,7.71,45.5],[0,9.4,46.41],[12,7.71,45.5]],.612,0xba945e,6)
    for(const s of [-1,1]){
      stroke([[s*59.1,9.6,30.42],[s*65,9.6,27.53],[s*70,10,20.51]],1.068,0xc7a265,6)
    }
  }
  b.kind=hair
  look.hairStart=b.p.length/3
  yield
  yield* hairstyle(b,look,rand,p,oval)
  yield
  if(look.uniform)headwear(b,id)
}

function* hairstyle(b,{id,detail:hero,uniform,woman,large,hairColor:baseColor,style,tail,passer,senior},rand,p,oval){
  const hairColor=senior?0x534e4b:baseColor
  const loose=id===0&&!style,bun=woman&&!style&&id!==7&&id!==11,short=large||id===12||id===13||style===1
  const crop=!woman&&style===1,sweep=!woman&&style===2
  const bob=woman&&style===1,pony=woman&&style===2
  const base=woman?-64.43:-73.4
  // A fitted underlayer, with the temple set away from the ears and the
  // nape tapering toward the neck. Brush from the roots in the comb direction.
  function scalp(u,t,r=0){
    const a=u*TAU,d=cos(a),w=sin(a)
    const ridge=3.16*cos(a*5)+1.09*sin(a*13)+.83*cos(26*a+id)
    const hairline=3*sin(id+a*3)+1.6*cos(14*a+id)+((id===2||id===13)?8:0)*smooth(.52,.83,Math.abs(w))*Math.max(d,0)
    const edge=hairline+(woman?56:loose?52:61)+(id===4?-10*w:id===11?15*w:id===7?12*w:id===13?5*w:0)-18*Math.abs(w)**2-28*smooth(.76,.44,d)-18*smooth(.38,.01,d)-(short?68:81)*smooth(.04,-.849,d)+ridge
    const y=mix(edge,117.43,t)
    const q=Math.sqrt(Math.max(.002,1-(Math.max(0,y)/117.5)**2.579))
    const taper=1-.22*smooth(-12,-85,y)
    const x=w*(woman?77.4:80.68)*q*taper
    const z=base+d*(woman?92+9*smooth(.05,-.76,d):104+(d<0?5:0))*q*taper
    const f=smooth(44,113,y)
    return [x+r*w*(1-.68*f),y+r*f,z+r*d*(1-.68*f)]
  }
  const at=(u,t,r=0)=>{
    const wave=cos(55*u+4*t)+sin(87*u-t*3)
    return scalp(u,t,r+(loose?3.1:1)*wave*sin(t*PI))
  }
  b.kind=groom
  b.grid(hero?82:19,hero?31:7,(u,t)=>{
    const shadeRoot=crop?.88+1.19*smooth(.35,0,t):short?.96+.4*smooth(.38,0,t):.98
    b.point(...p(at(u,t)),shade(hairColor,shadeRoot*(.813+rand()*.287)),u*2.5,t)
  })
  b.kind=hair
  if(hero){
    // A broken hairline of fine tapered roots hides the sharp edge of a
    // fitted scalp. A separate seed keeps styles stable for each character.
    const sprout=rng(60221+id)
    const count=passer?129:238
    for(let i=0;i<count;i++){
      const u=1+(sprout()-.5)*.515
      const side=woman?Math.sign(u-1):1
      const h=.083+.144*sprout(),length=1.44+sprout()**2*4.6
      const a=scalp(u+.026*side,h,.62)
      const mid=scalp(u+.01*side,h*.25,.82)
      const tip=scalp(u,0,.22)
      tip[1]-=length
      tip[2]-=.23*length
      const w=.103+sprout()*.36
      const tint=shade(hairColor,1.23+sprout()*.92)
      b.quad(p([a[0]-w,a[1],a[2]]),p([a[0]+w,a[1],a[2]]),p([mid[0]+w,mid[1],mid[2]]),p([mid[0]-w,mid[1],mid[2]]),tint)
      b.quad(p([mid[0]-w,mid[1],mid[2]]),p([mid[0]+w,mid[1],mid[2]]),p(tip),p(tip),tint)
    }
  }
  yield
  oval(0,107,base,29,11,34,hairColor,hero?17:8)
  if(id===12){
    b.kind=cloth
    b.loft(0,0,-.022,[[1.686,.091,.113],[1.693,.092,.114],[1.752,.087,.111],[1.77,.046,.07],[1.771,0,0]],0xeae4d7)
    b.loft(0,0,-.022,[[1.692,.092,.115],[1.704,.092,.115]],0xbfa977)
    return
  }
  if(uniform&&(id===6||id===9))return
  if(bun){
    if(hero){
      b.grid(25,14,(u,v)=>{
        const a=u*TAU,h=(v-.5)*PI,r=cos(h)
        b.point(...p([48*cos(a)*r,46*sin(h)-5,-177+47*sin(a)*r]),hairColor)
      },true,true)
    }else{
      oval(0,1,-177,49,45,47,hairColor,10)
      oval(-4,-16,-186,43,34,37,hairColor,8)
    }
  }else if(woman&&!style){
    if(id===7)b.loft(0,0,.094,[[1.21,.012,.016,.09],[1.309,.046,.058,.084],[1.479,.034,.06,.061],[1.58,.048,.052,.016],[1.622,.038,.046]],hairColor,10)
    else b.loft(0,0,.06,[[1.385,.087,.056,.042],[1.456,.116,.074,.027],[1.58,.088,.062],[1.65,.077,.063]],hairColor,12)
  }
  if(!hero||id===4||id===13){
    if(!hero&&!woman&&[5,6,9,10].includes(id)){
      oval(0,91,-55,61,30,63,hairColor,9)
      oval(15,76,-23,48,32,38,hairColor,8)
    }
    if(id===13||id===4){
      b.kind=metal
      for(const s of [-1,1]){
        const count=hero?34:12
        const lens=Array.from({length:count+1},(_,i)=>{
          const q=i*TAU/count,shape=x=>Math.sign(x)*Math.pow(Math.abs(x),id===13?.66:.94)
          return [s*(31+22*shape(cos(q))),14*shape(sin(q))-2,30-6*cos(q)]
        })
        b.path(lens.map(p),id===13?.0012:.00173,id===13?0x887054:0x2c2520,6)
        if(hero){
          // The temple bends out to clear the cheek, then hooks behind
          // the ear. Leave the bridge and the outer hinge visible in profile.
          const hinge=id===13?0xac8e65:0x514032
          const arm=[[52,4,24],[61,4,22],[71,5,8],[76,5,-21],[78,3,-53],[74,-5,-71],[72,-18,-80]]
          b.path(arm.map(([x,y,z])=>p([s*x,y,z])),t=>.0015+.00071*t*t,0x342825,5,12)
          oval(53*s,4,24,2.49,1.84,1.5,hinge,6)
          oval(10*s,-4,27,1.77,4.11,1.9,hinge,7)
        }else b.tube(p([s*50,4,22]),p([s*75,6,-63]),.0017,0x342825,4)
      }
      b.tube(p([-10,1,32]),p([10,1,32]),.0016,0x382a20,4)
    }
    if(!hero)return
  }
  b.kind=groom
  // Narrow ribbons share the strand texture, oriented along each length.
  // Surface normals change gradually through each lock to avoid faceting.
  function bundle(points,width,tone,axis=0){
    const steps=points.length-1
    const u0=rand(),mult=width*.012
    b.grid(2,steps,(u,t,i,k)=>{
      const [x,y,z]=points[k],a=Math.atan2(x,z-base)
      const spread=width*(.036+Math.pow(Math.max(0,sin(PI*t)),.57))
      const q=(u-.5)*2*spread
      const rise=i===1?spread*.134:0
      const point=axis===2?[x,y+q,z+rise]:axis===1?[x+rise*Math.sign(x),y+q,z]:
        [x+cos(a)*q+sin(a)*rise,y+rise*smooth(43,102,y),z-sin(a)*q+cos(a)*rise]
      b.point(...p(point),shade(tone,(i===1?1.096:.91)*(.86+.16*sin(t*PI))),u0+u*mult,t)
    })
  }
  const tint=()=>{
    // Vary whole locks, keeping the same random sequence and mesh topology.
    const q=rand()
    const [r,g,b]=shade(senior&&q>.8?0xaea99e:hairColor,.44+q**2*.63)
    return (r<<16)|(g<<8)|Math.floor(b)
  }
  // Close-cut sides follow the nape, with short bristles rising into
  // a textured crown. A longer side part is built as separate swept locks.
  if(crop){
    for(let j=0;j<516;j++){
      if(j%40===39)yield
      const u=rand(),v=.02+.916*rand(),length=.07+.13*rand(),pts=[]
      for(let i=0;i<=4;i++){
        const t=i/4
        pts.push(at(u+.015*t,Math.min(.998,v+length*t),(.43+v*4.5)*sin(t*PI)))
      }
      bundle(pts,.36+rand()*1.8,tint())
    }
    return
  }
  if(sweep){
    for(let j=0;j<369;j++){
      if(j%40===39)yield
      const f=rand(),r=rand(),pts=[],side=j<288?1:-1
      for(let i=0;i<=16;i++){
        const t=i/16,h=sin(t*PI),a=-.77+side*(side>0?2.75:1.41)*t+.06*r
        const [x,y,z]=at(a/TAU,.015+.79*f*(1-t*.83)+.29*h,1.4+h*(5+4*r))
        const volume=side>0?10+5*f+5*r:1+2*r
        pts.push([x+side*5*h,y+h*volume-2*t,z+(1-f)*h*10])
      }
      bundle(pts,.29+rand()**1.4*6.3,tint(),2)
    }
  }
  if(bob){
    // A tucked under cut. The forward ends stop below the cheek, leaving
    // the face and the earrings visible in profile.
    const lock=(u,t,r)=>{
      const a=(.181+.638*u)*TAU,w=sin(a),d=cos(a)
      const shape=sin(PI*t),edge=t**3
      const volume=smooth(-.08,.41,t)
      const x=w*(55+29*volume+8*shape-7*edge+3*sin(9*t+3*a)+r)
      const fall=t*(179+9*d+5*sin(6*a)+r+4*cos(3*a))
      return [x,90-fall,-68+(64+34*volume+10*shape+r)*d+13*edge]
    }
    b.grid(82,18,(u,t)=>b.point(...p(lock(u,t,-3)),shade(hairColor,.95+rand()*.21),2*u,t))
    for(let j=0;j<245;j++){
      if(j%40===39)yield
      const u=rand(),r=rand()*5,pts=[]
      for(let i=0;i<=16;i++)pts.push(lock(u+.006*sin(i*.43+3*r),i/16,r))
      bundle(pts,.37+rand()*3.79,tint())
    }
  }
  if(pony){
    // Two bones let the end follow a turn later than the tied base.
    const path=(u,t,w)=>{
      const a=u*TAU+t*.64
      const spread=(26+10*sin(PI*t)-15*t*t+w)
      return [cos(a)*spread+12*sin(6*t),-23-t*(228+11*sin(4*a)+w),-161-56*t-21*sin(PI*t)+spread*sin(a)]
    }
    b.joint=tail[0]
    b.blend=(_,y)=>[tail[1],smooth(1.53,1.416,y)]
    b.grid(34,19,(u,t)=>b.point(...p(path(u,t,-2)),hairColor,u,t),true)
    for(let j=0;j<148;j++){
      if(j%40===39)yield
      const u=rand(),pts=[],r=rand()*5
      for(let i=0;i<=15;i++)pts.push(path(u+.015*sin(i*.64+r),i/15,r))
      bundle(pts,.31+rand()*3.47,tint())
    }
    b.blend=null
    b.kind=cloth
    oval(3,-29,-163,31,14,31,0x862131,15)
    b.kind=groom
    b.joint=2
  }
  for(let j=0;j<(passer?52:woman?218:267);j++){
    if(j%40===39)yield
    const u=rand(),a=u*TAU,phase=rand()*TAU
    const width=(.31+rand()**1.42*5.242)*(short?.763:1)
    const pts=[]
    for(let i=0;i<=12;i++){
      const t=i/12,f=sin(t*PI)
      const v=woman?u-Math.sign(sin(a))*.151*t:u+.095*t+sin(t*6+phase)*.009
      const r=f*(short?3.48:woman?3.1:10.3)*(.76+.36*sin(phase+9*t))
      const [x,y,z]=at(v,t,r)
      const tip=(1-t)**4
      pts.push([x+tip*sin(phase)*1.6,y-tip*(width<1?9:2)*rand()+sin(t*12+phase)*.91,z])
    }
    bundle(pts,width,tint())
  }
  // Sweep from the temple to the back, layering a side part above the
  // hairline. Rafi has looser curls, Nila tucks hers into a twisted bun.
  for(let j=0;j<(passer?44:loose?221:139);j++){
    if(j%40===39)yield
    const side=rand()>.372?1:-1,h=rand(),r=rand(),pts=[]
    const width=.28+rand()**2*(loose?5.54:4.7)
    for(let i=0;i<=16;i++){
      const t=i/16,k=sin(t*PI),w=sin(9*t+r*TAU)
      const a=side*(t*(woman?2.996:2.33)+.09)-(large?.782:.143)
      const height=woman?(.903*h*(1-t*.86)+t*.196):h*(.864-.641*t)+(large?.172:.045)
      const outer=loose?5+w*2.9:large?6.2+2*w:3.56
      const [x,y,z]=scalp(a/TAU,height,2+outer*k)
      pts.push([x+w*(loose?2.3:.64),y+5.4*k+w*(loose?4.84:.97),z])
    }
    bundle(pts,width,tint(),1)
  }
  if(id===11||id===7||id===1||id===13){
    // A loose lock leaves the hairline and runs down one side of the face.
    // The dark inner mass is wrapped in fine flyaways at the silhouette.
    const s=id===13||id===7?-1:1
    const long=id===11
    for(let j=0;j<(long?121:57);j++){
      if(j%40===39)yield
      const strand=rand(),phase=rand()*TAU,points=[]
      const length=long?136+strand*56:38+strand*34
      for(let i=0;i<=19;i++){
        const t=i/19,bend=sin(t*PI)
        const x=s*(48+27*sin(Math.min(1,t*2)*PI*.5)+6*bend+3.71*sin(phase+t*6))
        const y=64+strand*8-t*length
        const z=-21+21*(1-t)-24*t+7*sin(phase+t*7)+11*strand
        points.push([x,y,z])
      }
      bundle(points,j%4?.75+3.04*strand:.32,tint())
    }
  }
  if(loose||id===7||id===4||id===13){
    // Layer hair over the forehead asymmetrically. Separate waves keep
    // the silhouette broken underneath the side part.
    for(let j=0;j<113;j++){
      if(j%40===39)yield
      const r=rand(),v=rand(),points=[],curl=id===0,side=id===7?1:-1
      for(let i=0;i<17;i++){
        const t=i/16,fall=(curl?31:17)*sin(PI*t)**1.17
        const [x,y,z]=scalp((side*(.12+t*1.042)+.1*r)/TAU,.28*r+.143,3.3+4*sin(PI*t))
        points.push([x+3.13*sin(6*t+v*3.59),y-fall*(1-r)+5*cos(7*t+v*3.7),z+8.7*sin(PI*t)+3*cos(v*4)])
      }
      const tone=id===13&&v>.75?0x7b7060:tint()
      bundle(points,.219+v**2*(curl?3.38:2.05),tone,2)
    }
  }
  if(bun){
    for(let j=0;j<111;j++){
      if(j%40===39)yield
      const a=TAU*rand(),pts=[],r=35+rand()*14
      for(let i=0;i<=13;i++){
        const theta=a+i*.129,q=sin(i*PI/13)
        const width=r-13*q
        pts.push([cos(theta)*width,-3+sin(theta)*width,-189-(37-r*.118)*q+3.7*cos(a*5)])
      }
      bundle(pts,.35+rand()*3.516,tint())
    }
  }
  if(loose||woman){
    for(let j=0;j<41;j++){
      if(j%40===39)yield
      const sign=j<29?1:-1,r=rand(),pts=[]
      for(let i=0;i<17;i++){
        const t=i/16,a=sign*(t*1.637+r*.21)-.136
        const [x,y,z]=scalp(a/TAU,(1-t)*r*.25,3.8)
        const curl=sin(t*10+r*5.8)*(loose?4:2.9)
        const fall=(loose?31:17)*r*sin(PI*t*.92)+t**3*(woman?23:16)
        pts.push([x+sign*2+curl,y-fall,z+5+curl])
      }
      bundle(pts,.18+rand()**2*.641,tint())
    }
  }
  if(loose){
    // Separate thin curls above the brow. Each has its own wave amplitude.
    for(let j=0;j<56;j++){
      if(j%40===39)yield
      const pts=[],r=rand(),q=rand()
      for(let i=0;i<14;i++){
        const t=i/13,h=sin(PI*t)
        const angle=-.91+t*(1.98+.5*q)
        const [x,y,z]=scalp(angle/TAU,.23*r+.124,4*h)
        const drop=(7+26*q)*sin(PI*t*.83)**2
        pts.push([x,y-drop+4.11*sin(t*8+r*5.26),z+(12+7*r)*h+3.83*sin(7*t+q*3)])
      }
      bundle(pts,.21+rand()*.583,tint(),2)
    }
    // Loose swept waves gather into a quiff and then fall at the temple.
    for(let j=0;j<194;j++){
      if(j%40===39)yield
      const pts=[],r=rand(),q=rand()
      const thin=j<72
      for(let i=0;i<=16;i++){
        const t=i/16,h=sin(t*PI)
        const w=sin(8*t+q*3.18+r*1.9)+.43*cos(14*t+q*4.39+r*4.16)
        const a=-.827+t*2.379
        const [x,y,z]=scalp(a/TAU,r*.733+.007,4*h)
        pts.push([x+t*h*8,y+h*(3+10*r)+(thin?5.7:3.75)*w-11*t*t-8.6*(1-r)**2,z+h*(4+8*r)+4.1*w])
      }
      bundle(pts,thin?.29+rand()*.71:1.31+rand()*3.7,tint(),2)
    }
  }
}
