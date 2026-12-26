import * as T from 'three'
import {black,body,steel,chrome,nickel,carbon,rubber,color,pipe,sides,sheet} from './vehicle-detail.js'
import {steeringWheel} from './vehicle-sedan.js'
import {archProfile,axles,makeLivery} from './vehicle-bus-art.js'
import {busBoard,lines} from './dhaka-lines.js'

const butter=color(22,0xddceaa),enamel=color(22,0xeee0c4),amber=0xfda649,red=color(22,0xaf2220)
const dark=color(20,0x303131),window=color(31,0x38616c),lens=color(19,0x18242a)
const vinyl=color(23,0x175552),yellow=color(22,0xe9a826)
const steps=[-4.012,4.012]
const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

function undercarriage(g,wheel){
  const detail=g.hero
  // The deck overhangs the frame. Break it up at the two stair wells so
  // the aisle continues between them without blocking either doorway.
  g.box(0,.862,0,2.352,.096,6.992,dark)
  g.box(0,.523,0,1.164,.355,7.037,black)
  for(const z of steps){
    g.box(.312,.862,z,1.706,.096,1.166,dark)
    if(detail){
      for(const [x,y] of [[-1.103,.32],[-.863,.596],[-.633,.91]]){
        g.box(x,y-.04,z,.25,.08,.993,dark)
        g.box(x-.111,y,z,.042,.016,.995,yellow)
        if(y>.4)g.box(x+.102,y-.146,z,.043,.22,1.003,steel)
        for(let k=0;k<4;k++)g.box(x-.059+k*.039,y+.002,z,.014,.007,.96,black)
      }
      for(const s of sides){
        g.box(-.842,.591,z+s*.513,.732,.641,.044,dark)
        pipe(g,[[-1.116,.443,z+s*.445],[-1.115,1.563,z+s*.45],[-1.061,1.724,z+s*.447],[-.886,1.776,z+s*.441],[-.557,1.813,z+s*.435]],.019,yellow,7,10)
        g.rod([-.549,.919,z+s*.434],[-.549,2.743,z+s*.434],.017,nickel,8)
        for(const h of [1.164,1.384,1.621])g.box(-1.119,h,z+s*.451,.04,.024,.039,black)
      }
    }
  }
  for(const z of axles){
    if(detail){
      g.rod([-1,.493,z],[1,.493,z],.099,black,12)
      g.oval(0,.472,z,.244,.197,.176,dark)
    }
    for(const s of sides){
      wheel(g,s*1.018,.506,z,.509,.328)
      // Steel wheel boxes with a curved inner liner and scuffed lips.
      g.box(s*.924,1.09,z,.488,.084,1.129,dark)
      const arc=points(detail?18:8,t=>[s*1.22,.506+.558*Math.sin(Math.PI*t),z-.558*Math.cos(Math.PI*t)])
      pipe(g,arc,.026,rubber,detail?7:4)
      if(detail){
        pipe(g,arc.map(([x,y,z])=>[x,y+.029,z]),.009,nickel,5)
        sheet(g,(u,v)=>[s*(.678+.51*u),.506+.546*Math.sin(Math.PI*v),z-.546*Math.cos(Math.PI*v)],1,18,black)
        g.rod([s*.703,.501,z],[s*.686,.501,z],.544,black,24)
        g.box(s*1.031,.306,z+.569,.356,.311,.036,black)
        g.box(s*1.031,.202,z+.589,.318,.028,.006,red)
      }
    }
  }
  for(const s of sides){
    // Extruded side sheet, terminating at the arch rather than covering
    // the tyres. Outboard artwork shares the same profile down to the lip.
    for(let j=0;j<archProfile.length-1;j++){
      const [z,y]=archProfile[j],[z1,y1]=archProfile[j+1]
      g.quad([s*1.209,y,z],[s*1.209,y1,z1],[s*1.209,1.569,z1],[s*1.209,1.569,z],body)
      if(detail)g.quad([s*1.209,y,z],[s*1.209,y1,z1],[s*1.16,y1,z1],[s*1.16,y,z],black)
    }
    if(detail){
      g.box(s*1.152,1.288,0,.042,.731,6.963,vinyl)
      for(const y of [.359,.495,1.476,1.522]){
        const wide=y>1,half=wide?3.496:2.168
        g.box(s*1.222,y,wide?0:-.032,.024,.027,half*2,y===.495?dark:nickel)
      }
      for(let i=0;i<4;i++){
        const z=-1.683+i*1.097
        g.box(s*1.226,.678,z,.025,.053,.151,dark)
        g.box(s*1.242,.69,z,.009,.017,.106,nickel)
        g.box(s*1.217,.589,z+.512,.006,.431,.009,black)
        g.box(s*1.237,.383,z,.015,.019,.417,i%2?butter:red)
        for(const k of [-1,1])g.rod([s*1.232,.387,z+.176*k],[s*1.248,.387,z+.176*k],.008,dark)
      }
      for(const z of [-2.069,-.046,1.974])g.box(s*1.226,1.118,z,.018,.044,.134,amber)
    }
    for(const z of steps){
      if(s===1)g.box(1.165,.963,z,.094,1.251,1.042,body)
      else if(!detail){
        g.box(-1.211,1.486,z,.056,2.353,.996,dark)
        for(const i of sides)g.box(-1.242,1.839,z+.237*i,.015,1.326,.394,lens)
      }
    }
  }
}

