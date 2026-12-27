// Decide what each ordinary plot looks like. The choice depends on the
// neighbourhood and on the plot itself, and never on the gameplay random
// sequence, so a building keeps its shops, height and appearance on return.
import {places} from './city.js'
import {hash,random} from './city-build-plots.js'
import {kitPlan} from './district-kits.js'

const golden=.6180339887,plastic=.7548776662
const frac=v=>v-Math.floor(v)

// Families per neighbourhood with relative weights. Neighbours along a kerb
// step through this list by the golden ratio, which keeps repeats apart.
const mixes={
  garden:[['walkup',.22],['brick',.32],['terrace',.13],['curved',.1],['boxed',.17],['punched',.06]],
  suburb:[['boxed',.2],['walkup',.24],['curved',.16],['brick',.2],['punched',.1],['raw',.1]],
  mixed:[['walkup',.28],['punched',.16],['brick',.16],['raw',.14],['curved',.18],['ribbon',.08]],
  crossing:[['ribbon',.24],['walkup',.2],['grid',.18],['curved',.16],['punched',.12],['raw',.1]],
  office:[['grid',.28],['ribbon',.26],['piers',.2],['walkup',.12],['punched',.14]],
  mills:[['shed',.34],['ribbon',.18],['grid',.14],['raw',.18],['punched',.16]],
  riverside:[['shutter',.24],['modern',.22],['curved',.2],['arcaded',.16],['raw',.18]],
  old:[['shutter',.3],['arcaded',.24],['modern',.2],['curved',.12],['raw',.14]],
  mirpur:[['walkup',.34],['punched',.22],['curved',.2],['raw',.1],['shed',.14]],
  lake:[['terrace',.28],['boxed',.28],['brick',.24],['screen',.2]]
}
const suburbs=/Uttara|Bashundhara|Cantonment|Airport|Kuril|Khilkhet/
const crossings=/Farmgate|Shahbag|Paltan|Hatirjheel|Agargaon/

// Paint by neighbourhood: wall colours, then the darker accents. Fresh and
// faded colours sit together because owners repaint at different times.
const cream=0xf3e7cd,ivory=0xf4f0e4,chalk=0xe6e6e0,cement=0xcac8c0,ash=0xb9bbb7
const mint=0xbfe0cb,sky=0xb9d6e2,rose=0xe6bfb1,peach=0xf1cba3,ochre=0xe0b36c,lemon=0xeedd9f,sage=0xc6d1b2,stone=0xd8cbb4
const teal=0x3f8f8c,brick=0xa9503a,maroon=0x7c302c,bottle=0x33634d,royal=0x376fa6,cocoa=0x6a4936,lime=0x9fb84e,white=0xf5f3ec,slate=0x59666c
const paint={
  garden:[[cream,ivory,peach,chalk,stone,sage,ivory],[brick,cocoa,white,maroon,slate]],
  suburb:[[ivory,chalk,cream,peach,sky,stone],[cocoa,slate,brick,white,teal]],
  mixed:[[cream,cement,ivory,rose,mint,chalk,peach,sage,cement],[brick,teal,cocoa,bottle,white,maroon,royal]],
  crossing:[[cream,chalk,cement,sky,peach,ivory],[teal,brick,lime,slate,maroon,royal]],
  office:[[chalk,cream,stone,ochre,cement,ivory],[slate,cocoa,teal,lime,brick]],
  mills:[[ash,cement,chalk,mint,ochre],[royal,maroon,bottle,slate,brick]],
  riverside:[[ochre,cement,stone,sky,rose,cream],[bottle,royal,maroon,cocoa]],
  old:[[stone,cement,ochre,sky,rose,cream,mint,peach],[royal,bottle,maroon,brick,teal]],
  mirpur:[[mint,rose,sky,cement,mint,ivory,rose,lemon,cement,peach],[bottle,maroon,royal,white,teal]],
  lake:[[ivory,chalk,stone,cream],[cocoa,slate,brick,white]]
}

function near(x,z){
  let best,score=Infinity
  for(const p of places){
    const d=(p.x-x)**2+(p.z-z)**2
    if(d<score){score=d;best=p}
  }
  return best.name
}
export function neighbourhoodMix(a){
  if(a.old)return 'old'
  if(a.upscale)return 'lake'
  if(a.mirpur)return 'mirpur'
  if(a.style==='historic')return 'riverside'
  if(a.style==='mills')return 'mills'
  if(a.style==='office')return 'office'
  const name=near(a.x,a.z)
  if(suburbs.test(name))return 'suburb'
  if(a.style==='garden')return 'garden'
  return crossings.test(name)?'crossing':'mixed'
}

function weighted(list,t){
  let sum=0
  for(const item of list)sum+=item[1]
  t*=sum
  for(const item of list)if((t-=item[1])<0)return item[0]
  return list.at(-1)[0]
}
// Structural bays. V is a veranda, W a window, S the stair and B a plain bay.
const rhythms={
  1:['W','V'],2:['VW','WV','VV'],3:['WVW','VSV','VWV','WWV','VWW'],
  4:['VWWV','WVVW','VWSV','WVSW','VSWV'],5:['VWSWV','WVWVW','VVSVV','WVSVW'],
  6:['VWSSWV','WVWWVW','VWVVWV','WVSSVW'],7:['VWVSVWV','WVWSWVW','VWWSWWV'],8:['VWVSSVWV','WVWVVWVW']
}

export function plan(a){
  if(a.special)return null
  // Named quarters have a building kit of their own.
  if(a.zone)return kitPlan(a)
  const {w,d,seed,floors,glass,factory,home}=a
  const mix=neighbourhoodMix(a),rnd=random(seed^0x2d51a7c3)
  const area=hash(Math.floor(a.x/330)*331,Math.floor(a.z/330)*337)/4294967296
  const slot=Math.floor((a.x*a.fz-a.z*a.fx)/8.7)
  const step=frac(slot*golden+area+rnd()*.09)
  let form=weighted(mixes[mix],step)
  if(glass)form=weighted([['tower',.3],['framed',.28],['piers',mix==='lake'?.08:.24],['banded',.18]],step)
  else if(factory)form=weighted([['shed',.68],['ribbon',.17],['raw',.15]],step)
  // Forms with long repeating bays need the width to show them.
  if(form==='grid'&&w<7.4||form==='piers'&&w<7)form='punched'
  if(form==='shed'&&(w<8||floors>5))form=w<8?'raw':'ribbon'
  if(form==='ribbon'&&w<6)form='walkup'
  if(form==='arcaded'&&floors>5)form='modern'
  if((form==='terrace'||form==='boxed'||form==='brick')&&floors<2)form='walkup'
  const [colours,accents]=paint[mix]
  const tone=Math.floor(frac(slot*plastic+area*3.7+rnd()*.05)*colours.length)
  const wall=colours[tone],accent=accents[Math.floor(rnd()*accents.length)]
  const span=form==='shutter'||form==='arcaded'?2.55:form==='shed'?4.4:form==='grid'||form==='piers'?2.7:2.95
  const n=Math.max(1,Math.min(form==='shed'?6:8,Math.round(w/span)))
  const options=rhythms[n],bays=options[Math.floor(rnd()*options.length)]
  return {form,mix,wall,accent,n,bays,variant:Math.floor(rnd()*4),
    turn:rnd()<.5?1:-1,fresh:rnd(),roof:Math.floor(rnd()*6),flank:Math.floor(rnd()*4)}
}
