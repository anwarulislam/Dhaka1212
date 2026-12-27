// The planetarium beside the Bijoy Sarani crossing: where everything stands and
// when it is open. Outlines come from the city's map data (OpenStreetMap,
// ODbL), heights and materials were read off photographs. The rooms inside
// follow one photograph of the lobby, the seating hall is our own idea of it.
//
// The plot lies along the avenue. The building is turned against it by a good
// thirteen degrees and has metres of its own: `a` runs to the west and `c` to
// the front, counted from the point under the middle of the dome.
const {abs,atan2,cos,floor,hypot,max,min,PI,sin,sqrt}=Math

export const plot={x:-1299.3,z:-421.7,yaw:2.9606,w:140,d:140.3}
export const axis={x:-1295.5,z:-415.5,yaw:-3.0865}
const frame=({x,z,yaw})=>{
  const s=sin(yaw),c=cos(yaw)
  return {x,z,yaw,to:(a,b)=>[x+c*a+s*b,z-s*a+c*b],from:(p,q)=>[(p-x)*c-(q-z)*s,(p-x)*s+(q-z)*c]}
}
export const ground=frame(plot),house=frame(axis)
export const onSite=(a,c)=>ground.from(...house.to(a,c))
export const fromSite=(u,v)=>house.from(...ground.to(u,v))
export const turn=axis.yaw-plot.yaw
const mapped=list=>list.map(([x,z])=>house.from(x,z))

// ----- the building -----
export const deck=3                                        // the platform on top of the steps
export const dome={r:16.8,y:5.6}
export const roof={soffit:12.4,top:14.6,body:13.7}
export const steps={top:31.4,foot:38.5,half:.824,n:18}     // radii, half the angle, risers
// Each wing stands on a line that runs from the dome to a sharp corner in front.
// `t` counts along it, `d` towards the forecourt. s is 1 for the west wing.
const way=[.7133,.7009]
export const wing={l:32.24,wall:-6.8,column:-1.25,rim:2.3,from:6,columns:7,r:.7}
export const wingAt=(s,t,d)=>[s*(16+way[0]*t-way[1]*d),11+way[1]*t+way[0]*d]
export const wingYaw=s=>s>0?-atan2(way[1],way[0]):atan2(way[1],way[0])
export const columns=Array.from({length:wing.columns},(_,i)=>1.9+i*4.72)
export const body={side:39.2,corner:23.8,back:-29.8,cut:[35,-33.4],waist:[17.5,-33.4],tail:[[34,-49.7],[24.5,-58.6]]}
export const drum={a:39.7,c:-3.3,r:4.7,low:13.6,high:17.8}
export const truss={inner:18.3,outer:21.8,low:8.7,high:12.3,half:.972,posts:[.47,.73],at:20.4}

// ----- what people walk on outside -----
export const pond=mapped([[-1313.6,-469.3],[-1306.5,-472.6],[-1293.9,-474.2],[-1283.5,-473.1],[-1277.5,-471.5],[-1280.2,-462.2],[-1284.6,-463.3],[-1293.4,-464.4],[-1304.8,-462.7],[-1310.3,-460]])
export const beds=[
  [[-1326.7,-462.2],[-1322.3,-465.5],[-1316.3,-457.3],[-1320.7,-454.5]],
  [[-1309.2,-457.3],[-1298.8,-460.6],[-1297.2,-455.6],[-1307.6,-452.9]],
  [[-1290.6,-460],[-1281.3,-459.5],[-1281.3,-455.1],[-1291.2,-455.6]],
  [[-1269.3,-468.2],[-1264.4,-464.9],[-1269.9,-457.8],[-1274.2,-461.1]]].map(mapped)
export const lawns=[
  [[-1334.9,-489.5],[-1267.7,-477.5],[-1258.9,-473.7],[-1260.6,-470.4],[-1274.8,-476.4],[-1281.9,-478],[-1291.2,-478.6],[-1299.4,-478.6],[-1314.7,-474.8],[-1319,-472.6],[-1319.6,-481.3],[-1334.3,-480.2]],
  [[-1355.1,-486.2],[-1344.7,-486.8],[-1342,-463.8],[-1350.7,-463.3]],
  [[-1348.6,-450.7],[-1346.4,-454],[-1337.6,-442],[-1337.6,-415.7],[-1341.5,-413]]].map(mapped)
export const rounds=[[-1327.1,-475.5,1.7],[-1249.7,-439.5,1.9]].map(([x,z,r])=>[...house.from(x,z),r])
export const palms=[[-1323,-461],[-1319.6,-458.6],[-1304,-456.9],[-1300.4,-457.6],[-1287.8,-457.6],[-1283.4,-457.4],[-1268,-464.6],[-1270.4,-461.4],[-1249.7,-439.5]].map(([x,z])=>house.from(x,z))
export const lectern=house.from(-1301.3,-462.4),pole=house.from(-1311.6,-454.7)