function endClips(g,lamps,stop){
  const detail=g.hero
  for(const s of sides){
    // Front and rear cap panels, welded vertical corner radii and scuffed
    // bumpers. The wraparound inserts leave the entry steps clear.
    g.box(0,.907,4.663*s,2.287,1.063,.251,body)
    g.box(0,1.264,4.772*s,2.22,.387,.062,dark)
    g.box(0,2.832,4.653*s,2.248,.427,.235,body)
    g.box(0,2.837,4.751*s,2.174,.403,.049,black)
    g.loft('z',[[0,.404,4.508*s,1.229,.144],[0,.4,4.767*s,1.215,.142],[0,.393,4.878*s,1.116,.11]],steel,detail?28:12,.236)
    g.box(0,.383,4.87*s,1.98,.056,.02,rubber)
    g.box(0,.694,4.821*s,.488,.265,.057,black)
    if(detail)for(const k of sides){
      g.box(.734*k,.385,4.89*s,.124,.041,.01,k<0?red:butter)
      g.box(.813*k,.479,4.861*s,.097,.025,.046,nickel)
    }
    for(const side of sides){
      g.loft('y',[[1.107*side,.36,4.583*s,.101,.196],[1.106*side,1.483,4.577*s,.104,.214],
        [1.093*side,2.611,4.57*s,.103,.185],[1.066*side,2.972,4.558*s,.101,.164]],body,detail?12:6,.461)
      g.box(1.09*side,2.022,4.711*s,.078,1.228,.114,rubber)
      if(detail){
        g.rod([side*1.107,.537,4.808*s],[side*1.098,1.391,4.808*s],.015,nickel,6)
        for(let j=0;j<4;j++)g.box(side*1.167,1.589+.26*j,4.647*s,.028,.011,.108,nickel)
      }
      for(let k=0;k<3;k++)lamps.box(side*(.72+k*.11),3.032,4.731*s,.064,.031,.041,s<0?amber:0xc12714)
    }
  }
  g.box(0,.798,-4.783,1.311,.542,.079,black)
  for(let i=0;i<10;i++)g.box(0,.555+i*.053,-4.835,1.121+.013*i,.019,.028,(i===9||i%3===0)?nickel:steel)
  if(detail){
    for(let k=-7;k<8;k++)g.box(k*.071,.783,-4.825,.008,.488,.008,carbon)
    g.oval(0,.952,-4.861,.065,.055,.014,chrome,18,8)
    g.oval(0,.954,-4.877,.056,.044,.008,dark,16,8)
    for(const i of [-1,0,1])g.rod([i*.022-.011,.93,-4.884],[i*.022+.011,.971,-4.884],.004,nickel,5)
  }
  for(const s of sides){
    const x=s*.902
    g.box(x,.781,-4.793,.443,.41,.066,dark)
    g.box(x,.815,-4.831,.421,.21,.034,black)
    for(const k of sides){
      const cx=x+k*.091
      if(detail){
        g.rod([cx,.816,-4.824],[cx,.816,-4.864],.091,nickel,18)
        g.rod([cx,.816,-4.862],[cx,.816,-4.876],.076,lens,18)
        g.oval(cx,.823,-4.875,.058,.052,.019,chrome,12,6)
        for(let i=-2;i<3;i++)g.box(cx+i*.021,.816,-4.9,.003,.084,.003,nickel)
      }
      lamps.rod([cx,.815,-4.878],[cx,.815,-4.898],.045,0xffebc8,detail?16:7)
    }
    lamps.box(x,.647,-4.833,.315,.061,.023,amber)
    g.box(x,.832,4.795,.283,.584,.088,carbon)
    for(const [y,col] of [[.641,red],[.82,red],[.992,amber]]){
      g.box(x,y,4.842,.23,.145,.024,col)
      if(y===.82)stop.box(x,y,4.859,.216,.097,.021,0xffffff)
      if(y===.992)lamps.box(x,y,4.861,.126,.039,.016,amber)
      if(detail)for(let j=-2;j<=2;j++)g.box(x,y+j*.031,4.872,.225,.007,.008,steel)
    }
    if(detail){
      g.box(s*.889,.272,4.741,.369,.192,.022,black)
      g.box(s*.889,.227,4.756,.323,.029,.011,red)
      for(let j=0;j<10;j++)g.box(s*.474,.598+j*.048,4.808,.36,.016,.043,steel)
      for(let j=0;j<7;j++)g.box(s*(.047+j*.157),1.072,-4.829,.116,.012,.015,j%2?amber:butter)
    }
  }
  if(detail){
    for(const x of [.679,1.006]){
      pipe(g,[[x,.629,4.778],[x,.79,4.971],[x,2.826,4.97],[x,3.083,4.872],[x,3.211,4.67],[x,3.214,4.497],[x,3.069,4.407]],.018,nickel,8,17)
      for(const y of [1.109,2.655])g.rod([x,y,4.782],[x,y,4.957],.015,dark)
    }
    for(let j=0;j<9;j++)g.rod([.681,.81+j*.269,4.968],[1.006,.81+j*.269,4.968],.019,nickel,7)
    g.rod([-.641,.26,4.483],[-.656,.233,4.883],.064,steel,12)
    g.rod([-.656,.233,4.883],[-.659,.23,4.898],.057,black,12)
  }
}

