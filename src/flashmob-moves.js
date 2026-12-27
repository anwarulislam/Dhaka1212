// Choreography for the plaza flashmob. Everything here is a function of the
// beat, so the music, cameras, crowd and tests all read the same show.
//
// Stage space: a runs along the line (a dancer's right is positive), b runs
// towards the audience, and a turn of zero faces them. Poses use the actor
// rig's own metres with the face towards -Z.
export const bpm=104,beat=60/bpm
export const cue={link:8,line:16,glide:22,through:44,pop:46,spread:48,sway:54,bloom:62,clap:70,again:78,final:86,bows:94,end:102}
export const length=cue.end*beat
const {PI,sin,cos,abs,min,max,floor}=Math,TAU=PI*2
export const spacing=.62,lineDepth=.6
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const mod=(x,n)=>(x%n+n)%n

// Slots in a pose. Hands are in chest space, feet are in the actor's space.
export const P={hip:0,turn:3,chest:6,head:9,footL:12,footR:17,handL:22,handR:25,flareL:28,flareR:29,curl:30,smile:31,plant:32,drapeL:33,drapeR:34,size:35}
export const createPose=()=>new Float32Array(P.size)
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
export function blend(out,a,b,t){
  for(let i=0;i<P.size;i++)out[i]=mix(a[i],b[i],t)
  return out
}
function stand(p){
  p.fill(0)
  put(p,P.hip,0,.895,0)
  put(p,P.footL,-.1,.084,0,.1,0)
  put(p,P.footR,.1,.084,0,-.1,0)
  put(p,P.handL,-.27,.84,-.07)
  put(p,P.handR,.27,.84,-.07)
  put(p,P.flareL,.1,.1)
  p[P.curl]=.35
  return p
}

// Move a foot between marks. It travels in the last part of the gap before
// each beat, so it is planted on the beat and still in between.
function walkTo(b,period,marks,lift=.09,swing=.62){
  const t=mod(b,period),n=marks.length
  let i=n-1
  while(i>0&&marks[i][0]>t)i--
  const from=marks[i],to=marks[(i+1)%n],end=i+1<n?to[0]:period+to[0]
  const u=sat((t-(end-swing))/swing),e=u*u*(3-2*u)
  const moved=min(1,Math.hypot(to[1]-from[1],to[2]-from[2])/.2)
  return [mix(from[1],to[1],e),.084+mix(from[3]??0,to[3]??0,e)+lift*moved*sin(PI*u),mix(from[2],to[2],e)]
}
const near=(x,m)=>{const d=abs(mod(x+m/2,m)-m/2);return max(0,1-d)}

// Arms over each other's shoulders. The right arm goes under the neighbour's
// left, and the two at the ends keep their outside hand on a hip.
function link(p,i,n){
  if(i>0)put(p,P.handL,-.47,1.445,.06)
  else put(p,P.handL,-.245,1.02,.03)
  if(i<n-1)put(p,P.handR,.45,1.25,.17)
  else put(p,P.handR,.245,1.02,.03)
  put(p,P.flareL,i>0?.72:.55,i<n-1?.6:.55)
  put(p,P.drapeL,i>0?1:0,i<n-1?1:0)
  p[P.curl]=.3
}
function linked(p,b,i,n){
  stand(p)
  const s=sin(b*PI/2)
  p[P.hip]=.05*s
  p[P.hip+1]=.885-.022*abs(cos(b*PI))
  p[P.turn+2]=-.05*s
  p[P.chest+2]=.03*s
  p[P.head+2]=-.05*s
  p[P.smile]=.5
  link(p,i,n)
  return p
}
// Eight counts, right foot then left: step in, low kick, back, close.
const rightFoot=[[0,.1,-.33],[1.4,.1,-.33],[2,.1,.02],[4,.1,.02],[5,.09,-.42,.14],[6,.11,.16],[7,.1,0]]
const leftFoot=[[0,-.1,.02],[1,-.09,-.42,.14],[2,-.11,.16],[3,-.1,0],[4,-.1,-.33],[5.4,-.1,-.33],[6,-.1,.02]]
function steps(p,b,i,n){
  stand(p)
  const c=mod(b,4)
  const press=near(c,4),kick=near(c-1,4),rock=near(c-2,4)
  put(p,P.footR,...walkTo(b,8,rightFoot),-.06,.34*(mod(b,8)>=4?kick:0))
  put(p,P.footL,...walkTo(b,8,leftFoot),.06,.34*(mod(b,8)<4?kick:0))
  put(p,P.hip,0,.872-.03*abs(cos(b*PI))-.02*press,-.15*press-.1*kick+.07*rock)
  p[P.turn+2]=.045*sin(b*PI/2)
  p[P.chest]=-.28*press-.03*kick-.17*rock-.05
  p[P.head]=.15*press+.1*rock
  p[P.head+2]=.05*sin(b*PI/2)
  p[P.smile]=.7
  link(p,i,n)
  return p
}
// A long, steady straddle. One foot ahead and one behind leaves a tunnel
// about sixty centimetres deep for the dancer coming through.
function archway(p,b,i,n){
  stand(p)
  const bob=abs(cos(b*PI))
  put(p,P.footR,.09,.084,-.42,-.05,0)
  put(p,P.footL,-.09,.128,.41,.08,-.42)
  put(p,P.hip,0,.772-.014*bob,0)
  p[P.chest]=-.1-.03*bob
  p[P.head]=-.13
  p[P.smile]=1
  link(p,i,n)
  return p
}

