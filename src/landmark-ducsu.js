// DUCSU Bhaban, apart from Modhur Canteen, with its own door. All measures
// are in ducsu-plan.js, together with what is documented and what is not.
import * as plan from './ducsu-plan.js'
import {dress} from './ducsu-art.js'

const {PI,sin,cos}=Math,sides=[-1,1]
const {F,ceiling:H}=plan
const pale=0xcbc9be,shade=0xb4b2a7,cream=0xe9e3d1,dado=0x9db3a2,black=0x25282a,steel=0x3d4447,glass=0x2c3a40,
  slab=0xb4b0a4,red=0x95473a,blue=0x1a4a94,white=0xf4f1e6,wood=0x70472c,dark=0x4a3021,terrazzo=0xaca89d,
  asphalt=0x66645e,paver=0xa58d7c,grass=0x6d7f47,lamp=0xfff3d2,tin=0x8d979a

// A straight wall with holes for doors and windows. `along` is the axis it
// runs on, `at` its place on the other one.
function wall(b,along,at,from,to,y,h,col,holes=[],t=.24,tex='plaster'){
  const put=(p,q,low,high)=>{
    if(q-p<.02||high<.02)return
    const m=(p+q)/2
    along==='u'?b.solid(m,low,at,q-p,high,t,col,tex):b.solid(at,low,m,t,high,q-p,col,tex)
  }
  let a=from
  for(const o of [...holes].sort((p,q)=>p.at-q.at)){
    const l=o.at-o.w/2,r=o.at+o.w/2,sill=o.sill||0
    put(a,l,y,h);put(l,r,y,sill);put(l,r,y+sill+o.h,h-sill-o.h);a=r
  }
  put(a,to,y,h)
}
// Iron bars and open steel shutters, as in every old campus building.
function grille(b,along,at,m,y,w,h,out=1){
  const p=(s,low,a,q,c,col,tex)=>along==='u'?b.box(m+s,low,at,a,q,c,col,tex):b.box(at,low,m+s,c,q,a,col,tex)
  along==='u'?b.block(m,y,at,w,h,.1):b.block(at,y,m,.1,h,w)
  for(const s of sides)p(s*(w/2-.02),y,.05,h,.12,steel,'metal')
  for(const s of [0,1])p(0,y+s*(h-.05),w,.05,.12,steel,'metal')
  const n=Math.max(3,Math.round(w/.17))
  for(let i=1;i<n;i++)p(-w/2+i*w/n,y,.018,h,.018,steel,'metal')
  for(const k of [.33,.66])p(0,y+h*k,w,.022,.022,steel,'metal')
  p(0,y-.035,w+.24,.055,.34,slab,'stone')
}
// A window on a wall that nobody can look through.
function pane(b,u,y,v,w,h,yaw=0){
  b.with(u,y,v,yaw,()=>{
    b.box(0,0,.02,w+.12,h+.12,.05,shade)
    b.box(0,.06,.05,w,h,.03,glass,'glass')
    const n=Math.max(2,Math.round(w/.62))
    for(let i=0;i<=n;i++)b.box(-w/2+i*w/n,.06,.075,.045,h,.05,steel,'metal')
    b.box(0,.06+h*.62,.075,w,.04,.05,steel,'metal')
    b.box(0,-.02,.12,w+.3,.07,.26,slab,'stone')
  })
}
function closedDoor(b,u,v,yaw,label,col=0x5d6f69){
  b.with(u,F,v,yaw,()=>{
    b.box(0,0,.02,1.02,2.2,.08,shade)
    for(const s of sides){b.box(s*.23,.02,.06,.43,2.08,.05,col,'wood');b.box(s*.23,.25,.092,.3,.7,.012,0x4f605a,'wood');b.box(s*.23,1.15,.092,.3,.72,.012,0x4f605a,'wood')}
    b.box(.06,1.05,.11,.03,.12,.03,0xc9a24c,'metal')
    if(label)b.sign(0,2.27,.08,1.05,.23,label,0x27433c,0xf6edcf)
  })
}
function fan(b,u,y,v,a=0){
  b.cyl(u,y-.62,v,.014,.62,white,.014,6,'metal');b.cyl(u,y-.72,v,.09,.1,white,.075,10,'metal')
  for(let i=0;i<3;i++){const t=a+i*2.0944;b.box(u+sin(t)*.36,y-.69,v+cos(t)*.36,.12,.012,.56,0xe5e4da,'metal',t)}
}
function tube(b,u,y,v,w,yaw=0){b.box(u,y-.05,v,w,.05,.07,0xdfe3df,'metal',yaw);b.box(u,y-.085,v,w-.06,.035,.035,lamp,'light',yaw)}
function plasticChair(b,u,y,v,yaw,col){
  b.with(u,y,v,yaw,()=>{
    b.box(0,.41,.04,.42,.035,.49,col,'plain')
    b.box(0,.45,.3,.4,.24,.028,col,'plain');b.box(0,.68,.318,.41,.18,.028,col,'plain')
    for(const s of sides){b.box(s*.18,0,-.17,.035,.42,.035,col,'plain');b.box(s*.18,0,.25,.035,.42,.035,col,'plain');b.box(s*.2,.6,.06,.04,.03,.48,col,'plain')}
  })
}
function desk(b,u,v,yaw,seed){
  b.with(u,F,v,yaw,()=>{
    b.solid(0,.7,0,1.35,.05,.7,wood,'wood');b.block(0,0,0,1.3,.7,.62)
    for(const s of sides)b.box(s*.5,0,.02,.3,.7,.6,dark,'wood')
    b.box(0,.3,-.29,.72,.4,.03,dark,'wood')
    b.box(-.42,.75,.05,.3,.05+.03*(seed%3),.22,white,'plain',.2);b.box(.05,.75,-.06,.21,.012,.3,0xfbf8ec,'plain',-.12)
    b.box(.42,.75,.1,.24,.09,.17,[blue,red,0x2f7a5a][seed%3],'plain',.1)
    b.cyl(.2,.75,.2,.035,.1,0x2f7a5a,.035,8);b.cyl(.2,.8,.2,.006,.13,blue,.006,5)
    // The helper sits with the back to the wall, the visitor opposite.
    plasticChair(b,.05,0,.72,0,0x3a6f63)
  })
}
function cupboard(b,u,v,yaw,h=1.95){
  b.with(u,F,v,yaw,()=>{
    b.solid(0,0,0,.95,h,.46,0x6f7c78,'metal')
    for(const s of sides){b.box(s*.235,.06,.235,.44,h-.12,.012,0x7d8b86,'metal');b.box(s*.04,h*.5,.25,.02,.12,.02,0xd8d8cc,'metal')}
    for(let i=0;i<5;i++)b.box(-.34+i*.17,h,0,.14,.12+.05*(i%3),.3,[white,0xc9b98f,blue,red][i%4],'plain',.06*i)
  })
}
function bench(b,u,v,w,yaw=0){
  b.with(u,F,v,yaw,()=>{
    b.solid(0,.38,0,w,.05,.34,wood,'wood');b.block(0,0,0,w,.4,.3)
    for(const s of sides)b.box(s*(w/2-.16),0,0,.07,.38,.3,dark,'wood')
  })
}