function roofAndGlass(g,lamps){
  const detail=g.hero
  g.loft('y',[[0,2.925,0,1.204,4.755],[0,3.01,0,1.188,4.739],
    [0,3.087,0,1.11,4.662],[0,3.116,0,.965,4.541]],butter,detail?44:16,.109)
  for(const s of sides){
    g.box(1.147*s,2.799,0,.105,.372,9.149,body)
    g.box(1.166*s,2.62,0,.107,.067,9.156,rubber)
    g.box(s*1.164,1.578,s>0?0:.002,.102,.097,s>0?9.124:6.988,body)
    for(let i=-4;i<=4;i++){
      if(s<0&&Math.abs(i)===4)continue
      const z=i*1.003
      for(const k of sides)g.box(s*1.185,2.09,z+k*.493,.051,1.031,.054,rubber)
      g.box(s*1.197,2.319,z,.041,.032,.984,nickel)
      if(!detail){
        g.quad([s*1.191,1.604,z+s*.467],[s*1.191,1.604,z-s*.467],
          [s*1.191,2.599,z-s*.467],[s*1.191,2.599,z+s*.467],0xffffff,32+((i+4+(s>0?2:0))%4))
        continue
      }
      const glass=(left,right,low,top,x)=>g.panes.quad([s*x,low,z+left],[s*x,low,z+right],[s*x,top,z+right],[s*x,top,z+left],window)
      glass(-.464,.464,2.323,2.592,1.182)
      // A separate sliding sash leaves some windows partly open.
      const offset=(i+s+6)%3===0?.371:.023
      glass(-.461,.01,1.647,2.301,1.186)
      glass(-.004-offset,.462-offset,1.647,2.301,1.178)
      for(const t of [-.014,.465-offset])g.box(s*1.187,1.979,z+t,.021,.669,.018,nickel)
      g.box(s*1.186,2.584,z,.022,.025,.965,steel)
      for(const y of [1.637,1.699,1.844]){
        g.rod([s*1.215,y,z-.488],[s*1.215,y,z+.488],.012,y>1.7?steel:nickel,6)
      }
      g.box(s*1.207,2.092,z-.478,.012,.98,.013,nickel)
      g.box(s*1.156,2.052,z+.45-offset,.037,.077,.017,steel)
      for(let j=0;j<3;j++)g.rod([s*1.205,1.554,z+.31*(j-1)],[s*1.231,1.554,z+.31*(j-1)],.009,nickel,5)
    }
    for(const z of steps)if(s<0){
      g.box(-1.121,2.632,z,.127,.092,1.002,body)
      for(const q of sides)g.box(-1.177,1.454,z+q*.504,.077,2.223,.032,yellow)
    }
    const wind=(u,t)=>[s*(.026+u*1.052),1.431+1.177*t,-4.795+.025*u*u+.036*t*t]
    if(detail){
      sheet(g.panes,wind,12,6,window)
      pipe(g,points(12,t=>wind(1,t)),.039,rubber,8)
      pipe(g,points(11,t=>wind(t,1)),.034,rubber,7)
      const rear=(u,t)=>[s*(.023+u*1.053),1.499+1.113*t,4.778-.018*u*u]
      sheet(g.panes,rear,8,4,window)
      pipe(g,points(8,t=>rear(1,t)),.039,black,7)
      pipe(g,points(8,t=>rear(t,1)),.023,black,7)
      for(const y of [1.593,1.829])g.rod([0,y,4.81],[s*1.095,y,4.81],.013,nickel,7)
      for(let j=0;j<11;j++){
        const x=s*(.094+j*.086)
        g.oval(x,2.297+.278*(j/10-.5)**2,-4.738,.036,.041,.026,j%2?amber:red,7,5)
      }
      // Wipers, split-screen rubbers and long-arm truck mirrors.
      g.rod([s*.884,1.437,-4.817],[s*.347,1.682,-4.845],.014,steel)
      g.rod([s*.142,1.692,-4.856],[s*.753,1.641,-4.85],.014,black,7)
      g.rod([s*1.128,2.346,-4.676],[s*1.423,2.511,-4.714],.019,steel)
      g.box(s*1.407,2.209,-4.64,.157,.372,.017,nickel)
      for(const z of [-4,3.951]){
        g.box(s*.326,3.134,z,.654,.074,.474,steel)
        for(let i=0;i<7;i++)g.box(s*(.091+i*.078),3.175,z,.027,.014,.383,carbon)
      }
      g.rod([s*.918,3.221,-3.495],[s*.918,3.221,3.5],.016,nickel)
      for(let i=0;i<8;i++)g.rod([s*.918,3.104,i-3.49],[s*.918,3.219,i-3.49],.019,dark)
      for(let i=-6;i<=6;i++){
        g.rod([0,3.132,i*.558],[s*1.005,3.113,i*.558],.017,steel)
      }
    }else{
      for(const d of sides)g.decal(s*.548,2.04,4.783*d,1.074,1.151,11,d)
    }
    g.rod([s*1.053,2.654,-4.707],[s*1.412,2.504,-4.719],.022,dark)
    g.box(s*1.41,2.216,-4.716,.184,.452,.128,black)
    if(detail)for(let i=-4;i<=4;i++)lamps.box(s*1.207,3.024,i*1.038,.024,.033,.097,i%2?amber:red)
  }
  for(const k of sides)g.box(0,2.011,k*4.778,.05,1.238,.065,black)
}