// Chest up, hands and feet on the floor, travelling feet first. A limb is
// planted for six tenths of each beat while the body passes over it.
export const glideFrom=n=>(n-1)*spacing/2+1.15
export const glideAt=(b,n)=>mix(glideFrom(n),-glideFrom(n),sat((b-cue.glide)/(cue.through-cue.glide)))
const recline=.98
function crab(p,b,speed){
  stand(p)
  const reach=(phase,centre,rise)=>{
    const c=mod(phase,1),k=.3*speed
    return c<.6?[centre-k+2*k*c/.6,0]:[centre+k-2*k*smooth(.6,1,c),rise*sin(PI*(c-.6)/.4)]
  }
  const [lz,ly]=reach(b,-.47,.075),[rz,ry]=reach(b+.5,-.47,.075)
  put(p,P.footL,-.15,.084+ly,lz,.12,0)
  put(p,P.footR,.15,.084+ry,rz,-.12,0)
  put(p,P.hip,.02*sin(b*TAU),.31+.022*cos(b*2*TAU),0)
  put(p,P.turn,recline,.05*sin(b*TAU),0)
  put(p,P.chest,-.16,-.05*sin(b*TAU),0)
  p[P.head]=-.62
  const [hz,hy]=reach(b+.5,.5,.06),[gz,gy]=reach(b,.5,.06)
  toChest(p,P.handL,-.29,.075+hy,hz)
  toChest(p,P.handR,.29,.075+gy,gz)
  put(p,P.flareL,.3,.3)
  p[P.curl]=0
  p[P.smile]=.8
  p[P.plant]=1
  return p
}
// Put a point from the actor's space into the chest space used by the hands.
// Only the pitch matters here. Glide and seated poses barely turn or lean.
function toChest(p,at,x,y,z){
  const turn=(v,w,a)=>[v*cos(a)+w*sin(a),w*cos(a)-v*sin(a)]
  const [v,w]=turn(y-p[P.hip+1],z-p[P.hip+2],p[P.turn])
  const [c,d]=turn(v-.09,w,p[P.chest])
  put(p,at,x-p[P.hip],c+1,d)
}
function crouch(p){
  stand(p)
  put(p,P.footL,-.17,.084,.02,.24,0)
  put(p,P.footR,.17,.084,-.06,-.24,0)
  put(p,P.hip,0,.5,.12)
  p[P.turn]=-.3
  p[P.chest]=-.34
  p[P.head]=.36
  put(p,P.handL,-.3,1.02,-.3)
  put(p,P.handR,.3,1.02,-.3)
  p[P.smile]=.8
  return p
}
function cheer(p,b,i=0,rise=1){
  stand(p)
  const t=abs(sin((b+(i%3)*.08)*PI))
  put(p,P.footL,-.17,.084,0,.16,0)
  put(p,P.footR,.17,.084,0,-.16,0)
  put(p,P.hip,0,.862+.03*t,0)
  const wave=.05*sin(b*PI*2+i)
  put(p,P.handL,-.33+wave,1.93*rise+.05*t,-.1)
  put(p,P.handR,.33+wave,1.93*rise+.05*t,-.1)
  put(p,P.flareL,1,1)
  p[P.chest]=.07
  p[P.head]=.12
  p[P.smile]=1
  p[P.curl]=.15
  return p
}
function leap(p,b){
  cheer(p,b)
  const t=sat(b-(cue.pop-1)),air=.34*4*t*(1-t)
  p[P.hip+1]+=air
  put(p,P.footL,-.2,.084+air*1.15,.13*sin(PI*t),.2,-.5*sin(PI*t))
  put(p,P.footR,.2,.084+air*1.15,-.08*sin(PI*t),-.2,.2*sin(PI*t))
  return p
}

