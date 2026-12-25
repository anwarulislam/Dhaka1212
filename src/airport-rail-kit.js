import {ink,cream,white,lamp,red,steel,brass,sides,wood} from './neighborhood-kit.js'
import {railwayTrain} from './airport-rail-train.js'

export const blue=0x144676,maroon=0x912a2d,enamel=0xf0ead6,tar=0x383938,grey=0x95a2a0
const safety=0xeab946
export function sign(b,x,y,z,w,h,text,bg=blue,fg=enamel,angle=0){
  b.with(x,y,z,angle,()=>{
    b.box(0,-.046,0,w+.1,h+.092,.113,steel,'metal')
    b.box(0,-.02,.054,w+.044,h+.04,.041,bg,'metal')
    if(!b.distant)b.sign(0,0,.078,w,h,text,bg,fg)
  })
}

// The timetable describes the playable services. The clock and remaining
// minutes are live in the ticket prompt rather than painted onto this board.
export function schedule(b,x,y,z,airport){
  b.with(x,y,z,0,()=>{
    b.box(0,0,0,5.49,2.56,.218,tar,'metal')
    sign(b,0,1.942,.122,5.23,.462,'ট্রেনের সময়সূচি     •     DEPARTURES')
    const rows=airport?[
      ['ঢাকা  •  কমলাপুর','DHAKA  /  INTERCITY'],
      ['টিকিট কাউন্টার','TICKETS    ←'],
      ['বিমানবন্দর','AIRPORT EXIT    →']
    ]:[
      ['ঢাকা  •  বিমান বন্দর','BIMAN BANDAR'],
      ['কক্সবাজার','COX’S BAZAR'],
      ['টিকিট কাউন্টার','←    TICKETS    →']
    ]
    for(let j=0;j<rows.length;j++){
      const y=1.343-j*.571
      sign(b,-1.307,y,.122,2.45,.461,rows[j][0],0x152321,0xf1c267)
      sign(b,1.272,y,.122,2.54,.461,rows[j][1],0x192522,j===2?white:0x8fcfb0)
    }
  })
}

export function stoolRow(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,3.26,1.04,.612)
    b.box(0,.309,0,3.22,.093,.257,steel,'metal')
    for(const s of sides){
      b.box(s*1.173,.014,0,.113,.353,.204,steel,'metal')
      b.box(s*1.173,.01,0,.188,.052,.582,tar,'metal')
    }
    for(let i=-2;i<=2;i++){
      const x=i*.647
      b.box(x,.393,0,.616,.088,.526,0x576f77,'metal')
      b.box(x,.458,-.249,.617,.532,.059,0x496776,'metal')
      if(!b.distant){
        b.box(x,.953,-.245,.628,.068,.086,grey,'metal')
        b.box(x,.397,.251,.624,.082,.046,grey,'metal')
        b.beam(x+.316,.439,0,x+.316,.712,0,.024,grey)
        b.beam(x+.316,.702,-.206,x+.316,.702,.179,.026,grey)
        for(let j=0;j<3;j++)b.box(x,.618+j*.086,-.217,.498,.024,.017,0x324953)
      }
    }
  })
}

export function porter(b,x,z,yaw=0){
  if(b.distant)return
  b.with(x,0,z,yaw,()=>{
    b.block(0,0,0,1.53,.84,.788)
    b.box(0,.239,0,1.63,.131,.79,red,'metal')
    for(const s of sides){
      b.beam(-.671,.247,s*.335,-.863,1.206,s*.335,.037,steel)
      for(const d of sides)b.beam(d*.57,.138,s*.32,d*.57,.138,s*.41,.124,tar)
    }
    b.beam(-.863,1.206,.335,-.863,1.206,-.335,.041,red)
    for(const [u,y,w,h,col] of [[-.342,.37,.658,.329,0x77523c],[.358,.37,.695,.496,0x455d71],[-.358,.696,.527,.285,0xb1864e]]){
      b.box(u,y,0,w,h,.613,col,'wood')
      for(const s of sides){
        b.box(u+s*w*.34,y,0,.056,h+.013,.618,cream)
        b.box(u,y+h+.026,s*.031,.187,.048,.052,steel)
      }
    }
  })
}