function cabin(g,lamps) {
  // Route and fare placards hang inside, over a low driver partition.
  for(const x of [-.222,.222])g.box(x,.913,0,.029,.01,6.974,yellow)
  g.box(.699,2.518,-3.547,.764,.261,.043,black)
  g.box(0,2.712,-3.535,1.441,.267,.056,vinyl)
  g.box(.672,1.381,-3.541,.888,.953,.063,vinyl)
  g.box(.671,1.874,-3.54,.915,.049,.081,nickel)
  g.box(.599,1.114,-3.952,.483,.384,.448,black)
  g.box(.595,1.319,-3.951,.526,.112,.437,carbon)
  g.box(.596,1.555,-3.684,.526,.571,.112,carbon)
  g.box(.125,1.368,-4.576,1.951,.201,.324,carbon)
  g.box(.573,1.509,-4.635,.567,.271,.152,dark)
  g.rod([.565,1.316,-4.561],[.565,1.615,-4.334],.051,steel,12)
  steeringWheel(g,.565,1.617,-4.332,.198,-.652)
  g.rod([.201,.941,-4.073],[.177,1.395,-4.142],.016,steel)
  g.oval(.177,1.395,-4.142,.039,.042,.039,black)
  for(let i=0;i<6;i++)g.box(-.322+i*.073,1.479,-4.463,.036,.024,.074,i===1?red:black)
  for(let i=-4;i<=4;i++){
    g.box(0,2.91,i,2.244,.041,.044,enamel)
    g.box(0,2.887,i,.143,.041,.561,steel)
    lamps.box(0,2.858,i,.119,.023,.502,0xffefce)
  }
  for(const s of sides){
    const x=.29*s
    for(const z of [-3.341,-1.022,1.296,3.365])g.rod([x,2.592,z],[x,2.93,z],.017,nickel)
    g.rod([x,2.606,-3.34],[x,2.606,3.36],.021,nickel,8)
    for(let i=0;i<11;i++){
      const z=-3.034+.604*i
      g.box(x,2.542,z,.023,.126,.032,black)
      pipe(g,[[x,2.499,z],[x,2.38,z-.074],[x,2.38,z+.074],[x,2.499,z]],.012,yellow,6)
    }
    for(let k=0;k<4;k++){
      const y=k===3?2.669:2.576
      g.rod([s*(1.074-.119*k),y,-3.406],[s*(1.074-.119*k),y,3.417],.012,nickel)
    }
    for(let i=-3;i<4;i++)pipe(g,[[1.121*s,2.588,i],[.717*s,2.588,i],[.717*s,2.941,i]],.014,steel)
  }
}