function ground(b){
  b.box(0,-.07,0,54.6,.085,56.7,grass,'grass')
  // Asphalt forecourt, the campus road across it and the service road west.
  // At the edge of the plot each ends a little inside the one below.
  b.box(18.08,-.05,12.35,18.36,.082,32.2,asphalt)
  b.box(0,-.05,16.7,54.56,.086,3.5,0x5a5954)
  b.box(25.885,-.05,.1,2.77,.088,57,0x5d5c57)
  b.box(17.9,.012,24.9,9,.03,1.7,paver,'stone')
  const {u,v,l,w}=plan.court,line=(a,c,d,e,col=0xf1eee2)=>b.box(a,.026,c,d,.012,e,col,'plain')
  // White for badminton, a worn red line for whatever they play in winter.
  for(const s of sides){line(u+s*(w/2+.35),v,.06,l+.76,0xa2463a);line(u,v+s*(l/2+.35),w+.76,.06,0xa2463a)}
  for(const s of sides){
    line(u+s*w/2,v,.05,l+.05);line(u+s*(w/2-.46),v,.045,l);line(u,v+s*l/2,w,.05);line(u,v+s*(l/2-.76),w,.045);line(u,v+s*1.98,w,.045)
    line(u,v+s*(1.98+l/2)/2,.045,l/2-1.98)
  }
  // An alpona ring, repainted for each festival, faded by shoes.
  for(let i=0;i<28;i++){
    const a=i*PI/14,x=12.2+1.35*cos(a),z=24.4+1.35*sin(a)
    b.cyl(x,.02,z,.12,.022,[white,0xe9b63a,red][i%3],.12,8,'plain')
    if(i%2)b.cyl(12.2+.8*cos(a),.02,24.4+.8*sin(a),.09,.022,i%4===1?white:0xd98a2f,.09,8,'plain')
  }
}

function towerAndGate(b){
  const {u:[l,r],v:[s,n],top}=plan.tower,m=(l+r)/2,w=r-l
  b.solid(m,F,(s+n)/2,w,top-F,n-s,pale)
  // Black tiles around the mosaic, an ochre stripe and a small notice.
  b.box(m,F,n+.02,w-.04,3.05,.05,black,'tile')
  b.box(plan.mural.u,plan.mural.y-.06,n+.04,plan.mural.w+.12,plan.mural.h+.12,.05,0x3a3f40)
  b.box(21.62,F,n+.05,.42,3.05,.04,0xb3632a)
  b.sign(21.98,1.55,n+.06,.4,.3,'নোটিশ',white,0x3a3a3a)
  b.box(19.35,4.12,n+.1,4.8,1.24,.1,0x103a78,'metal')
  b.sign(19.35,4.17,n+.16,4.7,1.14,'ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় ছাত্র সংসদ (ডাকসু)\nDHAKA UNIVERSITY CENTRAL STUDENTS\u2019 UNION',blue,white)
  for(const [y,h] of [[3.62,.42],[5.55,2.35]])pane(b,21.75,y,n,.5,h)
  for(let i=0;i<3;i++)pane(b,r,4.6+i*1.25,-3.1,1.5,.7,PI/2)
  for(let i=0;i<2;i++)pane(b,l,5.1+i*1.5,-3.1,1.4,.8,-PI/2)
  // A tin roof on a slope, like the one put on after the rains.
  const y0=top+.12,y1=top+.75,x0=l-.55,x1=r+.55,z0=n+.75,z1=s-.6
  b.tri([x0,y0,z0],[x1,y0,z0],[x1,y1,z1],tin);b.tri([x0,y0,z0],[x1,y1,z1],[x0,y1,z1],tin)
  for(let i=0;i<=22;i++)b.beam(x0+i*(x1-x0)/22,y0+.02,z0,x0+i*(x1-x0)/22,y1+.02,z1,.022,0x7a8487)
  b.box(m,top-.02,(s+n)/2,w+.1,.16,n-s+.1,slab)
  if(b.distant)return
  // The recessed gate, folded open, under a steel window two storeys high.
  const g=plan.gate
  for(const k of sides)for(let i=0;i<6;i++)b.box(g.u+k*(g.w/2-.07-i*.085),F,g.v+.05*(i%2),.03,2.5,.05,0x2b3033,'metal')
  for(const k of sides)for(const y of [.35,1.2,2.1])b.box(g.u+k*(g.w/2-.28),F+y,g.v+.03,.5,.035,.09,0x2b3033,'metal')
  b.box(g.u,F+2.5,g.v,g.w,.16,.3,slab,'stone')
  b.box(g.u,F+2.58,g.v+.75,g.w,.12,1.6,slab)
  b.box(g.u,3.2,g.v-.02,g.w,3.1,.1,glass,'glass')
  for(let i=0;i<=6;i++)b.box(g.u-g.w/2+i*g.w/6,3.2,g.v+.06,.05,3.1,.06,steel,'metal')
  for(let i=0;i<=5;i++)b.box(g.u,3.2+i*.608,g.v+.06,g.w,.05,.06,steel,'metal')
  b.box(g.u,6.3,g.v-1.9,g.w+.1,.16,4.2,slab)
}

