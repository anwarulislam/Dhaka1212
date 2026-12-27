// Who is about in front of the Military Museum: a guard at the bridge, a clerk
// in the glass box, families, and on school days a small class. They belong to
// the same crowd as the visitors of the planetarium, see novotheatre-people.js,
// so places are given here in the metres of that house.
import {house} from './novotheatre-plan.js'
import {toWorld,guardAt,kiosk,around,seatWall,soldiers,mural} from './military-museum-plan.js'

const {PI,atan2}=Math,deg=PI/180
export const L=(u,v)=>house.from(...toWorld(u,v))
const face=(from,to)=>atan2(-(to[0]-from[0]),-(to[1]-from[1]))
const on=(r,a)=>L(...around(r,a*deg)),arc=(r,a,b,step=6)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/step));return Array.from({length:n+1},(_,i)=>on(r,a+(b-a)*i/n))}
const back=list=>[...list].reverse()

// ----- ways, all of them tested against the walls of the plot -----
export const spots={street:L(26,76.2),gate:L(28.1,66),into:L(28.1,55.4),plaza:L(25,41),middle:L(23,21),front:L(15,4.6)}
const {street,gate,into,plaza,middle,front}=spots
// Where visitors stand who were here before the player came.
export const stands=[plaza,middle,L(27,33),L(16,9),L(30.6,15),L(19,29),L(30,47),L(14.4,42.8)]
export const ways={
  enter:[street,gate,into,plaza],
  // Over the plaza to the doors, on to the lawn, up the ramp and to the lake.
  door:[plaza,middle,front],lawn:[plaza,L(12,42.6),L(4.5,34.6)],
  up:[plaza,middle,L(13.8,7.6),L(3,2.6),L(-7,1.4),...arc(47,31.5,90),on(44.4,92),on(38.2,95)],
  water:[plaza,middle,L(13.8,7.6),L(3,2.6),L(-7.6,1.4),L(-12.8,.7),L(-16.6,-.1),on(39,39),on(39,47),on(36.7,52),on(33.4,56)]}

// Kind 1 is the plain shirt with a card on a ribbon, as in novotheatre-people.js.
export const museumPosts=few=>{
  const at=L(...guardAt),box=L(kiosk.u+.3,kiosk.v),list=[['mguard','man',at,face(at,L(27,74)),{dye:0x4c5a45,kind:1},()=>true]]
  list.push(['mclerk','man',box,face(box,L(kiosk.u+4,kiosk.v+1)),{dye:0x5a6148,y:.05,kind:1},s=>s.open&&!few])
  return list
}
const chat=(m,s)=>({wait:s,rest:m.i?'listen':'talk'})
// `side` is a little to the left or right of the others on the way there,
// `m.spread` where somebody stands beside them at the end. `beside` shifts a
// whole way, and everybody sets off a moment after the one in front.
export const museumSights=(dice,beside,pick)=>{
  const walk=(m,side,list,yaw)=>{const w=beside(list,side*.55);w[w.length-1]=list.at(-1);return {go:w,yaw}},wait=m=>({wait:.2+m.i*.55,rest:'idle'})
  return [
    // On the long low wall, the water behind them.
    function*(m,side,q){const v0=j=>30+j*4.6,j=pick(m,q,'wall',4,j=>L(36.5,v0(j))),v=v0(j)+m.spread*1.1,at=L(seatWall[0][0]-.62,v),out=face(at,L(18,v));yield wait(m);yield walk(m,side,[L(29,v),at],out);yield {wait:18+18*dice(),rest:'sit',yaw:out,shift:L(seatWall[0][0]-.02,v)};yield {wait:.4,rest:'idle',shift:at};yield walk(m,side,[L(29,v),plaza])},
    // One poses beside a soldier of metal, another takes the picture.
    function*(m,side,q){const j=pick(m,q,'soldier',3,j=>L(soldiers[[2,3,0][j]][1]+1.6,soldiers[[2,3,0][j]][2]+4.6)),[,u,v]=soldiers[[2,3,0][j]],him=L(u,v),at=m.i===1?L(u-1.15,v+.3):L(u+1.6+m.spread,v+4.6+.5*m.spread);yield wait(m);yield walk(m,side,[...ways.lawn,at],m.i===1?face(at,L(u+1.6,v+4.6)):face(at,him));yield {wait:12+8*dice(),rest:m.i===1?'idle':m.i?'listen':'snap'};yield wait(m);yield walk(m,side,back(ways.lawn))},
    // Up to the tanks.
    function*(m,side,q){const j=pick(m,q,'tank',4,j=>on(37.9,103+13.6*j)),a=103+13.6*j+m.spread*2.4,at=on(37.9,a);yield wait(m);yield walk(m,side,[...ways.up,...arc(38.2,95,a).slice(1,-1),at],face(at,on(41,a+1)));yield {...chat(m,14+9*dice()),yaw:face(at,on(41,a+1))};yield wait(m);yield walk(m,side,[...back(arc(38.2,95,a)),...back(ways.up).slice(1)])},
    // Down to the ships.
    function*(m,side,q){const j=pick(m,q,'ship',4,j=>on(31.5,68+18*j)),a=68+18*j+m.spread*2,at=on(31.5,a),shore=arc(33.4,58,a,9);yield wait(m);yield walk(m,side,[...ways.water,...shore,at],face(at,L(-50,-13)));yield {...chat(m,15+9*dice()),yaw:face(at,L(-50,-13))};yield wait(m);yield walk(m,side,[...back(shore),...back(ways.water)])},
    // The mural, from where the whole of it can be seen.
    function*(m,side,q){const j=pick(m,q,'mural',2,j=>L(mural.u+4.4-j*2.6,mural.v+11.5)),at=L(mural.u+4.4-j*2.6+m.spread,mural.v+11.5+j*.6),yaw=face(at,L(mural.u,mural.v)),way=[...ways.lawn,L(-2.4,30.6),L(-2.6,25)];yield wait(m);yield walk(m,side,[...way,at],yaw);yield {...chat(m,9+6*dice()),yaw};yield wait(m);yield walk(m,side,back(way))}]
}