function doorLeaf(g){
  for(const s of sides)g.box(0,1.47,s*.216,.045,2.245,.049,rubber)
  for(const y of [.391,1.103,2.561])g.box(0,y,0,.051,.078,.451,nickel)
  g.box(0,.749,0,.043,.627,.393,body)
  g.box(-.022,.75,0,.024,.43,.319,dark)
  for(let i=0;i<6;i++)g.box(-.039,.597+i*.06,0,.018,.021,.296,nickel)
  g.box(0,2.305,0,.021,.028,.416,steel)
  for(const z of [-.181,.181])g.box(.013,1.841,z,.052,1.407,.031,yellow)
  for(const y of [1.307,1.514,1.721])g.box(-.01,y,0,.026,.021,.395,steel)
  return g.finish()
}

let cabinParts
export function* busShell(g,lamps,stop,wheel){
  if(g.hero)g.panes=new g.constructor()
  undercarriage(g,wheel)
  yield
  endClips(g,lamps,stop)
  yield
  roofAndGlass(g,lamps)
  if(g.hero){
    yield
    cabin(g,lamps)
    yield
    if(!cabinParts){
      const leaf=doorLeaf(new g.constructor())
      yield
      cabinParts={leaf,seats:seatRows(new g.constructor())}
    }
  }
}

export function installBus(data,parent,chassis,hero){
  const boards=makeLivery(parent,data.setPaint)
  data.setBusService=(service=busBoard(lines[0]))=>{
    if(data.busService===service)return
    data.busService=service
    const livery=boards(service)
    if(data.motor)data.motor.livery=livery
  }
  data.setBusService()
  data.busDoors=0
  data.busOpening=false
  data.setBusDoors=open=>{data.busOpening=!!open}
  if(!hero)return
  const leaves=new T.InstancedMesh(cabinParts.leaf,chassis.material,4)
  leaves.name='Front and rear boarding doors'
  leaves.castShadow=leaves.receiveShadow=true
  const seats=new T.Mesh(cabinParts.seats,chassis.material)
  seats.name='32 seats and passengers'
  seats.receiveShadow=true
  parent.add(leaves,seats)
  const pivot=new T.Matrix4()
  function pose(amount){
    data.busDoors=amount
    const angle=amount*1.51
    let i=0
    for(const z of steps)for(const s of sides){
      pivot.makeRotationY(-s*angle)
      pivot.setPosition(-1.202+.241*Math.sin(angle),0,z+s*(.486-.241*Math.cos(angle)))
      leaves.setMatrixAt(i++,pivot)
    }
    leaves.instanceMatrix.needsUpdate=true
    leaves.boundingSphere=null
  }
  data.setEntryDoor=(_,fraction)=>pose(T.MathUtils.clamp(fraction,0,1))
  pose(0)
  return (dt,time,speed,steer)=>{
    const t=time*1.98
    const load=Math.min(1,Math.abs(speed)*.16)
    seats.morphTargetInfluences[0]=(.47+load)*Math.sin(t)+steer*load
    seats.morphTargetInfluences[1]=(.47+load)*Math.cos(t)
    const target=Number(data.busOpening)
    if(target!==data.busDoors)pose(data.busDoors+T.MathUtils.clamp(target-data.busDoors,-dt*1.75,dt*1.75))
  }
}