function shell(b){
  const {wing,back,hall,collection:c}=plan
  // Two storeys behind the low block, with a flat roof and black tanks.
  const wu=(wing.u[0]+wing.u[1])/2,ww=wing.u[1]-wing.u[0],wv=(wing.v[0]+wing.v[1])/2,wd=wing.v[1]-wing.v[0]
  b.solid(wu,F+H+.04,wv,ww,wing.top-F-H-.04,wd,pale)
  b.box(wu,wing.top,wv,ww+.6,.17,wd+.6,slab)
  b.solid(-10.45,0,-3.4,6,wing.top,4.8,pale);b.box(-10.45,wing.top,-3.4,6.5,.17,5.3,slab)
  for(let i=0;i<7;i++)pane(b,11.55-i*2.86,4.35,1.7,2.35,1.35)
  pane(b,-10.45,4.35,-1,4.6,1.35);pane(b,-10.45,1.5,-1,4.6,1.4)
  for(let i=0;i<7;i++)b.box(13-i*2.86,F+H,1.76,.26,wing.top-F-H,.14,shade)
  // The small round window on the west return, seen from the terrace.
  b.beam(13.34,5.1,-.2,13.39,5.1,-.2,.44,glass)
  for(let i=0;i<16;i++){const p=k=>[13.4,5.1+.46*sin(k*PI/8),-.2+.46*cos(k*PI/8)];b.beam(...p(i),...p(i+1),.045,shade)}
  for(const s of sides)b.beam(13.4,5.1-s*.44,-.2,13.4,5.1+s*.44,-.2,.016,steel)
  b.beam(13.4,5.1,-.64,13.4,5.1,.24,.016,steel)
  for(const [u,v] of [[11.9,-1.4],[10.4,-1.7],[-1.6,-3.2]]){b.cyl(u,wing.top+.17,v,.62,1.25,0x2a2c2d,.6,14,'plain');b.cyl(u,wing.top+1.42,v,.6,.16,0x2a2c2d,.2,14,'plain')}
  b.solid(12.3,wing.top+.17,-4.3,1.7,1.6,2.1,pale)
  // One storey behind that. Nothing is known about the rooms in it.
  const bu=(back.u[0]+back.u[1])/2,bw=back.u[1]-back.u[0],bv=(back.v[0]+back.v[1])/2,bd=back.v[1]-back.v[0]
  b.solid(bu,0,bv-.1,bw,back.top,bd-.2,pale);b.box(bu,back.top,bv,bw+.5,.16,bd+.5,slab)
  b.solid(-20.3,0,-5,13.7,back.top,1.9,pale)
  for(let i=0;i<5;i++)pane(b,-14.9-i*2.72,1.45,-4.05,1.7,1.4)
  for(let i=0;i<8;i++)pane(b,-27.15,1.45,-7.4-i*2.5,1.5,1.4,-PI/2)
  for(let i=0;i<13;i++)pane(b,12.4-i*3.1,1.45,-27.2,1.9,1.4,PI)
  for(const [u,v] of [[2,-14],[-9,-20],[-18,-12]])b.box(u,back.top+.16,v,2.2,.9,1.6,shade)
  // The collection wing, with the storey that was added on top by 2026.
  const x=(c.u[0]+c.u[1])/2,z=(c.v[0]+c.v[1])/2,w=c.u[1]-c.u[0]+.5,d=c.v[1]-c.v[0]+.4
  b.solid(x,F+H+.1,z,w+.35,3.05,d-.7,pale);b.box(x,F+H,z,w+.6,.12,d+.3,slab);b.box(x,F+H+3.15,z,w+.9,.16,d-.1,slab)
  b.solid((c.u[0]+22.4)/2,0,-19.25,22.4-c.u[0],back.top,3.75,pale)
  for(let i=0;i<4;i++)pane(b,22.65,4.35,-8-i*2.45,1.75,1.3,PI/2)
  b.sign(22.72,3.68,-12.6,5.6,.5,'ডাকসু সংগ্রহশালা  ·  DUCSU COLLECTION CENTRE',blue,white,PI/2)
  // The low block, painted red, with the hall inside.
  const hu=(hall.u[0]+hall.u[1])/2,hv=(hall.v[0]+hall.v[1])/2
  b.box(hu,hall.top,hv+.1,hall.u[1]-hall.u[0]+1.1,.2,hall.v[1]-hall.v[0]+1,slab)
  b.box(hu,hall.top+.2,hv+6.35,16.6,.42,.14,red)
  if(b.distant){
    b.box(hu,0,hv,16.4,hall.top,hall.v[1]-hall.v[0],red)
    b.box(3,0,-2,20.6,F+H,7.4,pale);b.box(x,0,z,w,F+H,d,pale);b.box(15.1,0,-4,3.6,6.3,3.6,pale)
  }
}

