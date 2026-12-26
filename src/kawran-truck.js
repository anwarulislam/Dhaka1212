import {tailgate,goods} from './kawran-route.js'

const steel=0x747270,ink=0x222926,green=0x16736a,wood=0x835234,leaf=0x397147
const gold=0xefa72d,white=0xffedcc,scarlet=0xaf292e,blue=0x175978

// All positions are measured from the rear bumper. Keep a clear aisle
// beside the truck for the handcart, couriers and the existing host.
export function deliveryTruck(b){
  b.with(tailgate[0],0,tailgate[1]-1.21,0,()=>{
    b.block(0,0,-3.64,2.47,2.99,7.42)
    b.box(0,.52,-3.81,1.76,.37,6.87,ink,'metal')
    b.box(0,.91,-2.51,2.46,.23,5.06,blue,'metal')
    // Yellow cab, split windscreen and rain shade.
    b.box(0,.83,-6.21,2.32,1.33,2.11,gold,'metal')
    b.box(0,2.16,-6.22,2.26,.87,1.99,0x274554,'darkglass')
    b.box(0,3.03,-6.21,2.44,.17,2.24,gold,'metal')
    b.box(0,2.17,-7.22,.056,.89,.068,gold,'metal')
    b.box(0,2.99,-7.42,2.51,.083,.43,blue,'metal')
    b.box(0,.43,-7.22,2.5,.281,.19,steel,'metal')
    for(let j=0;j<6;j++)b.box(0,.92+j*.105,-7.296,1.36,.064,.091,ink,'metal')
    for(const s of [-1,1]){
      b.box(s*.972,1.1,-7.284,.37,.25,.076,0xfdf7dc,'light')
      b.box(s*1.148,1.423,-6.34,.053,.64,1.53,0xe8972b,'metal')
      b.box(s*1.18,1.914,-5.68,.044,.053,.253,ink,'metal')
      for(const z of [-7.19,-5.87,-5.26])b.box(s*1.125,2.13,z,.09,.917,.086,gold,'metal')
      b.beam(s*1.1,2.91,-7.16,s*1.43,2.61,-7.16,.034,ink)
      b.box(s*1.414,2.29,-7.15,.166,.384,.088,ink,'metal')
      b.box(s*1.414,2.31,-7.09,.136,.346,.028,steel,'metal')
      for(const z of [-6.16,-1.78,-.69]){
        b.beam(s*.807,.509,z,s*1.202,.509,z,.516,ink)
        b.beam(s*1.199,.509,z,s*1.221,.509,z,.322,steel)
        b.beam(s*1.216,.509,z,s*1.236,.509,z,.18,ink)
        b.beam(s*1.236,.509,z,s*1.257,.509,z,.081,blue)
        for(let j=0;j<8;j++){
          const a=.785398*j,y=.509+.223*Math.cos(a),v=z+.223*Math.sin(a)
          b.beam(s*1.218,y,v,s*1.25,y,v,.033,ink)
        }
      }
      // Wooden cage, painted steel ribs, ribbons and reflective strips.
      for(let j=0;j<7;j++){
        const y=1.16+j*.19
        b.box(s*1.158,y,-2.55,.088,.165,4.89,j%2?0x126889:blue,'wood')
      }
      b.box(s*1.215,1.33,-2.55,.035,.042,4.82,gold)
      b.box(s*1.214,1.85,-2.55,.033,.041,4.82,white)
      for(let i=0;i<6;i++){
        const z=-.136-.945*i
        b.box(s*1.187,1.091,z,.137,1.87,.09,green,'metal')
        b.box(s*1.238,1.12,z,.041,.234,.121,steel,'metal')
        if(i<5)b.beam(s*1.221,2.48,z,s*1.217,2.92,z-.94,.028,green)
      }
      b.box(s*1.18,2.86,-2.47,.13,.108,4.86,green,'metal')
      b.box(s*.95,.284,-.074,.49,.38,.042,ink)
      b.box(s*.91,.708,.053,.43,.151,.103,scarlet,'light')
      b.box(s*.752,.711,.109,.117,.147,.045,gold,'light')
      b.beam(s*1.182,2.13,-.106,s*1.159,1.06,.356,.023,steel)
    }
    b.box(0,.424,.041,2.48,.106,.171,steel,'metal')
    b.box(0,1.009,.138,2.38,.088,.467,wood,'wood')
    for(let i=0;i<10;i++)b.box(-1.134+.25*i,.43,.132,.125,.09,.021,i%2?white:scarlet)
    b.sign(0,.642,.064,.88,.281,'ঢাকা মেট্রো • ১২১২',0x1a614b,white)
    b.sign(0,2.51,-.123,2.36,.422,'মায়ের দোয়া পরিবহন',blue,gold)
    b.box(0,2.49,-.197,2.4,.462,.13,blue,'metal')
    // Stacked produce crates, sacks, a rolled tarpaulin and roof bows.
    for(let j=0;j<5;j++){
      const z=-4.86+j*.87
      b.beam(-1.18,2.93,z,1.18,2.93,z,.049,green)
      if(j<3)b.box(0,2.932,z,2.48,.051,.9,j%2?0x29565a:0x364e42)
    }
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=(i-1)*.717,z=-4.38+j*.886
      const rows=j===3?1:2
      for(let k=0;k<rows;k++){
        const y=1.15+k*.482
        b.box(x,y,z,.655,.454,.817,[leaf,wood,scarlet][(i+j+k)%3],'wood')
        for(let r=0;r<3;r++)b.box(x,y+.045+r*.173,z,.69,.035,.844,0xa6844b,'wood')
        b.box(x,y+.302,z+.409,.193,.07,.026,ink)
      }
      if(j<3)b.ball(x,2.116,z,.364,.292,.42,j===1?0xbaa57a:0xc8b687)
    }
    b.beam(-1.245,3.043,-2.61,1.24,3.043,-2.61,.162,0x264d4b)
  })
  for(const [name,,color,x,z] of goods){
    const s=Math.sign(x),label={tomatoes:'টমেটো',onions:'পেঁয়াজ',lemons:'লেবু'}[name]
    b.with(5.622*s,0,z,-s*Math.PI*.5,()=>{
      b.box(0,1.4,0,.049,1.1,.049,wood)
      b.sign(0,2.188,.067,1.92,.64,label,green,white)
      b.box(0,2.164,0,2,.691,.115,green,'wood')
      b.box(0,2.1,.075,1.93,.083,.05,color)
    })
  }
}