function seatRows(g){
  const leaning=[]
  for(const direction of sides)for(const column of [.469,.912])for(let i=0;i<8;i++){
    const x=direction*column,z=-2.872+i*.824
    g.box(x,1.186,z,.099,.457,.216,steel)
    g.box(x,1.384,z,.427,.099,.401,vinyl)
    g.loft('y',[[x,1.391,z+.165,.211,.063],[x,1.659,z+.211,.21,.053],
      [x,1.878,z+.236,.205,.061],[x,1.937,z+.242,.183,.052]],vinyl,8,.442)
    g.box(x,1.889,z+.228,.361,.093,.146,butter)
    pipe(g,[[x-.116,1.91,z+.252],[x-.102,1.991,z+.252],[x+.102,1.991,z+.252],[x+.116,1.91,z+.252]],.014,nickel,5)
    const seed=(i*3+(direction===1?5:0)+(column>.5?1:0))%11
    if(seed%2===0){
      const start=g.pos.length
      passenger(g,x,z,seed+i)
      leaning.push([start,g.pos.length,i+seed*3.73])
    }
  }
  const geo=g.finish()
  // Two inexpensive phase-shifted morphs give each of the seated riders
  // an independent, small amount of sway on corners and uneven asphalt.
  const waves=[new Float32Array(g.pos.length),new Float32Array(g.pos.length)]
  for(const [start,end,phase] of leaning){
    for(let j=start;j<end;j+=3){
      const t=T.MathUtils.smoothstep(g.pos[j+1],1.443,2.241)
      for(let k=0;k<2;k++){
        const p=phase+k*Math.PI/2
        waves[k][j]=Math.sin(p)*.012*t
        waves[k][j+1]=Math.cos(p)*.004*t
        waves[k][j+2]=Math.cos(p)*.009*t
      }
    }
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=waves.map(a=>new T.BufferAttribute(a,3))
  return geo
}

function passenger(g,x,z,i){
  const skin=color(17,[0xad6441,0x91482b,0xba7850,0x8c4c37][i%4])
  const shirt=color(24,[0xbe6521,0x267382,0xc6b5a5,0x42377b,0x268773,0x923330,0x234988][i%7])
  const scarf=i%5===0
  const h=2.08+(i%4)*.027,bias=.029*Math.cos(i*3),cx=x+bias
  g.loft('y',[[x,1.427,z,.144,.118],[x,1.613,z+.014,.139,.11],[cx,h-.238,z,.185,.099],[cx,h-.184,z,.109,.08]],shirt,9,.786)
  g.rod([cx,h-.197,z],[cx,h-.076,z],.073,skin,9,.061)
  for(const s of sides){
    g.rod([cx+s*.153,h-.246,z],[x+s*.178,1.62,z-.065],.059,shirt,7,.044)
    g.rod([x+s*.178,1.62,z-.065],[x+s*.073,1.576,z-.232],.044,skin,7,.031)
    g.oval(x+s*.062,1.564,z-.25,.042,.023,.067,skin,7,4)
    g.rod([x+s*.078,1.478,z],[x+s*.09,1.486,z-.344],.086,carbon,7,.065)
    g.rod([x+s*.09,1.486,z-.344],[x+s*.102,1.03,z-.334],.062,carbon,7,.047)
    g.oval(x+s*.102,1.016,z-.389,.056,.06,.114,black,7,4)
    g.oval(cx+s*.086,h-.033,z,.017,.033,.023,skin,6,4)
  }
  g.oval(cx,h-.004,z-.033,.092,.129,.096,skin,9,7)
  g.oval(cx,h+.053,z-.007,.101,.102,.115,scarf?shirt:color(17,0x18161a),9,6)
  g.oval(cx,h-.032,z-.125,.017,.026,.02,skin,6,4)
  for(const s of sides)g.box(cx+.036*s,h-.012,z-.122,.021,.007,.006,black)
  if(scarf)g.oval(cx,h-.093,z+.046,.113,.192,.086,shirt,8,6)
  else{
    const hair=color(17,i%6===3?0x544d49:0x18161a)
    g.oval(cx,h+.007,z+.028,.094,.103,.083,hair,9,6)
    if(i%3===1&&i%5!==1)g.oval(cx,h-.064,z+.093,.071,.086,.073,hair,8,6)
    g.loft('y',[[cx,h-.221,z,.099,.082],[cx,h-.158,z,.079,.077],[cx,h-.139,z,.086,.078]],shirt,8,.793)
  }
  if(i%5===1)g.rod([cx,h+.078,z-.01],[cx,h+.161,z-.01],.102,butter,10,.083)
}