function terraces(b){
  const {u:[l,r],v:[s,n]}=plan.terrace,w=r-l
  b.box((l+r)/2,0,(s+n)/2-.6,w,F-.02,n-s+1.2,black,'stone');b.box((l+r)/2,F-.02,(s+n)/2-.6,w,.02,n-s+1.2,0x35393b,'tile')
  b.floor((l+r)/2,F,(s+n)/2-.6,w,n-s+1.2)
  b.stairs((l+r)/2,0,n+.45,w,F,.9,black)
  // The narrow part on the west side leads to the collection.
  b.box(22.8,0,-5.8,1.1,F,8.4,black,'stone');b.floor(22.8,F,-5.2,1.1,9.6)
  b.stairs(23.7,0,-7.5,2.2,F,.7,black,PI/2)
}

function entrance(b){
  const {lobby,corridor:c,office:o,passage:p,collection:m,terrace:t}=plan,top=F+H
  const floor=(u0,u1,v0,v1,col=terrazzo)=>{b.box((u0+u1)/2,F-.06,(v0+v1)/2,u1-u0,.06,v1-v0,col,'tile');b.floor((u0+u1)/2,F,(v0+v1)/2,u1-u0,v1-v0)}
  const roof=(u0,u1,v0,v1,y=top)=>b.box((u0+u1)/2,y,(v0+v1)/2,u1-u0,.12,v1-v0,cream)
  // Drawn floors only touch, or they flicker. What one stands on overlaps.
  for(const [u,v,w,d] of [[15.15,-1.6,3.64,1],[13.35,-4.5,1,2.6],[2.4,-3.2,2.2,.6],[o.door,-3.2,1.15,.6]])b.floor(u,F,v,w,d)
  floor(lobby.u[0],lobby.u[1]+.02,lobby.v[0]-.05,t.v[0]-1.2);floor(c.u[0],c.u[1],c.v[0],c.v[1]);floor(o.u[0]-.1,o.u[1]+.25,o.v[0]-.15,o.v[1]+.2,0xb7a98f);floor(p.u[0],p.u[1],p.v[0],p.v[1]-.15)
  roof(lobby.u[0]-.05,lobby.u[1],lobby.v[0],lobby.v[1],top-.01);roof(c.u[0],c.u[1]-.01,c.v[0],c.v[1]);roof(o.u[0]-.1,o.u[1]+.2,o.v[0]-.15,o.v[1]+.2);roof(p.u[0],p.u[1],p.v[0],p.v[1])
  b.room(15.15,F,-3.7,3.6,H,4.2,2,.55);b.room(3.4,F,-4.5,20,H,2.6,3,.55);b.room(9.15,F,-.8,7.9,H,4.5,2.4,.75);b.room(2.4,F,-.8,2.2,H,4.9,2,.5)
  // The wing's face to the west, then the walls of office and corridor.
  wall(b,'v',13.23,-3.2,1.7,F,H,pale)
  wall(b,'u',1.58,3.66,13.35,F,H,pale,[{at:7.1,w:1.9,sill:.95,h:1.35}])
  grille(b,'u',1.58,7.1,F+.95,1.9,1.35)
  wall(b,'u',-3.12,o.u[0]-.1,13.2,F,H,cream,[{at:o.door,w:1.15,h:2.2}],.18)
  wall(b,'v',o.u[0]-.1,-3.2,1.5,F,H,cream,[],.16)
  wall(b,'u',-3.12,-7.2,p.u[0]-.06,F,H,cream,[],.18)
  for(const u of p.u)wall(b,'v',u+(u<2?-.08:.08),-3.2,1.7,F,H,cream,[],.16)
  wall(b,'u',-3.12,p.u[1]+.06,o.u[0]-.06,F,H,cream,[],.18)
  wall(b,'v',c.u[0]-.1,c.v[0],c.v[1],F,H,cream,[],.2)
  wall(b,'u',-5.88,c.u[0]-.2,m.u[0],F,H,cream,[],.16)
  // Oil paint up to the shoulder, because everybody leans on the wall.
  b.box(3.3,F,-5.78,19.8,1.05,.03,dado,'plain');b.box(-1.9,F,-3.23,9,1.05,.03,dado,'plain');b.box(4.3,F,-3.23,1.5,1.05,.03,dado,'plain')
  b.box(6.8,F,-3.23,3.2,1.05,.03,dado,'plain');b.box(11.5,F,-3.23,3.5,1.05,.03,dado,'plain')
  for(const [u,label] of [[4.4,'সাহিত্য ও সংস্কৃতি'],[.2,'ক্রীড়া'],[-4,'ছাত্র পরিবহন']])closedDoor(b,u,-5.8,0,label)
  closedDoor(b,-3.4,-3.21,PI,'স্টোর')
  b.sign(o.door,F+2.27,-3.24,1.5,.32,'কার্যালয় · Office',0x27433c,0xf6edcf,PI)
  b.sign(2.4,F+2.45,-3.26,1.9,.34,'ক্যাফেটেরিয়া ও হলরুম',0x27433c,0xf6edcf,PI)
  // And for whoever comes out of the hall.
  b.sign(2.4,F+2.45,-3.2,1.9,.34,'\u2190 অফিস  ·  সংগ্রহশালা',0x27433c,0xf6edcf)
  bench(b,12.2,-5.5,1.7);bench(b,6.6,-5.5,1.6);bench(b,-1.8,-5.5,1.8);bench(b,-6.1,-4.6,1.5,PI/2)
  for(const u of [11.4,6.4,1.4,-3.6])tube(b,u,top,-4.5,1.2)
  fan(b,15.15,top,-3.6,.4)
  b.box(16.93,F,-3.7,.03,1.05,4.1,dado,'plain');b.box(13.37,F,-.75,.03,1.05,4.7,dado,'plain');b.box(16.35,F,-5.78,1.1,1.05,.03,dado,'plain')
  // Papers around the office: a calendar, forms and a plan of the campus.
  b.box(5.21,F+1.25,-.3,.02,.86,1.24,white,'plain');for(let i=0;i<7;i++)b.box(5.225,F+1.33+(i%3)*.24,-.78+i*.16,.012,.14,.11,[0x9bb08a,0xd6b98a,0xb98a7a][i%3],'plain')
  b.box(11.7,F+1.4,-3.02,.44,.62,.012,white,'plain');b.box(11.7,F+1.86,-3.012,.44,.16,.012,0xa3221f,'plain')
  for(let i=0;i<6;i++)b.box(10.7-i*.3-(i>1?1:0),F+1.42+.09*(i%2),1.44,.22,.3,.01,[white,0xf6e7b8,0xe7f0ea][i%3],'plain')
  b.sign(16.83,1.95,-3.9,1.6,.42,'\u2190 সংগ্রহশালা      অফিস \u2192',0x27433c,0xf6edcf,-PI/2)
  // Pinned paper of all ages on the long wall.
  for(let i=0;i<9;i++)b.box(3.4-i*.31-(i>4?2.6:0),F+1.35+.11*(i%3),-5.775,.21+.04*(i%2),.3,.008,[white,0xf6e7b8,0xe7f0ea,0xf3d6cf][i%4],'plain')
  // Office: three helpers' desks, a cupboard for forms and a shelf of files.
  for(const [i,d] of plan.desks.entries())desk(b,d.u,d.v,d.yaw+PI,i)
  cupboard(b,5.45,-2.3,PI/2);cupboard(b,5.45,-1.2,PI/2,1.6)
  b.solid(12.6,F,-2.72,.9,.86,.5,dark,'wood')
  for(let i=0;i<8;i++)b.box(12.25+i*.1,F+.86,-2.72,.075,.3+.03*(i%3),.24,[red,blue,0x2f7a5a,0xc99a3a][i%4],'plain')
  for(const u of [7.6,10.7]){fan(b,u,top,-.7,u);tube(b,u,top-.35,1.42,1.2)}
  b.cyl(5.26,F+2.35,.4,.17,.03,white,.17,14)
  b.box(o.door,F+2.19,-3.12,1.25,.08,.24,dark,'wood')
  for(const s of sides)b.box(o.door+s*.6,F,-3.12,.07,2.22,.24,dark,'wood')
  b.box(o.door-.62,F,-2.55,.05,2.12,1.06,0x5d6f69,'wood')
  bench(b,7.2,-2.75,1.7)
}

