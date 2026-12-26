import {ink,green,red,white,brass,cream,tile,glass,steel,wood,lamp,brick,sides,paving,cafeTable,shop,portal,bench,cab,officeDesk} from './neighborhood-kit.js'

export function lake(b,a){
  paving(b,a)
  // A fan of brick seating looks across the stage towards the mapped lake.
  b.box(0,0,-10,19,.12,9,0x974534,'brick')
  b.sign(0,1.12,-13.8,8.76,.88,'রবীন্দ্র সরোবর',green,white)
  for(const s of sides){
    b.solid(s*4.22,0,-13.87,.12,2.12,.15,steel,'metal')
    b.tree(20.5*s,-9,12)
    b.tree(17*s,11,8)
    b.tree(24*s,1,9)
    bench(b,16*s,-4,-s*Math.PI/2)
    b.person(14*s,-4,.35)
    b.person(8*s,-8,s)
  }
  for(let j=0;j<5;j++){
    const r=11+1.17*j
    for(let i=-8;i<=8;i++){
      if(Math.abs(i)<=1||Math.abs(i)===6)continue
      const yaw=i*.153,x=Math.sin(yaw)*r,z=Math.cos(yaw)*r-6
      b.solid(x,0,z,.155*r,(j+1)*.35,1.12,brick,'brick',yaw)
      b.box(x,(j+1)*.35,z,.155*r,.06,1.14,cream,'stone',yaw)
    }
  }
  sarobarStage(b)
  shop(b,-20,6,0,1.1,'লেকের ধারে চা',green)
  for(let i=-2;i<=2;i++){
    b.box(i*4,0,14,.1,.015,4,cream)
    if(i)b.person(i*4+1,12.8,i*.3)
  }
}
export function market(b,a){
  const narrow=a.id==='geneva',extent=narrow?16:18
  paving(b,a)
  const names=narrow?['শিক কাবাব','তন্দুরি রুটি','বিহারি কাবাব','লাচ্ছি','পরোটা']:['মাছের বাজার','ফলের দোকান','চালের আড়ত','মিষ্টি ঘর','মসলার দোকান']
  for(const s of sides){
    const aisle=(narrow?4.8:8.2)*s
    const depth=a.w/2-Math.abs(aisle)-2
    b.solid(aisle+s*(2+depth/2),0,-2,depth-.08,8,26,brick,'brick')
    for(let i=0;i<4;i++){
      const z=i*6.1-11.48
      shop(b,aisle,z,0,-s*Math.PI/2,names[(i+(s>0?1:0))%5],[0x05856c,0xab4a2b,0x30566a,0x7a2127][i])
      b.box(aisle,3.49,z,6.4,.14,6,steel,'metal')
      b.box(aisle,3.6,z,5.6,4.6,6.1,brick,'brick')
      b.box(aisle-2.81*s,4.5,z,.08,2.38,4.65,0x334747,'darkglass')
      for(let k=-4;k<=4;k++)b.box(aisle-2.96*s,4.4,z+k*.51,.06,2.52,.04,steel,'metal')
      if(narrow||s<0||i!==0)b.person((narrow?1.31:4.2)*s,z-.34,s*1.4)
      if(!narrow)b.with(2.13*s,0,z,0,()=>{
        b.solid(0,0,0,1.44,.76,3.04,wood,'wood')
        if(s>0&&i===0)return // Live stock at the Town Hall fruit stand
        for(let u=0;u<4;u++)for(let v=0;v<8;v++)b.ball((u-1.5)*.33,.76+.048*Math.sin(u+v),(v-3.5)*.34,.16,.163,.172,[0xe58c32,green,red,0xd69e61][i])
      })
    }
    b.solid(s*4,0,11,.41,4.4,.41,steel)
    b.tree(s*12.8,14,8)
    cab(b,s*17,14,s*1.52,s<0?0xa4b4aa:0x983531)
  }
  b.box(0,3.49,11,9.48,1.43,.67,ink)
  b.sign(0,3.61,11.4,9.14,1.19,narrow?'মোহাম্মদপুর  •  কাবাব গলি':'মোহাম্মদপুর টাউন হল বাজার',narrow?red:green,white)
  for(let j=0;j<7;j++){
    const z=-13+3.67*j
    for(let k=0;k<8;k++){
      const point=i=>[(i-4)*1.35,5.74-.82*Math.sin(Math.PI*i/8),z]
      b.beam(...point(k),...point(k+1),.019,ink)
      if(k%2===1)b.ball((k-4)*1.35,5.52-.82*Math.sin(Math.PI*k/8),z,.1,.137,.1,lamp)
    }
  }
  if(narrow)cafeTable(b,-3,-extent+.42)
}
export function courtyard(b,a){
  paving(b,a)
  const h=4.55
  for(const s of sides){
    b.tree(s*15,13,8.28)
    b.solid(s*16,0,-3,9,h-.03,22,brick,'brick')
    b.box(s*14.5,h-.23,-3,12,.23,22.2,white,'stone')
    b.floor(s*14.5,h,-3,12,22.2)
    b.solid(s*20,h,-3,.23,.86,22,brick,'brick')
    for(let i=0;i<5;i++){
      const z=-11.5+4.16*i
      b.arch(s*8.86,0,z,4.12,4.32,.26,.52,cream,Math.PI*.5)
      b.box(s*11.4,.66,z,.25,2.68,2.76,green,'wood')
      b.box(s*11.21,3.43,z,.64,.17,2.99,white)
      b.block(s*8.86,0,z-1.93,.32,3,.34)
      for(let j=0;j<8;j++)b.box(s*11.14,.7+j*.329,z,.08,.051,2.7,0x0b4a46)
    }
    b.person(s*13.6,1,.63,h)
    b.person(s*6,8,-.6)
    b.box(s*15,h,7.99,11,.73,.14,brick,'brick')
    b.box(s*15,h+.73,7.99,11,.08,.37,cream)
    for(let i=0;i<9;i++)b.beam(s*13,6+i*.09,-4,s*19,5.71+i*.08,4,.022,ink)
  }
  b.floor(0,h,-12.01,17.4,4.1)
  b.box(0,h-.28,-12.01,17.4,.28,4.1,wood,'wood')
  b.solid(0,h,-13.86,17.4,.85,.19,cream)
  b.solid(-1.78,h,-10.14,13.65,.83,.14,steel,'metal')
  b.stairs(6.96,0,-2.59,2.3,h,15.04,brick)
  b.solid(0,0,-14.3,38,h,.39,0xc58256)
  b.solid(0,h,-16.65,37,4.62,4.48,0xbd7251,'brick')
  b.box(0,9.17,-16.5,37.8,.24,5.18,cream)
  for(let i=-4;i<=4;i++){
    const x=i*4
    b.arch(x,h,-14.16,3.06,4.39,.22,.49,cream)
    b.box(x,h+.3,-14.23,2.64,2.65,.12,0x1d4544,'wood')
    for(let k=-3;k<=3;k++)b.box(x+k*.35,h+.37,-14.12,.068,2.52,.08,wood,'wood')
    b.box(x,h+.51,-14.05,2.81,.099,.21,cream)
    b.ball(x,9.45,-14.42,.27,.36,.27,cream)
  }
  for(const s of sides)for(let i=0;i<5;i++){
    const x=s*(8.59+i*.48)
    b.cyl(x,0,9,.28,.48,brick,.35,8,'tile')
    b.ball(x,.4,9,.39,.39+.12*Math.sin(i),.41,0x568047)
  }
  b.sign(0,2,-14.08,6.12,.69,'পুরান ঢাকা  •  উঠান',red,cream)
  cafeTable(b,-4,-6)
  bench(b,-6,0,Math.PI/2)
  for(let i=0;i<6;i++){
    const yy=6+.28*i
    b.beam(-13,yy,6,0,yy-.77,7,.017,ink)
    b.beam(0,yy-.77,7,13,yy,6,.017,ink)
  }
}
function tower(b,width,levels,col,residential){
  const base=4.5
  b.solid(0,base,-5,width,levels*3.15,18,col,residential?'plaster':'glass')
  for(let j=0;j<levels;j++){
    const y=base+j*3.15
    b.box(0,y,4,width+.23,.23,residential?2.33:1,white,'stone')
    for(let k=-3;k<=3;k++){
      const x=k*width/7
      b.box(x,y+.41,4.07,width/7-.3,2.23,.18,0x395665,'darkglass')
      b.box(x,y+.46,4.2,.075,2.1,.09,steel,'metal')
      if(residential){
        b.box(x,y+.17,5.03,width/7-.12,.85,.17,0xb4b6a8)
        b.box(x,y+1.07,5.03,width/7,.072,.072,steel,'metal')
        if((k+j)%3===0)b.box(x,y+1.41,4.79,1.55,1.03,.11,[green,red,cream][j%3])
      }
    }
  }
  b.box(0,base+levels*3.15,-5,width+.77,.31,18.4,white)
  if(residential)for(const s of sides)b.cyl(s*5,base+levels*3.15,-6,1.7,2,ink)
}
export function quarter(b,a){
  const mess=a.id==='bashundhara-ra',bank=a.id==='motijheel-bank',flat=a.id==='uttara-sector'
  const wall=bank?0x789497:mess?0xc8906c:flat?0xdbd0b4:0x92abb2
  paving(b,a)
  tower(b,31,bank?18:mess?5:flat?7:12,wall,mess||flat)
  b.room(0,0,-5,30,4.41,17.8,4,.75)
  b.solid(0,0,-14,31,4.49,.32,wall)
  b.box(0,-.016,-5,31,.041,18,cream,'tile')
  for(const s of sides){
    b.solid(s*15.42,0,-5,.24,4.5,18,wall)
    b.solid(s*9,0,4,12.75,4.5,.27,glass,'glass')
    b.box(s*8.72,.14,4.17,11.6,.56,.11,wall)
    for(let j=0;j<7;j++)b.box(s*(3.08+1.94*j),0,4.23,.13,4.44,.18,steel,'metal')
    b.solid(2.52*s,0,4,.31,4.5,.43,steel,'metal')
    b.tree(15*s,9,9)
    b.person(7*s,6,s)
    b.person(3.9*s,bank?-.56:-1.66,-s)
    if(bank)for(let j=0;j<3;j++)officeDesk(b,s*(4.4+3.72*j),-7)
    if(flat||mess){
      b.solid(s*7.15,0,-9,.19,3.85,9,wall)
      b.box(10.43*s,.19,-10,2.72,.39,3.74,wood,'wood')
      b.solid(10.43*s,.57,-10,2.65,.28,3.68,s>0?0x578874:0x86a8ad)
      b.box(10.43*s,.86,-11.3,1.83,.21,.56,white)
      if(mess)officeDesk(b,5*s,-11)
      else b.solid(5*s,0,-11,2.34,2.72,1,wood,'wood')
      b.box(11*s,.27,0,2.84,.62,1.08,0xa56144,'plain')
      b.box(11*s,.66,-.54,2.84,.58,.19,0x8b452a)
    }else if(!bank){
      for(let j=0;j<3;j++)cafeTable(b,9.36*s,-9+j*4)
      shop(b,s*4,-11,0,0,s<0?'CAFÉ  •  ১':'বেকারি',ink)
    }
  }
  b.box(0,3.57,4.66,11.4,.96,1.2,ink)
  b.sign(0,3.7,5.29,11,.74,a.bn,ink,cream)
  b.sign(0,2.22,-13.77,7.52,.97,bank?'ব্যাংকিং হল':flat?'SECTOR  07  /  ROAD  27':mess?'স্টুডেন্ট মেস  •  ৪র্থ এভিনিউ':'GULSHAN  01',ink,white)
  if(bank){
    b.solid(0,0,-2,9.3,1.03,.81,wood,'wood')
    b.person(0,-3.32,Math.PI)
    b.box(0,1.04,-2,9.44,.12,.93,cream,'tile')
    b.sign(0,.23,-1.57,3.2,.57,'INFORMATION',green,white)
  }else cafeTable(b,2,-5)
  if(mess||!bank&&!flat){
    for(const s of sides)b.solid(s*4.66,0,12,.47,4.43,.42,steel)
    b.box(0,4.4,12,10.08,1.26,.59,ink)
    b.sign(0,4.55,12.32,9.8,.97,mess?'বসুন্ধরা  •  আবাসিক এলাকা':'GULSHAN  1  /  VISITORS',ink,brass)
    b.solid(6.66,0,11.41,2.77,2.83,2.59,glass,'glass')
    b.box(6.66,2.82,11.41,3.13,.24,2.96,white)
    b.person(4.03,11,-.12)
  }
  if(mess)studentMess(b)
  if(a.id==='gulshan1')glassCafe(b)
  if(!mess&&!flat)cab(b,-10.6,11,.5,0x17242b)
}

