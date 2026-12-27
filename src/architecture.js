import { posterStrip } from './city-posters.js'
import { wearLevel } from './facade-wear.js'
import { landmark,customRoof,customFront,farmgateBridge,streetEnds,northBank } from './arch-landmarks.js'
import { shopBay } from './arch-stores.js'
import * as THREE from 'three'
import { makeAtlas } from './arch-atlas.js'
import { cityMaterial, coating, lightSpill } from './arch-material.js'

const fronts = [[0,1], [1,0], [0,-1], [-1,0]] // South, East, North, West
const paint = [0xf0dbb6,0xebbb93,0xf3e6d3,0xcedfcd,0xb6c2c9,0xcbdad7,0xe6dfcd,0xe0b494,0xc7c5a9,0xeed09e,0xd7967e,0xe7c3bb,0xc6ceb5,0x98c8b8,0xb6ced4,0xc6bba7,0xdaac84]
const trim = [0xabc1c0,0xa96b59,0x718784,0xa59987,0x968478,0x738793,0x9f654d,0x708d85,0xc3b390,0x957d69]
const shades = [0xb54931,0x883437,0xb66a27,0x985731,0x267a71,0x2c586d,0x7b3533,0x2c7669,0x3c6165,0xdb9b44]
const ivory=0xf8e9d2, steel=0x403e39, cement=0xcbc4b9, grey=0x928b80, white=0xffffff
const floorHeight=3.12, shopHeight=4.36
const tau=Math.PI*2
// Link shop lettering to the corresponding merchandise in the atlas.
const inventory=[9,1,2,3,4,7,6,18,8,9,3,11,12,13,14,7,16,17,18,19,
  14,9,7,19,3,11,19,14,14,18,3,1,14,7,18,6,3,9,4]

// Local +Z faces out to the pavement. Collect each block into indexed triangles
// with flat normals so even a full intersection only needs a few draw calls.
export class Block {
  constructor(tiles,finishes) {
    this.tiles=tiles
    this.finishes=finishes
    this.wear=0
    this.pos=[]; this.normal=[]; this.uv=[]; this.col=[]; this.index=[]
    this.colors=new Map(); this.finish=[]
  }
  face(x,z,side=0) {
    this.x=x; this.z=z
    ;[this.fx,this.fz]=fronts[side]
  }
  quad(a,b,c,d,tint,tex='trim',dim=1,lower=1,finish) {
    const idx=this.pos.length/3
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
    const x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2]
    let nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x
    const norm=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
    nx*=norm;ny*=norm;nz*=norm
    const {fx,fz}=this
    let col=this.colors.get(tint)
    if(!col){col=new THREE.Color(tint);this.colors.set(tint,col)}
    const verts=[a,b,c,d]
    for(let k=0;k<4;k++) {
      const [u1,h,w1]=verts[k]
      this.pos.push(this.x+u1*fz+w1*fx,h,this.z+w1*fz-u1*fx)
      this.normal.push(nx*fz+nz*fx,ny,nz*fz-nx*fx)
      const f=k<2?dim*lower:dim
      this.col.push(col.r*f,col.g*f,col.b*f)
    }
    // A face's four vertices belong to one parcel. Share one byte between
    // the material class (low four bits) and the parcel's exposure.
    const type=(this.wear<<4)|(finish??this.finishes?.get(tex)??coating(tex))
    this.finish.push(type,type,type,type)
    const [u0,v0,u1,v1]=this.tiles[tex]
    this.uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
    this.index.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
  }
  panel(x,y,z,w,h,tex,tint=white,dim=1,lower=1,finish) {
    this.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],tint,tex,dim,lower,finish)
  }
  // y is the lower face. Use the same tint and a subtle occlusion value under overhangs.
  box(x,y,z,w,h,d,tint,tex='trim',sides=tex,dim=1) {
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h
    this.panel(x,y,f,w,h,tex,tint,dim)
    this.quad([r,y,b],[l,y,b],[l,t,b],[r,t,b],tint,sides,dim)
    this.quad([l,y,b],[l,y,f],[l,t,f],[l,t,b],tint,sides,dim)
    this.quad([r,y,f],[r,y,b],[r,t,b],[r,t,f],tint,sides,dim)
    this.quad([l,t,f],[r,t,f],[r,t,b],[l,t,b],tint,sides,dim)
    this.quad([l,y,b],[r,y,b],[r,y,f],[l,y,f],tint,sides,dim*.59)
  }
  lathe(x,y,z,profile,tint,tex='trim',n=10) {
    // Each profile point gives height and radius.
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n
      const vertex=(p,t)=>[x+Math.sin(t)*p[1],y+p[0],z+Math.cos(t)*p[1]]
      for(let k=1;k<profile.length;k++){
        const p=profile[k-1],q=profile[k]
        this.quad(vertex(p,a),vertex(p,b),vertex(q,b),vertex(q,a),tint,tex)
      }
    }
  }
  add(scene,material,name,shadow=true) {
    const geo=new THREE.BufferGeometry()
    for(const [key,values,n] of [['position',this.pos,3],['normal',this.normal,3],['uv',this.uv,2],['color',this.col,3]]) {
      geo.setAttribute(key,new THREE.Float32BufferAttribute(values,n))
    }
    geo.setAttribute('coating',new THREE.Uint8BufferAttribute(this.finish,1))
    geo.setIndex(this.index)
    geo.computeBoundingSphere()
    const mesh=new THREE.Mesh(geo,material)
    mesh.name=name; mesh.castShadow=shadow; mesh.receiveShadow=true
    scene.add(mesh)
    return mesh
  }
}