function lowBlock(b){
  const {u:[l,r],v:[s,n],top,door}=plan.hall,m=(l+r)/2,z=(s+n)/2,h=top-F
  b.box(m,F-.06,z,r-l+.3,.06,n-s+.3,0xb8ad97,'tile');b.floor(m,F,z,r-l+.5,n-s+.4)
  b.box(m,top-.06,z,r-l,.06,n-s,cream);b.room(m,F,z,r-l+.3,h,n-s+.3,4,.7)
  wall(b,'v',r+.13,s,n+.25,0,top,red,[{at:door.v,w:door.w,h:F+2.45}])
  b.floor(r+.13,F,door.v,.3,door.w)
  wall(b,'v',l-.13,s,n+.25,0,top,red,[4,7.5,11].map(at=>({at,w:1.8,sill:F+1,h:1.4})))
  for(const at of [4,7.5,11])grille(b,'v',l-.13,at,F+1,1.8,1.4)
  const gaps=[6.7,3.2,-.3,-4.4]
  wall(b,'u',n+.13,l,r,0,top,red,gaps.map(at=>({at,w:2,sill:F+1,h:1.45})))
  for(const at of gaps)grille(b,'u',n+.13,at,F+1,2,1.45)
  // In front of the wing's pilasters, with a painted beam over the passage.
  wall(b,'u',s+.08,l,plan.passage.u[0],F,h,cream,[],.16);wall(b,'u',s+.08,plan.passage.u[1],r,F,h,cream,[],.16)
  b.box((plan.passage.u[0]+plan.passage.u[1])/2,F+H-.05,s+.24,plan.passage.u[1]-plan.passage.u[0]+.4,h-H+.05,.3,cream)
  // Cream paint inside, a red base outside with a painted band.
  for(const [a,c] of [[s,door.v-door.w/2],[door.v+door.w/2,n]]){b.box(r-.005,F,(a+c)/2,.03,h,c-a,cream);b.box(r-.03,F,(a+c)/2,.03,1.05,c-a,dado,'plain')}
  b.box(r-.005,F+2.44,door.v,.03,h-2.44,door.w,cream)
  // The same paint round the windows of the other two walls.
  const line=(along,at,from,to,holes,w,y,k)=>{
    const put=(p,q,low,high,col=cream)=>{const m=(p+q)/2;if(q-p>.02)along==='u'?b.box(m,low,at,q-p,high,.03,col):b.box(at,low,m,.03,high,q-p,col)}
    let a=from
    for(const o of [...holes].sort((p,q)=>p-q)){put(a,o-w/2,F,h);put(o-w/2,o+w/2,F,y);put(o-w/2,o+w/2,F+y+k,h-y-k);a=o+w/2}
    put(a,to,F,h)
  }
  line('u',n-.005,l,r,gaps,2,1,1.45);line('v',l+.005,s,n,[4,7.5,11],1.8,1,1.4)
  b.box(m,F,n-.03,r-l,.92,.03,dado,'plain');b.box(l+.03,F,z,.03,.92,n-s-.04,dado,'plain')
  for(let i=0;i<14;i++)b.box(-6.2+i*.93+.1*(i%3),F+2.62+.07*(i%2),n-.03,.24+.05*(i%2),.34,.008,[white,0xf6e7b8,0xe3ece7,0xf0cfc6][(i*3)%4],'plain')
  b.box(r+.27,2.98,z,.03,.16,n-s+.2,white,'plain');b.box(m,2.98,n+.27,r-l+.3,.16,.03,white,'plain')
  for(let i=0;i<34;i++)b.box(l+.3+i*.47,3.2,n+.27,.24,.24,.03,[white,0xe9b63a,0x2f7a5a][i%3],'plain',0)
  b.box(m,0,n+.29,r-l+.5,.5,.06,0x6b2a22);b.box(r+.29,0,2.9,.06,.5,2.5,0x6b2a22);b.box(r+.29,0,11.6,.06,.5,4,0x6b2a22)
  b.stairs(r+.7,0,door.v,door.w+.5,F,.9,slab,PI/2)
  for(const k of sides){b.box(r+.13,F,door.v+k*(door.w/2+.03),.34,2.5,.07,dark,'wood');b.box(r-.45,F,door.v+k*(door.w/2+.027),.86,2.35,.05,0x5d6f69,'wood')}
  b.box(r+.45,3,door.v,.9,.09,door.w+.7,slab,'stone')
  // On the edge of the ledge. Behind it the ledge would cut the letters.
  b.box(r+.89,3.05,door.v,.05,.52,2.84,0x103a78,'metal')
  b.sign(r+.925,3.1,door.v,2.74,.42,'ডাকসু ক্যাফেটেরিয়া',blue,white,PI/2)
  // Plain columns, fans, tube lights, a serving hatch that shuts at noon.
  for(const u of [4.6,-2.6])for(const v of [4.4,10.6]){b.solid(u,F,v,.3,h,.3,cream);b.box(u,F,v,.32,1.05,.32,dado,'plain')}
  for(const u of [6.6,1,-5])for(const v of [4.4,10.6])fan(b,u,top-.06,v,u+v)
  for(const u of [6.4,2.6,-1.2,-5])for(const v of [5,10])tube(b,u,top-.06,v+1.4,1.2)
  for(const v of [4.6,8.1,11.6]){
    // Cafeteria tables in the east half, clear of the polling room.
    b.solid(-4.6,F+.72,v,1.9,.05,.8,0x3f7d63,'plain');b.block(-4.6,F,v,1.8,.72,.7)
    for(const k of sides)b.box(-4.6+k*.8,F,v,.05,.72,.6,steel,'metal')
    for(const k of sides)for(const j of sides)plasticChair(b,-4.6+k*.48,F,v+j*.72,j>0?0:PI,j*k>0?0xb8322d:0x2c62a0)
    b.cyl(-4.9,F+.77,v+.1,.055,.12,0xbfd6d3,.05,9);b.cyl(-4.3,F+.77,v-.12,.12,.02,white,.12,14)
  }
  b.solid(-6.3,F,2.6,1.6,1,.5,0x3f7d63,'tile');b.box(-6.3,F+1,2.6,1.7,.05,.6,white,'stone')
  b.box(-6.3,F+1.35,1.88,1.9,1.05,.06,0x9aa19d,'metal');for(let i=0;i<8;i++)b.box(-6.3,F+1.4+i*.125,1.92,1.88,.02,.03,0x7f8683,'metal')
  b.sign(-6.3,F+2.45,1.9,1.9,.3,'দুপুর ১টা – বিকেল ৩টা',0x27433c,0xf6edcf)
  // A carrom board waits by the window.
  b.solid(-.4,F+.62,12.4,.8,.08,.8,wood,'wood');b.box(-.4,F+.7,12.4,.68,.012,.68,0xe2c48e,'plain');b.block(-.4,F,12.4,.6,.6,.6)
  for(const k of sides)for(const j of sides){b.box(-.4+k*.3,F,12.4+j*.3,.04,.62,.04,dark,'wood');b.cyl(-.4+k*.29,F+.713,12.4+j*.29,.035,.004,0x1c1c1c,.035,10)}
  for(let i=0;i<7;i++)b.cyl(-.4+.06*cos(i),F+.713,12.4+.06*sin(i*1.9),.016,.007,i%2?0x26211d:0xf3e3bd,.016,8)
}