function sway(p,b,i){
  stand(p)
  const right=[[0,.3,0],[1,.3,0],[2,.1,.02],[3,.1,0]],left=[[0,-.1,0],[1,.08,.03],[2,-.3,0],[3,-.3,0]]
  put(p,P.footR,...walkTo(b,4,right,.05),-.12,0)
  put(p,P.footL,...walkTo(b,4,left,.05),.12,0)
  const s=sin((mod(b,4)-.05)*PI/2),q=cos(b*PI/2),dip=abs(sin(b*PI))
  put(p,P.hip,.13*q,.872-.026*dip,0)
  put(p,P.turn,0,-.2*s,.07*q)
  put(p,P.chest,.1,-.32*s,-.13*q)
  put(p,P.head,.13+.05*dip,.24*s,.17*q)
  put(p,P.handL,-.44+.2*s,1.06+.09*max(0,-s),-.17-.2*max(0,s))
  put(p,P.handR,.44+.2*s,1.06+.09*max(0,s),-.17-.2*max(0,-s))
  put(p,P.flareL,.5,.5)
  p[P.curl]=.1
  p[P.smile]=.5
  return p
}
// Hands rise together, open like a flower and carry the dancer round once.
export const spin=b=>TAU*smooth(4,7.6,mod(b,8))
function bloom(p,b){
  stand(p)
  const c=mod(b,8),up=smooth(.2,2.7,c),open=smooth(2.9,4.7,c),close=smooth(6.8,8,c)
  const turning=smooth(3.8,4.3,c)*(1-smooth(7.2,7.8,c))
  const patter=k=>turning*.055*max(0,sin((b*2+k)*PI))
  put(p,P.footL,-.12,.084+patter(0),.03*turning,.15,-.25*turning)
  put(p,P.footR,.12,.084+patter(1),-.03*turning,-.15,-.25*turning)
  put(p,P.hip,0,.862+.035*up-.05*near(c,8)-.02*abs(sin(b*PI))*(1-turning),0)
  const y=mix(mix(1.0,1.94,up),1.5,open),x=mix(mix(.1,.09,up),.62,open),z=mix(mix(-.38,-.1,up),-.12,open)
  for(const [at,s] of [[P.handL,-1],[P.handR,1]])
    put(p,at,s*mix(x,.12,close),mix(y+.03*sin(b*PI+s),1.02,close),mix(z,-.36,close))
  put(p,P.flareL,mix(.4,1,max(up,open)),mix(.4,1,max(up,open)))
  put(p,P.chest,.12*up-.08*(1-up),0,.07*sin(b*PI/2)*open)
  put(p,P.head,.24*up*(1-open)-.1*(1-up),0,.12*open*sin(b*PI/2))
  p[P.smile]=.75
  p[P.curl]=.05
  return p
}
// Clap in front, clap overhead, with a small bounce from foot to foot.
function claps(p,b){
  stand(p)
  const c=mod(b,2),s=mod(b,4)<2?1:-1
  const front=near(c,2),over=near(c-1,2),shut=smooth(.35,.95,max(front,over))
  const height=smooth(.2,.9,over)
  const x=mix(.42,.035,shut),y=mix(1.27,1.97,height),z=mix(-.42,-.1,height)
  put(p,P.handL,-x,y,z)
  put(p,P.handR,x,y,z)
  put(p,P.flareL,.55+.45*height,.55+.45*height)
  const lift=.13*sin(PI*sat(c-.35))*sat((c-.35)*4)
  put(p,P.footL,-.14,.084+(s>0?lift:0),s>0?-1.1*lift:0,.14,s>0?-lift:0)
  put(p,P.footR,.14,.084+(s<0?lift:0),s<0?-1.1*lift:0,-.14,s<0?-lift:0)
  put(p,P.hip,s*.05*sin(PI*c/2),.868-.032*abs(cos(b*PI)),0)
  p[P.turn+2]=s*.05*sin(PI*c/2)
  p[P.chest]=.06*height-.06
  p[P.head]=.14*height
  p[P.smile]=.9
  p[P.curl]=0
  return p
}
function hold(p,b,i){
  stand(p)
  const s=i%2?1:-1,breath=.008*sin(b*PI/2)
  put(p,P.footL,-.23,.084,s<0?-.12:.08,.22,0)
  put(p,P.footR,.23,.084,s>0?-.12:.08,-.22,0)
  put(p,P.hip,-.07*s,.835+breath,0)
  put(p,P.turn,0,.1*s,-.05*s)
  put(p,P.chest,.08,.09*s,.13*s)
  put(p,P.head,.1,-.18*s,.07*s)
  const high=s>0?P.handR:P.handL,low=s>0?P.handL:P.handR
  put(p,high,s*.47,1.92+breath,-.13)
  put(p,low,-s*.245,1.01,-.02)
  put(p,P.flareL,s>0?.55:1,s>0?1:.55)
  p[P.smile]=1
  p[P.curl]=.08
  return p
}
function applause(p,b,i){
  stand(p)
  const c=abs(sin((b*1.7+i*.31)*PI)),x=mix(.035,.2,c)
  put(p,P.handL,-x,1.24,-.4)
  put(p,P.handR,x,1.27,-.4)
  put(p,P.flareL,.3,.3)
  p[P.hip]=.025*sin(b*.9+i)
  p[P.head+1]=.3*sin(b*.5+i*1.7)
  p[P.smile]=1
  p[P.curl]=0
  return p
}

