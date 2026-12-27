// The painted things of the march: the cloth banner in front, four placards on
// sticks, the megaphone and the handbills. The top edge of the cloth runs
// through the four hands that hold it, wherever those are in this frame, so its
// corners stay in the hands on the bend, on a kerb and while everybody squeezes
// aside. What is too long then hangs in folds. Nothing here is stretched.
import * as T from 'three'

const {PI,min,max,sin,cos,hypot,sqrt,abs,floor}=Math
const face='"Noto Sans Bengali Variable","Noto Sans Bengali","DM Sans Variable",sans-serif'
// Metres of cloth: a hem beyond the outer hands, between the two hands of one
// person, and between the two people.
export const size={height:.84,hem:.07,hands:.68,middle:2.56}
size.width=2*(size.hem+size.hands)+size.middle
const grids={High:{hem:1,hands:4,middle:18,rows:6},Performance:{hem:1,hands:2,middle:10,rows:3}}
const gridOf=quality=>grids[quality==='Performance'?quality:'High']

// Three folds between the two people, flat at their hands. They are as deep as
// it takes for the cloth to keep its length, measured along the drawn points.
const ripple=k=>sin(k*6*PI)*min(1,8.8*k*(1-k))
function depth(span,sag,n){
  const dx=span/n*span/n
  const long=f=>{
    let l=0,p=0,y=0
    for(let i=1;i<=n;i++){const k=i/n,q=f*ripple(k),v=sag*4*k*(1-k);l+=sqrt(dx+(q-p)*(q-p)+(v-y)*(v-y));p=q;y=v}
    return l
  }
  if(long(0)>=size.middle)return 0
  let a=0,b=.4
  for(let i=0;i<7;i++){const f=(a+b)/2;if(long(f)<size.middle)a=f;else b=f}
  return a
}
// Where every point of the cloth is. `hands` are four points {x,y,z} from the
// marchers' right to their left, `out` takes x,y,z for each corner, row by row
// from the top. `forward` is {x,z}. `open` rolls it down from 0 to 1.
export function drape(hands,forward,out,{grid=grids.High,t=0,wind=0,open=1,from={x:0,y:0,z:0}}={}){
  const {hem,hands:own,middle,rows}=grid,columns=2*(hem+own)+middle
  const [a,b,c,d]=hands,span=hypot(c.x-b.x,c.y-b.y,c.z-b.z)||.01
  // Too much cloth between the two: a little of it sags, the rest is folds.
  const slack=max(0,size.middle-span),sag=min(.17,sqrt(3*span*min(slack,.05)/8)+slack*.06)
  const fold=depth(span,sag,middle)
  for(let i=0;i<=columns;i++){
    let p,q,k,s,mid=0
    if(i<=hem){p=a;q=b;k=-(1-i/hem)*size.hem/size.hands;s=size.hem*i/hem}
    else if(i<=hem+own){p=a;q=b;k=(i-hem)/own;s=size.hem+size.hands*k}
    else if(i<=hem+own+middle){p=b;q=c;k=(i-hem-own)/middle;s=size.hem+size.hands+size.middle*k;mid=1}
    else if(i<=hem+2*own+middle){p=c;q=d;k=(i-hem-own-middle)/own;s=size.hem+size.hands*(1+k)+size.middle}
    else{p=c;q=d;k=1+(i-hem-2*own-middle)/hem*size.hem/size.hands;s=size.width-size.hem*(1-(i-hem-2*own-middle)/hem)}
    let x=p.x+(q.x-p.x)*k,y=p.y+(q.y-p.y)*k+.035,z=p.z+(q.z-p.z)*k
    const l=hypot(q.x-p.x,q.z-p.z)||1
    let nx=(q.z-p.z)/l,nz=-(q.x-p.x)/l
    if(nx*forward.x+nz*forward.z<0){nx=-nx;nz=-nz}
    const bow=mid?4*k*(1-k):0,ply=mid?fold*ripple(k):0
    y-=sag*bow
    for(let j=0;j<=rows;j++){
      const h=j/rows,o=((columns+1)*j+i)*3
      // The lower edge swings ahead of the knees and never quite keeps still.
      const swing=.085*h**1.4+ply*(1-.25*h)+h*((.02+.05*wind)*sin(t*4.6-s*2.7+h)+(.012+.03*wind)*sin(t*7.9+s*4.3))
      out[o]=x+nx*swing-from.x;out[o+1]=y-size.height*open*h-from.y;out[o+2]=z+nz*swing-from.z
    }
  }
  return out
}