function kaziFront(b,w,h) {
  const step=w/5
  for(let i=-2;i<=2;i++) b.panel(i*step,.1,.08,step,5.1,i?'lobby':'entry',i===0?white:Math.abs(i)>1?0x879fa4:0xe5bd96)
  for(let i=0;i<6;i++) b.box(-w/2+i*step,0,.2,.22,6.2,.6,0x464c51)
  b.box(0,4.8,.61,w,.34,1.6,0x343538)
  b.box(0,5.11,.55,w,.1,1.55,0xcdad6b)
  b.box(0,4.75,1.38,w,.058,.09,0xffbd66,'lamp')
  for(const y of [3.46,h-7.8]) {
    const hi=y<9?2.95:7.5, wi=hi*1.85
    const signDepth=y<9?1.53:.85
    b.box(0,y,signDepth,wi,hi,.42,0x162633)
    b.panel(0,y+.04,signDepth+.22,wi-.1,hi-.08,'kazi')
  }
  for(let i=0;i<2;i++) {
    b.box((i?1:-1)*(w/2-.34),0,.3,.55,h+1,.86,0xada89e,'stripe')
    b.box((i?1:-1)*(w/2-.87),0,.28,.23,h+1,.62,0xc69d54)
  }
  // One ceremonial entrance faces the actual press assignment on the east.
  if(b.fx!==1)return
  const gold=0xdaab58
  b.box(0,.131,1.39,3.93,.022,2.74,0x9f1527)
  for(const s of [-1,1]){
    b.box(s*1.8,.154,1.39,.05,.009,2.74,gold)
    b.box(s*1.87,.154,1.39,.028,.009,2.74,gold)
    const x=s*2.68
    b.lathe(x,.13,1.04,[[0,.29],[.14,.32],[.21,.2],[2.92,.18],[3.08,.3],[3.3,.3]],gold,'trim',12)
    for(const u of [3.22,7.35,10.52]) {
      b.lathe(s*u,.13,1.08,[[0,.32],[.13,.33],[.2,.12],[1.02,.14],[1.23,.29],[1.4,.32],[1.53,.29],[1.66,0]],gold,'trim',10)
      b.lathe(s*u,1.85,1.08,[[0,.17],[.28,.27],[.65,.23],[.79,0]],0xffe7a3,'lamp',8)
      b.lathe(s*u,2.46,1.08,[[0,.36],[.24,.17],[.33,0]],gold,'trim',8)
    }
    for(const u of [4.99,9.42])b.panel(s*u,3.37,1.44,4.53,1.48,'drape')
  }
  b.box(0,3,1.09,5.8,.38,.45,0x74232a)
  b.panel(0,.13,1.398,6.14,3.39,'wedding')
}

