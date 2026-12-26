import * as T from 'three'
import {black,chrome,nickel,steel,color,sides,pipe,mirrored,rounded} from './vehicle-detail.js'

const stripe=color(22,0xb81e30),dark=color(20,0x27313a),glass=color(31,0x273339),blue=0x11737c
const white=0xffffff
// A dedicated, shared marking sheet. One extra draw call for both sides,
// windscreen eyebrow and rear doors, with Bengali text drawn at native scale.
let marking
export function vanMarkings(){
  if(!marking){
    const paper=document.createElement('canvas'),ctx=paper.getContext('2d')
    paper.width=1024;paper.height=512
    function text(line,str,ink,bg){
      ctx.fillStyle=bg;ctx.fillRect(0,line*128,1024,128)
      ctx.font='900 102px "Noto Sans Bengali Variable","Noto Sans Bengali",sans-serif'
      ctx.textBaseline='middle';ctx.textAlign='center'
      ctx.fillStyle=ink;ctx.fillText(str,512,line*128+74,1000)
    }
    text(0,'জরুরি অ্যাম্বুলেন্স','#fff5dd','#ab182b')
    text(1,'A M B U L A N C E','#fff5dd','#ab182b')
    text(2,'ঢাকা  •  জরুরি সেবা','#f8f4d8','#09564c')
    text(3,'সেবা   ১২১২','#196156','#edece5')
    const pos=[],uv=[],idx=[]
    function face(row,x,y,z,w,h,yaw=0){
      const start=pos.length/3
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(x+Math.cos(yaw)*(a-.5)*w,y+(b-.5)*h,z-Math.sin(yaw)*(a-.5)*w)
        uv.push(a,1-(row+.02+(1-b)*.96)/4)
      }
      idx.push(start,start+1,start+2,start,start+2,start+3)
    }
    face(0,0,1.058,2.567,1.478,.196)
    face(1,0,2.041,2.556,1.385,.145)
    face(1,0,.991,-2.544,1.359,.146,Math.PI)
    for(const s of sides){
      face(0,s*.989,1.034,.76,2.416,.211,s*Math.PI*.5)
      face(2,s*.978,1.55,.897,1.742,.217,s*Math.PI*.5)
      face(3,s*.99,.764,-1.444,.765,.133,s*Math.PI*.5)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx)
    const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    marking={geometry,material:new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide})}
  }
  return new T.Mesh(marking.geometry,marking.material)
}

function panel(g,s,rows,col){
  const corners=mirrored(rows,s)
  g.quad(...(s>0?corners:corners.reverse()),col)
}
function hull(g,paint,wheel){
  // Lower pressing with two cut-out wheel arches, rubbing strips and steps.
  const half=z=>{
    const end=Math.max(0,Math.abs(z)-2.34)
    const x=.969-2.19*end*end
    const gap=Math.abs(Math.abs(z)-1.565)
    const arch=gap<.408?.351+Math.sqrt(.408**2-gap**2):.308
    return [[x-.19,arch,z],[x-.018,arch,z],[x,arch+.036,z],[x,.87,z],
      [x-.006,.89,z],[x,1.023,z],[x-.003,1.106,z],[x-.024,1.123,z],[0,1.122,z]]
  }
  const samples=[]
  for(let i=0;i<=122;i++)samples.push(-2.52+i*5.04/122)
  for(const s of sides)for(const u of [-.414,-.405,-.388,.388,.405,.414])samples.push((1.565+u)*s)
  g.skin(samples.sort((a,b)=>a-b).map(z=>{
    const contour=half(z)
    return [...contour,...mirrored(contour.slice(0,-1).reverse(),-1)]
  }),paint)
  g.box(0,.317,0,1.46,.236,4.865,black)
  for(const s of sides){
    for(const d of sides){
      wheel(g,s*.821,.357,d*1.565,.357,.222)
      const arc=Array.from({length:20},(_,j)=>{
        const a=Math.PI*j/19
        return [s*.967,.359+.423*Math.sin(a),d*1.565+.423*Math.cos(a)]
      })
      pipe(g,arc,.019,steel,7)
      g.box(.865*s,.256,d*1.565+.422,.216,.275,.032,black)
    }
    g.box(s*.967,.443,0,.025,.103,2.186,dark)
    g.box(s*.958,.25,-.217,.148,.065,1.892,black)
    g.box(s*.977,.273,-.217,.111,.036,1.861,nickel)
    g.box(s*.97,1.033,.01,.027,.215,4.806,stripe)
    g.box(s*.966,.875,0,.019,.038,4.825,blue)
  }
}