// Three rows across the alpona, with the solo dancer out in front.
export function formation(i,n){
  if(i==='solo')return [0,4.7]
  const front=Math.round(n*.29),mid=Math.round((n-front)/2)
  // The line breaks into alternate rows, so neighbours never cross paths.
  const rows=[[],[],[]],want=[front,mid,n-front-mid]
  const got=[0,0,0]
  for(let k=0;k<n;k++){
    let r=0
    for(let j=1;j<3;j++)if((got[j]+.5)/want[j]<(got[r]+.5)/want[r])r=j
    got[r]++;rows[r].push(k)
  }
  const r=rows.findIndex(row=>row.includes(i)),row=rows[r],k=row.indexOf(i)
  const gap=[2.35,2.3,2][r]
  return [(k-(row.length-1)/2)*gap,[3,.4,-2.2][r]-.06*abs(k-(row.length-1)/2)**2]
}
export const lineSpot=(i,n)=>[(i-(n-1)/2)*spacing,lineDepth]
function entry(i,n){
  const [a]=lineSpot(i,n)
  return [a*1.2,-5.5-.45*(i%3)]
}
const travel=(from,to,t)=>[mix(from[0],to[0],t),mix(from[1],to[1],t)]
// Where somebody stands on a beat, with the heading they walk along.
export function place(i,b,n){
  if(i==='solo'){
    const start=glideFrom(n)
    if(b<cue.glide){
      const t=smooth(3,14,b)
      return {at:travel([start+.6,-5],[start,lineDepth-.05],t),walk:b>3&&b<14}
    }
    if(b<cue.through)return {at:[glideAt(b,n),lineDepth-.05],walk:false}
    const spot=formation(i,n),t=smooth(cue.spread-1,cue.sway-.8,b)
    return {at:travel([-start,lineDepth-.05],spot,t),walk:t>0&&t<1}
  }
  const line=lineSpot(i,n)
  if(b<cue.link){
    const from=(i%4)*.35,t=smooth(from,cue.link-.9+from*.4,b)
    return {at:travel(entry(i,n),line,t),walk:t>0&&t<1}
  }
  const spot=formation(i,n),delay=.12*(i%3),t=smooth(cue.spread-.4+delay,cue.sway-.9+delay,b)
  return {at:travel(line,spot,t),walk:t>0&&t<1}
}

