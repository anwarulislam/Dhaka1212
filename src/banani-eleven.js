// A short row on the north side of Banani Road 11: five fronts that touch each
// other, boards stacked over boards, cafés on two floors, a stair on the street
// side up to a terrace, and a window where riders wait for bags. Gulshan keeps
// its distance from the street, here everything leans over the pavement.
//
// The place on the road and the width of the frontage come from the map
// (© OpenStreetMap contributors, ODbL). What stands on it is invented, with
// every name, and built to the usual measures there: nine metres of front,
// three and a half a floor. It is no survey of any house of Road 11.
import {list,plate,writing} from './gulshan-board.js'
import {wires} from './old-lane-house.js'
import {eleven,plots} from './gulshan-plan.js'
import {cooler,land,noise,pane,shade} from './uttara-houses.js'

const {PI,cos,floor,max,sin}=Math,sides=[-1,1]
const dark=0x1d2628,steel=0x8d9794,cream=0xf1e6cf,lamp=0xffd08a,wood=0x7a5133,leaf=[0x4f8a3f,0x6b9a45,0x3f7437]
const spread=(n,w,fn)=>{for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*w,i)}
export const upper=eleven.first,storey=3.4
export const heightOf=n=>upper+(n-1)*storey

// Two walls and a ceiling round a room behind the front. `x` runs along it.
function room(b,l,r,deep,h,{y=0,paint=cream,floor:tiles=0x8a6a4c,tex='wood',warmth=.8,pitch=2.4}={}){
  const mid=(l+r)/2,w=r-l
  b.box(mid,y,-deep/2,w,.05,deep,tiles,tex);b.box(mid,y+h-.06,-deep/2,w,.06,deep,shade(paint,.5))
  b.box(mid,y,-deep+.03,w,h,.06,paint);for(const [x] of [[l+.03],[r-.03]])b.box(x,y,-deep/2,.06,h,deep,shade(paint,.94))
  if(!b.distant)b.room(mid,y,-deep/2,w,h,deep,pitch,warmth)
}
// Lamps on long cords, over tables.
const pendant=(b,x,y,z,top)=>{b.beam(x,y+.22,z,x,top,z,.008,dark);b.cyl(x,y,z,.17,.2,dark,.05,10,'metal');b.cyl(x,y-.03,z,.13,.05,lamp,.13,10,'light')}
// A small round table with cups, the chairs round it are set by `seats`.
function roundTable(b,x,y,z,r=.36){b.cyl(x,y,z,.2,.03,dark,.2,12,'metal');b.cyl(x,y,z,.035,.72,dark,.035,8,'metal');b.cyl(x,y+.72,z,r,.035,wood,r,16,'wood');for(const s of sides)b.cyl(x+s*.16,y+.755,z+s*.09,.036,.08,cream,.042,8,'plain')}
export function cafeChair(b,x,y,z,yaw,col){b.with(x,y,z,yaw,()=>{b.box(0,.42,0,.4,.04,.4,col,'wood');b.box(0,.46,.19,.4,.42,.035,col,'wood');for(const s of sides)for(const q of sides)b.box(s*.17,0,q*.17,.03,.42,.03,dark,'metal')})}
// Chairs left and right of a table, faces towards it.
export const pair=([u,v],y=0,off=.68,turn=0)=>sides.map(s=>{const a=turn+s*PI/2;return {at:[u+off*sin(a),v+off*cos(a)],yaw:a,y}})
const board=(b,x,y,z,w,h,label,bg,fg)=>{b.box(x,y-.05,z-.07,w+.12,h+.1,.12,shade(bg,.6),'metal');plate(b,x,y,z,w,h,label,bg,fg);if(!b.distant)for(const q of [-.3,.3])b.beam(x+w*q,y+h+.06,z-.02,x+w*q,y+h+.16,z+.34,.014,steel),b.box(x+w*q,y+h+.12,z+.34,.3,.05,.1,0xfff2d2,'light')}
const blade=(b,x,y,z,h,label,bg,fg)=>{
  const rows=label.split('\n'),step=(h-.2)/rows.length
  b.box(x,y,z,.12,h,.9,shade(bg,.6),'metal')
  for(const s of sides){b.sign(x+s*.065,y+.04,z,.84,h-.08,'',bg,fg,s*PI/2);rows.forEach((t,i)=>writing(b,x+s*.08,y+h-.12-step*(i+.5)-.36,z,.9,.78,t,fg,s*PI/2))}
}

