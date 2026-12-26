import {cloth,khadi,leather,skin,shade as tint,mix,smooth,sat,PI,TAU,sin,cos} from './human-geometry.js'
import {append} from './portrait-face.js'
import {complete} from './build-ahead.js'

// Clothes draped in Blender. Colours, dyes and weave still come from the
// wearer, so one drape serves everybody of the same build.
const rgb=c=>typeof c==='number'?[(c>>16)&255,(c>>8)&255,c&255]:c
export const blend=(a,b,t)=>rgb(a).map((v,i)=>mix(v,rgb(b)[i],t))
const find=(parts,name)=>parts.filter(p=>p.part===name)
export const has=(parts,name)=>!!parts?.some(p=>p.part===name)

// Body cloth follows the chest, then the hips, then whichever leg is under
// it. A sleeve hands over from the chest across the armhole and bends with
// the elbow and wrist. Four influences are enough anywhere on one garment.
function drape(sides){
  const [left,right]=sides
  return (x,y,arm)=>{
    if(arm>0){
      const {arm:upper,elbow,wrist}=x<0?left:right
      const low=smooth(1.134,1.019,y)*arm,hand=smooth(.826,.766,y)*low
      return hand>0?[upper,elbow,wrist,1,arm-low,low-hand,hand,1-arm]:[1,upper,elbow,0,1-arm,arm-low,low,0]
    }
    if(y>.942){const hip=smooth(1.07,.942,y);return [1,0,0,0,1-hip,hip,0,0]}
    const leg=smooth(.942,.80,y),side=smooth(-.133,.133,x)
    return [0,left.leg,right.leg,0,1-leg,leg*(1-side),leg*side,0]
  }
}
function legs(sides){
  const [left,right]=sides
  return (x,y)=>{
    const own=x<0?left:right
    if(y<=.693){const low=smooth(.517,.398,y);return [own.leg,own.knee,0,0,1-low,low,0,0]}
    const hip=smooth(.716,.892,y),side=mix(x<0?0:1,smooth(-.04,.04,x),smooth(.70,.79,y))
    return [0,left.leg,right.leg,0,hip,(1-hip)*(1-side),(1-hip)*side,0]
  }
}

// `over` picks the light baked beneath a scarf, `floor` is the deepest shade.
// `top` leaves out what a long shirt always covers. `reshape` moves a hem or
// cuff to another length.
export function wearPart(b,look,parts,name,colour,{kind=cloth,dye=false,over=false,lift=1,bind,scale,top=9,skip,reshape,sleeve,floor=skip?.8:0}={}){
  const c=rgb(colour),s=sleeve&&rgb(sleeve.colour)
  for(let part of find(parts,name)){
    const {shade,weight,arm,uv,position:p,index}=part,light=over&&weight||shade
    if(top<9||skip){
      const keep=[]
      for(let i=0;i<index.length;i+=3){
        const t=[index[i],index[i+1],index[i+2]]
        if(t.some(v=>p[v*3+1]<top)&&!(skip&&t.every(v=>skip(p[v*3+1],arm?.[v]??0))))keep.push(...t)
      }
      part={...part,index:keep}
    }
    if(reshape)part={...part,position:reshape(part)}
    // Sleeves are stored far up the pattern, so v tells them from the body.
    const cloths=sleeve&&(i=>uv[i*2+1]>6||skip&&p[i*3+1]>1)
    b.dye=dye
    append(b,look,part,{kind,bind:(x,y,z,i)=>{
      b.skin=bind(x,y,arm?arm[i]/255:0,z)
      if(cloths){const on=cloths(i);b.kind=on?sleeve.kind:kind;b.dye=on?sleeve.dye:dye}
    },
      uv:scale&&uv&&((x,y,z,i)=>[uv[i*2]*scale[0],uv[i*2+1]*scale[1]]),
      tone:i=>{const q=lift*(.44+.56*Math.max(floor,light[i]/255)),t=cloths?.(i)?s:c;return [t[0]*q,t[1]*q,t[2]*q]}})
    b.dye=false;b.skin=null
  }
}