export function footbridge(b,a){
  // Keep the carriageway free. Only the two approaches touch the ground.
  const h=5.6,run=15.6
  b.box(4,h-.31,0,3.53,.31,18.53,steel,'metal')
  b.floor(4,h,0,3.54,18.58)
  for(const s of sides){
    b.stairs(4,0,17*s,3.37,h,run,steel,s<0?Math.PI:0)
    b.solid(4,0,s*10.71,3.31,4.32,.59,steel)
    b.sign(4,6,s*9.26,3.03,.63,'ফার্মগেট',green,white,s<0?Math.PI:0)
    for(const k of sides){
      const x=4+k*1.68
      if(s<0)b.solid(x,h,0,.12,1.1,18.38,steel,'metal')
      b.beam(x,.81,24.8*s,x,h+.92,9.18*s,.073,0xd6982a)
      for(let i=0;i<16;i++)b.box(x,h*i/16,s*(24.8-run*i/16),.062,.92,.075,steel)
    }
    if(s<0)b.box(4,h+2.99,0,3.85,.18,18.87,0x1b756e,'metal')
    for(let i=-4;i<=4;i++)b.box(4+s*1.68,h,i*2.11,.11,3,.11,steel)
    b.person(0,20.9*s,.3)
  }
  shop(b,-7.8,21,0,1.57,'কোচিং • নোট',green,'books')
  shop(b,-7.8,-21,0,1.57,'চটপটি',red)
}

