// A compressed, walkable seafront. Looking out to sea, Laboni is on the
// right (north), Sugandha in the middle and Kolatoli on the left (south).
// The coastline and local street grid are illustrative, not a survey.
import {ink,green,red,white,cream,glass,steel,wood,brass,sides,cab,shop,bench,cafeTable} from './neighborhood-kit.js'
const colors=[0x1e90a0,0xc04034,0xe4b349,0x316e69]
function palms(b,x,z,seed){
  const h=5+3*Math.cos(seed*.13)**2
  b.beam(x,0,z,x+.55,h,z,.16,wood)
  b.block(x,0,z,.63,3,.42)
  for(let i=0;i<9;i++){
    const a=seed+i*2.4,r=2.8+.62*Math.sin(i+seed)
    const tip=(u,v,y)=>[x+.55+Math.sin(a)*u-Math.cos(a)*v,h+y,z+Math.cos(a)*u+Math.sin(a)*v]
    const col=[0x255d40,0x48864a,0x64934c][i%3]
    const tail=tip(r,0,-.48*Math.cos(i))
    for(const s of sides){
      const mid=tip(r*.51,s*.43,.65)
      b.tri(tip(0,0,0),mid,tip(r*.48,0,.91),col)
      b.tri(tip(r*.48,0,.91),mid,tail,col)
    }
  }
}
function parasol(b,x,z,i){
  b.cyl(x,0,z,.037,2.7,wood)
  for(let n=0;n<12;n++){
    const tip=a=>[x+1.92*Math.sin(a),1.94,z+1.92*Math.cos(a)]
    b.tri([x,2.7,z],tip(n*Math.PI/6),tip((n+1)*Math.PI/6),n%2===0?colors[i%4]:white)
  }
  b.block(x,0,z,.18,2,.18)
  for(const s of sides){
    b.solid(x+s,.24,z-.53,.82,.16,2,cream,'wood')
    b.box(x+s,.24,z+.45,.82,.69,.18,colors[i%4])
  }
}
function balcony(b){
  b.room(0,0,13,26,4.1,11,4,.78)
  b.floor(0,4.2,13,25.93,10.96)
  b.box(0,3.97,13,26,.23,11,cream,'tile')
  b.sign(0,2.74,18.77,10,.91,'সুগন্ধা  •  SEA VIEW GALLERY',green,white)
  b.box(0,2.68,18.64,10.4,1.06,.22,green)
  b.stairs(9,0,25.5,2.33,4.2,14.1,wood)
  for(const s of sides){
    for(let j=0;j<3;j++)b.solid(12.5*s,0,8.11+j*4.88,.31,4.2,.31,wood,'wood')
    b.solid(12.68*s,4.2,13,.12,1.1,11,glass,'glass')
    b.solid(s*6.29,4.2,7.69,12.57,1.06,.16,glass,'glass')
    b.box(s*6.29,5.26,7.69,12.7,.07,.14,steel,'metal')
    cafeTable(b,6*s,13,4.2)
    b.person(s*3,9.44,.45,4.2)
    b.person(s*5,21,.6)
  }
  bench(b,-4,10,Math.PI)
  b.solid(-2,4.2,18.46,18,.89,.14,wood,'wood')
}
function waterfront(b){
  b.box(0,-.13,0,1190,.12,972,0xe8cb92,'stone')
  b.box(0,-.01,-689,1400,.045,1204,0x287b8b,'glass')
  b.block(0,-1,-122,570,5,70)
  for(let i=0;i<6;i++)b.moving('wave'+i,()=>{
    for(let j=-16;j<=16;j++){
      b.box(18*j,.047,-95-11*i+Math.sin(i*.83+j*.68),17.97,.012,.32+(j%4)**2*.055,0xb3dfd9,'plain',.024*Math.cos(j*.53))
    }
  })
  for(let i=0;i<8;i++){
    const x=(i-4)*53
    b.with(x,0,-145-28*Math.cos(i),i*.45,()=>{
      b.box(0,.27,0,6,.84,2,wood,'wood')
      b.box(0,1.1,0,6.11,.21,2.03,red)
      b.box(0,1.31,0,1.99,1.09,2,white)
      b.box(0,2.4,0,2.59,.15,2.38,green)
      b.cyl(0,0,0,.07,6,ink)
      b.box(.65,5,0,1.34,1,.05,colors[i%4])
    })
  }
}
function hotel(b,x,z,index){
  const h=14+Math.abs(index%5)*4.08,wall=index%2?white:0xdfb27c
  b.solid(x,0,z,26,h,22,wall)
  b.box(x,h,z,27,.45,23,white)
  for(let j=0;j<h-3;j+=4.08){
    b.box(x,j+.62,z-11.1,24,2.94,.32,glass,'darkglass')
    b.box(x,j+.34,z-11.63,26,.2,1.48,white)
    b.box(x,j+.5,z-12.22,25,.66,.16,0x93afb0,'glass')
    for(let i=-2;i<=2;i++)b.box(x+i*5,j,z-11.62,.36,4.1,1.13,wall)
  }
  b.cyl(x,h+.4,z,1.68,2,ink)
}
export function beach(b){
  waterfront(b)
  b.box(0,-.02,47,549,.078,13.6,0x515358,'stone')
  for(const side of sides){
    b.box(0,0,47+side*8.25,548,.095,2.84,0xc3b595,'tile')
    for(let i=-8;i<=8;i++)hotel(b,i*32,side>0?133:86,i)
  }
  for(let i=-26;i<=26;i++){
    b.box(i*10,.064,47,.99,.008,.091,white)
    const x=i*10+1
    if(i%5!==0)palms(b,x,3+i%3,i)
    if(i%2===0)parasol(b,i===0?5:x,-34-i%5*4,Math.abs(i))
    if(i%3===0){
      b.person(x,-31+i%5*4,i)
      b.person(x-3,-68+i%3,i*.64)
    }
    if(i%4===0&&i!==0)cab(b,x,41.94,Math.PI/2,colors[Math.abs(i/4)%4])
  }
  for(const [x,title] of [[-164,'কলাতলী  /  KOLATOLI'],[0,'সুগন্ধা  /  SUGANDHA'],[164,'লাবণী  /  LABONI']]){
    b.box(x,0,21,10,.04,38,0xcba573,'wood')
    b.box(x,3.5,34,9.5,1.35,.61,ink)
    b.sign(x,3.63,34.33,9.12,1.13,title,ink,cream)
    for(const s of sides){
      b.solid(x+s*4.53,0,34,.27,3.61,.27,wood,'wood')
      b.person(x+2.51*s,30,1.6*s)
      b.person(x+4.5*s,-55,.52*s)
      for(let i=0;i<5;i++)shop(b,x+s*(19+i*6.62),12,0,0,
        ['আচার','ঝালমুড়ি','শুঁটকি','ঝিনুক','নারকেল'][i],colors[i%4],i===3?'books':'food')
      bench(b,x+s*23,32,Math.PI)
    }
  }
  balcony(b)
  for(let i=0;i<22;i++)b.ball(i*32-340,-25,256,94,31+19*Math.sin(i*.721)**2,71,i%2?0x477450:0x365f46)
}

export const coast={
  id:'cox-bazar',remote:true,coast:true,region:'Cox’s Bazar',subject:'Beach photography',
  name:'Cox’s Bazar · Sugandha Point',bn:'কক্সবাজার • সুগন্ধা পয়েন্ট',
  x:7180,z:-5140,yaw:0,w:550,d:302,spawn:[0,37.6],meet:[-3.6,32],
  gallery:[0,4.2,11],build:beach
}