// The walls of the kit know no clear glass. From a distance the fronts keep a
// solid pane. Close by only the frame stands here, and `createGlass` in
// banani-scenes.js hangs something in it that one can look through: a street
// that lives from people sitting in the light must show them. For each house
// [x, foot, z, width, height] in its own frame.
const glazing=[
  w=>[[-w/2+1.3,.05,-.08,2,2.9],[-.25,.05,-.08,1.9,2.9]],
  w=>{
    const {room:[a,c],door}=eleven.cafe,l=a+10,r=c+10,dx=door[0]+10
    return [[(l+dx-.7)/2,.05,-.1,dx-.7-l,3.3],[(dx+.7+r)/2,.05,-.1,r-dx-.7,3.3],[(l+r)/2,upper+1.02,-.1,r-l,2.1]]
  },
  w=>{const {stairs,terrace}=eleven,l=terrace.u[0]+.4,r=stairs.to+.4;return [[-.5,.05,-.1,w-3,2.9],[(l+r)/2,upper+.06,-.03,r-l,.88]]},
  ()=>[],
  w=>[[-w/4+.15,.05,-.1,w/2+.9,3.1]]
]
function glaze(b,k,w){
  for(const [x,y,z,wide,h] of glazing[k](w)){
    if(b.distant){b.solid(x,y,z,wide,h,.04,0xb7cfc9,'glass');continue}
    b.block(x,y,z,wide,h,.05)
    // The rail of the terrace has a wooden top of its own.
    if(h<1)continue
    const n=max(1,Math.round(wide/1.7));for(let i=0;i<=n;i++)b.box(x-wide/2+wide*i/n,y,z,.05,h,.07,dark,'metal')
    for(const at of [y,y+h*.74,y+h-.06])b.box(x,at,z,wide,.06,.07,dark,'metal')
  }
}
// The same panes in the frame of the whole piece of street.
export const panes=eleven.houses.flatMap(([l,r],k)=>glazing[k](r-l).map(([x,y,z,w,h])=>[(l+r)/2+x,y,eleven.front+z,w,h]))
// ---- the five houses, each with the middle of its front at 0,0 -----------------
function clothes(b,w,H,n){
  const deep=4.2,l=-w/2+.25,r=.75
  room(b,l,r,deep,3.2,{paint:0xf3efe6,tiles:0xd8cfbd,tex:'tile',warmth:.3});b.solid(0,0,-(deep+13)/2,w,upper,13-deep,0xcabfae)
  b.solid((r+w/2)/2,0,-deep/2,w/2-r,upper,deep,0xcabfae);b.solid(l-.12,0,-deep/2,.25,upper,deep,0x2b2f38)
  glaze(b,0,w);b.block((l+r)/2,0,-.6,1.6,2.4,.3)
  board(b,(l+r)/2,3.02,.1,r-l-.3,.6,'রঙধনু ফ্যাশন • RONGDHONU',0x2b2f38,0xffe2ad)
  // The pharmacy keeps a counter of its own beside it.
  b.box(2.7,0,.03,3.1,2.7,.08,0xe9f1ec);b.box(2.7,1.0,.09,2.8,1.35,.06,dark,'darkglass');b.box(2.7,.95,.22,3,.06,.4,cream,'stone');board(b,2.7,2.86,.12,3.2,.56,'মেডিকর্নার ফার্মেসি',0x0d7a55,0xffffff)
  b.box(2.7,2.3,.14,.5,.14,.04,0x35d08a,'light');b.box(2.7,2.12,.14,.14,.5,.04,0x35d08a,'light')
  if(b.distant)return
  for(const [i,x] of [l+.7,l+1.45,r-.7,r-1.4].entries()){const c=[0xa8324a,0x1f5d7a,0xe0b04a,0x3f7a56][i];b.cyl(x,.05,-.7,.2,.05,steel,.2,12,'metal');b.cyl(x,.95,-.7,.17,.55,c,.13,10,'plain');b.cyl(x,.35,-.7,.26,.6,c,.16,10,'plain');b.ball(x,1.52,-.7,.09,.12,.1,0xe8dccb);b.box(x,1.32,-.7,.44,.12,.15,c,'plain')}
  for(const z of [-2.2,-3.6]){b.beam(l+.3,1.6,z,r-.3,1.6,z,.015,steel);spread(18,r-l-.8,(x,i)=>b.box((l+r)/2+x,.75,z,.05,.82,.42,[0xc7485a,0x2f6f8f,0xe9e2d2,0x3a3f4a,0x7a9a5a,0xd99a3a][floor(noise(i+z)*6)],'plain'))}
}
function cafe(b,w,H,n){
  const {room:[a,c],deep,counter,tables,door}=eleven.cafe,x0=-10,l=a-x0,r=c-x0
  // Two floors of one café: the glass goes up to the slab and starts again.
  for(const y of [0,upper]){
    room(b,l,r,deep,y?3.2:upper-.2,{y,paint:y?0x2f5148:0x6b3f2c,tiles:0x9a7450,warmth:.9,pitch:2})
    b.solid(l-.16,y,-deep/2,.36,y?storey:upper,deep,0x24302f);b.solid(r+.16,y,-deep/2,.36,y?storey:upper,deep,0x24302f)
  }
  b.solid(0,0,-(deep+13)/2,w,upper+storey,13-deep,0x3a3430);b.box(0,upper-.22,-.1,w,.3,.7,0x24302f,'metal');b.box(0,upper+storey-.2,-.05,w,.3,.5,0x24302f,'metal')
  const dx=door[0]-x0
  glaze(b,1,w);b.box((l+r)/2,upper+.12,-.1,r-l,.9,.06,0x24302f);b.block((l+r)/2,upper,-.1,r-l,1.1,.1)
  b.box(dx,2.45,-.08,1.4,.06,.09,dark,'metal');board(b,(l+r)/2-.6,upper-.62+.02,.32,r-l-2,.62,'আড্ডাঘর • ADDAGHOR CAFÉ',0x24302f,0xffcf87)
  if(b.distant)return
  list(b,dx+1.1,1.5,-.05,.62,.36,['খোলা','OPEN'],0x9c2b2b,0xffeecb)
  // Counter with cakes, a machine that hisses, a shelf of cups and a menu.
  const [cu,cv]=[counter[0]-x0,counter[1]-4]
  b.block(cu,0,cv-.6,1.6,1.1,2.6);b.box(cu,.05,cv-.6,.8,1,2.6,0x46302a,'wood');b.box(cu,1.05,cv-.6,.9,.05,2.7,0xe6dcc8,'stone');b.box(cu,1.1,cv+.2,.7,.42,.8,0xcfe2e0,'glass');for(let i=0;i<6;i++)b.cyl(cu-.18+.36*(i%2),1.12,cv-.05+.25*floor(i/2),.08,.09,[0x6b3a26,0xf0d9b0,0xc8323c][i%3],.08,10,'plain')
  b.box(cu+.05,1.1,cv-1.2,.5,.45,.7,0xb9c0bf,'metal');b.box(r-.18,1.7,cv-.6,.2,.04,2.2,wood,'wood');for(let i=0;i<9;i++)b.cyl(r-.18,1.74,cv-1.6+i*.25,.05,.1,cream,.05,8,'plain')
  list(b,l+.08,1.35,-3.2,2.6,1.3,['কফি ১৮০','আইস টি ১৫০','ব্রাউনি ১৬০','পাস্তা ৩৪০'],0x22302c,0xf3e6c8,PI/2)
  for(const [i,[u,v]] of tables.entries()){roundTable(b,u-x0,0,v-4);for(const p of pair([u-x0,v-4]))cafeChair(b,...[p.at[0],0,p.at[1]],p.yaw,i%2?0x9a4a34:0x2f6a5f);b.block(u-x0,0,v-4,.7,.8,.7);pendant(b,u-x0,2.1,v-4,3.35)}
  for(const x of [-3,-.6,1.9]){roundTable(b,x,upper,-1.3);for(const p of pair([x,-1.3]))cafeChair(b,p.at[0],upper,p.at[1],p.yaw,0x9a4a34);pendant(b,x,upper+2,-1.3,upper+3.1)}
  for(let i=0;i<5;i++){b.box(l+.6+i*.62,.05,.24,.52,.42,.34,0x2a3533,'metal');b.foliage(l+.6+i*.62,.72,.24,.3,.36,.24,leaf[i%3],i)}
}
function terraceHouse(b,w,H,n){
  const {stairs,terrace}=eleven,x0=-.4,back=terrace.v[0]-4
  // Under the terrace: desserts behind glass. The first floor steps back.
  room(b,-w/2+.2,w/2-.2,3.4,3.3,{paint:0xf6d9d2,tiles:0xe9e1d2,tex:'tile',warmth:.55});b.solid(0,0,-(3.4+13)/2,w,upper,13-3.4,0x7a3f34,'brick');for(const s of sides)b.solid(s*(w/2-.1),0,-1.7,.22,upper,3.4,0x7a3f34,'brick')
  glaze(b,2,w);b.block(3.4,0,-.6,2.2,2.4,.2);board(b,2.95,2.82,.13,3.4,.56,'মিষ্টিমুখ • ডেজার্ট',0xc85a72,0xfff4ea)
  b.solid(0,upper,back-(13+back)/2,w,H-upper,13+back,0x7a3f34,'brick')
  // The slab, a floor one can stand on, and a rail that is open at the stair.
  const [u0,u1]=terrace.u,mid=(u0+u1)/2-x0,tw=u1-u0
  b.box(mid,upper-.3,back/2,tw,.3,-back,0x4a3a32,'stone');b.floor(mid,upper,back/2,tw,-back)
  const land0=stairs.to-x0,land1=u1-x0,lv=stairs.v-4
  b.box((land0+land1)/2,upper-.22,lv-.05,land1-land0,.22,stairs.w+.12,0x59646a,'metal');b.floor((land0+land1)/2,upper,lv-.35,land1-land0,stairs.w+.9)
  const lo=stairs.from-x0;b.stairs((lo+land0)/2,0,lv,stairs.w,upper,land0-lo,0x6a7478,-PI/2)
  for(const s of sides){const z=lv+s*(stairs.w/2);b.beam(lo,1,z,land0,upper+1,z,.03,dark);spread(12,land0-lo,x=>{const k=(x+(land0-lo)/2)/(land0-lo);b.beam((lo+land0)/2+x,k*upper,z,(lo+land0)/2+x,k*upper+1,z,.013,dark)})}
  for(const z of [lv+stairs.w/2])b.box((land0+land1)/2,upper+.98,z,land1-land0,.05,.05,dark,'metal'),spread(9,land1-land0,x=>b.box((land0+land1)/2+x,upper,z,.025,1,.025,dark,'metal')),b.block((land0+land1)/2,upper,z+.04,land1-land0,1.1,.08)
  b.box(land1,upper+.98,lv-.05,.05,.05,1.4,dark,'metal');spread(6,1.4,z=>b.box(land1,upper,lv-.05+z,.025,1,.025,dark,'metal'));b.block(land1+.03,upper,lv-.05,.08,1.1,1.5)
  for(const x of [land0+.1,land1-.1])b.solid(x,0,lv+.5,.14,upper-.2,.14,dark,'metal')
  // Nobody walks under the low half of the stair or falls off its side.
  for(let i=1;i<7;i++){const k=i/9;b.block(lo+(land0-lo)*(k+.5/9),0,lv,(land0-lo)/9,k*upper-.06,stairs.w)}
  const railW=land0-(u0-x0);b.box((u0-x0+land0)/2,upper+.98,-.03,railW,.06,.08,wood,'wood');b.block((u0-x0+land0)/2,upper,-.02,railW,1.1,.12)
  for(const s of sides)b.box(mid+s*(tw/2-.04),upper,back/2,.08,1.05,-back,0x4a3a32),b.block(mid+s*(tw/2-.04),upper,back/2,.12,1.2,-back)
  board(b,-1.4,upper+2.55,back+.12,5.6,.72,'ছাদবাড়ি • টেরেস কিচেন',0x3a241d,0xffd9a0)
  b.box(-1.4,upper,back+.05,5.2,2.35,.06,dark,'darkglass');b.box(3.2,upper,back+.05,1.1,2.2,.06,0x8a5a34,'wood')
  if(b.distant)return
  for(const [i,[u,v]] of terrace.tables.entries()){const x=u-x0,z=v-4;roundTable(b,x,upper,z,.4);b.block(x,upper,z,.6,.8,.6);for(const p of pair([x,z],upper,.72,i?PI/2:0))cafeChair(b,p.at[0],upper,p.at[1],p.yaw,[0xd8a23a,0x2f6a5f][i%2])}
  // Strings of bulbs, and a creeper that has the wall to itself.
  for(const k of [0,1,2]){const z=-.3-k*1.6;b.beam(mid-tw/2,upper+2.9,z,mid+tw/2,upper+3,z,.008,dark);spread(13,tw-.4,x=>b.ball(mid+x,upper+2.72-.16*cos(x*.6),z,.045,.055,.045,lamp))}
  for(const x of [mid-tw/2+.06,mid+tw/2-.06])b.beam(x,upper+1,-.1,x,upper+3,-.1,.02,dark)
  for(let i=0;i<8;i++){b.box(u0-x0+.45+i*.85,upper,-.32,.6,.32,.26,0x9c553a,'plain');b.foliage(u0-x0+.45+i*.85,upper+.55,-.32,.34,.3,.24,leaf[i%3],i)}
  for(let i=0;i<14;i++)b.foliage(-w/2+.4+.5*noise(i),upper+.3+i*.55,back+.1,.5,.42,.2,leaf[i%3],i)
  const tx=[-3.6,-2.2,-.8,.6];for(const [i,x] of tx.entries()){b.box(x,.05,-2.6,1.2,1.05,.7,0xf3ebe0,'tile');b.box(x,1.1,-2.6,1.2,.4,.6,0xcfe2e0,'glass');for(let k=0;k<4;k++)b.cyl(x-.4+k*.27,1.12,-2.6,.1,.12,[0xf0b8b8,0x6b3a26,0xf4e3a8,0x9ac08a][(i+k)%4],.08,10,'plain')}
  spread(6,w-1.2,(x)=>b.box(x,2.6,-1.4,.7,.05,.1,0xfff0dc,'light'))
}
function windowHouse(b,w,H,n){
  const {window:q}=eleven,x0=9,ww=q.w,x=q.at[0]-x0,l=x-ww/2-.1,r=x+ww/2+.1,deep=3
  b.solid(0,0,-(deep+13)/2,w,upper,13-deep,0x2a2f33);b.solid((l-w/2)/2,0,-deep/2,l+w/2,upper,deep,0x2a2f33,'tile');b.solid((r+w/2)/2,0,-deep/2,w/2-r,upper,deep,0x2a2f33,'tile')
  room(b,l,r,deep,2.9,{paint:0xe8e4da,tiles:0x9a9a92,tex:'tile',warmth:.25,pitch:1.6});b.solid(x,0,-.1,r-l,1.02,.5,0xd2492f,'tile');b.box(x,1.02,.06,r-l+.2,.06,.72,0xe9ecea,'metal');b.box(x,2.5,-.05,r-l,1.2,.5,0xd2492f,'metal')
  board(b,0,2.82,.26,w-.9,.74,'ধোঁয়া বার্গার • TAKEAWAY',0xd2492f,0xfff2d8)
  // Side door to the flats above, with the board of bells.
  const [bu,bv]=[q.bell[0]-x0,q.bell[1]-4]
  b.box(bu+1.05,0,.03,1.0,2.25,.07,0x54616a,'metal');b.box(bu+1.05,2.3,.2,1.3,.06,.5,0x2a2f33,'metal');b.box(bu+1.05,2.22,.14,.4,.05,.1,0xfff2d2,'light');b.box(bu+.12,1.18,bv+.02,.34,.62,.05,0xc9cecb,'metal')
  if(b.distant)return
  for(let i=0;i<8;i++)b.box(bu+.12-.07+.14*(i%2),1.25+.12*floor(i/2),bv+.05,.045,.045,.012,0x2a2f33,'plain')
  b.box(x-.6,.0,-deep+.45,1.8,.9,.7,0xa9b2b0,'metal');b.box(x-.6,.9,-deep+.45,1.7,.05,.6,0x23282a,'metal');b.box(x-.6,1.8,-deep+.45,2,.5,.8,0xb5bcba,'metal');b.box(x+1.1,0,-deep+.4,.8,1.9,.7,0xdfe3df,'metal')
  for(let i=0;i<6;i++)b.cyl(x-1.2+.24*i,.95,-deep+.4,.07,.025,0x5a3324,.07,10,'plain')
  spread(5,r-l-.4,(q,i)=>b.box(x+q,1.08,-.12,.24,.22,.2,i%2?0xb98d5a:0xe9e0cc,'plain'))
  list(b,r+.62,1.2,.02,.98,1.2,['বার্গার ২৬০','র‍্যাপ ২২০','ফ্রাই ১২০','কম্বো ৩৮০'],0x1c2022,0xf6d58c);list(b,r+1.8,1.35,.02,1.1,.9,['রাইডার','পিক-আপ','এখানে'],0x1f7f5c,0xffffff)
  plate(b,x,2.55,.215,1.2,.24,'অর্ডার ৪৭',0x100f0f,0xff6a3c)
}
function gymHouse(b,w,H,n){
  const deep=3.2
  b.solid(0,0,-(deep+13)/2,w,upper,13-deep,0x6d777c);room(b,-w/2+.3,1.6,deep,3.3,{paint:0xeef0ee,tiles:0xc9c6bd,tex:'tile',warmth:.2})
  for(const x of [-w/2+.15,1.75,w/2-.15])b.solid(x,0,-deep/2,.32,upper,deep,0x4a5358,'tile')
  glaze(b,4,w);board(b,-1.8,3.0,.12,6.4,.62,'আলোছায়া • লাইট ও ল্যাম্প',0xf2efe6,0x263238)
  b.box(3.4,0,-.4,2.6,2.6,.06,dark,'darkglass');b.box(3.4,2.65,.1,3.1,.12,1.2,0x4a5358,'metal');plate(b,3.4,2.82,.14,3,.42,'লিফট • ২–৭ তলা',0x263238,0xffe2ad);b.box(3.4,2.6,.1,2.4,.05,.2,0xfff2d2,'light')
  if(b.distant)return
  for(let i=0;i<9;i++){const x=-w/2+.9+i*.72;pendant(b,x,1.5+.5*noise(i*3),-1.2-.9*(i%2),3.25)}
  for(const x of [-3.6,-1.6,.4]){b.cyl(x,.05,-2.2,.16,.04,dark,.16,10,'metal');b.beam(x,.05,-2.2,x,1.5,-2.2,.015,dark);b.cyl(x,1.4,-2.2,.24,.28,lamp,.14,12,'light')}
}
const fronts=[
  {make:clothes,paint:0xd9c8a8,trim:0xf0e6cf,style:'window',boards:[['স্টুডিও শাপলা • সেলুন',0x5b2a6f,0xf6e3ff],['পথিক ট্রাভেলস',0x1d4f86,0xffffff],['IELTS • ভাষাঘর',0xe2b32e,0x2a1c10],['দাঁতের যত্ন • ৫ তলা',0x0d7a75,0xffffff]]},
  {make:cafe,paint:0x54615c,trim:0x2b3533,style:'ribbon',from:1,boards:[['',0,0],['কোরিয়ান কিচেন • সোল',0xb0202c,0xfff4e8],['বইঘর ও বোর্ড গেম',0x2c3f73,0xffe6b5],['যোগ • শান্তি',0xf1ede2,0x37564a],['ROOF 6 • ছাদে খাবার',0x111417,0xffb35c]]},
  {make:terraceHouse,paint:0x7a3f34,trim:0xe0d2b4,style:'brick',from:1,back:-4.6,boards:[['',0,0],['কাগজ • ডিজাইন স্টুডিও',0xf3ead6,0x3a241d],['হাঁড়ি • বিরিয়ানি',0x146a4a,0xffe9b0]]},
  {make:windowHouse,paint:0x3c4347,trim:0x5f686c,style:'ribbon',boards:[['নুডলস ঘর • ২ তলা',0xf2c230,0x2a1c10],['পিক্সেল গেমিং',0x2a1a5c,0x7ff0ff],['ত্বক • স্কিন ক্লিনিক',0xf6eef0,0x9c2b5a],['সুর • গানের স্কুল',0x8a4b1f,0xfff0cc]]},
  {make:gymHouse,paint:0x5d747e,trim:0xaeb6b4,style:'glass',boards:[['বাটি • থাই ও চাইনিজ',0xa81f2a,0xffe8c0],['শক্তি জিম',0x141617,0xb8f03c],['আকাশ কফি রোস্টার্স',0x5b3a26,0xffe2b8],['আইন চেম্বার',0xe9e4d6,0x263238],['স্কাই লাউঞ্জ • ৭',0x1c2a4a,0xffd27a]]}
]
export function roadEleven(b){
  const {w,d}=plots.eleven,{houses,front,kerb}=eleven
  land(b,0,-4,w+18,d+12,0x77736a)
  b.box(0,-.115,0,w-.1,.1,d-.1,0x9d958a,'tile')
  // Patched tiles: no two shops agree on the pavement in front of them.
  for(const [i,[l,r]] of houses.entries())b.box((l+r)/2,-.016,7,r-l-.06,.02,5.9,[0xb9a98c,0x9a5f49,0xc7bfae,0x8f979a,0xb5b0a4][i],i===1?'brick':'tile')
  b.box(0,-.016,11.6,w-.2,.02,2.7,0x5c6062);b.box(0,-.01,10.18,w-.2,.09,.18,0xd8d2c0,'stone')
  for(let i=0;i<7;i++)b.box(7.9+i*1.1,.006,11.6,.07,.006,2.1,0xe9e5d6,'plain');b.box(eleven.pickup[0],.006,12.9,6,.006,.1,0xf2d23c,'plain')
  for(const [k,[l,r,n]] of houses.entries()){
    const f=fronts[k],width=r-l,H=heightOf(n),x=(l+r)/2,from=f.from||0,back=f.back||0
    b.with(x,0,front,0,()=>{
      f.make(b,width,H,n)
      const y0=upper+from*storey,body=13
      if(!f.back)b.solid(0,y0,-body/2-.02,width,H-y0,body,f.paint,f.style==='glass'?'glass':f.style==='brick'?'brick':'plaster')
      for(let j=from;j<n-1;j++){
        const y=upper+j*storey,z=back+.02
        b.box(0,y-.14,z,width+.04,.2,.24,f.trim,'stone')
        if(f.style==='window')spread(3,width*.94,(q)=>pane(b,q,y+1.25,z,1.7,1.5,f.trim))
        else if(f.style==='ribbon'||f.style==='brick')b.box(0,y+1.15,z+.02,width-.7,1.7,.05,dark,'darkglass')
        else for(const q of [-.25,.25])b.box(q*width,y+1.15,z+.02,width*.42,1.8,.05,0x35505c,'glass')
        const label=f.boards[j];if(!label||!label[0])continue
        const [t,bg,fg]=label,ww=width*(.62+.3*noise(j*3+k)),q=(width-ww)/2*(noise(j+k*5)-.5)*1.6
        board(b,q,y+.18,back+.32,ww,.78,t,bg,fg)
        if(!b.distant&&noise(j*7+k)>.3)cooler(b,(j%2?-1:1)*(width/2-.7),y+1.4,z+.08)
      }
      b.box(0,H,back-.1,width,1,.2,f.paint);b.box(0,H+1,back-.1,width+.08,.1,.34,f.trim,'stone');b.box(width*.2,H,-7,3.2,2.6,3.6,shade(f.paint,.92));b.cyl(-width*.25,H,-8,.65,1.4,0x1c2226,.65,12,'plain')
    })
  }
  // Boards that stand out over the pavement, one above the other.
  blade(b,-14.6,5.2,4.62,3,'শা\nপ\nলা',0x5b2a6f,0xffe9ff);blade(b,-5.4,8,4.62,3.6,'সো\nল',0xb0202c,0xfff4e8);blade(b,4.7,8.2,4.6,3.2,'গে\nম',0x2a1a5c,0x7ff0ff);blade(b,13.4,5.4,4.62,5.2,'শ\nক্তি\nজি\nম',0x141617,0xb8f03c);blade(b,23.9,7.6,4.62,3.4,'ক\nফি',0x5b3a26,0xffe2b8)
  // Between the back walls and the houses of the next road.
  b.solid(-24.1,0,-11,.2,2.2,3.6,0xcfc3a8)
  if(b.distant)return
  for(const [u,v,h] of [[-20,9.9,7.4],[15.6,9.8,6.8],[22.4,9.9,7.8]]){b.box(u,0,v,1.1,.14,1.1,0xb1a693,'stone');b.tree(u,v,h)}
  // Two poles with more cable than street, on the kerb.
  const y=8.2;for(const u of [-13,19]){b.solid(u,0,10.2,.26,y+.8,.26,0x9a968a,'stone');for(const h of [y,y-.6])b.box(u,h,10.2,1.5,.08,.09,0x39413f,'metal')}
  wires(b,[-13,y,10.2],[19,y,10.2],8,.9,4);wires(b,[-24,y-.2,10.4],[-13,y,10.2],7,.4,7);wires(b,[19,y,10.2],[24,y-.1,10.4],7,.3,8);wires(b,[-13,y-.6,10.2],[-8,7.2,4.2],4,.5,2);wires(b,[19,y-.6,10.2],[16,10.4,4.2],4,.6,3)
  b.box(-13.1,3.2,10.38,.5,.7,.24,0x8d9794,'metal')
    for(const u of [-3.4,3.4])b.solid(u,0,10.05,.16,.7,.16,0xf2d23c,'metal')
  b.beam(3.4,0,10.4,3.4,2.4,10.4,.03,steel);list(b,3.4,1.75,10.44,.86,.6,['৫ মিনিট','পিক-আপ'],0x1d4f86,0xffffff);b.beam(-22.4,0,10.3,-22.4,2.7,10.3,.03,steel);list(b,-22.4,2.2,10.34,1.2,.48,['রোড ১১','ROAD 11'],0x146a4a,0xffffff)
  // A flower bucket stand, empty when nobody is there.
  const [fu,fv]=eleven.flowers;b.box(fu,0,fv-.7,.9,.34,.4,wood,'wood')
}
