// A small fictional short-haul fleet, viewed through the public gallery.
// Sections are [longitudinal station, centre height, width/2, height/2].
const white=0xf9faf3,shadow=0xaab6bd,steel=0x535c68,rubber=0x202631,glass=0x153346
const paint=[0x137763,0xa7334a,0x056794,0xd98b23,0x2c486d]
const sides=[-1,1],tau=2*Math.PI
function skin(b,a,c,d,e,col){
  b.tri(a,c,d,col)
  b.tri(d,e,a,col)
}
function pod(b,x,stations,colour,n=16){
  let previous
  for(const [z,y,w,h] of stations){
    const ring=[]
    for(let k=0;k<n;k++){
      const angle=tau*k/n
      ring.push([x+w*Math.cos(angle),y+h*Math.sin(angle),z])
    }
    if(previous)for(let k=0;k<n;k++){
      const j=(k+1)%n
      skin(b,previous[k],previous[j],ring[j],ring[k],k>n*.5&&k<n-1&&colour===white?0xd0d7d9:colour)
    }
    previous=ring
  }
}
const hull=[
  [19,3.62,.024,.027],[18.66,3.67,.714,.523],[17.8,3.68,1.401,1.083],[16.89,3.84,1.66,1.492],
  [15.84,3.99,1.908,1.932],[13.15,4.04,2.066,2.061],[-8.2,4.04,2.066,2.061],
  [-12.54,4.29,1.84,1.851],[-17.7,4.84,.951,1.158],[-20.24,5.046,.218,.339],[-20.73,5.1,.046,.094]
]
function aircraft(b,colour){
  pod(b,0,hull,white)
  b.box(0,4.368,17.762,1.37,.445,.326,glass,'plain')
  for(const s of sides){
    // Cockpit windscreen facets and swept, thickened wing planform.
    skin(b,[.051*s,4.521,17.973],[1.161*s,4.504,17.68],[1.31*s,5.24,16.396],[.061*s,5.36,16.786],glass)
    skin(b,[1.161*s,4.504,17.68],[1.79*s,4.595,16.476],[1.765*s,5.086,15.942],[1.31*s,5.24,16.396],glass)
    const wingA=[s*1.65,3.37,3.95],wingB=[s*17.66,4.04,-6.372],wingC=[s*17.811,4.03,-7.71],wingD=[s*1.58,3.018,-5.27]
    skin(b,wingA,wingB,wingC,wingD,0xe6ebe8)
    skin(b,wingA,[1.65*s,2.719,3.891],[s*17.66,3.889,-6.41],wingB,shadow)
    skin(b,wingB,[s*18.57,5.68,-6.89],[s*18.601,5.69,-7.65],wingC,colour)
    skin(b,[s*.54,5,-13.6],[s*6.46,5.31,-18.957],[s*6.6,5.22,-20.16],[s*.53,4.98,-17.86],shadow)
    const f=s*.16
    skin(b,[f,5.38,-10.62],[f,12.206,-16.82],[f,12.209,-18.52],[f,5.38,-18.23],colour)
    b.tri([f*1.12,7.106,-17.485],[f*1.12,10.97,-17.032],[f*1.12,9.739,-15.789],white)
    for(const [z,y,u] of [[2.88,.598,2.17],[14.29,.377,.241]]){
      b.box(s*u,y,z,.234,2.19,.236,shadow,'metal')
      b.beam(s*u-.216,y,z,s*u+.216,y,z,y,rubber)
    }
    b.beam(s*5.47,2.06,.39,s*5.47,2.33,2.731,1.263,colour)
    if(b.distant)continue
    const engine=5.47*s
    pod(b,engine,[[4.276,2.155,1.315,1.315],[3.943,2.166,1.436,1.436],[.652,2.166,1.239,1.241],[-.748,2.19,.726,.748]],white)
    b.beam(engine,2.155,4.334,engine,2.155,4.061,1.281,shadow)
    b.beam(engine,2.155,4.341,engine,2.155,4.361,1.102,rubber)
    for(let j=0;j<13;j++){
      const a=tau*j/13
      b.tri([engine,2.155,4.369],[engine+Math.cos(a),2.155+Math.sin(a),4.369],
        [engine+.93*Math.cos(a+.24),2.155+.93*Math.sin(a+.24),4.37],steel)
    }
    b.beam(engine,2.155,4.375,engine,2.155,4.622,.279,shadow)
    for(let i=0;i<28;i++){
      const z=12.91-.748*i
      b.box(s*2.041,4.241,z,.067,.387,.238,glass,'plain')
    }
    b.box(s*2.049,3.492,2.239,.036,.289,21.59,colour,'plain')
    b.box(s*2.026,3.138,2.239,.029,.127,21.59,shadow,'plain')
    b.sign(s*1.972,4.86,5.577,8,.848,'মেঘনা  •  MEGHNA','transparent',0x1b5a68,s*Math.PI/2)
  }
  skin(b,[-.16,5.38,-10.62],[.16,5.38,-10.62],[.16,12.206,-16.82],[-.16,12.206,-16.82],shadow)
}
function bridge(b,x,s){
  // The public gallery ends at the glazing. The enclosed jetway and
  // aircraft apron are scenic objects beyond it.
  const id=String(6-Math.round(x/50)).padStart(2,'0')
  const u=x+s*8
  b.box(u,4.193,-42.1,3.81,4.1,16.22,0x889ea6,'glass')
  b.box(u,8.216,-42.1,4.073,.342,16.36,white,'plain')
  b.box(u,4.105,-42.1,4.047,.793,16.36,steel,'metal')
  b.box(u,4.026,-50.632,4.09,4.32,4.27,shadow,'metal')
  b.box(x+s*4.951,3.296,-51.5,6.373,4.195,3.441,white,'metal')
  b.box(x+s*2.235,3.226,-51.5,.88,4.28,3.518,rubber,'plain')
  b.sign(u,8.59,-35.69,3.16,1.9,id,glass,0xffde6a)
  b.box(u,8.46,-35.77,3.36,2.14,.149,steel,'plain')
  for(const v of sides){
    b.box(u+1.14*v,0,-50.71,.38,4.22,.53,shadow,'metal')
    b.box(u+1.14*v,0,-50.71,.53,.91,1.09,rubber,'plain')
  }
}
function tug(b,x,z){
  b.box(x,.246,z,1.854,.874,2.88,white,'plain')
  b.box(x,1.12,z-.45,1.77,.734,1.296,0x527282,'darkglass')
  b.box(x,1.829,z-.45,1.86,.133,1.386,white,'plain')
  b.box(x+.71,1.95,z-.53,.154,.154,.154,0xf8a714,'light')
  for(const s of sides)for(const k of sides)b.beam(x+s*.8,.379,z+k*.98,x+s*1.04,.379,z+k*.98,.343,rubber)
  for(let i=0;i<3;i++){
    b.box(x,.217,z+3+2.8*i,1.578,1.281,2.154,shadow,'metal')
    b.box(x,.862,z+3+2.8*i,1.59,.106,2.171,0x3772a1,'plain')
    b.box(x,.428,z+3+2.8*i,.075,.077,3.08,steel,'metal')
  }
}
export function apron(b){
  b.box(0,-.241,-64.47,379.93,.298,60.99,0x938f87,'stone')
  b.block(0,0,-64.4,379.79,7.2,60.9)
  b.block(0,0,-34,228,11,.24)
  for(let j=-3;j<=3;j++){
    const x=j*51
    b.box(x,.064,-68,.115,.012,49,0xffcc4e,'plain')
    b.box(x,.064,-44.8,4.7,.014,.14,0xffcc4e,'plain')
    b.box(x+20.98,.062,-65,.11,.011,53.1,0xd4492d,'plain')
    b.with(j?x:-2.26,0,j?-65.5:-59.67,j?Math.sin(j)*.109:1.211,()=>aircraft(b,paint[(j+5)%paint.length]))
    if(j&&Math.abs(j)<=2)bridge(b,x,j%2?-1:1)
    if(!b.distant)tug(b,x-16,j?-54.8:-47.59)
  }
}