const one=createPose(),two=createPose()
const between=(out,b,at,a,c,span=1)=>{
  // Cross-fade two moves round a cue. Outside it only one is worked out.
  const t=smooth(at-span/2,at+span/2,b)
  if(t<=0)return out.set(a(one)),out
  if(t>=1)return out.set(c(two)),out
  a(one);c(two)
  return blend(out,one,two,t)
}
// How far the passing dancer has opened the archway over dancer i.
export function straddle(i,b,n){
  if(b<cue.glide-2||b>cue.through+2)return 0
  const d=lineSpot(i,n)[0]-glideAt(b,n)
  // Feet arrive first, so open early and close once the hands are clear.
  return smooth(-2,-1.25,d)*smooth(1.75,1.05,d)
}
const row=(i,n)=>{const b=formation(i,n)[1];return b>4?0:b>1.6?0:b>-.9?1:2}
function dance(out,b,i,n){
  const k=i==='solo'?0:i,later=b-(i==='solo'?0:row(i,n)*.5)
  if(b<cue.bloom+.6)return between(out,b,cue.bloom,p=>sway(p,b,k),p=>bloom(p,later-cue.bloom))
  if(b<cue.clap+.6)return between(out,b,cue.clap,p=>bloom(p,later-cue.bloom),p=>claps(p,b-cue.clap))
  if(b<cue.again+.6)return between(out,b,cue.again,p=>claps(p,b-cue.clap),p=>bloom(p,later-cue.again))
  if(b<cue.final+.6)return between(out,b,cue.final,p=>bloom(p,later-cue.again),p=>hold(p,b,k),.9)
  return between(out,b,cue.bows,p=>hold(p,b,k),p=>applause(p,b,k))
}

// The pose on a beat, how strongly it replaces the walk underneath it, and
// the turn away from the audience. Returns the weight.
export function choreography(out,i,b,n){
  if(i==='solo'){
    if(b<cue.glide-3.4){linked(out,b,0,1);return 0}
    if(b<cue.glide-1.4){between(out,b,cue.glide-2.4,p=>stand(p),p=>crouch(p),1.4);return smooth(cue.glide-3.4,cue.glide-2.4,b)}
    if(b<cue.glide+.6){between(out,b,cue.glide-.6,p=>crouch(p),p=>crab(p,b,smooth(cue.glide-.4,cue.glide+.5,b)),1.3);return 1}
    if(b<cue.through+.7){between(out,b,cue.through+.3,p=>crab(p,b,smooth(cue.through+.1,cue.through-.6,b)),p=>crouch(p),.8);return 1}
    if(b<cue.pop+.3){between(out,b,cue.pop-1,p=>crouch(p),p=>leap(p,b),.36);return 1}
    if(b<cue.sway-1){cheer(out,b);return 1-smooth(cue.spread-1.4,cue.spread-.6,b)}
    dance(out,b,i,n)
    return smooth(cue.sway-1,cue.sway,b)
  }
  if(b<cue.line+.6){
    between(out,b,cue.line,p=>linked(p,b,i,n),p=>steps(p,b-cue.line,i,n))
    return smooth(cue.link-1,cue.link+.8,b)
  }
  if(b<cue.pop-.7){
    const open=straddle(i,b,n)
    if(open<=0)steps(out,b-cue.line,i,n)
    else if(open>=1)archway(out,b,i,n)
    else blend(out,steps(one,b-cue.line,i,n),archway(two,b,i,n),open)
    return 1
  }
  if(b<cue.sway-1){
    between(out,b,cue.pop-.2,p=>steps(p,b-cue.line,i,n),p=>cheer(p,b,i))
    return 1-smooth(cue.spread-1,cue.spread-.1+.12*(i%3),b)
  }
  dance(out,b,i,n)
  return smooth(cue.sway-1.2,cue.sway,b)
}
export function facing(i,b,n){
  // The glide runs along the line, so the solo dancer turns side on for it.
  if(i==='solo'&&b<cue.sway)return PI/2*smooth(cue.glide-5,cue.glide-2.6,b)*(1-smooth(cue.through+.5,cue.pop,b))
  if(b<cue.bloom||b>=cue.final)return 0
  const later=b-(i==='solo'?0:row(i,n)*.5)
  if(b>=cue.clap&&b<cue.again)return 0
  return -spin(later-(b<cue.clap?cue.bloom:cue.again))*(later<(b<cue.clap?cue.bloom:cue.again)?0:1)
}

