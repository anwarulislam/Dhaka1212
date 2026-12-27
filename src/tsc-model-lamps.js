// The light of the auditorium in numbers: what each lamp does for a kind of
// programme, by daylight, after dark and without power. No three.js here, so
// the tests and other modules can ask without loading the model.
import {weather} from './landmark-surfaces.js'

// house: share of the tubes and wall lamps. key: white light on the speakers.
// a, b: two groups of coloured lamps at the back of the stage.
const warm=[1,.78,.5],white=[1,.93,.82]
export const scenes={
  talk:{house:1,key:.85,a:.4,b:.4,ta:warm,tb:warm,screen:.95},
  rehearsal:{house:.62,key:.7,a:.7,b:.45,ta:[1,.62,.3],tb:[.45,.62,1],screen:.85},
  recital:{house:.5,key:.75,a:1,b:.9,ta:[.25,.8,.85],tb:[1,.62,.3],screen:.95},
  poetry:{house:.46,key:.62,a:1,b:.95,ta:[.62,.32,1],tb:[1,.56,.26],screen:1},
  drama:{house:.45,key:.6,a:1.1,b:1,ta:[1,.2,.16],tb:[.28,.42,1],screen:.85},
  film:{house:.46,key:.4,a:.35,b:.35,ta:[.5,.62,1],tb:[.5,.62,1],screen:1.1},
  break:{house:1,key:.4,a:.15,b:.15,ta:white,tb:white,screen:.8},
  night:{house:.1,key:.22,a:.1,b:0,ta:warm,tb:warm,screen:0},
  dark:{house:0,key:0,a:0,b:0,ta:warm,tb:warm,screen:0}
}
const plays={debate:'talk',lecture:'talk',forum:'talk',welcome:'talk',changeover:'break'}
export const sceneOf=kind=>kind?plays[kind]||(scenes[kind]?kind:'talk'):'dark'
// The three states the plan asks for, for whoever does not know the kind.
export const states={day:'talk',programme:'recital',dark:'dark'}

const {min,max}=Math
const L={day:2.2,house:3.3,key:1.25,wash:1.1}
const mix=(a,b,t)=>a+(b-a)*t
const fill=(out,rgb,k)=>{out[0]=rgb[0]*k;out[1]=rgb[1]*k;out[2]=rgb[2]*k;return out}
const three=()=>[0,0,0]
const blank=()=>({power:1,fans:1,curtain:0,screen:0,day:three(),low:three(),house:three(),key:three(),a:three(),b:three(),glass:three(),pane:three(),name:three(),veil:0,haze:0,people:1,glow:Array.from({length:16},three)})

// `kind` is the kind of the running item, `air` the weather vector of the
// city (darkness, wetness, mains power).
export function lampsFor({kind=null,scene=null,act=false,speaking=false,air=weather.value}={},out=blank()){
  const s=scenes[scene]||scenes[sceneOf(kind)],dark=min(1,max(0,air.x)),power=air.z>.5?1:0
  const sun=(1-dark)**1.5*(1-.28*air.y),dusk=4*dark*(1-dark)
  // By day the tubes stay on longer: nobody can darken the windows.
  const lit=s.house?min(1,s.house+.34*sun):0
  const sky=[mix(1,1.1,dusk),mix(.98,.8,dusk),mix(.95,.62,dusk)]
  const moon=[.09,.12,.2]
  out.power=power;out.curtain=!s.key&&!s.house?.66:0;out.screen=s.screen
  // Dust shows the beams once the house is down.
  out.haze=.09*(1-lit)*(1-.7*sun)*(s.key>.3?1:0)
  out.fans=s.house>0?1:0
  for(let i=0;i<3;i++){
    out.day[i]=L.day*(sky[i]*sun+moon[i]*dark*.85)
    // Without power people hold up phones, and a rechargeable lamp stands by
    // the lectern.
    out.low[i]=[.012,.013,.016][i]+(kind?0:[.012,.016,.026][i]*dark)+(power?0:(kind?[.085,.09,.104]:[.02,.024,.034])[i]*dark)
  }
  fill(out.house,[1.03,.985,.91],L.house*lit*power)
  fill(out.key,white,L.key*(power?s.key:kind?.36:0))
  fill(out.a,s.ta,L.wash*s.a*power);fill(out.b,s.tb,L.wash*s.b*power)
  // How bright a person in the seats should be, 1 for a talk by day. People
  // are lit by the sky of the city, which knows nothing of this room.
  out.people=min(1,.3+.22*sun+.62*lit*power+(power?0:kind?.16:0))
  const g=out.glow
  // 1 daylight in the windows, 2 tubes, 3 wall lamps, 4 to 6 stage lamps,
  // 7 exit signs with a battery, 8 "on air", 9 the flickering tube, 10 lamps
  // in the wings, 11 the cloth of the screen, 12 frosted glass over the
  // doors, 13 a dead tube, 14 desk and laptop, 15 the panes from outside.
  for(let i=0;i<3;i++)g[1][i]=1.12*sky[i]*sun+moon[i]*dark*.34
  const on=lit*power
  // A tube is on or off, so a dim house must not show ten bright sticks.
  const tube=on**1.5
  fill(g[2],[1,1,.97],mix(.08,4.2,tube)*power);fill(g[9],[1,1,.97],mix(.08,3.8,tube)*power)
  fill(g[3],[1,.82,.5],2.3*min(1,on*1.6))
  fill(g[4],white,3.4*s.key*power);fill(g[5],s.ta,3.2*s.a*power);fill(g[6],s.tb,3.2*s.b*power)
  fill(g[7],[1,1,1],power?1.25:.75);fill(g[8],[1,1,1],power&&(act||speaking)?1.9:.1)
  fill(g[10],[1,.86,.62],power*(s.house>0||kind==='night'?1.9:.5))
  fill(g[11],[1,1,1],0)
  for(let i=0;i<3;i++)g[12][i]=.42*sky[i]*sun+.36*on+.015
  fill(g[13],[1,1,1],.1*on);fill(g[14],[1,1,1],power*(kind?1.15:.25));fill(g[15],[1,1,1],0)
  // By day the street windows mirror the garden and hide most of the foyer.
  out.veil=mix(.42,.94,min(1,dark*1.5)*min(1,on*2.5))
  for(let i=0;i<3;i++){
    out.glass[i]=.5*sky[i]*sun+.3*on+.02
    out.pane[i]=[1.03,.985,.91][i]*on*.78*min(1,dark*1.5)+.34*sky[i]*sun
    out.name[i]=[1,.86,.6][i]*power*min(1,dark*1.6)*(.35+.65*min(1,on*2))
  }
  return out
}
