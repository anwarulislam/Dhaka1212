// What turns the forecourt of the tower at Gulshan 2 into the front of an
// office: a planted wall towards the avenue, a way in with a boom and a guard's
// box, a way out, card readers in the lobby and a sign that says all that. The
// boom itself moves and belongs to gulshan-office.js. The rules on the boards
// are what one meets at such gates; the tower and its name are invented.
import {list,plate} from './gulshan-board.js'
import {office} from './gulshan-plan.js'
import {bin} from './uttara-park.js'
import {chair} from './uttara-houses.js'

const {PI,min}=Math,sides=[-1,1],stone=0xb9ada0,bronze=0x705338,iron=0x2c3436,light=0xffce83,cream=0xf5e4bd,leaf=[0x3f7a45,0x5c8a3f,0x4a7d3a,0x76944a]
export function gate(b){
  const {kerb,link,wide,boom,readers}=office,[bu,bv]=boom.at,[gu,gv]=boom.box
  // The strip between the plot and the pavement of the avenue, which the city
  // leaves dark, as far as the pavement reaches over it.
  for(let u=-34;u<=34;u+=4){const to=kerb(u)-.7;b.box(u,-.05,(40.9+to)/2,4.02,.09,to-40.9,0xaea394,'tile')}
  for(const s of sides){
    const to=kerb(s*link)+.25
    b.box(s*link,0,34.9,wide,.094,11,0x66696a,'plaster');b.box(s*link,.02,(40.3+to)/2,wide,.142,to-40.3,0x66696a,'plaster')
    if(!b.distant)for(const q of sides)b.box(s*link+q*(wide/2+.09),0,(29.6+to)/2,.18,.2,to-29.6,0xd8d2c0,'stone')
    // The planted wall, open in the middle for people and at the ways for cars.
    for(const [l,r] of [[6.2,23.4],[29.9,35.6]]){
      const x=s*(l+r)/2,w=r-l
      b.solid(x,0,40.1,w,.72,.62,stone,'stone');b.box(x,.72,40.1,w+.06,.06,.72,bronze,'metal')
      if(b.distant){b.box(x,.78,40.1,w,.4,.5,leaf[0],'grass');continue}
      for(let i=0;i<w/.62;i++)b.foliage(x-w/2+.35+i*.62,1.0,40.1,.44,.34+.08*(i%3),.36,leaf[i%4],i)
    }
    for(const q of [6.2,23.4]){b.solid(s*q,0,40.1,.5,1.55,.8,iron,'tile');b.box(s*q,1.55,40.1,.56,.08,.86,bronze,'metal');b.box(s*q,1.05,40.52,.3,.3,.03,light,'light')}
  }
  plate(b,-14.8,.12,40.43,6.4,.5,'লেক অ্যান্ড স্কাই টাওয়ার',0x27383c,cream);plate(b,14.8,.12,40.43,6.4,.5,'LAKE & SKY TOWER',0x27383c,cream)
  // The post of the boom, a rest on the other side, and the guard's box.
  b.solid(bu,0,bv,.36,1.06,.36,0xe0a52e,'metal');b.box(bu,1.06,bv,.42,.06,.42,iron,'metal');b.solid(bu+boom.reach+.24,0,bv,.12,.92,.16,iron,'metal')
  b.solid(gu,0,gv,1.7,2.45,1.7,0xe8e2d2);b.box(gu,2.45,gv,2.2,.13,2.2,bronze,'metal');b.box(gu+.87,1.05,gv,.05,1.05,1.2,0x24363c,'darkglass');b.box(gu,1.05,gv+.87,1.2,1.05,.05,0x24363c,'darkglass')
  if(b.distant)return
  chair(b,gu+1.6,gv-.9,PI/2,0x2e6da4);b.box(gu,2.38,gv+.9,1.2,.06,.1,light,'light')
  list(b,gu+.92,1.32,gv+1.15,1,.6,['প্রবেশ','IN'],0x1d6b46,0xffffff,0);b.beam(gu+.92,0,gv+1.13,gu+.92,1.35,gv+1.13,.025,iron)
  b.beam(link-3,0,38.6,link-3,2.2,38.6,.025,iron);list(b,link-3,1.6,38.63,.9,.56,['বাহির','OUT'],0x9c2b2b,0xffffff)
  b.beam(-link+3.05,0,38.4,-link+3.05,2.2,38.4,.025,iron);list(b,-link+3.05,1.42,38.43,1.1,.78,['গাড়ি থামান','কার্ড দেখান','ঘণ্টায় ১০ কিমি'],0xf3f0e2,0x27383c)
  // Three readers in the entrance. The wing between two posts is moved by the
  // scene; the wide lane beside them stays open for visitors.
  for(const [i,u] of readers.posts.entries()){
    b.solid(u,0,readers.at,.2,1,readers.long,0x353f43,'metal');b.box(u,1,readers.at,.24,.04,readers.long+.04,0xc4a064,'metal')
    if(i<3)b.box(u+.02,1.04,readers.at+.55,.14,.02,.2,0x12181a,'darkglass')
  }
  // One of three is always out of order.
  plate(b,readers.lanes[readers.shut],.72,readers.at+.82,.72,.3,'নষ্ট',0xf2d23c,0x7a1f1c);b.beam(readers.posts[0]+.1,.95,readers.at+.8,readers.posts[1]-.1,.95,readers.at+.8,.014,0xc62f2f)
  b.solid(4.35,0,readers.at,.16,1,1.2,0x353f43,'metal');plate(b,2.1,1.12,-13.42,3,.4,'ভিজিটর • খাতায় লিখুন',0x27383c,cream)
  for(const u of readers.lanes)b.box(u,.093,readers.at+1.6,.7,.004,.7,0x9a3d2e,'plain')
  bin(b,-6.6,17.2,0x46605a);bin(b,6.6,17.2,0x46605a)
  // Where people wait at the kerb: a board with bus lines nobody agrees about.
  const [su,sv]=[34.2,min(41,40.9)];b.beam(su,0,sv-1,su,2.5,sv-1,.035,iron);list(b,su,1.75,sv-.96,1.1,.7,['বাস থামবে','গুলশান–বনানী'],0x1d4f86,0xffffff)
}
