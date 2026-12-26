// Dimensions in local metres. Full-size gauge and cab, a shortened consist
// to fit the playable platforms. The coach nearest the concourse has its
// first passenger doorway at X=0. Every part travels with its own train.
import {sides,steel,cream,white,lamp,red} from './neighborhood-kit.js'

const leaf=0x00684d,band=0xd53530,under=0x21252a,chrome=0xa5acaa,pane=0x203939
const roof=0xbfc1ba,ochre=0xe8ab48,navy=0x143e65

function truck(b,x,z){
  b.box(x,.32,z,2.56,.42,2.49,under,'metal')
  if(b.distant)return
  for(const d of [-1,1]){
    for(const offset of [-.84,.84]){
      const cx=x+offset
      b.beam(cx,.461,z+d*.696,cx,.461,z+d*.878,.352,under)
      b.beam(cx,.461,z+d*.876,cx,.461,z+d*.914,.309,steel)
      b.beam(cx,.461,z+d*.911,cx,.461,z+d*1.414,.127,under)
      b.box(cx,.368,z+d*1.406,.354,.246,.091,steel,'metal')
    }
    b.box(x,.574,z+d*1.305,2.616,.154,.108,steel,'metal')
    for(let j=0;j<3;j++)b.box(x,.308+j*.081,z+d*1.368,.74,.056,.091,steel,'metal')
    b.box(x,.363,z+d*1.412,.131,.258,.052,under,'metal')
  }
}

function coach(b,x,z,number){
  b.with(x,0,z,0,()=>{
    for(const s of sides)truck(b,s*4.673,0)
    b.box(0,.36,0,5.84,.46,2.27,under,'metal')
    b.box(0,.726,0,15.116,.176,3.24,under,'metal')
    b.box(0,.902,0,15.013,2.69,2.81,leaf,'metal')
    b.box(0,3.578,0,15.106,.18,3.307,chrome,'metal')
    b.box(0,3.758,0,15.09,.127,3.06,roof,'metal')
    b.box(0,3.885,0,14.946,.126,2.63,roof,'metal')
    b.box(0,4.011,0,14.863,.063,1.928,roof,'metal')
    for(const s of sides){
      b.box(s*7.595,1.02,0,.266,2.323,1.238,under,'metal')
      b.box(s*7.669,.46,0,.328,.334,.273,steel,'metal')
      for(const k of sides)b.box(s*7.61,.744,k*1.08,.322,.164,.224,under,'metal')
      b.box(0,.913,s*1.486,15.049,2.669,.156,leaf,'metal')
      b.box(0,1.386,s*1.574,15.068,.447,.043,white,'metal')
      b.box(0,1.607,s*1.605,15.075,.189,.032,band,'metal')
      b.box(0,3.244,s*1.574,15.069,.257,.047,white,'metal')
      b.box(0,3.311,s*1.602,15.071,.1,.019,band,'metal')
      b.box(0,.825,s*1.574,15.093,.104,.031,steel,'metal')
      for(let k=-4;k<=4;k++){
        const cx=k*1.167
        b.box(cx,1.914,s*1.581,1.102,1.119,.094,under,'metal')
        if(b.distant)continue
        const dim=(k*7+number*9+12)%5
        b.box(cx,1.956,s*1.637,.996,1.035,.029,dim===0?0x426767:dim===1?0x43575c:pane,'darkglass')
        b.box(cx,2.773,s*1.657,1,.032,.025,steel,'metal')
        b.box(cx,1.91,s*1.645,1.155,.031,.068,chrome,'metal')
        if(dim>0){
          const part=.053+dim*.049
          b.box(cx-.502+part*.5,1.963,s*1.655,part,.789,.017,dim>1?0x4a7170:0x794842,'plaster')
        }
      }
      if(!b.distant){
        for(let i=0;i<3;i++)b.box(0,1.019+i*.124,s*1.572,15.024,.025,.036,0x065c44,'metal')
        b.box(0,3.009,s*1.651,1.87,.214,.027,0xe8c979,'metal')
        for(let k=-6;k<=6;k++)b.box(k*.127,3.064,s*1.67,.054+(k%2)*.016,.096,.017,under)
        b.box(4.418,1.149,s*1.63,.783,.152,.03,cream)
        for(let j=-2;j<=2;j++)b.box(4.418+j*.103,1.191,s*1.649,.066,.077,.016,leaf)
      }
    }
    for(const s of sides){
      const x=s*6.074
      b.box(x,4.048,0,1.96,.213,1.574,chrome,'metal')
      if(!b.distant){
        for(let k=-3;k<=3;k++)b.box(x+k*.226,4.26,0,.12,.028,1.168,steel,'metal')
        for(let k=0;k<12;k++)b.box(k*.961-5.226,4.074,0,.038,.021,1.954,chrome,'metal')
      }
    }
    // Recessed vestibules stay dark through open doors. Their handrails,
    // lower treads and safety paint are fixed to the coach.
    for(const s of sides){
      const at=6*s
      b.box(at,.939,1.605,1.133,2.468,.071,under,'metal')
      b.box(at,1.05,1.651,.889,2.267,.025,0x372d22)
      b.box(at,3.281,1.679,.917,.058,.051,lamp,'light')
      if(b.distant)continue
      for(const side of sides){
        b.box(at+side*.562,1.021,1.67,.059,2.474,.096,chrome,'metal')
        b.beam(at+side*.583,.862,1.795,at+side*.583,2.357,1.795,.026,cream)
        for(const y of [.876,2.341])b.beam(at+side*.583,y,1.612,at+side*.583,y,1.8,.024,chrome)
      }
      for(let i=0;i<3;i++){
        b.box(at,.344+i*.239,1.657-i*.05,1,.088,.329,under,'metal')
        b.box(at,.392+i*.239,1.827-i*.05,.974,.034,.054,ochre,'metal')
      }
    }
  })
}