export function* ambulance(g,lights,brake,paint,flash,wheel){
  hull(g,paint,wheel)
  yield
  // Behind the cab, pressed steel gives way to a raised fibreglass roof cap.
  rounded(g,'y',[[0,1.062,.901,.958,1.626],[0,1.215,.896,.957,1.637],
    [0,1.97,.896,.897,1.631],[0,2.105,.896,.89,1.624]],paint,32,.205,2)
  rounded(g,'y',[[0,1.995,.576,.898,1.935],[0,2.056,.49,.914,2.042],
    [0,2.137,.512,.9,2.009],[0,2.295,.611,.859,1.86],
    [0,2.365,.646,.766,1.74],[0,2.391,.686,.6,1.55]],paint,36,.24,2)
  g.box(0,1.156,-1.79,1.64,.208,.58,dark)
  g.box(0,1.039,-1.641,1.67,.13,.397,black)
  g.box(0,.77,-1.36,1.58,.13,1.64,black)
  g.box(0,1.35,-.786,1.52,.94,.051,dark)
  for(const s of sides){
    yield
    const side=(rows,c)=>panel(g,s,rows,c)
    const mirror=points=>mirrored(points,s)
    // A-pillars continue down to the mirrors. The glass is transparent
    // at the front and frosted in the treatment compartment.
    side([[.932,1.102,-.68],[.929,1.104,-2.301],[.812,1.994,-1.468],[.866,2.018,-.68]],black)
    // Recess an exterior pane against the inner door panel.
    side([[.953,1.15,-.787],[.956,1.144,-2.143],[.866,1.944,-1.449],[.899,1.935,-.788]],glass)
    side([[.935,1.105,-2.314],[.817,1.11,-2.523],[.836,2.014,-1.52],[.879,1.993,-1.454]],paint)
    pipe(g,mirror([[.934,1.104,-2.357],[.9,1.461,-2.059],[.848,2.02,-1.491]]),.056,paint,8)
    pipe(g,mirror([[.959,.392,-.737],[.971,1.06,-.737],[.866,2.04,-.737]]),.013,dark)
    g.box(s*.977,1.201,-.943,.036,.056,.222,nickel)
    g.box(s*.98,1.196,-.465,.038,.051,.213,dark)
    g.box(s*.913,2.022,.458,.042,.027,3.913,nickel)
    for(const z of [.103,1.611]){
      const cover=(width,y,h,x,c)=>side([[x,y,z+width],[x,y,z-width],[x-.042,y+h,z-width],[x-.042,y+h,z+width]],c)
      cover(.716,1.212,.761,.959,black)
      cover(.68,1.25,.677,.963,glass)
      cover(.672,1.259,.298,.965,color(31,0x92abb0))
    }
    g.box(s*.959,1.552,.896,.026,.224,1.796,blue)
    g.box(s*.968,.834,.273,.018,.019,1.825,steel)
    g.box(s*.956,.638,1.98,.036,.161,.257,paint)
    // Rear view mirrors and side marker lamps.
    g.rod([s*.916,1.24,-1.885],[s*1.065,1.411,-1.93],.024,black)
    g.loft('z',[[s*1.051,1.49,-2.011,.075,.124],[s*1.066,1.49,-1.966,.098,.151],
      [s*1.066,1.49,-1.855,.093,.15]],dark,16,.47)
    g.box(s*1.066,1.49,-1.849,.148,.255,.011,color(19,0x9aadb3))
    for(const z of [-2.27,.934,2.258])g.box(s*.971,.599,z,.019,.046,.117,0xffac2a)
    g.box(s*.442,1.271,-.948,.493,.598,.129,dark)
    g.box(s*.442,1.602,-.95,.294,.242,.125,dark)
  }
  const pane=g.panes||g
  pane.quad([.88,1.126,-2.496],[-.88,1.126,-2.496],[-.825,2.016,-1.522],[.825,2.016,-1.522],0x91a4aa,11)
  g.box(0,1.109,-2.496,1.741,.065,.058,dark)
  for(const s of sides)g.bar([[.69*s,1.124,-2.532],[.312*s,1.227,-2.418],[.108*s,1.238,-2.408]],.014,black)
  // Frontal impact beam, two-stage grille, reflectors and fog lamps.
  for(const s of sides){
    g.loft('z',[[0,.443,s*2.352,.985,.182],[0,.445,s*2.552,.954,.166],[0,.46,s*2.62,.844,.133]],steel,28,.352)
    g.box(0,.363,s*2.61,1.588,.078,.044,black)
    g.decal(0,.556,s*2.642,.402,.199,0,s)
  }
  g.box(0,.798,-2.533,1.007,.267,.044,black)
  for(let i=0;i<4;i++)g.box(0,.697+i*.059,-2.561,.986,.021,.016,chrome)
  g.oval(0,.796,-2.581,.084,.061,.016,blue,12)
  for(const s of sides){
    g.box(s*.684,.792,-2.492,.374,.233,.108,dark)
    lights.box(s*.667,.797,-2.553,.268,.164,.023,0xfff5d4)
    lights.box(s*.834,.79,-2.549,.073,.175,.034,0xf69b26)
    lights.oval(s*.701,.48,-2.623,.063,.04,.018,0xffe4be,10)
    // Split rear frame, hinges, wipers, fluted taillight towers.
    g.box(s*.382,1.569,2.527,.748,.812,.035,black)
    g.box(s*.384,1.568,2.548,.689,.758,.029,glass)
    for(let j=0;j<6;j++)g.box(s*.384,1.248+j*.126,2.565,.694,.009,.006,steel)
    g.box(s*.381,1.402,2.565,.69,.252,.012,color(31,0x9fb1ae))
    g.box(s*.219,1.18,2.579,.196,.033,.023,nickel)
    g.box(s*.835,1.268,2.514,.127,1.202,.059,dark)
    for(let j=0;j<7;j++)g.box(s*.835,.795+j*.146,2.554,.115,.127,.031,
      [0xdf352e,0xddddcd,0xb62a2f,0xb82f2c,0xf6a53d,0xb22a32,0xc32f2b][j])
    for(const y of [1.09,1.24,1.687])brake.box(s*.836,y,2.577,.096,.113,.019,white)
    for(const y of [.792,1.892])g.box(s*.768,y,2.548,.071,.068,.065,nickel)
    g.bar([[s*.731,1.193,2.58],[s*.66,1.275,2.586],[s*.248,1.29,2.586]],.011,black)
    // Reflective tailgate chevrons, with a pulse motif over the frosted band.
    for(let k=0;k<4;k++){
      const x=.193+k*.141,y=.684,z=2.546
      const points=mirrored([[x,y,z],[x+.13,y,z],[x+.043,y+.171,z],[x-.087,y+.171,z]],s)
      g.quad(...points,k%2?0xf2bb36:stripe)
    }
    const pulse=[[.078,1.394],[.237,1.394],[.267,1.424],[.294,1.379],[.341,1.481],[.392,1.336],[.44,1.421],[.473,1.394],[.682,1.394]]
    g.bar(pulse.map(([x,y])=>[x*s,y,2.58]),.012,blue,6)
    for(const z of [-.744,.934])g.box(s*.397,2.369,z,.1,.053,.259,black)
  }
  g.box(0,1.426,2.554,.017,1.584,.018,steel)
  g.box(0,.891,2.524,1.572,.047,.037,blue)
  g.box(0,.787,2.562,.297,.065,.043,black)
  brake.box(0,2.19,2.519,.399,.047,.019,white)
  // Compact medical light bars and roof ventilation, with a separate
  // alternating pair at the rear so signals read in the chase camera.
  for(const z of [-.74,1.676]){
    g.box(0,2.405,z,1.33,.07,.243,dark)
    g.box(0,2.479,z,.419,.109,.198,chrome)
    for(const [i,s] of sides.entries()){
      flash[i].box(s*.409,2.486,z,.412,.116,.218,white)
      if(z>0)flash[i].box(s*.614,2.166,2.513,.284,.071,.036,white)
    }
  }
  rounded(g,'y',[[0,2.374,.49,.513,.521],[0,2.488,.49,.476,.504],[0,2.516,.493,.396,.421]],paint,24,.37,2)
  for(let k=0;k<7;k++)g.box(0,2.53,.206+.088*k,.732,.027,.033,dark)
}
