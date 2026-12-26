import {ConeGeometry,Float32BufferAttribute,MeshStandardMaterial} from 'three'
import {text} from './shop-interior-kit.js'
import {swatches,finishes} from './shop-stock.js'

// These bays are in front of the existing stocked cabinets. The hotel and
// gym offer services at their desks and have seating or ropes along the walls.
const trays={
  tea:[2.29,['singara','গরম সিঙ্গারা','Potato, peanuts and green chilli in a crisp shell.'],['chai','দুধ চা','A glass of milk tea from the morning kettle.']],
  tech:[1.67,['scanner','স্ক্যানার','Tune in to the nearest patrol.'],['dashcam','ড্যাশ ক্যাম','Record your narrow escapes on the road.']],
  garage:[1.48,['paint','গাড়ির রং','Pick a finish for your parked ride.'],['tyres','বর্ষার টায়ার','Deep treads for the first downpour.']],
  pharmacy:[2.18,['kit','জরুরি কিট','A sealed pouch for the next emergency.'],['saline','খাবার স্যালাইন','A packet for a long day on the road.']],
  books:[1.68,['atlas','ঢাকার মানচিত্র','The delivery riders’ pocket guide to Dhaka.'],['zine','লিটল ম্যাগাজিন','Share poems by a local writer.']],
  tailor:[1.63,['dye','কাপড়ের রং','Test the colours or step into the fitting room.'],['lining','আস্তরণ','An extra layer sewn into your clothes.']],
  bakery:[2.25,['rosh','রসগোল্লা','Soft chhana sweets soaked in sugar syrup.'],['gift','মিষ্টির বাক্স','The perfect gift for a delivery client.']]
}

export function shopDisplays(kind){
  const row=trays[kind]
  return row?row.slice(1).map(([id,bn,note],i)=>({side:i?1:-1,z:row[0],id,bn,note})):[]
}
export function atDisplay(displays,p){
  return displays.find(d=>p.x*d.side>=1.72&&Math.abs(d.z-p.z)<1.46)
}

function pastry(k){
  // Three folded sides, puffed dough and a toasted crimp at the tip.
  const geo=k.own(new ConeGeometry(1,1,36,18)),p=geo.attributes.position
  const colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),t=p.getY(i)+.5
    const a=Math.atan2(z,x),seam=Math.cos(a*3)
    const blister=Math.sin(37*x-2*z)*Math.sin(26*z+19*t)
    const w=.069*(1+.22*seam+.68*Math.sin(t*Math.PI)+.058*blister)
    p.setXYZ(i,x*w+.024*t,t*.149-.071,z*w)
    const q=.9-.18*seam+.17*blister-.29*t**4
    colors.push(.88*q,.387*q*q,.044*q)
  }
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return {geo,mat:k.own(new MeshStandardMaterial({vertexColors:true,roughness:.93}))}
}