// The amphitheatre keeps its three open aisles. The lettering, hand-painted
// stage lip, stage lamps and festival strands sit on the existing structure.
function sarobarStage(b){
  const charcoal=0x2b3634,orange=0xcd5e28,teal=0x106959
  for(const s of sides){
    // Vertical battens at the ends frame the water beyond the stage.
    for(let j=0;j<17;j++){
      const x=s*(4.68+j*.276),h=1.2+1.96*Math.sin((j+2)*.15)
      b.box(x,.132,-13.97,.215,h,.175,j%4?wood:brick,'wood')
      b.box(x,h+.146,-13.97,.227,.088,.196,cream,'stone')
    }
    b.box(4.22*s,2.12,-13.87,.12,2.46,.143,charcoal,'metal')
    for(let i=0;i<3;i++){
      b.box((4.22+i*.33)*s,4.05,-13.8,.282,.319,.38,charcoal,'metal')
      b.box((4.22+i*.33)*s,4.071,-13.595,.246,.256,.036,lamp,'light')
    }
  }
  b.box(0,4.44,-13.87,10.57,.213,.27,charcoal,'metal')
  b.box(0,2.14,-13.9,8.5,1.05,.18,0x824032,'brick')
  b.sign(0,2.26,-13.784,8.1,.739,'ধানমন্ডি  •  মুক্তমঞ্চ',0x824032,cream)
  for(let i=-9;i<=9;i++){
    const x=i*.956
    b.box(x,.123,-10,.942,.052,8.83,i%2?0x994c38:0x874433,'brick')
  }
  if(b.distant)return
  // Original alpona inlaid in the open apron. The white petals follow
  // the circular seating without adding a collision surface to the aisles.
  const petal=(a,t,r)=>[Math.sin(a+t)*r,.019,Math.cos(a+t)*r-1.47]
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12
    for(const [start,end,ink] of [[.51,1.32,teal],[1.41,2.69,j%2?cream:orange],[2.71,3.223,cream]]){
      const mid=(start+end)*.5
      b.tri(petal(a,0,start),petal(a,.106,mid),petal(a,0,end),ink)
      b.tri(petal(a,0,start),petal(a,0,end),petal(a,-.106,mid),ink)
    }
  }
  // Narrow timber back rails and hanging loudspeakers flank the stage.
  for(const s of sides){
    b.box(s*6.877,.56,-14.14,4.733,.176,.233,wood,'wood')
    b.box(s*6.877,1.28,-14.14,4.733,.176,.233,wood,'wood')
    b.box(s*4.22,2.657,-13.704,.71,1.192,.489,charcoal,'metal')
    for(const y of [2.701,3.211])b.ball(s*4.22,y,-13.42,.221,.211,.066,0x131719)
    for(let i=0;i<8;i++){
      const x=s*(11.12+1.77*i)
      const z=-11.887+.91*Math.sin(i*2.26)
      b.box(x,.003,z,1.893,.035,6.672,i%2?0x6e8445:0x718852,'grass')
      for(let k=0;k<13;k++){
        const u=x+.9*Math.cos(k*.67),v=z+.876*Math.sin(k*.81)
        b.tri([u-.182,.031,v],[u+.021,.031,v-.22],[u,.401+.19*Math.cos(k+i),v+.048],k%3?0x3e744a:0x849040)
        if(k%5===0)b.tri([u-.06,.297,v],[u+.086,.305,v-.089],[u,.451,v+.059],i%2?0xea9152:0xd9b668)
      }
    }
  }
  // Strings are suspended from the existing trees, not new collision
  // posts in the walkway. Three arcs of warm bulbs frame the water.
  for(const [a,z,h,v] of [[20,-9,6.2,1.57],[24,1,7.2,2.16],[17,11,7.7,1.18]]){
    const p=i=>[a*(i/12-1),h-v*Math.sin(Math.PI*i/24),z]
    for(let j=0;j<24;j++){
      const [x,y]=p(j)
      b.beam(...p(j),...p(j+1),.017,charcoal)
      b.box(x,y-.25,z,.025,.25,.022,charcoal)
      b.box(x,y-.33,z,.082,.123,.082,lamp,'light')
      if(j%3)continue
      const col=[orange,teal,cream,red][j/3%4]
      b.tri([x+.08,y-.04,z],[x+.64,y-.125,z],[x+.38,y-.704,z],col)
    }
  }
  // The curved, segmented seating catches thin stone coping highlights.
  for(let i=-8;i<=8;i++){
    if(Math.abs(i)<=1||Math.abs(i)===6)continue
    const a=i*.153
    for(let j=0;j<5;j++){
      const r=10.44+j*1.17
      b.box(Math.sin(a)*r,.35*j+.111,Math.cos(a)*r-6,.151*r,.081,.051,j===4?brass:0x854736,'brick',a)
    }
  }
  for(const s of sides){
    for(const [x,z] of [[20.5,-9],[17,11],[24,1]]){
      b.cyl(s*x,0,z,.61,.216,0x864831,.61,12,'brick')
      b.cyl(s*x,.216,z,.652,.078,cream,.652,12,'stone')
      for(let i=0;i<18;i++){
        const t=i*.349
        const w=s*x+.55*Math.sin(t),v=z+.55*Math.cos(t)
        b.tri([w-.09,.268,v],[w+.11,.27,v],[w+.28*Math.sin(t),.48+.17*Math.cos(t*4),v+.28*Math.cos(t)],i%2?green:0x68843f)
      }
    }
  }
}