// The middle of a hanging arm, as in scripts/portrait-cloth.py.
const forearm=[[.70,-.066],[.77,-.056],[.81,-.05],[.86,-.04],[.92,-.026],[.97,-.013],[1.02,-.001],[1.06,.008],[1.10,.012],[1.16,.01],[1.25,.005],[1.369,.001],[1.45,0]]
const between=(rows,y,k=1)=>{
  const i=Math.min(rows.length-2,Math.max(0,rows.findIndex(r=>r[0]>=y)-1)),p=rows[i],q=rows[i+1]
  return mix(p[k],q[k],sat((y-p[0])/(q[0]-p[0])))
}
export const armAxis=(w,y)=>{
  const t=sat((1.369-y)/.294),u=sat((1.075-y)/.275)
  return [.198*w+.05*t-.001*u-.03*smooth(1.36,1.43,y),between(forearm,y)]
}
// Bare skin from the wrist to just inside the cuff.
const limbs=[[.762,.0195,.0255],[.79,.0205,.0265],[.82,.0235,.028],[.87,.030,.033],[.93,.0365,.039],[.99,.040,.0425],[1.035,.040,.043],[1.075,.0375,.0405],[1.12,.0385,.043],[1.18,.0425,.048],[1.26,.0455,.0515]]
// Where the sculpted hand meets the forearm: size, then the reach of its
// outline to the side and to the front, measured at the wrist.
const handSize=({woman,large})=>woman?.868:large?1.043:.953
const wristRing=q=>[.003-.001*q,.0195*q,.0204*q]
export function bareArm(b,look,s,cuff,bones,palm){
  const {elbow,wrist,arm:upper}=bones,{woman,large,w,tone}=look,q=woman?.86:large?1.12:1,c=rgb(tone),end=cuff+.045,n=look.detail?Math.max(4,Math.round((end-.762)*34)):end>1?5:2
  b.kind=skin;b.joint=elbow
  b.blend=(_,y)=>y<.9?[wrist,smooth(.826,.766,y)]:[upper,smooth(1.019,1.134,y)]
  b.grid(look.detail?16:7,n,(u,v)=>{
    const y=mix(.762,end,v),[x,z]=armAxis(w,y),a=u*TAU,ca=cos(a),sa=sin(a),hide=smooth(cuff-.012,cuff+.02,y)
    // Forearm muscle sits towards the outside and the front, the elbow behind.
    const swell=.0035*Math.max(0,cos(a+.7))*smooth(.86,.96,y)*smooth(1.06,.98,y),bone=.004*Math.max(0,sa)**3*smooth(1.035,1.07,y)*smooth(1.115,1.08,y)
    const tuck=.008*hide,r=between(limbs,y)*q+swell-tuck,d=between(limbs,y,2)*q+swell+bone-tuck
    const inner=.5+.5*cos(a+PI*.8),k=(.90+.05*inner-.03*bone*200)*(1-.6*hide)
    // The forearm narrows to the outline of the sculpted hand, then slips inside it.
    const near=palm==null?0:smooth(.86,.806,y),slip=.007*smooth(.800,.784,y),[mid,rx,rz]=wristRing(handSize(look))
    b.point(s*mix(x+r*ca,palm+mid+(rx-slip)*ca,near),y,mix(z+d*sa,-.057+(rz-slip)*sa,near),[c[0]*k,c[1]*k*(1+.02*inner),c[2]*k*(1+.03*inner)])
  },true,s>0)
  b.blend=null
}
// Move hems and cuffs between lengths without cutting the cloth again.
const lengths=({hem,cuff},from,w)=>(hem&&Math.abs(hem-from.hem)>.004)||(cuff&&Math.abs(cuff-from.cuff)>.004)?({position:p,arm})=>{
  const out=Float32Array.from(p),knee=.80,elbow=1.13
  for(let i=0;i<out.length;i+=3){
    const y=out[i+1],a=arm?arm[i/3]/255:0
    if(a>.5){
      if(!cuff||y>elbow)continue
      const h=elbow-(elbow-y)*(elbow-cuff)/(elbow-from.cuff),s=out[i]<0?-1:1
      const [x0,z0]=armAxis(w,y),[x1,z1]=armAxis(w,h)
      // The opening for a wrist is too narrow for a forearm.
      const dx=out[i]*s-x0,dz=out[i+2]-z0,far=Math.hypot(dx,dz)||1,k=1+Math.max(0,between(limbs,h)-between(limbs,y))*1.1/far
      out[i]=s*(x1+dx*k);out[i+1]=h;out[i+2]=z1+dz*k
    }else if(hem&&y<knee)out[i+1]=knee-(knee-y)*(knee-hem)/(knee-from.hem)
  }
  return out
}:null