function fit(ctx,text,width,most,weight=800){
  let px=most
  for(;px>12;px-=2){ctx.font=weight+' '+px+'px '+face;if((ctx.measureText(text).width||0)<=width)break}
  return px
}
const blot=(i,k)=>{const n=sin(i*127.1+k*311.7)*43758.5453;return n-floor(n)}
// Brushed letters on cotton: slightly uneven, a little lighter at the end of
// a stroke, and no two letters on exactly the same line.
export function paintBanner(ctx,W,H,demand){
  const [ground,ink,second]=demand.cloth,[big,small]=demand.banner
  ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='center'
  ctx.fillStyle=ground;ctx.fillRect(0,0,W,H)
  for(let i=0;i<70;i++){
    ctx.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(30,20,10,.035)'
    ctx.fillRect(blot(i,1)*W,0,2+blot(i,2)*W*.02,H)
  }
  ctx.fillStyle='rgba(40,28,16,.16)';ctx.fillRect(0,0,W,H*.035);ctx.fillRect(0,H*.965,W,H*.035)
  const px=fit(ctx,big,W*.9,H*.46)
  ctx.fillStyle=ink;ctx.fillText(big,W*.5,H*.35+px*.36)
  ctx.globalAlpha=.16;ctx.fillText(big,W*.5+px*.012,H*.35+px*.375);ctx.globalAlpha=1
  ctx.fillStyle=second;ctx.fillRect(W*.3,H*.7,W*.4,H*.016)
  fit(ctx,small,W*.5,H*.19,700)
  ctx.fillText(small,W*.5,H*.885)
  ctx.restore()
}
// One sheet for everything in people's hands. The lowest strip holds plain
// colours: wood, white, grey, red and the cloth itself.
const cells={w:.5,h:.44},plain=['#8a6b47','#f2efe6','#3a3d40','#b3261e',null]
export function paintSheet(ctx,W,H,demand){
  ctx.save();ctx.textBaseline='alphabetic';ctx.textAlign='center'
  const papers=['#f6f1e2','#f2c94c','#f6f1e2','#e9dcc0'],inks=['#a3202a','#23211f','#1f3f66','#1f4a35']
  demand.cards.forEach((text,i)=>{
    const x=(i%2)*W*cells.w,y=floor(i/2)*H*cells.h,w=W*cells.w,h=H*cells.h
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
    ctx.fillStyle=papers[i];ctx.fillRect(x,y,w,h)
    ctx.strokeStyle='rgba(40,28,16,.25)';ctx.lineWidth=w*.012;ctx.strokeRect(x+w*.01,y+h*.012,w*.98,h*.976)
    // Two lines when it is long. A brush, not a printer.
    const words=text.split(' '),lines=[]
    if(words.length>2){
      let best=1,gap=Infinity
      for(let k=1;k<words.length;k++){
        const d=abs(words.slice(0,k).join(' ').length-words.slice(k).join(' ').length)
        if(d<gap){gap=d;best=k}
      }
      lines.push(words.slice(0,best).join(' '),words.slice(best).join(' '))
    }else lines.push(text)
    ctx.translate(x+w/2,y+h/2);ctx.rotate((blot(i,7)-.5)*.05);ctx.fillStyle=inks[i]
    const px=min(...lines.map(l=>fit(ctx,l,w*.86,h*(lines.length>1?.34:.42))))
    ctx.font='800 '+px+'px '+face
    lines.forEach((l,k)=>ctx.fillText(l,0,(k-(lines.length-1)/2)*px*1.28+px*.32))
    ctx.restore()
  })
  plain.forEach((c,i)=>{ctx.fillStyle=c||demand.cloth[0];ctx.fillRect(W*i/plain.length,H*cells.h*2,W/plain.length+1,H*(1-cells.h*2))})
  ctx.restore()
}

// A few boxes and quads with places on that sheet.
function shape(){
  const p=[],n=[],uv=[],index=[]
  const quad=(a,b,c,d,at)=>{                                   // counter-clockwise from outside
    const k=p.length/3,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
    const m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...m)||1
    for(const q of [a,b,c,d]){p.push(...q);n.push(m[0]/l,m[1]/l,m[2]/l)}
    uv.push(...at);index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const colour=i=>{const u=(i+.5)/plain.length,v=(1-cells.h*2)*.5;return [u,v,u,v,u,v,u,v]}
  return {quad,colour,
    box(x,y,z,w,h,d,i){
      const c=colour(i),[a,b]=[x-w/2,x+w/2],[e,f]=[y-h/2,y+h/2],[g,k]=[z-d/2,z+d/2]
      quad([a,e,k],[b,e,k],[b,f,k],[a,f,k],c);quad([b,e,g],[a,e,g],[a,f,g],[b,f,g],c)
      quad([b,e,k],[b,e,g],[b,f,g],[b,f,k],c);quad([a,e,g],[a,e,k],[a,f,k],[a,f,g],c)
      quad([a,f,k],[b,f,k],[b,f,g],[a,f,g],c);quad([a,e,g],[b,e,g],[b,e,k],[a,e,k],c)
    },
    // Along z from z0 to z1, wide or narrow at either end.
    cone(x,y,z0,r0,z1,r1,i,sides=10){
      const c=colour(i)
      for(let k=0;k<sides;k++){
        const a=k/sides*2*PI,b=(k+1)/sides*2*PI
        quad([x+r0*cos(a),y+r0*sin(a),z0],[x+r0*cos(b),y+r0*sin(b),z0],[x+r1*cos(b),y+r1*sin(b),z1],[x+r1*cos(a),y+r1*sin(a),z1],c)
      }
    },
    geometry(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
      return g
    }}
}
function placard(i){
  const s=shape(),w=.29,lo=.62,hi=1.04,x=i%2*cells.w,top=1-floor(i/2)*cells.h
  const at=[x,top,x,top-cells.h,x+cells.w,top-cells.h,x+cells.w,top]
  s.box(0,.32,0,.024,1.08,.018,0)
  // People see it from the front, where the marchers' left is on the right.
  s.quad([w,hi,-.014],[w,lo,-.014],[-w,lo,-.014],[-w,hi,-.014],at)
  s.quad([-w,hi,.014],[-w,lo,.014],[w,lo,.014],[w,hi,.014],at)
  return s.geometry()
}
function megaphone(){
  const s=shape()
  s.box(0,.03,.02,.03,.13,.04,2)
  s.cone(0,.1,.13,.028,.02,.04,2);s.cone(0,.1,.02,.045,-.24,.105,1);s.cone(0,.1,-.24,.105,-.262,.112,3)
  s.cone(0,.1,-.262,.112,-.1,.03,2)                             // looking into the bell
  return s.geometry()
}
function roll(){
  const s=shape()
  s.cone(0,-.02,.55,.052,-.75,.056,4,9);s.cone(0,-.02,-.75,.056,-.752,.004,4,9);s.cone(0,-.02,.552,.004,.55,.052,4,9)
  return s.geometry()
}
function handbills(){const s=shape();s.box(0,0,0,.15,.035,.21,1);return s.geometry()}

