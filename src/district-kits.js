// Building kits of the named zones in district.js. A kit says how a plot is
// divided into houses, how high they are, which families they come from, how
// they are painted and what stands on the ground floor. Everything follows
// from the plot itself, never from the random sequence that places shops, so
// no shop, name or playable door moves. Sources: docs/district-kits.md.
import {hash,random} from './city-build-plots.js'
import {wearLevel} from './facade-wear.js'

const bay=4.36,step=3.12
const golden=.6180339887,plastic=.7548776662
const frac=v=>v-Math.floor(v)

const cream=0xf3e7cd,ivory=0xf4f0e4,chalk=0xe6e6e0,cement=0xcac8c0,ash=0xb9bbb7,milk=0xfbf8ef
const mint=0xbfe0cb,sky=0xb9d6e2,rose=0xe6bfb1,peach=0xf1cba3,ochre=0xdcaa62,lemon=0xeedd9f,sage=0xc6d1b2,stone=0xd8cbb4,sand=0xdfcfae
const salmon=0xe8b5a0,lilac=0xc6bad8,aqua=0x7dbbdc
const teal=0x3f8f8c,brick=0xa9503a,maroon=0x7c302c,bottle=0x2f6a4c,royal=0x376fa6,cocoa=0x6a4936,white=0xf5f3ec,slate=0x59666c,coal=0x34393c,rust=0xb5653c

// `front` is the width of one house, `floors` counts the storeys above the
// ground floor. `yard` is the space behind a boundary wall and `gap` the air
// on both sides of a detached house, in metres.
const lanes={
  front:[3,4.7],floors:[[2,.16],[3,.34],[4,.32],[5,.18]],fresh:[0,.62],
  forms:[['caged',.24],['plain',.18],['bare',.17],['later',.17],['stucco',.13],['lattice',.11]],
  walls:[ochre,cement,sky,cream,stone,mint,ash,rose,peach],accents:[bottle,royal,maroon,teal,cocoa,rust],flanks:[0,1,3,3],roofs:[0,1,2,3,4,5]
}
export const kits={
  shankhari:{...lanes,front:[2.9,4.5],floors:[[2,.12],[3,.36],[4,.34],[5,.18]],
    forms:[['lattice',.25],['stucco',.23],['later',.2],['caged',.13],['plain',.1],['bare',.09]],
    walls:[ochre,rose,cement,sky,stone,mint,cream,peach]},
  chawk:{...lanes,front:[3.4,5.2],floors:[[2,.1],[3,.26],[4,.34],[5,.3]],
    forms:[['caged',.25],['later',.2],['plain',.18],['bare',.16],['stucco',.12],['lattice',.09]]},
  'old-lanes':lanes,
  'gulshan-avenue':{
    front:[12,30],floors:[[9,.12],[11,.2],[12,.2],[13,.2],[14,.16],[16,.12]],fresh:[.6,1],podium:true,gap:1.25,
    forms:[['drum',.2],['finned',.24],['skygarden',.2],['framed',.14],['piers',.12],['banded',.1]],
    walls:[ivory,chalk,stone,white,sand],accents:[coal,cocoa,slate,0x8a6a45],flanks:[2,2,1,2],roofs:[3,3,5,1]
  },
  'gulshan-residential':{
    front:[7,30],floors:[[7,.2],[8,.24],[9,.22],[10,.14],[11,.1],[13,.1]],fresh:[.5,1],yard:1.9,gap:.75,wall:'estate',
    forms:[['terrace',.26],['boxed',.2],['screen',.2],['brick',.16],['skygarden',.08],['villa',.1]],
    walls:[ivory,stone,cream,chalk,sand],accents:[cocoa,slate,coal,brick],flanks:[2,2,1,2],roofs:[0,1,5,3]
  },
  'banani-commercial':{
    front:[6.4,10.6],floors:[[6,.18],[7,.22],[8,.22],[9,.18],[10,.12],[11,.08]],fresh:[.3,1],cafes:true,
    forms:[['cafes',.36],['strip',.22],['decks',.18],['ribbon',.12],['grid',.12]],
    walls:[cement,ivory,ash,cream,slate,stone],accents:[coal,rust,teal,maroon,slate,royal],flanks:[1,0,1,3],roofs:[0,1,3,5]
  },
  'banani-residential':{
    front:[7,30],floors:[[4,.18],[5,.62],[6,.2]],fresh:[.12,.8],yard:1.5,gap:.55,wall:'model',
    forms:[['walkup',.27],['punched',.2],['curved',.2],['villa',.17],['modern',.16]],
    walls:[cream,ivory,lemon,white,peach,chalk],accents:[white,cocoa,bottle,maroon,slate],flanks:[2,1,2,1],roofs:[0,1,2,5]
  },
  'uttara-sector':{
    front:[7,30],floors:[[5,.62],[6,.38]],fresh:[.25,.95],yard:1.7,gap:.7,wall:'sector',
    forms:[['estate',.36],['brick',.18],['walkup',.18],['curved',.12],['boxed',.16]],
    walls:[peach,cream,sand,ivory,ochre,sage],accents:[brick,rust,cocoa,white,maroon],flanks:[2,1,2,1],roofs:[0,1,2,3]
  },
  'uttara-highstreet':{
    front:[9,30],floors:[[3,.24],[4,.3],[5,.2],[7,.1],[10,.09],[12,.07]],fresh:[.2,.9],
    forms:[['market',.38],['complex',.26],['banded',.12],['ribbon',.12],['framed',.12]],
    walls:[cement,chalk,cream,ash,rose,ivory],accents:[royal,maroon,teal,slate,rust],flanks:[1,0,1,1],roofs:[0,1,3,5]
  },
  // Below the approach to the airport no house may have more than three storeys
  // (Prothom Alo, 31 January 2024), and there is hardly a shop. A view from a
  // hotel of 21 June 2011 shows one house in three under red tiles.
  'nikunja-1':{
    front:[7,30],floors:[[1,.2],[2,.8]],most:3,tiled:true,fresh:[.72,1],yard:2.6,gap:1.1,wall:'garden',shops:[2,8],
    forms:[['villa',.4],['curved',.15],['boxed',.14],['estate',.12],['walkup',.1],['punched',.09]],
    walls:[milk,cream,white,salmon,milk,sky,ivory,mint],accents:[white,teal,royal,bottle,white],flanks:[2,2,2,1],roofs:[7,5,1,7]
  },
  // Pale blue, salmon and lilac fronts, some with bowed balconies, between a
  // few of bare cement and brick, plants on many roofs: seen from above on 23
  // January 2019. Paint and concrete keep it apart from the lanes of the old
  // town, which are as narrow.
  'nikunja-2':{
    front:[4.4,6.9],floors:[[3,.12],[4,.36],[5,.38],[6,.14]],fresh:[.25,.95],
    forms:[['walkup',.24],['plain',.22],['caged',.18],['curved',.14],['bare',.12],['raw',.1]],
    walls:[sky,cream,cement,salmon,milk,lilac,ash,aqua,peach],accents:[bottle,royal,maroon,slate,teal],flanks:[3,0,3,1],roofs:[0,7,0,3,7]
  },
  'airport-road':{
    front:[9,30],floors:[[2,.2],[3,.3],[4,.24],[6,.14],[8,.12]],fresh:[.4,1],yard:4,gap:1.6,wall:'compound',
    forms:[['modern',.24],['ribbon',.24],['grid',.2],['piers',.16],['banded',.16]],
    walls:[ivory,chalk,stone,sand],accents:[bottle,slate,royal,cocoa],flanks:[2,1,2,2],roofs:[5,1,3,3]
  }
}