// Where each garment ends in the packs.
const cut={kameez:{hem:.545,cuff:.81},panjabi:{hem:.58,cuff:.812},shirt:{hem:.872,cuff:1.135},resort:{hem:.858,cuff:1.128},jacket:{hem:.896,cuff:.938}}
export const garmentOf=({cut:tailored,woman,id,hero})=>woman?'kameez':tailored||id===12?'panjabi':id===0&&hero?'jacket':id===2&&hero?'resort':'shirt'

export function garment(b,look,parts,{colour,trim,edge,kind,dye,sleeve,scale,hem,cuff}){
  const name=garmentOf(look),bind=drape(look.sides),over=look.woman&&!look.uniform
  const resize=lengths({hem,cuff},cut[name],look.w)
  // A kameez lies a little closer wherever the scarf covers it, so that no
  // fold of it breaks through.
  const reshape=over?part=>{
    const out=Float32Array.from(resize?resize(part):part.position),{normal:n,shade,weight}=part
    if(weight)for(let i=0;i<weight.length;i++){
      const k=.0085*sat(1.9*(1-weight[i]/Math.max(1,shade[i]))-.12)
      for(let j=0;j<3;j++)out[i*3+j]-=n[i*3+j]*k
    }
    return out
  }:resize
  // Under a buttoned waistcoat only the skirt and the sleeves can be seen,
  // and what is left of the kurta lies closer to the body.
  const vest=look.formal&&has(parts,'koti'),tuck=vest?part=>{
    const out=Float32Array.from(reshape?reshape(part):part.position),{normal:n,arm}=part
    for(let i=0;i<out.length;i+=3){
      const k=.007*smooth(.93,.99,out[i+1])*(1-smooth(70,215,arm?.[i/3]??0))
      for(let j=0;j<3;j++)out[i+j]-=n[i+j]*k
    }
    return out
  }:reshape
  wearPart(b,look,parts,name,colour,{kind,dye,over,bind,scale,reshape:tuck,sleeve,skip:vest&&((y,arm)=>y>1.0&&arm<40)})
  if(vest)wearPart(b,look,parts,'koti',0xd4d2bf,{kind,dye:1,bind,scale,floor:.78})
  if(name==='jacket'||name==='shirt'||name==='resort')wearPart(b,look,parts,name+'-cuff',colour,{kind,dye,bind,scale,reshape,lift:.86})
  else for(const end of ['hem','cuff'])wearPart(b,look,parts,name+'-'+end,trim??colour,trim==null?{kind,dye,bind,reshape,lift:.92}:{bind,over,reshape})
  wearPart(b,look,parts,name+'-neck',look.uniform?colour:edge,{bind,over})
  if(name==='jacket'){
    wearPart(b,look,parts,'tee',0x2f2b28,{bind})
    // The ribbed neckline of the T-shirt.
    const edge=neckOf(parts,'tee')
    b.joint=1;b.blend=null
    b.path(Array.from({length:19},(_,i)=>{const a=(i/18-.5)*2.5,[r,y]=edge.at(a);return [sin(a)*(r+.0015),y-.003,throat-cos(a)*(r+.0015)]}),.0042,tint(0x2f2b28,.8),6)
  }
}
export function orna(b,look,parts,{colour,trim,kind=khadi,dye=false}){
  // Loose ends hang from their own joints where a rig has them.
  const rig=look.clothRig
  const bind=(x,y,arm,z)=>{
    if(rig&&z>.05&&y<1.36){
      const {upper,end}=rig[x>0?0:1],loose=smooth(1.36,1.24,y),low=smooth(1.223,1.018,y)*loose
      return [1,upper,end,0,1-loose,loose-low,low,0]
    }
    const hip=smooth(1.05,.86,y)
    return [1,0,0,0,1-hip,hip,0,0]
  }
  wearPart(b,look,parts,'orna',colour,{kind,dye,bind,lift:1.08,floor:.62})
  wearPart(b,look,parts,'orna-border',trim,{bind,lift:1.08})
}
export function trousers(b,look,parts,{colour,kind,hem}){
  // A long shirt swings with both legs at once. Legs beneath it are drawn
  // slimmer so that a stride never carries them through the cloth.
  const slim=hem&&(({position:p})=>{
    const out=Float32Array.from(p),x0=.089*look.w
    for(let i=0;i<out.length;i+=3){
      const k=.34*smooth(hem-.01,hem+.11,p[i+1]),c=x0*Math.sign(p[i])*smooth(0,.05,Math.abs(p[i]))
      out[i]+=(c-p[i])*k;out[i+2]+=(.006-p[i+2])*k
    }
    return out
  })
  wearPart(b,look,parts,has(parts,'salwar')?'salwar':'trouser',colour,{kind,bind:legs(look.sides),top:hem?hem+.24:9,reshape:slim})
}