function collection(b){
  const {u:[l,r],v:[s,n],west,inner}=plan.collection,m=(l+r)/2,z=(s+n)/2,top=F+H,wide=r-l
  b.box(m,F-.06,z,wide+.3,.06,n-s+.3,0xb5b2a9,'tile');b.floor(m,F,z,wide+.6,n-s+.4)
  b.box(m,top-.04,z,wide+.3,.05,n-s+.3,white);b.room(m,F,z,wide+.2,H,n-s+.2,2.4,.72)
  wall(b,'u',n+.08,l-.1,r+.1,F,H,white,[{at:inner.u,w:inner.w,h:2.2}],.2)
  wall(b,'u',s-.12,l-.1,r+.3,0,top,pale,[],.24)
  wall(b,'v',l-.12,s,n,F,H,white,[],.22)
  // The west wall: the museum's own door, then grilled windows.
  const w=r+.13
  wall(b,'v',w,s-.2,n+.2,0,top,pale,[{at:west.v,w:west.w,h:F+2.25},{at:-10.3,w:1.5,sill:F+1.05,h:1.3},{at:-12.6,w:1.5,sill:F+1.05,h:1.3}],.26)
  b.floor(w,F,west.v,.34,west.w)
  for(const at of [-10.3,-12.6]){
    b.block(w,F+1.05,at,.1,1.3,1.5)
    // Hexagon bars, as in the photographs from inside the room.
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const cz=at-.56+i*.375,cy=F+1.24+j*.325+(i%2)*.16
      for(let k=0;k<3;k++){const a=k*PI/3+PI/6;b.beam(w,cy+.17*cos(a),cz+.17*sin(a),w,cy+.17*cos(a+PI/3),cz+.17*sin(a+PI/3),.009,steel)}
    }
    for(const k of sides)b.box(w,F+1.05,at+k*.75,.3,1.3,.05,steel,'metal')
  }
  b.box(w+.2,F+2.3,west.v,.75,.09,west.w+.7,slab,'stone')
  for(const k of sides){b.box(w,F,west.v+k*(west.w/2+.02),.3,2.25,.06,dark,'wood')}
  b.box(r-.36,F,west.v-west.w/2-.02,.66,2.15,.05,0x6d5139,'wood');b.box(r-.36,F,west.v+west.w/2+.02,.66,2.15,.05,0x6d5139,'wood')
  b.sign(w+.17,F+2.45,west.v,2.1,.5,'ডাকসু সংগ্রহশালা\nDUCSU COLLECTION CENTRE',blue,white,PI/2)
  for(const u of [16.6,20])for(const v of [-8.6,-13.2])fan(b,u,top-.04,v,u*v)
  for(const v of [-7.4,-10.4,-13.4,-16.2])tube(b,m,top-.04,v,1.2)
  // Glass tables with papers in them, down the middle.
  for(const [i,v] of [-9.6,-12,-14.4].entries()){
    b.solid(18.3,F+.62,v,1.5,.22,.72,wood,'wood');b.block(18.3,F,v,1.4,.62,.62)
    b.box(18.3,F+.843,v,1.4,.012,.62,0xf7f2df,'plain');b.box(18.3,F+.9,v,1.5,.02,.72,0xa8c0c0,'glass')
    for(const k of sides)for(const j of sides)b.box(18.3+k*.66,F,v+j*.28,.06,.62,.06,dark,'wood')
    for(let k=0;k<5;k++)b.box(17.75+k*.27,F+.858,v+.06*((k+i)%3-1),.18,.01,.25,[0xe8d5a5,white,0xd9c08a,0xf0e6cc][(k+i)%4],'plain',.08*(k-2))
  }
  // The piece of the mango tree of 1952 in a tall case lined with red cloth.
  b.with(20.95,F,-16.35,0,()=>{
    b.solid(0,0,0,1.5,.42,.86,wood,'wood');b.block(0,.4,0,1.46,1.9,.82)
    b.box(0,.42,-.396,1.44,1.82,.03,0xa3221f,'plain');b.box(-.7,.42,0,.03,1.82,.76,0xa3221f,'plain');b.box(0,.42,0,1.42,.03,.76,0xa3221f,'plain')
    b.cyl(.06,.45,-.02,.24,.55,0x5b4331,.21,9,'wood');b.cyl(.03,1,-.02,.21,.42,0x64492f,.15,9,'wood')
    b.beam(.02,1.3,-.02,-.3,1.85,.02,.075,0x5b4331);b.beam(.05,1.35,-.02,.3,1.98,-.1,.06,0x64492f)
    for(const k of sides)for(const j of sides)b.box(k*.72,.42,j*.4,.05,1.86,.05,dark,'wood')
    b.box(0,2.26,0,1.52,.1,.88,wood,'wood')
  })
  // The keeper's desk with a glass top, books and two cane chairs.
  b.with(20.75,F,-9.1,-PI/2,()=>{
    b.solid(0,.72,0,1.6,.06,.8,dark,'wood');b.block(0,0,0,1.5,.72,.7);for(const s of sides)b.box(s*.58,0,0,.36,.72,.7,wood,'wood')
    b.box(0,.785,0,1.5,.012,.72,0x9fb7b7,'glass')
    for(let i=0;i<5;i++)b.box(-.55+.012*i,.8+i*.045,.05,.26,.04,.19,[red,blue,white,0x2f7a5a,0xc99a3a][i],'plain',.1*i)
    b.box(.2,.8,-.05,.3,.015,.21,white,'plain',.2)
  })
  plasticChair(b,20.4,F,-10.45,-PI/2,0x6d4c33)
  // Dark frames for the text panels and for the small pictures over them.
  for(const p of plan.panels)b.with(p.u,F+.58,p.v,p.yaw,()=>b.box(0,0,.012,plan.panelSize[0]+.07,plan.panelSize[1]+.07,.03,dark,'wood'))
  for(const p of plan.frames)b.with(p.u,p.y,p.v,p.yaw,()=>b.box(0,-.03,.01,p.w+.07,p.h+.07,.03,p.i%3?0x2b211b:0x8a6a3c,'wood'))
  b.with(22.36,1.05,-8.95,PI/2,()=>b.box(0,-.05,.01,1.02,2.1,.05,black,'stone'))
  b.solid(15.1,F,-6.5,.5,1.7,.9,0x5e3c26,'wood')
  for(let k=0;k<4;k++)for(let i=0;i<7;i++)b.box(15.36,F+.12+k*.4,-6.86+i*.115,.03,.29,.085,[red,blue,0x2f7a5a,0xc99a3a,0x4a3021][(i*3+k)%5],'plain')
}