// Burlap bags are compressed by the stack above them. Cinched mouths,
// stitching, trade bands and the uneven fill break up each row.
export function grainSacks(b,row,scaleX=1.49){
  for(let j=0;j<9;j++){
    const k=Math.floor(j/3)
    const x=j%3-2.13+.083*Math.cos(j*1.6+row),z=-.17+.045*Math.sin(j*2.812)
    const y=.015+k*.777,c=j%2?0xa8885e:0xc3ac7c
    b.cyl(x,y,z,.357,.081,c,.422,9,'wood')
    b.cyl(x,y+.081,z,.422,.463,c,.469,9,'wood')
    b.cyl(x,y+.544,z,.469,.163,c,k<2?.413:.234,9,'wood')
    for(const h of [.228,.28])b.cyl(x,y+h,z,.465,.026,row%2?green:scarlet,.466,9)
    b.beam(x+.152,y+.094,z+.414,x+.127,y+.58,z+.451,.014,0x7b6241)
    if(k<2)b.cyl(x,y+.71,z,.412,.071,c,.384,9,'wood')
    else{
      b.cyl(x,y+.708,z,.231,.125,c,.083,9,'wood')
      b.cyl(x,y+.825,z,.097,.033,wood,.097,9)
      b.cyl(x,y+.858,z,.074,.074,c,.161,7,'wood')
    }
  }
  // Hanging trade scale with a brass pan on three chains.
  const x=scaleX,z=3.77
  b.beam(x,3.56,z,x,2.297,z,.018,ink)
  b.cyl(x,2.164,z,.124,.166,ink,.084,9)
  for(let j=0;j<3;j++){
    const a=Math.PI*2*j/3
    b.beam(x,2.17,z,x+.349*Math.cos(a),1.474,z+.349*Math.sin(a),.009,steel)
  }
  b.cyl(x,1.416,z,.185,.074,steel,.387,14,'metal')
  b.cyl(x,1.49,z,.391,.018,0xb59562,.391,14,'metal')
}

export function loadingYard(b){
  // Cast contact patches around the wheels and weathered loading lines.
  b.box(tailgate[0],.001,-12.3,2.58,.008,7.55,0x433932,'stone')
  for(const s of [-1,1]){
    for(let k=0;k<25;k++){
      b.box(tailgate[0]+s*1.49,0,-16.75+k*.35,.089,.008,.235,k%4?0xcdab56:0xbca169)
    }
    for(let k=0;k<8;k++){
      const z=-16.6+k*4.36
      b.box(s*4.97,-.005,z,.32,.012,4.286,0x544c41,'stone')
      if(k%2===1){
        b.box(s*4.97,.007,z,.32,.007,1.43,ink)
        for(let t=0;t<11;t++)b.box(s*4.97,.013,z-.649+t*.13,.32,.013,.061,steel,'metal')
      }
    }
    for(let i=0;i<46;i++){
      const x=s*(3.71+1.54*Math.abs(Math.sin(i*3.33))),z=-16+i*.625
      b.box(x,.021,z,.057,.015,.121,[leaf,0x84833a,0x604830][i%3],'plain',i*1.19)
    }
  }
  // Grey-green woven tarps above the central loading lane. Alternating
  // triangular panels sag toward their shared centreline.
  for(const z of [-3.22,3.51]){
    for(const s of [-1,1]){
      const p=(u,v)=>[s*(.04+u*5.6),3.94+u*.57-.33*Math.sin(u*Math.PI)-.19*Math.sin(v*Math.PI),z+v*3.73]
      for(let i=0;i<5;i++)for(let j=0;j<6;j++){
        const a=p(i/5,j/6),c=p(i/5,(j+1)/6),d=p((i+1)/5,j/6),e=p((i+1)/5,(j+1)/6)
        const tint=[0x346257,0x325a54,0x697961][j%3]
        b.tri(a,c,d,tint);b.tri(c,e,d,tint)
      }
      b.beam(...p(0,0),...p(1,0),.023,ink)
      b.beam(...p(0,1),...p(1,1),.023,ink)
    }
    b.beam(0,3.93,z,0,3.33,z,.016,ink)
    b.cyl(0,3.286,z,.229,.109,steel,.058,9,'metal')
    b.cyl(0,3.234,z,.106,.065,0xffdc98,.134,9,'light')
  }
}