export function buildArchitecture(scene) {
  let seed=27512719
  function random(){ seed=(1664525*seed+1013904223)>>>0; return seed/4294967296 }
  const any=n=>Math.floor(n*random())
  const pick=values=>values[any(values.length)]
  const {map,tiles}=makeAtlas(random)
  // Keeping the street plan independent of the number of paint strokes lets
  // us detail the atlas without moving a landmark or changing the skyline.
  seed=1574978611
  const material=cityMaterial(scene,map)

  const detailBatches=[], spill=lightSpill(scene), businessNames=new Set()
  let detail
  function design(x,z,w,d,special) {
    const business=x<0&&z<0
    const glass=special==='kazi'||(!special&&random()<(business?.38:.055))
    let floors=glass?6+any(6):(z>80?1+any(4):2+any(5))
    if(special==='mosque')floors=2
    if(special==='kazi')floors=16
    const h=shopHeight+floorHeight*floors
    const concrete=glass?pick([0xb6b2ac,0x8a9a9f,0x57838a]):pick(paint)
    return {x,z,w,d,special,h,floors,glass,wall:concrete,trim:glass?0x57656a:pick(trim),
      tex:glass?26+any(6):any(26), side:!glass&&random()<.33?'brick':'concrete'}
  }
  function body(b,house) {
    b.wear=wearLevel(house)
    const {x,z,w,d,h,glass,wall,side,special}=house
    // Use two orthogonal spans for corner lots; local Z is street depth.
    const base=special?-.1:3.913
    b.box(0,base,0,w-.018,h-base-.018,d-.018,side==='brick'?0xcfc2b4:wall,side)
    if(!special)b.box(0,-.1,0,w-4.81,4.03,d-4.81,0x504137,'brick')
    b.box(0,h-.04,0,w+.04,.22,d+.04,cement,'concrete')
    if(special&&special!=='kazi'){customRoof(b,house); return}
    if(special==='kazi'){
      b.box(0,h+.14,0,w*.72,5,w*.68,0x48585d,'stripe')
      b.box(0,h+5,0,w*.74,.33,w*.7,0x9d8861)
      for(let j=0;j<4;j++){
        const top=h+5.21+2.1*j,size=14.91-3.28*j
        b.box(0,top,0,size,2.1,size,0xa1bdcd,'facade28')
        b.box(0,top+1.95,0,size+.44,.151,size+.44,0xffcd72,'lamp')
      }
      b.lathe(0,h+13.31,0,[[0,.27],[11,.033]],steel)
      b.box(0,h+24,0,.25,.26,.25,0xff3c1f,'lamp')
      return
    }
    // Penthouse stairs, tank and thin poles with antenna crossbars.
    if(random()<.66) b.box(-w*.18,h+.12,-1,3.3,2.48,3.55,wall,side)
    if(random()<.61) {
      const tx=w*.26, tz=1+random()*1.3
      b.box(tx,h+.15,tz,2.1,.45,2.1,grey,'concrete')
      b.lathe(tx,h+.6,tz,[[0,.9],[1.83,.9],[2.14,.61],[2.15,0]],white,'tank',10)
      if(random()<.43)b.lathe(tx-2,h+.6,tz,[[0,.86],[1.72,.86],[1.94,.5],[1.95,0]],0x92b4cd,'tank',10)
    }
    if(random()<.3) {
      const x0=w*.3, length=3+random()*3
      b.box(x0,h,-2,.058,length,.058,steel)
      for(let j=0;j<3;j++) b.box(x0,h+length-.15-j*.4,-2,1.58,.054,.05,steel)
    }
    if(!glass&&random()<.27) {
      for(let j=-1;j<2;j++) {
        const x0=(w/2-.35)*j,z0=d/2-.32
        b.box(x0,h+.12,z0,.29,.62,.29,grey)
        for(const offset of [-.095,.095])b.box(x0+offset,h+.7,z0,.028,1.15+random()*.68,.028,steel)
      }
    }
  }
  function shops(b,w,corner) {
    const reserved=corner===0?0:1.446
    const delta=-corner*reserved*.5
    if(reserved) {
      const u=corner*(w-reserved)*.5
      b.box(u,.03,-.704,reserved,3.99,1.457,0xaaa18e,'concrete')
      b.panel(u,.66,.037,1.21,1.29,posterStrip(b.x+b.z*7,1.21/1.29))
      b.box(u,.066,.025,reserved,.41,.17,0x605546,'brick')
    }
    w-=reserved
    const count=w>13||random()<.39?2:1,wide=w/count
    for(let j=0;j<count;j++) {
      const x=delta-w/2+wide*(j+.5)
      let t=any(39)
      if(businessNames.size===39)businessNames.clear()
      while(businessNames.has(t))t=(t+17)%39
      if(b.x===-11&&b.fx===1&&b.z-x>52&&b.z-x<66)t=21
      businessNames.add(t)
      const shuttered=random()<.2
      const stock=any(4)
      const shop=shuttered?stock*5:inventory[t]
      const banner=shuttered?stock:any(4)
      const place=Math.abs(Math.floor(b.x*7+b.z*3+x*5))
      shopBay(b,detail,x,wide,shop,shuttered,place,corner)
      if(!shuttered)spill.emit(b,x,wide,shop%3===0?0xffb664:shop===7?0xb6daee:0xffd08b)
      const sw=wide-.17
      const signHeight=.91+.083*(place%7)
      b.box(x,3.12,.135,sw,signHeight,.303,0x3b332a)
      b.panel(x,3.156,.299,sw-.071,signHeight-.072,'sign'+t,white,.98)
      if(place%2===0)b.box(x,3.12+signHeight,.3,sw,.057,.49,0x49433a)
      if(random()<.72) {
        const deep=.76+random()*.75, fabric=random()<.19
        const tint=fabric?ivory:pick(shades)
        const tex=fabric?'awning':'concrete'
        const l=x-sw/2,r=x+sw/2
        b.quad([l,2.88,deep],[r,2.88,deep],[r,3.16,.06],[l,3.16,.06],tint,tex)
        b.quad([l,3.16,.06],[r,3.16,.06],[r,2.88,deep],[l,2.88,deep],tint,tex,.55)
        b.panel(x,2.73,deep,sw,.15,tex,tint,.83)
        for(const a of [l,r]) b.box(a,2.78,deep/2,.046,.06,deep,steel)
      }
      if(shuttered&&random()<.68)b.panel(x,.79,.046,wide*.34,.85,posterStrip(place*2+any(2),wide*.34/.85))
      if(j===count-1&&(place%4===0||t===3&&place%2===0)) {
        const px=x+wide*.5-.18,py=3.39+(place%5)*.24
        const sign=t===28?0:t===1?4:t===20?1:t===3?3:t===22?6:(banner*2+(t%2))
        b.box(px,py,1.31,.19,2.89,1.04,0x292a29)
        for(const s of [-1,1]){
          const u=px+s*.101
          const z0=1.31+.5*s,z1=1.31-.5*s
          b.quad([u,py+.032,z0],[u,py+.032,z1],[u,py+2.86,z1],[u,py+2.86,z0],white,'hanging'+sign)
        }
        for(const y of [py+.23,py+2.62])b.box(px,y,.49,.083,.087,.94,steel)
      }
      if(j===0 && random()<.31) {
        const px=x-wide*.5+.37,py=4.9+random()*1.3
        b.box(px,py-.12,.94,.22,1.05,1.84,0x372f25)
        // Two readable sides on projecting signboards.
        for(const s of [-1,1]) {
          const u=px+s*.119
          const z0=.94+.88*s,z1=.94-.88*s
          b.quad([u,py-.08,z0],[u,py-.08,z1],[u,py+.89,z1],[u,py+.89,z0],white,'sign'+t)
        }
        b.box(px,py+.96,.91,.075,.07,1.84,steel)
      }
    }
    for(let j=0;j<=count;j++){
      const x=delta-w*.5+j*wide
      b.box(x,.04,-.055,.262,3.168,.49,cement,'concrete')
      if(j===count||j>0)b.box(x,.073,.14,.283,.43,.14,0x82796a,'brick')
    }
  }
  function front(b,house,corner=0) {
    b.wear=detail.wear=wearLevel(house)
    detail.face(b.x,b.z,fronts.findIndex(([x,z])=>x===b.fx&&z===b.fz))
    const {w,h,glass,wall,tex,special,floors}=house
    const edge=house.trim, period=glass?4.4:5.9, count=Math.max(1,Math.round(w/period))
    const panel=w/count
    if(special){
      const tint=special==='hotel'?0x6ad6ff:0xffb462
      for(let j=-1;j<=1;j++)spill.emit(b,w*j*.29,w*.345,tint)
      if(special!=='kazi'){customFront(b,house);return}
    }
    if(special==='kazi')kaziFront(b,w,h)
    else shops(b,w,corner)
    const rail=!glass&&random()<.74
    const balconyWidth=w*pick([.46,.59,.74,.91])
    const balconyX=(random()-.5)*(w-balconyWidth)*.95
    const faceSide=balconyX<0?1:-1
    const ornamental=(!glass&&random()<.42)
    const barColor=pick([cement,0x9d9e9b,0xabacac,0x5e5a56])
    const wallFeature=pick([wall,wall,cement,ivory])
    for(let i=0;i<floors;i++){
      const y=shopHeight+i*floorHeight
      for(let j=0;j<count;j++) {
        const p=-w*.5+panel*(j+.5)
        const base=(tex+j*7)%15
        const tile=glass?tex:(base+5*((i*i+j*3+i*(j+2))%3))%15
        b.panel(p,y,.005,panel,floorHeight,'facade'+tile,glass?white:wall,glass?1:.97,glass?1:.84)
      }
      if(glass) {
        const lip=(tex%3===2||special)?.411:.19
        b.box(0,y,.066,w,.114,lip,edge)
        if(special||tex===28&&i%3===0)b.box(0,y+.137,.08+lip/2,w,.038,.05,special?0xffcd81:0x72bfea,'lamp')
        continue
      }
      const balcony=rail&&(i>0||random()<.61)
      if(balcony) {
        const depth=.8+balconyWidth*.025
        b.box(balconyX,y,depth*.5,balconyWidth,.2,depth,edge,'concrete')
        b.panel(balconyX,y+.19,depth,balconyWidth,.94,'rail',barColor)
        b.box(balconyX,y+1.09,depth-.03,balconyWidth,.061,.064,0x544c43)
        for(const s of [-1,1]) {
          const x=balconyX+s*balconyWidth*.5
          const zA=s>0?depth:0,zB=s>0?0:depth
          b.quad([x,y+.18,zA],[x,y+.18,zB],[x,y+1.12,zB],[x,y+1.12,zA],barColor,'rail')
        }
        if((i+tex)%4===1)b.panel(balconyX+faceSide*balconyWidth*.24,y+.17,depth+.029,balconyWidth*.45,.83,'leaves')
        if(random()<.33) {
          const clothWidth=2.7+random()*.93
          b.panel(balconyX+(random()-.5)*(balconyWidth-clothWidth),y+.53,depth+.021,clothWidth,1.42,'cloth',pick([0xf5eeee,0xffdbb1,0xaecfda]))
        }
      } else if(i===0||ornamental) b.box(0,y,.1,w,.14,.28,edge,'concrete')
      if(random()<.47){
        const ax=faceSide*(w/2-.95),ay=y+.27+random()*.35
        b.box(ax,ay,.23,.91,.62,.4,cement)
        b.panel(ax,ay+.013,.438,.89,.59,'ac')
      }
      if(ornamental)b.box(0,y+floorHeight-.51,.21,w*.92,.1,.49,wallFeature,'concrete')
    }
    if(glass) {
      // Sun-control fins and recessed shadow strips break up curtain walls.
      const bronze=special||tex===30,fin=bronze?0xbe9d6b:0x92a4a8
      for(let i=0;i<=count;i++){
        const x=i*panel-w/2
        b.box(x,shopHeight,.093,.159,h-shopHeight+.57,.22,0x2b373a)
        b.box(x,shopHeight,.181,.092,h-shopHeight+.72,.32,fin)
        if(special)b.box(x,shopHeight,.352,.024,h-shopHeight+.81,.03,0xffaa4d,'lamp')
      }
      b.box(0,h+.15,.036,w,.73,.31,0x3b5156)
      b.box(0,h+.63,.203,w,.11,.31,fin)
    }else {
      const x=(w/2-.36)*faceSide
      b.box(x,3.98,.076,.103,h-3.88,.167,0x81796e)
      if(rail) {
        for(const s of [-1,1]) b.box(balconyX+s*(balconyWidth/2-.08),shopHeight,.86,.137,h-shopHeight,.139,wallFeature,'concrete')
      }
      b.box(0,h+.15,.05,w,.66,.21,wall,'concrete')
      b.box(0,h+.79,.05,w,.083,.27,edge)
    }
    b.box(0,h-.13,.32,w+.05,.2,.79,edge,'concrete')
  }

  for(let cx=-200;cx<=120;cx+=80) for(let cz=-200;cz<=120;cz+=80) {
    const b=new Block(tiles)
    detail=new Block(tiles)
    businessNames.clear()
    const visible=[true,true,cz>-200,cx>-200]
    const corners=[]
    for(let side=0;side<4;side++) {
      const [fx,fz]=fronts[side]
      const [special,w,n]=landmark(cx,cz,side)??[null,11]
      const x=cx+(fx+fz)*(29-w/2),z=cz+(fz-fx)*(29-w/2)
      const lot=design(x,z,w,w,special)
      if(n){lot.floors=n;lot.h=shopHeight+n*floorHeight}
      corners.push(lot)
      if(visible[side]||visible[(side+1)%4]) {
        b.face(x,z)
        body(b,lot)
      }
    }
    for(let side=0;side<4;side++) {
      if(!visible[side])continue
      const [fx,fz]=fronts[side]
      const left=corners[(side+3)%4],right=corners[side]
      for(const lot of [left,right]) {
        b.face(lot.x+lot.w*fx/2,lot.z+lot.w*fz/2,side)
        front(b,lot,lot===left?-1:1)
      }
      const length=58-left.w-right.w
      const n=Math.max(1,Math.round(length/(10+random()*3)))
      let base=-29+left.w
      for(let k=0;k<n;k++) {
        const end=k===n-1?29-right.w:-29+left.w+length*(k+1)/n+(random()-.5)*2.7
        const u=(end+base)/2, w=end-base, d=10+random()*4.5
        const x=cx+fx*29+u*fz,z=cz+fz*29-u*fx
        const lot=design(x,z,w,d,null)
        b.face(x-d*fx/2,z-d*fz/2,side)
        body(b,lot)
        b.face(x,z,side)
        front(b,lot)
        base=end
      }
    }
    b.wear=0
    if(cx===-200&&cz===-40)farmgateBridge(b)

    b.add(scene,material,'Block '+cx+' / '+cz)
    if(detail.pos.length) detailBatches.push([detail.add(scene,material,'Shop contents '+cx+' / '+cz,false),cx,cz])
  }
  const ends=new Block(tiles)
  streetEnds(ends)
  northBank(ends)
  ends.add(scene,material,'Market lane termini')
  const shopLights=spill.finish()
  // A second, simpler layer of buildings closes long road vistas and the riverbank.
  for(let side=0;side<4;side++) {
    const b=new Block(tiles)
    const [fx,fz]=fronts[side]
    for(let k=-19;k<20;k++) {
      const u=k*14,offset=(side===0?572:side===1?462:side===2?360:243)+random()*40
      if (-fx*u>155||(side%2===0&&fz*u>148)) continue
      b.face(fx*offset+fz*u,fz*offset-fx*u,(side+2)%4)
      const w=11+random()*15,h=9+random()**2*49
      const tint=pick([0x617177,0x8d8178,0x908777,0x85847c,0xa39d93])
      b.box(0,0,0,w,h,18,tint,'concrete')
      b.box(0,h,0,w*.72,3,12,tint)
      if(k%4===0) {
        b.box(0,h+3,0,w*.48,2.3,9,tint,'stripe')
        b.lathe(0,h+5.27,0,[[0,.235],[6,.1]],steel,'trim',6)
        b.box(0,h+11.22,0,.28,.32,.28,0xf53925,'lamp')
      }
      if(k%5===1) {
        b.box(-w*.47,0,9.17,.58,h+1,.62,0xd9c9af)
        b.box(-w*.47,h*.45,9.53,.26,h*.55,.19,0xffcf87,'lamp')
      }
      for(let j=0;j<h/3.4-1;j++) {
        b.panel(0,.5+j*3.4,9.03,w*.96,3.25,'facade'+(26+k*k%6),tint)
      }
    }
    b.add(scene,material,'Far skyline '+side,false)
  }
  return function updateArchitecture(dt,time,blackout,player) {
    if(player)for(const [mesh,x,z] of detailBatches)mesh.visible=(player.x-x)**2+(player.z-z)**2<114**2
    material.userData.lighting(blackout)
    shopLights(blackout)
  }
}