const board=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// The textures and the shapes, made once for a stay near the march.
export function createCloth(quality='High'){
  const low=quality==='Performance',grid=gridOf(quality),k=low?.5:1
  const big=board(2048*k,416*k),sheet=board(1024*k,800*k)
  const texture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;return t}
  const words=texture(big),small=texture(sheet)
  const material=new T.MeshStandardMaterial({map:small,roughness:.82,side:T.DoubleSide})
  const front=new T.MeshStandardMaterial({map:words,roughness:.9}),back=new T.MeshStandardMaterial({map:words,roughness:.95,color:0xb0a898,side:T.BackSide})
  const {hem,hands,middle,rows}=grid,columns=2*(hem+hands)+middle,n=(columns+1)*(rows+1)
  const geometry=new T.BufferGeometry(),position=new Float32Array(n*3),uv=new Float32Array(n*2),index=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const o=(columns+1)*j+i,s=i<=hem?size.hem*i/hem:i<=hem+hands?size.hem+size.hands*(i-hem)/hands:i<=hem+hands+middle?size.hem+size.hands+size.middle*(i-hem-hands)/middle:
      i<=hem+2*hands+middle?size.hem+size.hands+size.middle+size.hands*(i-hem-hands-middle)/hands:size.width
    uv[o*2]=s/size.width;uv[o*2+1]=1-j/rows
    if(i<columns&&j<rows)index.push(o,o+columns+1,o+1,o+1,o+columns+1,o+columns+2)
  }
  const attribute=new T.BufferAttribute(position,3);attribute.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',attribute);geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));geometry.setIndex(index)
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),2.7)
  const group=new T.Group();group.name='March banner';group.visible=false
  for(const m of [front,back]){const mesh=new T.Mesh(geometry,m);mesh.castShadow=!low&&m===front;mesh.receiveShadow=true;group.add(mesh)}
  front.shadowSide=T.DoubleSide
  const shapes={card0:placard(0),card1:placard(1),card2:placard(2),card3:placard(3),horn:megaphone(),roll:roll(),bills:handbills()}
  const hold=(name,bone,at,range)=>({geometry:shapes[name],material,bone,at,range})
  let shown=null
  return {
    group,geometry,grid,
    // For street-crowd.js. A wrist of the resting body is at .24, .8, -.06.
    holds:{...Object.fromEntries([0,1,2,3].map(i=>['card'+i,hold('card'+i,'rightHand',[.24,.77,-.08],150)])),
      horn:hold('horn','rightHand',[.24,.79,-.08],70),roll:hold('roll','rightHand',[.24,.76,-.06],70),bills:hold('bills','leftHand',[-.24,.75,-.09],40)},
    paint(id,demand){
      if(shown===id)return
      shown=id
      paintBanner(big.getContext('2d'),big.width,big.height,demand)
      paintSheet(sheet.getContext('2d'),sheet.width,sheet.height,demand)
      words.needsUpdate=small.needsUpdate=true
    },
    // Four hands in, a cloth out.
    hang(points,forward,options){
      const [,b,c]=points,from=group.position
      from.set((b.x+c.x)/2,(b.y+c.y)/2-size.height/2,(b.z+c.z)/2)
      drape(points,forward,position,{...options,grid,from})
      attribute.needsUpdate=true;geometry.computeVertexNormals()
      group.visible=true
    },
    hide(){group.visible=false},
    dispose(){
      group.removeFromParent();geometry.dispose();words.dispose();small.dispose()
      for(const m of [material,front,back])m.dispose()
      for(const s of Object.values(shapes))s.dispose()
    }
  }
}