export function counter(b,x,z,label,tint,serial){
  b.with(x,0,z,0,()=>{
    b.solid(0,0,-1.94,8.268,3.524,.253,cream,'tile')
    b.solid(0,0,0,8.267,1.061,.576,tint,'tile')
    b.box(0,1.056,0,8.421,.113,.896,grey,'stone')
    b.box(0,2.928,-.847,8.472,.202,2.841,cream,'plaster')
    sign(b,0,3.111,.116,8.36,.796,label,tint)
    b.box(0,3.02,-.885,8.433,.959,1.865,tint,'metal')
    for(const s of sides){
      b.solid(s*4.078,0,-.742,.248,3.98,2.714,cream,'plaster')
      b.box(s*2.062,1.168,-.122,3.744,1.701,.069,0x67807d,'darkglass')
    }
    for(const k of [-1.5,-.5,.5,1.5]){
      const u=k*1.949
      b.box(u,1.17,.026,1.771,1.716,.078,0x647b79,'darkglass')
      b.box(u,1.169,.062,.746,.401,.113,tar,'metal')
      if(!b.distant){
        b.box(u,1.177,.155,.746,.033,.218,steel,'metal')
        b.box(u,1.605,.108,1.74,.035,.063,grey,'metal')
        for(let j=-4;j<=4;j++)b.box(u+j*.178,1.609,.126,.016,1.232,.041,grey,'metal')
        for(let j=0;j<4;j++)b.box(u,1.72+j*.242,.129,1.784,.016,.033,grey,'metal')
        b.box(u+.604,1.179,.259,.328,.078,.237,cream,'tile')
        b.box(u,2.814,.457,1.416,.048,.056,lamp,'light')
        const number=String(serial+k+1.5).padStart(2,'0')
        sign(b,u,2.357,.181,.75,.416,number,maroon)
      }
    }
    for(const k of [-1,0,1])b.box(k*1.953,1.163,.108,.101,1.78,.104,steel,'metal')
    for(const s of sides){
      b.person(s*2.899,-.872,Math.PI)
      b.person(s*2.848,1.172,.112*s)
      // Short queue rails deliberately leave the central aisle unobstructed.
      const q=2.061*s
      b.block(q,0,.838,.089,.958,.81)
      for(const l of [.466,1.202])b.cyl(q,0,l,.043,1.017,steel,.043,8,'metal')
      for(const y of [.56,.969])b.beam(q,y,.441,q,y,1.241,.038,grey)
    }
  })
}

export function stationMark(b,x,z,name,english,yaw=0){
  b.with(x,0,z,yaw,()=>{
    for(const s of sides){
      b.solid(2.059*s,0,0,.192,2.704,.264,enamel)
      b.box(2.059*s,.01,0,.225,.743,.302,maroon)
      b.box(2.059*s,2.628,0,.318,.105,.333,grey)
    }
    b.box(0,1.092,0,4.027,1.433,.129,cream)
    sign(b,0,1.17,.07,3.813,1.247,name+'\n'+english,cream,ink)
    sign(b,0,1.17,-.07,3.813,1.247,name+'\n'+english,cream,ink,Math.PI)
    b.block(0,1.092,0,4.153,1.433,.154)
  })
}

export function railway(b,a,z,airport){
  const width=a.w-1.072,half=width/2,edge=z+1.98
  // The platform itself stays at the terrain datum. Both tracks are kept
  // outside the walkable volume regardless of where the moving coach is.
  const back=-a.d/2
  b.block(0,0,(back+edge)/2,a.w+1,4.7,edge-back)
  b.box(0,.001,z-2.103,width,.033,8.116,0x57504b,'stone')
  for(const track of [z,z-4.221]){
    for(const s of sides){
      b.box(0,.074,track+s*.823,width,.055,.143,steel,'metal')
      b.box(0,.125,track+s*.823,width,.022,.093,grey,'metal')
    }
    if(!b.distant){
      for(let x=-half+.45;x<=half-.18;x+=.78){
        b.box(x,.033,track,.23,.053,2.716,wood,'wood')
        if(track===z)for(const s of sides)b.box(x,.077,track+s*1.013,.113,.045,.188,steel,'metal')
      }
    }
  }
  b.box(0,-.062,edge+2.531,width,.084,5.071,0xa49987,'stone')
  b.box(0,.02,edge+.115,width,.026,.197,white,'stone')
  b.box(0,.022,edge+.76,width,.021,.194,safety,'tile')
  if(!b.distant){
    for(let x=-half+1;x<half;x+=2){
      b.box(x,.02,edge+.241,1.94,.029,.06,maroon,'tile')
      for(const v of [0,.073,.146])b.box(x,.042,edge+.689+v,1.971,.009,.025,brass,'tile')
    }
    for(const x of [-15,0,15]){
      for(const s of sides)b.box(x+1.308*s,.031,edge+1.713,.084,.012,1.24,cream,'tile')
    }
  }
  const label=airport?['ঢাকা বিমান বন্দর','DHAKA BIMAN BANDAR']:['ঢাকা','DHAKA']
  for(const s of sides){
    stationMark(b,s*(half-8.21),edge+2.03,...label)
    b.person(s*2.27,edge+1.55,Math.PI*.1)
    b.person(8.414*s,edge+2.05,-.381)
    b.person(13.45*s,edge+1.757,Math.PI*.27)
    if(!b.distant){
      // Trackside signal masts, running boards and signal hoods.
      const x=(half-2.64)*s
      b.box(x,.031,z-2.091,.21,4.82,.212,grey,'metal')
      b.box(x,3.424,z-2.091,.588,1.528,.526,tar,'metal')
      for(let i=0;i<3;i++){
        const active=s<0?0:2
        b.beam(x,3.727+i*.412,z-1.851,x,3.727+i*.412,z-1.722,.168,i===active?s<0?0x50c787:0xec4436:steel)
        if(i===active)b.box(x-.005,3.647+i*.412,z-1.72,.168,.159,.03,s<0?0x58efa6:0xe63a2e,'light')
        b.box(x,3.923+i*.412,z-1.726,.419,.047,.311,tar,'metal')
      }
    }
  }
  railwayTrain(b,z)
}
