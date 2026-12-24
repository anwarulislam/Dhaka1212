// Recessed floor plates, shadow lines, sunbreakers and walk-in ground
// lobbies. Each facade uses continuous glazing behind the mullions.
export const stone=0xbfb4a1, ivory=0xe3dece, iron=0x36454b, clay=0xc06846,
  teak=0x89502e, grass=0x80a254, ink=0x193d56, gold=0xe9c797
export const half=Math.PI/2
const palettes={
  brick:[0xc26d4a,0xd8805a,0x416168,'brick'],
  timber:[ivory,0xad643b,0x527987,'stone'],
  veranda:[0xd2c9ae,ivory,0x3e5965,'stone'],
  nsu:[0xdcba89,0xe2c99a,0x527581,'brick'],
  glass:[0x7e979e,0xb9cac9,0x4b7e90,'metal'],
  frame:[0xd8d5c4,ivory,0x336577,'stone']
}
export function wing(b,x,z,w,d,f,style='brick',y=0,yaw=0){
  const [body,trim,glass,tex]=palettes[style],h=f*3.6
  const screen=style==='timber',curtain=style==='glass',porch=style==='veranda'||style==='nsu'
  b.with(x,y,z,yaw,()=>{
    b.solid(0,0,0,w,h,d,body,tex)
    b.box(0,h,0,w+.68,.34,d+.68,trim,'stone')
    b.box(w*.17,h+.34,-d*.11,w*.28,2.48,d*.54,body,tex)
    b.box(w*.17,h+2.82,-d*.11,w*.28+.35,.2,d*.54+.35,trim,'stone')
    for(const side of [1,-1])for(const short of [false,true]){
      const a=short?d:w,m=(short?w:d)*.5
      const cols=Math.max(2,Math.round((a-1.4)/(screen?1.2:curtain?2.2:4.1))),bay=(a-1.4)/cols
      b.with(short?side*m:0,0,short?0:side*m,short?side*half:(side===1?0:Math.PI),()=>{
        const ledge=porch?1.18:.32
        b.box(0,.48,.03,a-1.5,h-.65,.14,glass,'glass')
        for(let k=0;k<f;k++){
          const v=k*3.6
          b.box(0,v,.13,a,curtain?.36:1.04,.32,body,tex)
          b.box(0,v+3.38,ledge*.5,a,.23,ledge,trim,'stone')
          if(porch){
            b.box(0,v+.11,ledge-.08,a,.6,.16,trim,tex)
            b.box(0,v+.98,ledge-.08,a,.095,.095,iron,'metal')
          }
          if(!curtain&&k>0)b.box(0,v-.2,.22,a,.16,.14,iron,'metal')
        }
        for(let i=0;i<=cols;i++){
          const u=(i-cols/2)*bay
          const deep=porch?ledge-.17:screen?.72:.34
          b.box(u,0,deep/2+.12,screen?.21:curtain?.12:porch?.38:.68,h,deep,trim,screen?'wood':tex)
          if(!curtain&&!screen&&i<cols)b.box(u+bay*.5,.6,.14,.095,h-.64,.15,iron,'metal')
        }
      })
    }
  })
}
export function pave(b,w,d,c=stone){
  b.box(0,-.08,0,w,.117,d,c,'tile')
  for(const side of [1,-1]){
    b.box(side*(w*.5-.42),.037,0,.32,.008,d-.58,iron,'stone')
    b.box(0,.037,side*(d*.5-.42),w-.58,.008,.32,iron,'stone')
  }
}
export function garden(b,x,z,w,d,n=0){
  b.box(x,.04,z,w,.058,d,0xd8d0bc,'stone')
  b.box(x,.098,z,w-.46,.036,d-.46,grass,'grass')
  for(let i=0;i<n;i++)b.tree(x+(w>d?w*((i+.5)/n-.5):0),z+(w>d?0:d*((i+.5)/n-.5)),6.8+i%3*1.15)
}
export function bench(b,x,z,yaw=0){
  b.with(x,0,z,yaw,()=>{
    for(const s of [-1,1])b.box(s*.94,.05,0,.18,.39,.4,iron,'metal')
    for(let i=0;i<4;i++)b.box(0,.44,(i-1.5)*.155,2.48,.105,.14,teak,'wood')
    b.block(0,0,0,2.5,.55,.6)
  })
}
export function rail(b,x,y,z,w,yaw=0){
  b.with(x,y,z,yaw,()=>{
    const n=Math.ceil(w/2)
    for(let i=0;i<=n;i++)b.box((i/n-.5)*w,0,0,.075,1.02,.075,iron,'metal')
    for(const h of [.45,1])b.box(0,h,0,w,.075,.075,iron,'metal')
    b.block(0,0,0,w,1.03,.13)
  })
}
export function people(b,group){
  for(const [x,z,yaw=0,y=0]of group)b.person(x,z,yaw,y)
}
export function column(b,x,z,h,r=.45){
  b.cyl(x,0,z,r,h,ivory,r,10,'stone')
  b.cyl(x,0,z,r*1.22,.45,stone)
  b.block(x,0,z,r*2,h,r*2)
}
export function lawnField(b,x,z,w,d){
  garden(b,x,z,w,d)
  const y=.14
  for(const s of [-1,1]){
    b.box(x+s*(w/2-2.5),y,z,.12,.02,d-5,ivory,'plain')
    b.box(x,y,z+s*(d/2-2.5),w-5,.02,.12,ivory,'plain')
    for(const a of [-1,1])b.box(x+s*(w/2-2.5),y,z+a*3.65,.11,2.46,.11,ivory,'metal')
    b.box(x+s*(w/2-2.5),y+2.41,z,.11,.11,7.4,ivory,'metal')
  }
  b.box(x,y,z,.11,.02,d-5,ivory,'plain')
  const n=28,r=Math.min(7,d*.24)
  for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n
    b.box(x+r*Math.sin(a),y,z+r*Math.cos(a),2*Math.tan(Math.PI/n)*r,.02,.12,ivory,'plain',a)
  }
}
const societies={
  uap:'DESIGN STUDIO',bubt:'ROBOTICS',iubat:'AGRICULTURE',uits:'CODE CLUB',
  stamford:'FILM SOCIETY',ndub:'DEBATE',cub:'MEDIA LAB',atish:'PHARMACY',
  asa:'BUSINESS',bu:'ARCHITECTURE',cwub:'LITERATURE',biu:'LIBRARY',prime:'MOOT COURT',
  miu:'JOURNALISM',uoda:'FINE ARTS',ius:'COMPUTING',pub:'SOCIAL SCIENCE',
  rabindra:'MUSIC',fiu:'BUSINESS CLUB',rud:'TOURISM',buhs:'PUBLIC HEALTH',
  isu:'TEXTILE LAB',eub:'CIVIL ENGINEERING',pau:'BIOCHEMISTRY',
  tmu:'HISTORY',vub:'TOURISM',presidency:'DEBATE',cust:'ROBOTICS',
  akmu:'LITERATURE',zums:'BUSINESS',micro:'GALLERY',grameen:'SOCIAL BUSINESS'
}
function lobbyDetails(b,id,style,w,d,front,depth,accent){
  b.room(0,.08,front-depth*.16,w-5,4.67,depth*.32,3.2,.58)
  const contemporary=style==='glass'||style==='timber',rustic=style==='brick'
  const rear=front-depth*.32
  for(const side of [-1,1]){
    const k=side*3.36
    b.box(k,.09,front-depth*.14,.05,.013,depth*.35,accent,'tile')
    b.box(k,4.64,front-.62,2.7,.115,.23,0xffcf81,'light')
    b.cyl(k,.12,rear+.99,.31,.51,rustic?clay:ivory,.36,10,'stone')
    for(let i=0;i<8;i++){
      const a=i*2.39+.051*d
      b.beam(k,.53,rear+.99,k+Math.sin(a)*.34,.91+.21*(i%3),rear+.99+Math.cos(a)*.34,.053,0x467545)
      b.ball(k+Math.sin(a)*.34,.88+.21*(i%3),rear+.99+Math.cos(a)*.34,.152,.24,.128,i%2?0x426134:0x538449)
    }
    if(w>=29){
      const a=side*(w-5)*.263
      b.box(a,1.01,rear+.105,2.32,1.7,.128,teak,'wood')
      b.box(a,1.08,rear+.187,2.17,1.54,.056,0x24443c,'plain')
      for(let j=0;j<5;j++){
        const x=a-1.015+j*.419
        b.box(x+.14,1.23+.16*(j%3),rear+.225,.35,.55,.016,j%3?ivory:gold)
        for(let i=0;i<5;i++)b.box(x+.127,1.39+i*.071+.16*(j%3),rear+.24,.213,.02,.018,iron)
      }
      b.sign(a,2.16,rear+.256,2.13,.375,side>0?societies[id]:'নোটিশ বোর্ড',accent,ivory)
    }
    if(d>40){
      const a=side*(w*.26),z=d*.272
      garden(b,a,z,w*.18,d*.24,2)
      bench(b,side*(w*.17-1.1),z,half)
      for(let i=0;i<4;i++){
        b.box(a,.121,z+d*(i-1.5)*.048,w*.18,.35,.65,0x47562e,'grass')
        for(let j=-3;j<=3;j++)b.ball(a+w*j*.021,.32,z+d*(i-1.5)*.048,.76,.44,.65,i%2?0x3c6f43:0x578349)
      }
    }
    if(rustic){
      const x=(w*.5-3.05)*side
      b.box(x,0,front+.31,1.12,4.82,1.23,clay,'brick')
      for(const h of [.18,4.29])b.box(x,h,front+.31,1.42,.287,1.4,stone,'stone')
    }
    if(contemporary){
      b.box((w*.5-3.05)*side,0,front+.35,.84,4.82,1.02,accent,'metal')
      b.box((w*.5-3.05)*side,.71,front+.89,.12,3.57,.051,0xffc46b,'light')
    }
  }
  if(style==='veranda'){
    for(let i=-7;i<=7;i++)b.box(i*.83,4.76,front+2.26,.18,.25,3.82,teak,'wood')
  }
  const deskZ=front-depth*.144
  for(let i=-8;i<=8;i++)b.box(i*.24,.16,deskZ+.48,.081,.91,.044,contemporary?iron:clay,'metal')
  b.box(-1.07,1.17,deskZ,.28,.16,.16,iron,'metal')
  b.box(-1.07,1.32,deskZ,.73,.43,.08,iron,'metal')
  b.box(1.06,1.16,deskZ,.48,.091,.34,gold)
  b.box(1.13,1.25,deskZ,.46,.078,.34,accent)
  b.sign(0,.39,deskZ+.524,1.76,.45,id.toUpperCase(),accent,ivory)
}