// In Bashundhara the upper stories read as individual flats behind their
// own balcony parapets. Keep the service pipes and screens in the façade,
// leaving the mess, ground floor corridor and forecourt open to the player.
function studentMess(b){
  const cement=0xd5cfb8,terracotta=0xa65236,iron=0x38494b
  const paint=[0x345b92,0x00a094,0xe0b85a,0xb54649,0xd0c9b4]
  for(const s of sides){
    // End gables and exposed brick stair cores, with deeply recessed lights.
    b.box(s*13.49,4.5,5.28,3.06,16.83,.53,terracotta,'brick')
    b.box(s*13.49,21.28,5.33,3.3,.277,.786,cream,'stone')
    for(let j=0;j<5;j++){
      const y=5.11+j*3.15
      b.box(s*13.49,y,5.58,1.389,2.16,.066,0x314446,'darkglass')
      b.box(s*13.49,y+2.13,5.714,1.8,.092,.58,cement)
      b.box(s*13.49,y+1.43,5.635,1.41,.066,.127,cement)
      b.box(s*15.51,y,-4.83,.164,1.88,15.21,0x5c6d67,'darkglass')
      b.box(s*15.61,y+1.85,-4.82,.84,.18,15.5,cement)
      for(let i=-2;i<=2;i++)b.box(s*15.68,y,-4.88+i*2.83,.35,1.94,.164,cement)
    }
    b.box(s*9.62,4.5,5.104,.39,15.81,.39,terracotta,'brick')
    b.box(s*11.62,4.5,5.104,.106,15.81,.167,iron,'metal')
    b.box(s*11.42,4.5,5.104,.082,15.81,.127,steel,'metal')
    b.box(s*7.52,20.5,4.97,15.11,1.05,.17,cement)
    b.box(s*7.52,21.55,4.97,15.23,.11,.27,cream)
    b.box(s*15.32,20.5,-5,.19,1.12,19.9,cement)
    for(let j=0;j<5;j++)b.cyl(s*5,20.72+j*.32,-6,1.737,.077,0x354141,1.737,12,'metal')
  }
  b.box(0,20.46,-6.6,5.06,3.26,5.66,terracotta,'brick')
  b.box(0,23.72,-6.6,5.54,.17,6.18,cement)
  b.box(0,20.54,-3.72,1.22,2.43,.16,iron,'metal')
  b.box(0,23.89,-6.53,.067,5.54,.067,iron,'metal')
  for(let i=-2;i<=2;i++)b.box(0,28.74,-6.55+.239*i,1.32-.149*i,.039,.041,iron)
  b.box(0,28.73,-6.55,.041,.051,1.58,iron)
  for(const s of sides){
    b.beam(0,27.81,-6.56,s*2.61,23.88,-6.61,.018,iron)
    b.box(s*9.05,3.41,5.28,12.28,.28,2.36,terracotta,'brick')
    b.box(s*9.05,3.68,5.28,12.36,.14,2.41,cream,'stone')
    for(let i=0;i<4;i++)b.box(s*(4.16+3.03*i),3.326,5.18,1.41,.066,.111,lamp,'light')
    b.box(s*4.66,.212,12.24,.42,3.92,.068,0x824838,'brick')
    for(let y=0;y<9;y++)b.box(s*4.66,.332+y*.416,12.29,.43,.038,.046,cement)
  }
  b.sign(-4.12,1.19,4.368,1.75,.86,'সিট খালি আছে\nছাত্রদের জন্য',0xf4ebbb,0x9c2924)
  b.sign(4.16,1.22,4.368,1.78,.86,'মেসের হিসাব\nমিল চার্জ ৬০',0xf5efd8,ink)
  b.sign(6.66,1.88,12.734,2.32,.521,'নিরাপত্তা  •  ২৪ ঘণ্টা',green,white)
  b.room(0,0,0,14.01,4.5,7.81,3.7,.95)
  if(b.distant)return
  for(let k=-2;k<=2;k++){
    const x=k*31/7
    for(let j=0;j<5;j++){
      const y=4.5+j*3.15,seed=Math.abs(j*17+k*3+11)
      for(const d of [-1.58,-.96,-.34,.34,.96,1.58])b.box(x+d,y+.72,5.03,.027,.36,.028,iron,'metal')
      if(seed%3===1){
        // A small outdoor compressor with a fan and protective grille.
        b.box(x+1.36,y+1.95,4.405,.93,.59,.41,0xe0dcca)
        b.ball(x+1.25,y+2.008,4.611,.235,.236,.017,iron)
        for(let i=-2;i<=2;i++)b.box(x+1.25+i*.072,y+2.053,4.641,.015,.39,.019,cement)
      }else if(seed%3===2){
        // Two offset fabrics drape over a line, each with a small folded hem.
        b.box(x,y+2.45,4.838,3.83,.022,.022,iron)
        for(const s of sides){
          const w=.89+(seed+s)%4*.08,h=.69+(seed+s)%3*.227,u=x+s*.781
          b.box(u,y+2.45-h,4.862,w,h,.044,paint[(seed+s)%paint.length])
          b.box(u,y+2.504-h,4.89,w,.042,.014,white)
          for(const q of sides)b.box(u+q*.36,y+2.406,4.904,.042,.112,.053,wood)
        }
      }else{
        for(let i=-1;i<=1;i++){
          const u=x+.51*i
          b.cyl(u,y+1.011,4.923,.111,.244,terracotta,.175,9)
          b.ball(u,y+1.17,4.924,.232,.236+.111*(i+1),.226,i%2?0x3c6542:0x658849)
        }
      }
    }
  }
}