// Audience poses. People in the front row sit on the floor.
export const audience={
  claps(p,open){
    stand(p)
    put(p,P.handL,-(open?.24:.035),1.27,-.36)
    put(p,P.handR,open?.24:.035,1.3,-.36)
    put(p,P.flareL,.35,.35)
    p[P.smile]=.6;p[P.curl]=0
    return p
  },
  cheers(p,open){
    if(open)return cheer(p,.5,0,1)
    stand(p)
    put(p,P.handL,-.2,1.12,-.3)
    put(p,P.handR,.2,1.15,-.3)
    p[P.smile]=.6
    return p
  },
  films(p,open){
    stand(p)
    put(p,P.handL,-.06,open?1.62:1.5,-.34)
    put(p,P.handR,.06,open?1.62:1.5,-.34)
    put(p,P.flareL,.3,.3)
    p[P.head]=open?.1:0
    p[P.curl]=.9
    return p
  },
  sits(p,open){
    stand(p)
    put(p,P.hip,0,.15,.12)
    put(p,P.footL,.13,.075,-.22,.9,-.3)
    put(p,P.footR,-.13,.075,-.3,-.9,-.3)
    p[P.turn]=.1
    p[P.chest]=-.16
    p[P.head]=.12
    put(p,P.handL,-(open?.25:.035),open?1.3:1.22,-.36)
    put(p,P.handR,open?.25:.035,open?1.33:1.25,-.36)
    put(p,P.flareL,.4,.4)
    p[P.smile]=.7;p[P.curl]=0
    return p
  }
}
// How loud and lively the crowd is on a beat.
export function energy(b){
  if(b<0||b>=cue.end)return .15
  const roar=(at,fall)=>b<at?0:Math.exp(-(b-at)/fall)
  return sat(.24+.16*smooth(0,cue.line,b)+.24*smooth(cue.glide,cue.through,b)*(b<cue.spread?1:0)+
    .7*roar(cue.pop-.6,4)+.12*(b>cue.sway?1:0)+.75*roar(cue.final,6))
}

// What a phone or a camera should keep in the middle of the picture.
export function focus(b,n){
  if(b>cue.glide-1&&b<cue.spread){
    const [a,d]=place('solo',b,n).at
    return {a,b:d,y:mix(.55,1.2,smooth(cue.through,cue.pop,b)),span:1.9,star:true}
  }
  if(b<cue.spread)return {a:0,b:lineDepth,y:1.05,span:4.2}
  return {a:0,b:1.6,y:1,span:4.6}
}
// Points for keeping the show in frame. The passage under the line counts
// double: that is the clip everybody shares.
export function clipWeight(b){
  if(b<cue.link||b>cue.bows)return 0
  return b>cue.glide&&b<cue.spread?2:1
}
export const clipTotal=(cue.bows-cue.link)+(cue.spread-cue.glide)
export const clipScore=points=>sat(points/(clipTotal*.9))
export const clipViews=score=>Math.round(900*10**(3.25*sat(score)))

// Cameras for the third view. Each shot gives an eye and a target in stage
// space with the height last.
const shots=[
  [0,b=>[[4.6-.25*b,8.6,4.6-.12*b],[0,-1.2,.9]]],
  [cue.link,b=>[[-3.2+.45*(b-cue.link),6.6,1.75],[0,lineDepth,1.05]]],
  [cue.glide-1.5,(b,n)=>{
    const a=glideAt(b,n)
    return [[a*.86-.5,4.9,1.5],[a-.25,lineDepth,.62]]
  }],
  [cue.through-.4,(b,n)=>[[-glideFrom(n)+1.9,5.2,1.7],[-glideFrom(n)+.5,lineDepth,1.15]]],
  [cue.spread,b=>[[.6,8.2,6.3+.12*(b-cue.spread)],[0,.4,0]]],
  [cue.bloom,b=>{const t=.75-.16*(b-cue.bloom);return [[sin(t)*8.2,1.2+cos(t)*7.2,2.3],[0,1.2,1.1]]}],
  [cue.again,b=>[[1.6-.3*(b-cue.again),7.9,1.6],[0,2,1.15]]],
  [cue.final,b=>[[0,8.4+.03*(b-cue.final),1.9+.34*(b-cue.final)],[0,1.3,1.1]]]
]
export function shot(b,n){
  let k=0
  while(k<shots.length-1&&shots[k+1][0]<=b)k++
  const [eye,at]=shots[k][1](b,n)
  return {eye,at,index:k}
}
