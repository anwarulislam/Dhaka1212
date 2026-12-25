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
      b.person((narrow?1.31:4.2)*s,z-.34,s*1.4)
      if(!narrow)b.with(2.13*s,0,z,0,()=>{
        b.solid(0,0,0,1.44,.76,3.04,wood,'wood')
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