function glassCafe(b){
  const bronze=0x936a3d,slate=0x263c47,alum=0xb3ada0
  // A recessed blue-green glass corner, a shaded plinth and copper fins.
  for(const s of sides){
    b.box(s*14,4.5,4.63,3.1,38.13,1.41,0x244e61,'glass')
    for(let i=0;i<4;i++){
      b.box(s*(12.58+i*.937),4.48,5.33,.179,38.24,.58,bronze,'metal',.27*s)
      b.box(s*(12.58+i*.937),4.48,5.65,.036,38.24,.038,lamp,'light')
    }
    b.box(s*15.57,4.6,-4.89,.32,37.79,17.91,0x3b5c72,'glass')
    for(let i=-4;i<=4;i++)b.box(s*15.74,4.6,i*2-4.91,.17,37.77,.13,slate,'metal')
    for(let i=0;i<12;i++){
      b.box(s*15.75,4.76+i*3.15,-4.89,.32,.143,18.36,alum,'metal')
      b.box(13.88*s,4.76+i*3.15,5.43,3.53,.143,.163,alum,'metal')
    }
    b.box(s*5.65,4.64,4.36,.382,37.76,.88,slate,'metal')
    b.box(s*5.65,4.64,4.837,.076,37.76,.043,brass,'metal')
    // Café marquee with hanging planters clear of the archway.
    b.box(s*9.38,3.77,5.62,12.19,.157,3.44,slate,'metal')
    b.box(s*9.38,3.81,7.32,12.26,.126,.095,brass,'metal')
    b.box(s*9.38,3.69,7.19,11.82,.072,.075,lamp,'light')
    for(let i=0;i<5;i++){
      const x=(4.4+i*2.51)*s
      b.beam(x,3.89,7.18,x,5.198,4.26,.052,bronze)
      b.box(x,2.822,6.54,.021,.96,.021,ink)
      b.cyl(x,2.729,6.54,.21,.168,bronze,.285,8,'metal')
      b.ball(x,2.86,6.54,.273,.224,.275,0x396840)
      b.ball(x-.17,2.584,6.68,.121,.21,.126,0x74944a)
    }
    b.sign(s*9.04,1.936,4.39,4.24,.648,s<0?'RIVER  /  ROAST':'বেকারি  •  কফি',slate,cream)
    // Segmented walnut ceiling panels and warm pendants over each table.
    for(let i=0;i<3;i++){
      const z=i*4-9
      b.box(9.36*s,4.27,z,8.89,.19,3.92,wood,'wood')
      b.cyl(9.36*s,2.507,z,.021,1.798,bronze)
      b.cyl(9.36*s,2.327,z,.411,.321,bronze,.099,12,'metal')
      b.box(9.36*s,2.301,z,.541,.031,.533,lamp,'light')
    }
  }
  b.box(0,42.281,-4.84,32.42,.57,19.4,slate,'metal')
  b.box(0,42.767,-4.84,31.98,.146,19.01,brass,'metal')
  b.box(0,42.83,-5.26,19.4,4.37,13.42,0x345566,'glass')
  b.box(0,47.17,-5.26,19.63,.25,13.98,slate,'metal')
  b.sign(0,44.34,1.51,10.34,1.28,'G U L S H A N   •   01',slate,cream)
  b.room(0,0,-4.75,30.7,4.47,17.39,4,.97)
}