export function college(b,{id,name,bn,w,d,floors,style,accent}){
  pave(b,w,d)
  const width=w-5,depth=Math.min(27,d*.53),z=-d/2+depth/2+2.25
  const front=z+depth/2,sign=Math.min(width-1,Math.max(11,name.length*.61))
  wing(b,0,z,width,depth,floors-1,style,5)
  b.solid(0,0,z-depth*.16,width,5,depth*.68,ivory,'stone')
  b.box(0,.04,z,width+.72,.047,depth+.72,stone,'stone')
  b.box(0,4.76,front,width+.9,.31,4,ivory,'stone')
  const board=Math.min(sign,d*.55)
  b.box(0,3.43,front+1.26,board+.16,1.42,.12,iron,'metal')
  b.sign(0,3.51,front+1.33,board,1.25,name,accent,ivory)
  b.sign(0,1.94,front-depth*.32+.48,Math.min(7.9,sign*.65),1.03,bn,ink,ivory)
  b.box(0,.16,front-depth*.32+.125,Math.min(8.2,sign*.7),3.64,.29,0x4f5b57,'wood')
  for(let k=-7;k<=7;k++)b.box(k*.42,.25,front-depth*.32+.34,.077,3.42,.14,teak,'wood')
  for(const s of [1,-1]){
    const n=Math.max(1,Math.floor((width-6)/11))
    for(let i=0;i<=n;i++)column(b,s*(3.9+(width/2-4.6)*i/n),front+.33,4.87,.36)
    garden(b,s*(w/2-2.6),d*.3,3.1,d*.24,1)
    bench(b,s*(w/2-5.42),d*.29,half)
    b.box(s*(width/2-.96),4.8,front+1.34,1.35,floors*2.85,.28,accent,'metal')
    b.box(s*width*.35,0,front-depth*.32+.062,Math.min(4.2,width*.24),3.6,.14,0x374f5a,'glass')
    b.box(s*width*.35,0,front-depth*.32+.14,.1,3.6,.11,iron,'metal')
    b.box(s*width*.35,3.25,front-depth*.32+.14,2.65,.11,.25,0xffe6aa,'light')
    b.sign(s*width*.35,2.23,front-depth*.32+.26,2.37,.64,s===1?'CAMPUS':(['vub','cust','micro','pub','eub'].includes(id)?'GALLERY':'ADMISSIONS'),accent,ivory)
  }
  b.solid(0,.16,front-depth*.144,4.3,.92,.94,teak,'wood')
  b.box(0,1.08,front-depth*.144,4.44,.08,1.08,stone,'stone')
  if(style==='timber'){
    for(let i=-2;i<=2;i++)b.box(i*1.29,.195,front-depth*.32+.38,1.17,3,.18,0x39604e,'grass')
  }
  lobbyDetails(b,id,style,w,d,front,depth,accent)
  people(b,[[-3.8,d*.25,1.7],[-2.6,d*.22,-.94],[5.2,d*.32,-1.5],[-5.5,d*.4,1],[.62,front-depth*.22]])
}