// Hands and shoes are modelled once, for the right side of the body.
function limb(b,look,part,s,{place,tone,stretch=1,kind,bind}){
  const flip=s<0,{normal:n,index}=part
  const mirrored=flip||stretch!==1?{...part,normal:Float32Array.from(n,(v,i)=>i%3===0?v*s:i%3===2?v/stretch:v),
    index:flip?index.map((v,i)=>index[i%3===0?i:i%3===1?i+1:i-1]):index}:part
  const {position:p}=part
  append(b,look,{...mirrored,position:Float32Array.from(p,(v,i)=>place(p[i-i%3],p[i-i%3+1],p[i-i%3+2])[i%3])},{kind,tone,bind})
}
const gauss=(x,m,s)=>Math.exp(-(((x-m)/s)**2))
export function hand(b,look,parts,s,h,elbow,wrist){
  const part=find(parts,'hand')[0],{position:p,shade}=part,{woman,large}=look
  const q=handSize(look),c=rgb(look.tone)
  limb(b,look,part,s,{kind:skin,stretch:.737,bind:(x,y)=>{const t=smooth(.766,.826,y);b.joint=wrist;b.blend=t?()=>[elbow,t]:null},place:(x,y,z)=>{
    // The open end of the hand lies under the skin of the arm.
    const k=1-.24*smooth(-.001,.012,y)
    return [h+s*((x*q-y*q*.042)*k+.003),.8+y*q,-.057+z*q*.737*k]
  },tone:i=>{
    // The palm is lighter, knuckles and fingertips are warmer.
    const x=p[i*3]*q,y=p[i*3+1]*q,palm=smooth(.002,-.014,x)*smooth(-.105,-.064,y)
    const warm=gauss(y,-.076,.013)*(1-palm)+gauss(y,-.124,.012)*(1-palm)+smooth(-.12,-.155,y),k=mix(.76+.2*Math.min(1,shade[i]/120),1.04,smooth(-.055,-.004,y))
    return [c[0]*k*(1+.10*palm+.05*warm),c[1]*k*(1+.075*palm-.05*warm),c[2]*k*(1+.09*palm-.06*warm)]
  }})
}
// Colours: sole, upper, laces.
const shoes={sneaker:[0xcfc4ab,0x2c2d31,0xd9d0bd],loafer:[0x1d1816,0x3b241a],flat:[0x4b3122,0x7a4630],sandal:[0x3a2920,0x5b3a26],slipper:[0x23303c,0x2f4757]}
export const footwear=({id,hero,uniform})=>hero?['sneaker','flat','loafer'][id]:id===3?'slipper':[7,10,13].includes(id)?'loafer':id===11||uniform&&id===8?'flat':'sandal'
// The same footwear for a figure across the street.
export function plainFeet(b,look,x){
  const {woman,large}=look,q=woman?.93:large?1.05:1,name=footwear(look),[sole,upper]=shoes[name],open=name==='sandal'||name==='slipper'
  const at=(rows,colour,sides)=>b.loft(x,0,-.053*q,rows.map(([y,u,v,z=0,p=0])=>[y*q,u*q,v*q,z*q,p]),colour,sides)
  b.kind=skin
  b.tube([x,.064*q,.004],[x,.171,0],.036*q,look.tone,8,.041*q)
  b.kind=leather
  at([[.003,.046,.118],[.013,.048,.127],[.02,.047,.126]],sole,9)
  b.kind=open?skin:leather
  at([[.019,.042,.12],[.036,.043,.117,.002],[.056,.038,.088,.026],[.082,.033,.053,.05],[.1,.026,.034,.056]],open?look.tone:upper,9)
  b.kind=leather
  if(open)at([[.034,.047,.052,-.03],[.052,.0445,.045,-.022],[.064,.038,.034,-.014]],upper,9)
}
export function feet(b,look,parts,s,x,ankle,name=footwear(look)){
  const {woman,large,id}=look,q=woman?.93:large?1.05:1,[sole,upper,lace]=shoes[name],skinTone=rgb(look.tone)
  const place=(u,y,z)=>[x+s*u*q,y*q,z*q],bind=()=>{b.joint=ankle}
  const paint=(part,c,lift=1)=>i=>{const k=lift*(.2+.8*part.shade[i]/255);return [c[0]*k,c[1]*k,c[2]*k]}
  const leatherTone=woman&&id===4?rgb(0x6b3a2a):rgb(upper)
  for(const part of parts){
    const [kind,piece]=part.part.split('-')
    if(piece==='foot'&&(kind===name||name==='slipper'&&kind==='sandal'))limb(b,look,part,s,{kind:skin,place,bind,tone:i=>{
      const k=(.3+.7*part.shade[i]/255)*.92,m=part.rgb
      return skinTone.map((v,c)=>v*k*(m?m[i*3+c]/128:1))
    }})
    else if(kind!==name)continue
    else if(piece==='sole')limb(b,look,part,s,{kind:leather,place,bind,tone:paint(part,rgb(sole))})
    else limb(b,look,part,s,{kind:piece==='lace'?cloth:leather,place,bind,tone:paint(part,piece==='lace'?rgb(lace):leatherTone,1.15)})
  }
}