function door(b,x,z){
  b.box(x,.959,z+1.69,1.026,2.488,.061,leaf,'metal')
  b.box(x,1.389,z+1.731,1.024,.441,.028,white,'metal')
  b.box(x,1.607,z+1.755,1.024,.182,.019,band,'metal')
  b.box(x,2.004,z+1.729,.74,.946,.046,under,'metal')
  if(!b.distant){
    b.box(x,2.061,z+1.761,.626,.8,.016,pane,'darkglass')
    b.box(x-.383,1.792,z+1.776,.05,.235,.044,chrome,'metal')
  }
}

export function engine(b,x,z){
  b.with(x,0,z,0,()=>{
    for(const s of sides)truck(b,s*3.188,0)
    b.box(0,.24,0,3.754,.66,2.38,under,'metal')
    b.box(0,.783,0,10.156,.313,3.03,under,'metal')
    b.box(0,1.096,0,10.356,.162,3.28,ochre,'metal')
    b.box(-1.76,1.254,0,6.376,2.368,2.481,navy,'metal')
    b.box(-1.76,3.615,0,6.402,.228,2.343,0x193550,'metal')
    b.box(2.687,1.24,0,2.524,2.696,3.132,navy,'metal')
    b.box(2.687,3.93,0,2.847,.137,3.341,cream,'metal')
    b.box(2.687,4.064,0,2.763,.152,2.74,chrome,'metal')
    b.box(4.337,1.251,0,1.088,1.014,2.36,navy,'metal')
    b.box(4.987,.306,0,.211,.708,2.942,red,'metal')
    b.box(4.991,1.338,0,.15,.349,2.476,ochre,'metal')
    b.box(5.105,.513,0,.364,.358,.367,under,'metal')
    b.box(3.955,2.469,0,.066,1.191,2.872,pane,'darkglass')
    b.box(4.011,2.472,0,.036,1.191,.083,cream,'metal')
    for(const s of sides){
      b.box(2.733,2.54,s*1.571,1.894,1.149,.118,under,'metal')
      b.box(2.527,1.458,s*1.577,2.65,.312,.114,ochre,'metal')
      b.box(-1.76,1.438,s*1.249,6.409,.33,.167,ochre,'metal')
      if(b.distant)continue
      b.box(2.725,2.597,s*1.645,1.768,1.019,.042,pane,'darkglass')
      b.box(2.55,2.599,s*1.685,.074,1.019,.042,steel)
      b.box(1.531,1.278,s*1.642,.473,2.394,.042,0x1a4b6c,'metal')
      for(let j=0;j<3;j++){
        const x=j*1.873-3.817
        b.box(x,2.037,s*1.258,1.621,1.338,.159,under,'metal')
        for(let r=0;r<11;r++)b.box(x,2.093+r*.113,s*1.356,1.604,.049,.071,steel,'metal')
      }
      b.beam(-4.959,2.193,s*1.539,1.127,2.193,s*1.539,.028,ochre)
      for(let j=0;j<6;j++)b.beam(-4.91+j*1.197,1.28,s*1.539,-4.91+j*1.197,2.211,s*1.539,.026,ochre)
      b.beam(4.886,2.014,s*.39,5.011,2.014,s*.39,.149,cream)
      b.box(5.035,1.94,s*.39,.059,.161,.149,lamp,'light')
      for(let k=0;k<4;k++)b.box(5.107,.371,s*(.379+k*.291),.068,.505,.119,white)
      for(const xx of [-2.94,-.86])b.cyl(xx,3.8,s*.527,.42,.183,steel,.42,12,'metal')
    }
    b.cyl(.868,3.781,0,.28,.662,under,.28,12,'metal')
  })
}

export function railwayTrain(b,track){
  b.moving('express',()=>{
    for(let i=0;i<3;i++)coach(b,6-i*15.415,track,i)
    engine(b,19.028,track)
  })
  b.moving('expressDoors',()=>{
    for(let i=0;i<3;i++)for(const x of [0,12])door(b,x-i*15.415,track)
  })
}