// Build two sample trays as part of the room's shared instance batches.
// Products use local horizontal, vertical and depth coordinates. Positive
// depth faces the customer, on either side of the same aisle.
export function merchandise(k,d,displays){
  const labels=new Map()
  const ink=0x1b2029,brass=0xdeae53,white=0xffefda,chrome=0xafbfc4
  for(const {side:s,z,id,bn} of displays){
    const pos=(u,y,v)=>[s*(3.069-v),1.135+y,z+s*u]
    const box=(u,y,v,w,h,t,c,m)=>k.box(...pos(u,y,v),t,h,w,c,m)
    const cyl=(u,y,v,r,h,c,m)=>k.cyl(...pos(u,y,v),r,h,c,m)
    const oval=(u,y,v,w,h,t,c,m)=>k.oval(...pos(u,y,v),t,h,w,c,m)
    const label=(u,y,v,w,h,map)=>k.panel(...pos(u,y,v),w,h,map,-s*Math.PI/2)
    const print=(word,bg,fg)=>k.texture(512,112,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(8,8,w-16,h-16)
      text(c,word,w/2,h*.54,67,fg,w-42,'"Noto Sans Bengali"')
    })
    box(0,-.063,-.18,.78,.12,.78,d.base)
    box(0,-.009,-.18,.789,.018,.79,d.trim,k.metal)
    k.shadow(...pos(0,.002,0),.45,.78)
    box(0,-.121,.202,.61,.158,.024,d.case)
    const map=print(bn,d.bg,d.fg)
    label(0,-.121,.217,.588,.139,map)
    labels.set(id,{bn,map})
    for(const sign of [-1,1]){
      box(sign*.335,-.277,-.21,.043,.353,.049,d.trim,k.metal)
      box(sign*.335,-.422,-.294,.044,.065,.198,d.trim,k.metal)
    }
    k.article(id)
    if(id==='atlas'||id==='zine'||id==='saline'){
      const atlas=id==='atlas',packet=id==='saline'
      const cover=k.texture(384,512,(c,w,h)=>{
        c.fillStyle=atlas?'#0e3847':packet?'#fcf6e0':'#972022';c.fillRect(0,0,w,h)
        const tint=packet?'#01725f':'#ffdb9b'
        c.strokeStyle=tint;c.lineWidth=4;c.strokeRect(15,15,w-30,h-30)
        text(c,atlas?'ঢাকা':packet?'স্যালাইন':'কবিতা',192,104,90,tint,320,'"Noto Sans Bengali"')
        text(c,atlas?'STREET ATLAS':packet?'ORS':'LITTLE MAGAZINE',192,448,38,tint,315)
        if(atlas){
          for(let j=0;j<8;j++){
            c.beginPath();c.moveTo(36,194+j*23);c.lineTo(166+j*15,359);c.lineTo(340,180+j*22);c.stroke()
          }
        }else{
          c.fillStyle=tint;c.beginPath();c.arc(192,287,96,0,Math.PI*2);c.fill()
          c.fillStyle=packet?'#fcf6e0':'#972022'
          if(packet){c.fillRect(134,274,116,26);c.fillRect(179,229,26,116)}
          else for(let i=0;i<7;i++)c.fillRect(100,270+i*18,190,6)
        }
      })
      for(const u of [-.146,.146]){
        k.article(id,Number(u>0))
        box(u,.18,0,.267,.36,.05,white)
        label(u,.18,.026,.267,.36,cover)
      }
    }else if(id==='lining'){
      for(let i=0;i<5;i++){
        k.article(id,i)
        const y=.039+i*.075
        box(0,y,0,.529,.074,.294,i%2?0xe6c492:0x403545)
        box(.117,y,.133,.034,.072,.042,brass)
        box(-.155,y,.134,.053,.072,.043,white)
        box(0,y,.149,.528,.005,.005,ink)
      }
    }else if(id==='dye'||id==='paint'){
      const palette=id==='paint'?finishes:swatches
      palette.forEach(([,color],i)=>{
        const x=(i-(palette.length-1)/2)*.635/palette.length
        if(id==='paint'){
          cyl(x,.108,0,.053,.216,color)
          for(const y of [.01,.219])cyl(x,y,0,.056,.013,chrome,k.metal)
          box(x,.104,.052,.048,.069,.009,white)
        }else {
          cyl(x,.211-.017*i,0,.061,.422-.034*i,color)
          cyl(x,.421-.034*i,0,.031,.013,ink)
          for(const j of [.043,.063,.315-.034*i])cyl(x,j,0,.062,.009,brass)
        }
      })
    }else if(id==='singara'||id==='rosh'||id==='chai'){
      k.article()
      cyl(0,.021,0,.21,.034,white)
      cyl(0,.04,0,.206,.008,d.trim)
      if(id==='chai'){
        k.article(id)
        cyl(0,.134,0,.086,.187,0xad5e21)
        cyl(0,.226,0,.086,.012,0xe8b26c)
        cyl(0,.144,0,.093,.213,white,k.glass)
        k.ring(...pos(.104,.155,0),.066,white,k.glass,Math.PI/2)
        for(const y of [.059,.248])k.ring(...pos(0,y,0),.097,white,k.glass,0,Math.PI/2)
        for(let i=0;i<26;i++)oval(.066*Math.cos(i*.24),.232,.066*Math.sin(i*.24),.006,.002,.007,0xffdfab)
      }else{
        const dough=id==='singara'?pastry(k):null
        for(let j=0;j<5;j++){
          k.article(id,j)
          const x=Math.sin(j*1.257)*.127,v=Math.cos(j*1.257)*.127
          k.shadow(...pos(x,.046,v),.19,.17)
          if(id==='rosh'){
            oval(x,.101,v,.063,.062,.063,0xffe6b6)
            oval(x,.162,v,.014,.004,.005,0x899637)
            oval(x+.011,.161,v+.012,.005,.004,.009,0x97a644)
          }
          else{
            const snack=k.mesh(dough.geo,dough.mat,...pos(x,.119,v))
            snack.rotation.set(.09,j,.17)
          }
        }
      }
    }else if(id==='gift'||id==='kit'){
      const gift=id==='gift',tone=gift?0xa32b24:0x007f72
      box(0,.117,0,.478,.231,.309,tone)
      box(0,.209,0,.489,.036,.321,gift?brass:white)
      if(gift){
        for(const u of [-.142,.142])box(u,.119,0,.034,.238,.329,brass)
        label(0,.114,.157,.227,.058,print('মিষ্টি',d.bg,d.fg))
      }else{
        box(0,.1,.16,.111,.033,.01,white);box(0,.1,.16,.033,.111,.01,white)
        box(0,.246,0,.149,.051,.063,ink)
      }
    }else if(id==='tyres'){
      for(let i=0;i<3;i++){
        k.article(id,i)
        cyl(0,.06+.12*i,0,.202,.112,ink)
        for(let j=0;j<3;j++)cyl(0,.028+.12*i+.031*j,0,.205,.023,0x343334)
        cyl(0,.12+.12*i,0,.139,.01,0x080908)
      }
    }else{
      box(0,.116,0,.387,.217,.13,ink)
      if(id==='dashcam'){
        oval(.094,.117,.065,.082,.082,.033,chrome,k.metal)
        oval(.094,.117,.085,.069,.069,.046,0x103240,k.metal)
        box(-.123,.139,.072,.051,.021,.014,0xf1432d,k.glow)
      }else{
        cyl(-.158,.322,0,.009,.21,ink)
        box(0,.137,.068,.35,.126,.01,0x1c746d)
        for(let i=-5;i<=5;i++)box(.028*i,.138,.079,.011,.067+.032*Math.cos(i*2.56),.007,0x64f4d0,k.glow)
      }
    }
    k.article()
  }
  const tray=k.feet.parent.getObjectByName('Hot singara case')
  return items=>{
    for(const [id,,price,,q] of items){
      const tag=labels.get(id)
      if(!tag||tag.price===price&&tag.count===q.left&&tag.delivery===q.delivery)continue
      const {map,bn}=tag
      const c=map.image.getContext('2d')
      tag.count=q.left;tag.price=price;tag.delivery=q.delivery
      k.quantity(id,q.left)
      if(id==='singara'&&tray)tray.count=Math.min(21,q.left)
      c.fillStyle=q.left?d.bg:'#6b241c';c.fillRect(0,0,512,112)
      c.strokeStyle=d.fg;c.lineWidth=3;c.strokeRect(8,8,496,96)
      text(c,bn,163,61,56,d.fg,279,'"Noto Sans Bengali"')
      text(c,q.left?'৳'+price:'OUT',396,58,66,'#fff2cc',176)
      map.needsUpdate=true
    }
  }
}