// Details made for the earlier shapes ------------------------------------
// Collars, buttons, pockets, badges and straps were placed on formulas for
// the chest and sleeve. Measure how far the draped cloth lies from those
// formulas in every direction and carry each detail across by that amount.
const T=96,H=72,low=.45,high=1.47
const row=y=>sat((y-low)/(high-low))*(H-1)
class Radii{
  constructor(){this.r=new Float32Array(T*H);this.edge=null}
  put(a,y,r){const i=(Math.round((a/TAU+1)*T)%T)+T*Math.round(row(y));if(r>this.r[i])this.r[i]=r}
  // Fill what no sample reached from its neighbours, round first, then down.
  settle(){
    const {r}=this
    for(let j=0;j<H;j++){
      const line=r.subarray(j*T,j*T+T)
      if(!line.some(Boolean))continue
      const from=line.slice()
      for(let i=0;i<T;i++)if(!from[i])for(let d=1;d<T;d++){
        const v=from[(i+d)%T]||from[(i-d+T)%T]
        if(v){line[i]=v;break}
      }
    }
    for(const step of [1,-1])for(let j=step>0?1:H-2;j>=0&&j<H;j+=step)if(!r[j*T])r.copyWithin(j*T,(j-step)*T,(j-step)*T+T)
    // Average the folds: a pocket lies across them.
    const soft=r.slice()
    for(let j=0;j<H;j++)for(let i=0;i<T;i++)r[j*T+i]=.5*soft[j*T+i]+.25*(soft[j*T+(i+1)%T]+soft[j*T+(i+T-1)%T])
    return this
  }
  at(a,y){
    const u=((a/TAU)%1+1)%1*T,v=row(y),i=Math.floor(u),j=Math.min(H-2,Math.floor(v)),f=u-i,g=v-j,{r}=this
    const p=r[j*T+i%T],q=r[j*T+(i+1)%T],s=r[j*T+T+i%T],t=r[j*T+T+(i+1)%T]
    return mix(mix(p,q,f),mix(s,t,f),g)
  }
}
function* measure(parts,name,reshape,wanted,polar){
  const out=new Radii()
  for(const part of parts){
    if(part.part!==name&&!part.part.startsWith(name+'-'))continue
    const p=reshape?reshape(part):part.position,{index,arm}=part
    for(let i=0;i<index.length;i+=3){
      if(i%2400===2397)yield
      const [a,b,c]=[index[i],index[i+1],index[i+2]]
      if(!wanted(p,a*3,arm?arm[a]/255:0))continue
      for(let u=0;u<=4;u++)for(let v=0;v<=4-u;v++){
        const w=4-u-v,f=k=>(p[a*3+k]*u+p[b*3+k]*v+p[c*3+k]*w)/4
        out.put(...polar(f(0),f(1),f(2)))
      }
    }
  }
  return out.settle()
}
const around=(cx,cz)=>(x,y,z)=>[Math.atan2(x-cx,cz-z),y,Math.hypot(x-cx,z-cz)]
function* formula(fn,polar){
  const out=new Radii()
  for(let j=0;j<H;j++){
    if(j%18===17)yield
    const y=mix(low,high,j/(H-1)),line=[]
    for(let i=0;i<=T;i++){const [a,,r]=polar(...fn(i/T*TAU,y));line.push([a,r])}
    // Read the outline back at even angles.
    for(let i=0;i<T;i++){
      const want=i/T*TAU
      const near=v=>((v-want+3*PI)%TAU)-PI
      let best=null,b=near(line[0][0])
      for(let k=0;k<T;k++){
        const a=b
        b=near(line[k+1][0])
        if((a<=0&&b>=0||a>=0&&b<=0)&&Math.abs(a-b)<1){best=mix(line[k][1],line[k+1][1],a===b?0:a/(a-b));break}
      }
      out.r[j*T+i]=best??line[i][1]
    }
  }
  return out
}
// Height at which the outline of the shoulder passes a distance from the neck.
const ridge=(radii,x)=>{
  let y=1.465
  while(y>1.30&&Math.min(radii.at(PI/2,y),radii.at(-PI/2,y))<x)y-=.003
  return y
}
// Top of the shoulder at a distance from the neck, sleeves included.
const crestSteps=30,crestX=i=>.05+i*.007
function crestOf(parts,name,reshape){
  const top=new Float32Array(crestSteps)
  for(const part of parts){
    if(part.part!==name)continue
    const p=reshape?reshape(part):part.position,{index}=part
    for(let i=0;i<index.length;i++){
      const a=index[i]*3,b=index[i%3===2?i-2:i+1]*3
      for(let k=0;k<4;k++){
        const x=Math.abs(mix(p[a],p[b],k/4)),y=mix(p[a+1],p[b+1],k/4),z=mix(p[a+2],p[b+2],k/4),j=Math.round((x-.05)/.007)
        if(j>=0&&j<crestSteps&&Math.abs(z)<.045&&y>top[j])top[j]=y
      }
    }
  }
  for(let j=crestSteps-2;j>=0;j--)if(!top[j])top[j]=top[j+1]
  for(let j=1;j<crestSteps;j++)if(!top[j])top[j]=top[j-1]
  return top.map((y,j)=>.25*top[Math.max(0,j-1)]+.5*y+.25*top[Math.min(crestSteps-1,j+1)])
}
// The edge of the neck opening, as radius and height round the throat.
const throat=-.0115
function neckOf(parts,name){
  const n=48,r=new Float32Array(n).fill(9),h=new Float32Array(n)
  for(const {part,position:p,index} of parts){
    if(part!==name&&part!==name+'-neck')continue
    for(let i=0;i<index.length;i++){
      const a=index[i]*3,b=index[i%3===2?i-2:i+1]*3
      for(let k=0;k<5;k++){
        const x=mix(p[a],p[b],k/5),y=mix(p[a+1],p[b+1],k/5),z=mix(p[a+2],p[b+2],k/5)-throat,q=Math.hypot(x,z)
        if(y<1.39||q>.125)continue
        const j=(Math.round(Math.atan2(x,-z)/TAU*n)+n)%n
        if(q<r[j]){r[j]=q;h[j]=y}
      }
    }
  }
  // Across an open front the edge carries on from both sides.
  const wide=j=>r[j]>.112
  for(let step=0;step<n;step++){
    const was=r.slice()
    for(let j=0;j<n;j++)if(was[j]>.112){
      const l=(j+n-1)%n,q=(j+1)%n
      if(was[l]<.112){r[j]=r[l];h[j]=h[l]}else if(was[q]<.112){r[j]=r[q];h[j]=h[q]}
    }
    if(!r.some((_,j)=>wide(j)))break
  }
  const soft=v=>v.map((x,j)=>.25*v[(j+n-1)%n]+.5*x+.25*v[(j+1)%n])
  return {r:soft(soft(r)),h:soft(soft(h)),at(a){
    const u=((a/TAU)%1+1)%1*n,i=Math.floor(u)%n,f=u-Math.floor(u),j=(i+1)%n
    return [mix(this.r[i],this.r[j],f),mix(this.h[i],this.h[j],f)]
  }}
}
// Neck of each build just above the collar line: half width, half depth.
const necks=[[.061,.062],[.055,.056],[.07,.068]]
// Angle at which an open front begins, for each side and height.
function rimsOf(parts,name){
  const out=[new Float32Array(H).fill(9),new Float32Array(H).fill(9)]
  for(const {part,position:p,index,arm} of parts){
    if(part!==name)continue
    for(let i=0;i<index.length;i++){
      const a=index[i]*3,b=index[i%3===2?i-2:i+1]*3
      if(arm&&arm[a/3]>80)continue
      for(let k=0;k<=6;k++){
        const x=mix(p[a],p[b],k/6),y=mix(p[a+1],p[b+1],k/6),z=mix(p[a+2],p[b+2],k/6)
        if(z>-.03)continue
        const j=Math.round(row(y)),angle=Math.abs(Math.atan2(x,-.004-z)),line=out[x>0?1:0]
        if(angle<line[j])line[j]=angle
      }
    }
  }
  for(const line of out){
    for(let j=1;j<H;j++)if(line[j]>8)line[j]=line[j-1]
    for(let j=H-2;j>=0;j--)if(line[j]>8)line[j]=line[j+1]
    for(let k=0;k<2;k++)for(let j=1;j<H-1;j++)line[j]=.25*line[j-1]+.5*line[j]+.25*line[j+1]
  }
  return out
}
const kept=new Map()
// Functions that move a point from the old chest or sleeve to the drape.
export function* refit(look,parts,at,key){
  const name=garmentOf(look),id=key+name
  if(!kept.has(id)){
    const reshape=lengths(look,cut[name],look.w),polar=around(0,-.004)
    const now=yield* measure(parts,name,reshape,(p,i,arm)=>arm<.35,polar)
    yield
    const old=yield* formula((a,y)=>at(a,Math.min(y,1.465)),polar)
    yield
    const top=crestOf(parts,name,reshape)
    yield
    const rims=rimsOf(parts,name)
    yield
    kept.set(id,{rims,now,old,neck:neckOf(parts,look.formal&&has(parts,'koti')?'koti':name),tee:name==='jacket'?neckOf(parts,'tee'):null,
      top,crest:top.map((y,i)=>y-(crestX(i)<.21?ridge(old,crestX(i)):1.405-.6*(crestX(i)-.21)))})
  }
  const {now,old,rims,crest,top:ridges,neck,tee}=kept.get(id),[nx,nz]=necks[look.form]
  const collared=look.cut||look.id===12||name==='jacket'||name==='shirt'&&look.id!==6||look.uniform
  const gap=(a,y)=>(now.at(a,y)-old.at(a,y))*smooth(1.478,1.43,y)
  return {
    move(x,y,z){
      const a=Math.atan2(x,-.004-z),far=Math.abs(x),top=smooth(1.375,1.425,y)*smooth(.066,.10,far),d=gap(a,y)*(1-top)
      const i=sat((far-.05)/.203)*(crestSteps-1.01),j=Math.floor(i)
      return [x+sin(a)*d,y+top*(mix(crest[j],crest[j+1],i-j)+.004),z-cos(a)*d]
    },
    // Collars grow from the real edge of the neck opening towards the throat.
    // Both of these give finished points: draw them with `b.fit` off.
    stand(a,v,{top=1.488,gap=.0085,out=0}={}){
      const [r,h]=neck.at(a),c=cos(a),s=sin(a),R=1/Math.hypot(s/(nx+gap),c/(nz+gap)),q=mix(r+.003,R,v**.8)+out
      return [s*q,mix(h-.007,top-.007*c,v),mix(throat,-.0135,v)-c*q]
    },
    neck:a=>neck.at(a),
    // Skin under the cloth steps back, so that it never breaks through.
    skin(x,y,z){
      const a=Math.atan2(x,throat-z),q=Math.hypot(x,z-throat),s=x>0?1:0,j=Math.min(H-2,Math.max(0,Math.floor(row(y))))
      const open=rims[s][j]<8&&(tee||look.id===2&&!look.cut&&look.hero)?smooth(rims[s][j]+.01,rims[s][j]-.06,Math.abs(Math.atan2(x,-.004-z))):0
      const under=n=>{const [r,h]=n.at(a);return Math.max(smooth(r-.005,r+.004,q),smooth(h+.002,h-.009,y))}
      let k=mix(under(neck),tee?under(tee)*1.9:0,open)*.0095*smooth(1.462,1.446,y)
      if(collared){
        // Nor does the throat press through a standing collar.
        const [r,h]=neck.at(a),c=cos(a),n=sin(a),v=sat((y-h+.007)/(1.488-.007*c-h+.007)),R=1/Math.hypot(n/(nx+.0085),c/(nz+.0085))
        k=Math.max(k,(q-mix(r+.003,R,v**.8)+.003)*smooth(1.496,1.488,y)*smooth(h-.004,h+.002,y)*(1-open))
      }
      return [x-sin(a)*k,y-k*.8,z+cos(a)*k]
    },
    // The top of the shoulder.
    shoulder:(x,z,lift)=>{
      const i=sat((Math.abs(x)-.05)/.203)*(crestSteps-1.01),j=Math.floor(i)
      return [x,mix(ridges[j],ridges[j+1],i-j)+lift-3.2*(z+.004)**2,z]
    },
    // On the garment, `drop` below the neck opening.
    fall(a,drop,lift=.005){
      const y=neck.at(a)[1]-drop,r=now.at(a,y)+lift
      return [sin(a)*r,y+lift*.6,-.004-cos(a)*r]
    },
    // A point beside the open front, still on the old shape, so `move` lands it on the drape.
    edge(s,y,offset){
      const v=row(y),j=Math.min(H-2,Math.floor(v)),f=v-j,a=s*(mix(rims[s>0?1:0][j],rims[s>0?1:0][j+1],f)+offset),r=old.at(a,y)+.009
      return [sin(a)*r,y,-.004-cos(a)*r]
    }
  }
}
export function resleeve(look,parts,s,cross,key){
  const name=garmentOf(look),id=key+name+s,axis=y=>armAxis(look.w,y)
  const polar=(x,y,z)=>{const [cx,cz]=axis(y);return around(s*cx,cz)(x,y,z)}
  if(!kept.has(id)){
    const reshape=lengths(look,cut[name],look.w)
    kept.set(id,{now:complete(measure(parts,name,reshape,(p,i,arm)=>arm>.5&&p[i]*s>0,polar)),old:complete(formula((a,y)=>cross(a,Math.min(y,1.42)),polar))})
  }
  const {now,old}=kept.get(id)
  return (x,y,z)=>{
    const [a]=polar(x,y,z),d=now.at(a,y)-old.at(a,y)
    return [x+sin(a)*d,y,z-cos(a)*d]
  }
}