function outside(b){
  // A tin booth for copies and prints beside the door. Its prices are
  // written by election-props.js, because an election can change them.
  const k=plan.kiosk
  b.with(k.u,0,k.v,0,()=>{
    b.box(0,0,-.1,k.w,.08,1.5,slab,'stone')
    b.solid(0,.08,.42,k.w,.98,.36,0x2d6b7c,'metal');b.box(0,1.06,.45,k.w+.1,.05,.5,0xd7d2c1,'wood')
    for(const s of sides){b.solid(s*(k.w/2-.03),.08,-.28,.06,2.35,1.05,0x2d6b7c,'metal');b.box(s*(k.w/2-.03),.08,.62,.07,2.56,.07,steel,'metal')}
    for(let i=0;i<16;i++)b.box(-k.w/2-.2+i*(k.w+.4)/15,2.62+.02*(i%2),-.05,(k.w+.4)/15,.03,1.75,i%2?0x97a19f:tin,'metal')
    b.box(-.62,1.11,.38,.66,.34,.46,0xd9dbd6,'plain');b.box(-.62,1.45,.38,.62,.05,.42,0x3a4245,'plain');b.box(-.3,1.24,.62,.18,.08,.02,0x66d29b,'light')
    b.box(.35,1.11,.4,.5,.24,.4,0x33393c,'plain');b.box(.35,1.3,.6,.32,.02,.2,white,'plain')
    for(let i=0;i<4;i++)b.box(.95,1.11+i*.07,.42,.3,.06,.22,[white,0xf6f3e6][i%2],'plain')
    b.box(0,2.5,.5,k.w-.2,.05,.05,lamp,'light')
    b.box(0,2.12,.74,k.w-.1,.36,.03,0xf0c63f,'metal');b.sign(0,2.14,.76,k.w-.3,.32,'ফটোকপি  ·  প্রিন্ট  ·  বাঁধাই',0xf0c63f,0x1d2a30)
  })
  b.person(k.u+.1,k.v-.55,0,.08)
  // The mango trees and the two coconut palms of the photographs.
  b.tree(9.9,21.4,10.6);b.tree(2.6,21.9,11.6);b.tree(-6.4,21.2,12.2);b.tree(-15.4,11.8,11);b.tree(-23.4,8.2,9.8);b.tree(-14.6,23.6,9.4);b.tree(-24,21.8,11.2)
  for(const [u,h] of [[5.5,9.4],[-3.1,10.6]]){
    b.block(u,0,14.75,.34,4,.34)
    for(let i=0;i<9;i++)b.cyl(u+.02*i*i*.6*(u>0?1:-1)*.5,i*h/9,14.75,.15-.007*i,h/9+.03,i%2?0x8a7a64:0x7d6d58,.145-.007*i,8,'wood')
    if(b.distant){b.foliage(u,h+.2,14.75,2.4,1.5,2.4,0x5f8a3c);continue}
    const cx=u+.27*(u>0?1:-1)
    for(let i=0;i<13;i++){
      const a=i*2.4,l=2.3+.4*sin(i*3),dx=sin(a),dz=cos(a),rise=.55*cos(i*1.3)
      let p=[cx,h,14.75]
      for(let j=1;j<=6;j++){
        const t=j/6,q=[cx+dx*l*t,h+rise*t*1.6-1.7*t*t,14.75+dz*l*t],w=.26*sin(PI*Math.min(1,t*.86+.12))
        for(const s of sides)b.tri(p,q,[q[0]+s*dz*w,q[1]-.2,q[2]-s*dx*w],i%3?0x557f38:0x6c943f)
        p=q
      }
    }
    for(let i=0;i<6;i++)b.ball(cx+.2*cos(i),h-.35-.06*(i%2),14.75+.2*sin(i),.11,.13,.11,0x7f9a3e)
  }
  if(b.distant)return
  // Bicycles on a rack, a tap, and low walls to sit on under the trees.
  for(const [u,v] of [[9.9,21.4],[2.6,21.9]])for(let i=0;i<10;i++){const a=i*PI/5;b.solid(u+1.15*cos(a),0,v+1.15*sin(a),.74,.42,.26,paver,'brick',PI/2-a)}
  b.solid(24,0,-13.5,.3,.42,9,paver,'brick')
  for(let i=0;i<7;i++){
    b.with(-9.4-i*.62,0,7.2,.12,()=>{
      for(const s of sides)for(let j=0;j<12;j++){const a=j*PI/6;b.beam(0,.33+.32*sin(a),s*.52+.32*cos(a),0,.33+.32*sin(a+PI/6),s*.52+.32*cos(a+PI/6),.012,0x2a2c2e)}
      b.beam(0,.33,-.52,0,.82,-.1,.014,[red,blue,0x2f7a5a][i%3]);b.beam(0,.82,-.1,0,.33,.12,.014,[red,blue,0x2f7a5a][i%3]);b.beam(0,.33,.52,0,.9,.34,.014,0x9aa0a0);b.beam(0,.8,-.1,0,.78,.36,.014,[red,blue,0x2f7a5a][i%3])
      b.box(0,.86,-.12,.13,.05,.24,0x2a2c2e,'plain');b.beam(-.24,.95,.36,.24,.95,.36,.012,0x9aa0a0)
    })
  }
  b.block(-11.3,0,7.2,4.6,1,1.5)
  b.person(20.6,8.4,2.4);b.person(12.4,18.9,-.6);b.person(4.2,18.8,1.7)
  b.person(12.3,-4.5,1.2,F);b.person(17.1,-10.4,.6,F);b.person(-.9,8.2,1.4,F)
}

export function ducsu(b){
  if(!b.distant)ground(b)
  else{b.box(0,-.07,0,54.6,.085,56.7,grass,'grass');b.box(18.08,-.05,12.35,18.36,.082,32.2,asphalt)}
  towerAndGate(b);shell(b);terraces(b)
  if(!b.distant){entrance(b);lowBlock(b);collection(b)}
  outside(b)
}
export const sites=[{...plan.place,build:ducsu,prepare:chunk=>dress(chunk)}]