// The front of the plot in the metres of the site: u along the avenue to the
// west, v towards it. Two photographs from outside give the place of the gate:
// it is set back from the avenue in the corner nearest to the crossing, and
// its line is turned by 28 degrees, so that it looks at whoever comes from
// there. `x` runs along that line to the west, counted from the middle.
export const gate={u:-34.56,v:52.68,yaw:-.4957,w:6.1,name:[-10.05,-3.45],wing:[3.35,8.1],fence:-27.4}
export const gateAt=(x,z=0)=>[gate.u+cos(gate.yaw)*x+sin(gate.yaw)*z,gate.v-sin(gate.yaw)*x+cos(gate.yaw)*z]
export const gateFrom=(u,v)=>[(u-gate.u)*cos(gate.yaw)-(v-gate.v)*sin(gate.yaw),(u-gate.u)*sin(gate.yaw)+(v-gate.v)*cos(gate.yaw)]
export const front=65.2
// The guard stands beside the opening, in front of the wall with the name.
export const guardAt=gateAt(-3.75,2)
export const parking={u:52.8,w:8}                          // the way in for cars and school buses
export const booth={u:-57.4,v:58.6,yaw:PI/2,w:3.4,d:2.6}   // the ticket window looks to the west
export const bay={u:47.9,v:43.6}                           // a school bus parks here
// The fence along the avenue, the walls on both sides, and the ends of the
// yard beside the house, behind which only the staff has something to do.
export const railing=[gateAt(8.1),[-22.6,front],[parking.u-parking.w/2-.5,front]]
export const tubes=[gateAt(gate.name[0]-.2),gateAt(gate.fence)]
export const eastWall=[gateAt(gate.fence),[-68.6,-6],[-68.6,-67.4]]
export const westWall=[[parking.u+parking.w/2+.5,front],[69.4,front],[58.6,24],[57.4,5],[46.8,-21],[42.4,-38],[43.6,-67.4]]
// A low gate on wheels closes the way in for cars. It runs to the east between
// the fence and the hedge behind it.
export const carGate={u:parking.u,v:front-.42,w:9.3,h:1.5}
// The line round everything that belongs to the house: the walls, the fence
// and both gates. Only behind it do the hours count.
export const fence=[...eastWall,...westWall.slice(1).reverse(),westWall[0],[parking.u+parking.w/2+.5,carGate.v],[parking.u-parking.w/2-.5,carGate.v],railing[2],railing[1],railing[0]]
export const within=(list,x,y)=>{
  let inside=false
  for(let i=0,j=list.length-1;i<list.length;j=i++){
    const [p,q]=list[i],[r,s]=list[j]
    if(q>y!==s>y&&x<(r-p)*(y-q)/(s-q)+p)inside=!inside
  }
  return inside
}
// The strip between this wall and the museum belongs to the museum. Its walls
// in front and behind reach as far as here, also outside its own rectangle.
export const between=[[[70.4,56.62],[67.1,56.62]],[[70.4,-67.4],[43.6,-67.4]]]
export const yardEnds=[[[-68.6,-9.5],onSite(-39.2,-13.5)],[onSite(39.2,-9.6),[46.2,-22.5]]]

export const lampposts=[[-31,26.8],[-22.6,38.4],[22.6,38.6],[33.6,36.4],[-49.6,37.2],[42.4,56.4]]

// ----- trees -----
// Tall ones only where they leave the dome free for those who wait at the
// lights: nothing high grows between it and the east side of the crossing.
const wobble=(i,k)=>sin(i*12.9898+k*78.233)*43758.5453%1
export const planting=()=>{
  const at=(u,v,h)=>[...fromSite(u,v),h],trees=[],tall=[]
  for(let u=-15;u<45;u+=8.6)trees.push(at(u+1.4*wobble(u,1),62.9+.4*wobble(u,2),5.4+1.3*wobble(u,3)))
  for(let i=0;i<5;i++)trees.push(at(66.2-i*1.9,60-i*8.2,8+1.6*wobble(i,4)))
  for(const [u,v,h] of [[52.6,19.4,7.5],[50,8,8.6],[45,-4,8.2],[41.6,-29,9.4],[38,-41,9],[40,-54,10.4],[31,-62,9.6],[17,-66,10.8],[1,-66.4,11],[-14,-65.6,10.2],[-55,-62,10.4],[-63.6,-50,11.4],[-58,-37,9.6],[-64.6,-26,10.6],[-57.4,-19,8.4]])trees.push(at(u,v,h))
  // Small trees in the east yard, no higher than a room.
  for(const [u,v,h] of [[-64.8,2,4.2],[-63.4,12,3.9],[-61.2,24,3.6],[-65.4,62.6,4.4]])trees.push(at(u,v,h))
  for(const [u,v,h] of [[-25.6,61.6,8.2],[59.8,47,7.6],[61.6,53.4,8.4],[56.8,35.6,7.2]])tall.push(at(u,v,h))
  return {palms:tall,trees}
}