// The highest a zone lets anybody build, in storeys with the ground floor.
export const storeyLimit=zone=>kits[zone]?.most??99

function weighted(list,t){
  let sum=0
  for(const item of list)sum+=item[1]
  t*=sum
  for(const item of list)if((t-=item[1])<0)return item[0]
  return list.at(-1)[0]
}
const span=(range,t)=>range[0]+(range[1]-range[0])*t

// Where one house ends and the next begins. Fronts follow the shop bays below
// wherever they can, so a party wall never comes down on an open counter.
function cuts(a,front){
  const {w,shops,storeWidth}=a,half=w/2,edges=[-half]
  const bays=storeWidth?[[-half,-storeWidth/2],[-storeWidth/2,storeWidth/2],[storeWidth/2,half]]
    :shops?.length>1?shops.map(s=>[s.x-s.sw/2,s.x+s.sw/2]):[[-half,half]]
  for(const [l,r] of bays){
    const run=r-l,n=Math.max(1,Math.min(Math.round(run/((front[0]+front[1])/2)),Math.floor(run/front[0])))
    for(let i=1;i<=n;i++)edges.push(l+run*i/n)
  }
  // Join slivers beside a playable shop to their neighbour.
  for(let i=1;i<edges.length&&edges.length>2;i++)if(edges[i]-edges[i-1]<front[0]*.86)edges.splice(i===edges.length-1?i-1:i,1),i--
  return edges
}
const rhythms={1:['V'],2:['VW','WV'],3:['WVW','VSV','VWV'],4:['VWWV','WVVW','VWSV'],5:['VWSWV','WVWVW'],6:['VWSSWV','WVWWVW'],7:['VWVSVWV'],8:['VWVSSVWV']}

