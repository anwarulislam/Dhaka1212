// Poses for people who sit in rows or speak on a stage, in the layout of the
// flashmob rig: hips, chest, head, feet and hands in metres. Everybody faces
// -Z. Hands are measured from the floor.
import {P,createPose} from './flashmob-moves.js'

const {sin,cos,min,max,PI}=Math
const put=(p,i,...v)=>{for(let k=0;k<v.length;k++)p[i+k]=v[k]}
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}

// On a chair of the given height, hands in the lap.
export function sit(p,height=.44){
  p.fill(0)
  put(p,P.hip,0,height+.1,.03)
  p[P.turn]=.05
  p[P.chest]=-.02;p[P.head]=.02
  put(p,P.footL,-.115,.084,-.41,.12,0)
  put(p,P.footR,.115,.084,-.41,-.12,0)
  put(p,P.handL,-.075,height+.215,-.27)
  put(p,P.handR,.085,height+.225,-.26)
  put(p,P.flareL,.12,.12)
  p[P.curl]=.35
  return p
}
export function stand(p){
  p.fill(0)
  put(p,P.hip,0,.895,0)
  put(p,P.footL,-.1,.084,0,.1,0)
  put(p,P.footR,.1,.084,0,-.1,0)
  put(p,P.handL,-.25,.82,-.05)
  put(p,P.handR,.25,.82,-.05)
  p[P.curl]=.2
  return p
}

// Cross-legged on the grass, hands on the knees. Everything is as low as the
// joints allow, so the ground may be a few centimetres higher than y 0.
export function grass(p,beat=0){
  p.fill(0)
  put(p,P.hip,0,.15,.12)
  put(p,P.footL,.13,.075,-.22,.9,-.3)
  put(p,P.footR,-.13,.075,-.3,-.9,-.3)
  p[P.turn]=.1;p[P.chest]=-.15+.015*sin(beat);p[P.head]=.1
  put(p,P.handL,-.27,1.03,-.24)
  put(p,P.handR,.27,1.03,-.25)
  put(p,P.flareL,.3,.3)
  p[P.curl]=.3
  return p
}

// Two poses for each kind of listener: at rest, and when something happens.
export const listeners={
  claps(p,open){                                      // attentive, claps along
    sit(p)
    if(open){
      put(p,P.handL,-.045,1.02,-.33);put(p,P.handR,.045,1.04,-.33)
      put(p,P.flareL,.4,.4);p[P.smile]=.6;p[P.curl]=0;p[P.chest]=-.05
    }
    return p
  },
  asks(p,open){                                       // leans in, puts a hand up
    sit(p)
    p[P.chest]=-.11;p[P.head]=.09
    if(open){put(p,P.handR,.24,1.6,-.12);put(p,P.flareL,.12,.35);p[P.curl]=.1;p[P.chest]=.02}
    return p
  },
  thinks(p,open){                                     // chin on one hand, then a laugh
    sit(p)
    p[P.chest]=-.16;p[P.head]=.1
    put(p,P.handR,.05,1.07,-.2);put(p,P.handL,-.02,.7,-.25)
    put(p,P.flareL,.2,.1);p[P.curl]=.7
    if(open){p[P.chest]=.06;p[P.head]=.13;p[P.smile]=1;put(p,P.handR,.1,.68,-.26)}
    return p
  },
  notes(p,open){                                      // writes on the lap, then looks up
    sit(p)
    p[P.head]=open?.04:-.3;p[P.chest]=open?-.02:-.13
    put(p,P.handL,-.11,.7,-.29);put(p,P.handR,.05,.735,-.31)
    p[P.curl]=.65;if(open)p[P.smile]=.4
    return p
  }
}

// Somebody with something to say. `beat` runs with the voice, `lively` is how
// strongly they use their hands. Kinds: lectern, stand, desk, reader, usher, and
// deskmic for a microphone in the hand on a chair.
export function speaks(p,kind,time,lively,seed=0,height=.44){
  const slow=sin(time*.7+seed*3),quick=sin(time*2.3+seed*5),turn=sin(time*.31+seed*7)
  const seated=kind==='desk'||kind==='deskmic'
  if(seated)sit(p,height);else stand(p)
  p[P.turn+1]=.1*turn
  p[P.chest]=-.03-.04*lively
  p[P.chest+1]=.12*turn
  p[P.head]=.03+.05*quick*lively;p[P.head+1]=.3*sin(time*.23+seed)
  if(kind==='lectern'){
    // One hand rests on the edge, the other one makes the point.
    put(p,P.handL,-.24,1.13,-.3)
    put(p,P.handR,.24+.05*slow,1.13+.17*lively*(1+quick)*.5,-.3-.1*lively)
    p[P.curl]=.25
  }else if(kind==='reader'){
    put(p,P.handL,-.09,1.16+.012*slow,-.36);put(p,P.handR,.11,1.17+.1*lively*(1+slow)*.5,-.36)
    p[P.head]=-.18+.14*(1+slow)*.5;p[P.curl]=.6
  }else if(kind==='usher'){
    // Shows the way in with an open hand.
    put(p,P.handL,-.12,.95,-.24);put(p,P.handR,.24+.14*lively,.92+.2*lively+.03*slow,-.22-.16*lively)
    put(p,P.flareL,.1,.35);p[P.curl]=.12;p[P.smile]=.5
  }else if(kind==='deskmic'){
    put(p,P.handR,.055,1.005+height-.44,-.19);put(p,P.handL,-.2-.04*slow,.8+.2*lively*(1+quick)*.5,-.38)
    put(p,P.flareL,.15,.3);p[P.curl]=.7
  }else if(seated){
    put(p,P.handL,-.2,.8,-.38);put(p,P.handR,.2+.05*slow,.82+.24*lively*(1+quick)*.5,-.42)
    p[P.curl]=.2
  }else{
    // A microphone held close to the chin, the free hand open.
    put(p,P.handR,.055,1.36,-.17);put(p,P.handL,-.28-.05*slow,.95+.24*lively*(1+quick)*.5,-.24)
    put(p,P.flareL,.15,.3);p[P.curl]=.75
  }
  return p
}
export function listensOnStage(p,kind,time,seed=0,height=.44){
  if(kind==='desk'){
    sit(p,height)
    put(p,P.handL,-.12,.81,-.36);put(p,P.handR,.13,.81,-.36)
  }else{
    stand(p)
    put(p,P.handL,-.1,.86,-.21);put(p,P.handR,.1,.88,-.2);p[P.curl]=.5
  }
  p[P.head+1]=.2*sin(time*.19+seed*4);p[P.head]=.02+.03*sin(time*.43+seed)
  p[P.chest]=.01*sin(time*1.6+seed)
  return p
}
export function mixPose(out,a,b,t){
  const k=ease(t)
  for(let i=0;i<P.size;i++)out[i]=a[i]+(b[i]-a[i])*k
  return out
}
export {P,createPose}