// ----- rooms -----
// The lobby is in the east wing, behind the stepped glass. Its outline runs
// from the doors along the glass to the corner and back along the dome.
export const door={t:3.4,w:3.2,h:2.7}
export const ceiling=12
// The screen is a dome 23 metres across, as the makers of its projector say.
export const hall={r:15.4,wall:17.3,screen:11.5,y:5.5,door:-.14,doorW:2.3,floor:deck}
const E=(a,c)=>[-a,c]
export const lobby=[wingAt(-1,-1.1,-7.15),wingAt(-1,25,-7.15),E(38.85,1.9),E(34.4,1.9),E(34.4,-10),E(14.1,-10)]
export const balcony={y:7.3,inner:hall.wall,outer:22.4,from:-.44,to:.1,columns:[-.34,-.2,-.06],at:21.65}
export const desk={a:-30.4,c:-6.6,w:3.4}
export const board={a:-26.4,c:-9.86,w:5,h:2.7}
export const seating=[[-38.1,5],[-38.1,8.2]]                // benches along the glass
export const hallDoor=[-hall.wall*cos(hall.door),hall.wall*sin(hall.door)]
export const inLobby=(a,c)=>hypot(a,c)>=hall.wall-.05&&within(lobby,a,c)
export const inHall=(a,c)=>hypot(a,c)<hall.r
export const inPassage=(a,c)=>{const r=hypot(a,c),b=atan2(c,-a);return r>=hall.r-.1&&r<=hall.wall+.3&&abs(b-hall.door)*r<hall.doorW/2+.1&&a<0}
// Rows of seats, all of them facing the avenue in the north. Every row stands
// a step higher than the one in front of it.
export const rows=Array.from({length:9},(_,i)=>{const c=4.9-i*1.2;return {i,c,y:deck+i*.17,from:.85,to:floor((min(10.2,sqrt(max(0,11.6**2-(abs(c)+.6)**2)))-.85)/.6)*.6+.85}})
export const projector=[0,8.1]

// ----- opening hours -----
// Closed on Wednesdays, which every source agrees on. The hours of the gate
// and the times on the board are invented. One show is half an hour on the
// clock of the game, and one minute for the player.
export const price=100
export const dayOf=ordinal=>((ordinal+4)%7+7)%7            // 0 is Sunday
const titles={
  sky:['আজ রাতের আকাশ','Tonight’s sky'],seven:['সপ্তর্ষি থেকে ধ্রুবতারা','From the Seven Sages to the Pole Star']}
const plain=[[645,'sky'],[735,'seven'],[855,'sky'],[945,'seven'],[1035,'sky'],[1110,'seven']]
const friday=[[630,'sky'],[690,'seven'],[885,'sky'],[975,'seven'],[1050,'sky'],[1125,'seven']]
export function novoDay(ordinal){
  const w=dayOf(ordinal)
  if(w===3)return {off:'wednesday',shows:[],spans:[]}
  // On Fridays the house rests for the midday prayer.
  return {spans:w===5?[[600,735],[855,1170]]:[[600,1170]],shows:(w===5?friday:plain).map(([at,id])=>({at,id,title:titles[id]}))}
}
export function novoState(clock){
  const day=novoDay(clock.ordinal),m=clock.minute
  if(day.off||clock.eid)return {...day,shows:day.off?[]:day.shows,off:day.off||'holiday',open:false,state:'off'}
  const span=day.spans.find(([a,b])=>m>=a&&m<b),later=day.spans.find(([a])=>a>m)
  return {...day,open:!!span,state:span?m>=span[1]-20?'soon':'open':later?later===day.spans[0]?'early':'break':'late',until:span?.[1],from:later?.[0],next:day.shows.find(s=>s.at>=m)}
}
const names=[['রবিবার','Sunday'],['সোমবার','Monday'],['মঙ্গলবার','Tuesday'],['বুধবার','Wednesday'],['বৃহস্পতিবার','Thursday'],['শুক্রবার','Friday'],['শনিবার','Saturday']]
export const dayName=ordinal=>names[dayOf(ordinal)]
export const digits=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])
export const time=m=>floor(m/60)+':'+String(floor(m%60)).padStart(2,'0')
const part=h=>h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকেল':h<20?'সন্ধ্যা':'রাত'
// 885 is দুপুর ২টা ৪৫ on a board, and দুপুর ২টা ৪৫ মিনিটে in a sentence.
export function spoken(m,sentence=false){
  const h=floor(m/60),q=floor(m%60)
  return part(h)+' '+digits(h%12||12)+'টা'+(q?' '+digits(q)+(sentence?' মিনিটে':''):sentence?'য়':'')
}
// When the doors open again, for a sign and for the card in the menu.
export function reopening(clock,plan=novoDay){
  const {spans,off}=plan(clock.ordinal),later=!off&&!clock.eid&&spans.find(([a])=>a>clock.minute)
  if(later)return {bn:'আজ '+spoken(later[0],true),en:'today at '+time(later[0]),at:later[0],days:0}
  for(let i=1;i<9;i++){
    const d=plan(clock.ordinal+i)
    if(d.off)continue
    const [bn,en]=dayName(clock.ordinal+i),at=d.spans[0][0]
    return {bn:(i===1?'কাল ':bn+' ')+spoken(at,true),en:(i===1?'tomorrow':'on '+en)+' at '+time(at),at,days:i}
  }
}