// Divide a plot into houses. Called again once it is known that a playable
// shop stands in the middle, because its party walls move with the shop.
function divide(a){
  const kit=kits[a.zone],rnd=random(a.seed^0x6b43a9b5)
  const area=hash(Math.floor(a.x/210)*211,Math.floor(a.z/210)*223)/4294967296
  const along=a.x*a.fz-a.z*a.fx,narrow=kit.front[1]<7,wide=a.arterial&&narrow?1.45:1
  const edges=cuts(a,kit.front.map(v=>v*wide)),list=[]
  for(let i=1;i<edges.length;i++){
    const l=edges[i-1],r=edges[i],w=r-l,x=(l+r)/2,seed=hash(a.x+x*a.fz*3.1+i*.37,a.z-x*a.fx*3.1)
    const slot=Math.round((along+x)/(edges.length>2?3.9:8.7)),t=frac(slot*golden+area+rnd()*.06)
    let form=weighted(kit.forms,t)
    // Two houses of one family never share a party wall inside a plot.
    if(form===list.at(-1)?.look.form)form=kit.forms[(kit.forms.findIndex(f=>f[0]===form)+1)%kit.forms.length][0]
    let floors=weighted(kit.floors,frac(slot*plastic+area*2.3+rnd()*.09))
    if(wide>1&&floors<5)floors++
    if(form==='later'&&floors<3)floors=3
    if(form==='market')floors=Math.min(floors,5)
    if(form==='complex')floors=Math.max(3,Math.min(floors,7))
    if(form==='decks')floors=Math.min(floors,8)
    // Long repeating bays need the width to show them.
    if(form==='grid'&&w<7.4||form==='piers'&&w<7||/^(framed|banded|drum|finned|skygarden|complex)$/.test(form)&&w<8.4)form=w<6?'plain':'ribbon'
    if((form==='framed'||form==='banded')&&floors<6)floors+=4
    if(form==='villa')floors=1+seed%2
    if(kit.most)floors=Math.min(floors,kit.most-1)
    const own=random(seed^0x2d51a7c3),fresh=span(kit.fresh,own())
    const wall=kit.walls[Math.floor(frac(slot*plastic+area*3.7+own()*.05)*kit.walls.length)]
    const n=Math.max(1,Math.min(8,Math.round(w/2.95))),options=rhythms[n]
    const look={form,mix:a.zone,wall,accent:kit.accents[Math.floor(own()*kit.accents.length)],n,bays:options[Math.floor(own()*options.length)],
      variant:Math.floor(own()*4),turn:own()<.5?1:-1,fresh,roof:kit.roofs[Math.floor(own()*kit.roofs.length)],flank:kit.flanks[Math.floor(own()*4)]}
    if(kit.tiled&&form==='villa'&&seed%5)look.roof=6
    // Nobody plants a roof that is still to become a floor.
    if(form==='raw'&&look.roof===7)look.roof=3
    const gap=form==='villa'?Math.min(1.6,w*.1):Math.min(kit.gap??0,w*.07)
    const glass=/^(framed|banded|drum|finned|skygarden)$/.test(form)
    // `from` is the storey where each side wall comes into view.
    const house={zone:a.zone,x,z:0,w:w-gap*2,d:a.d,h:bay+step*floors,floors,seed,arterial:a.arterial,glass,shops:[],look,from:[-1,-1]}
    house.wear=wearLevel({look,glass,old:a.old,upscale:a.upscale})
    if(list.length&&!gap){
      const last=list.at(-1)
      house.from[0]=last.floors;last.from[1]=floors
    }
    list.push(house)
  }
  // A roof needs no parapet towards a neighbour that is just as high.
  for(const h of list)h.open=h.from.map(k=>k<h.floors)
  if(kit.podium){
    // Towers stand back on a broad base two storeys high.
    const tower=list[0],back=Math.min(2.1,Math.max(0,a.d-6))
    tower.z=-back;tower.d-=back;tower.from=[1,1]
    list.push({...tower,x:0,z:0,w:a.w,d:a.d,floors:1,h:bay+step,glass:true,from:[-1,-1],seed:tower.seed>>>1,look:{...tower.look,form:'podium',flank:0}})
  }
  return list
}
const highest=list=>list.reduce((p,q)=>q.floors>p.floors?q:p)

export function kitPlan(a){
  const houses=divide(a),main=highest(houses)
  a.floors=main.floors;a.h=main.h
  return {...main.look,form:'row',houses}
}

// The last decision needs the shops with their names: a plot in a quarter of
// flats becomes a walled house with parking, unless a playable shop or a name
// from the map lives there. A few keep their grocery on the corner. Runs
// once, before anything of the plot is drawn.
export function settle(a){
  const {look}=a,kit=kits[a.zone]
  if(!look?.houses||look.settled)return
  look.settled=true
  if(a.storeWidth){
    look.houses=divide(a)
    const main=highest(look.houses)
    a.floors=main.floors;a.h=main.h
    return
  }
  const [few,more]=kit.shops||[9,34]
  if(!kit.yard||a.shops.some(s=>s.mapped)||!a.upscale&&!a.home&&(a.seed>>>7)%100<(a.arterial?more:few))return
  const back=Math.min(kit.yard,Math.max(0,a.d-4.2))
  for(const h of look.houses){h.z-=back;h.d-=back}
  look.walled=kit.wall;look.yard=back
  a.home=true;a.shops=[]
  // city-build-facades.js leaves the ground floor of such a plot to
  // forecourt() in city-build-districts.js, which draws wall, gate and yard.
  a.upscale=true
}
