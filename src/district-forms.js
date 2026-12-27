// Houses that belong to one part of the city: the narrow fronts of the old
// lanes, the restaurant blocks of Banani, the towers of Gulshan Avenue, the
// markets and walled flats of Uttara. Built like the families in
// city-facade-forms.js: a body that is seen from any distance, and close
// detail. Which zone gets which house is decided in district-kits.js.
import {hash} from './city-build-plots.js'
import {bay,step,clear,white,iron,concrete,blend,ledge,post,crate,slice,balcony,railing,cage,bow,bowFloor,columns,equal,skin,foliage,condenser,hipped,clay,rooftopGarden} from './city-facade-parts.js'

const brickTint=0xfff0e4,limestone=0xe0d0b0
const timber=[0x5b4030,0x2f6a4c,0x35628c,0x7c302c],tin=[0xa9a79d,0x9a7357,0x7f988c,0xb7b9b4]
const pick=(a,k,i,n)=>hash(a.seed%8191+k*17,i*23+k)%n
// After dark some rooms behind the glass have a lamp on, and here and there a
// whole office floor is still at work.
const pane=(a,k,i)=>pick(a,k,i+11,3)===0?'room':'glazing'+pick(a,k,i,4)
const late=(a,k,tex,i=0)=>pick(a,k,3,5)===0||pick(a,k,i+23,8)===0?'desks':tex
// Loose panels have to clear the shop signs just like ledges and posts do.
const low=y=>Math.max(y,clear)
const hood=(b,x,y,w,out,col)=>ledge(b,x,y,w,.1,out,col,'trim',false,false)
const band=(b,x,y,w,h,out,col,tex='trim')=>ledge(b,x,y,w,h,out,col,tex,out>.3,false)
function tinHood(b,x,y,w,out,col,drop=.34){
  const l=x-w/2,r=x+w/2
  b.quad([l,y-drop,out],[r,y-drop,out],[r,y,.02],[l,y,.02],col,'sheet')
  b.quad([l,y-.02,.02],[r,y-.02,.02],[r,y-drop-.02,out],[l,y-drop-.02,out],col,'sheet',.5)
}

// Roofs of narrow houses. The flanks of a parapet only show where the next
// house is lower, so they are drawn on the open side alone.
function roofline(b,a,{front=.78,tint=a.look.wall,cap=white,screen,plain}={}){
  if(a.look.roof===6)return hipped(b,a)
  const {w,h,d,look,seed,open=[true,true]}=a,r=w/2,t=h+front
  if(front){
    b.panel(0,h-(screen?0:.1),.1,w,front+(screen?0:.1),screen||skin(a),tint)
    b.quad([r,h,-.06],[-r,h,-.06],[-r,t,-.06],[r,t,-.06],tint,'render',.72)
    b.quad([-r,t,.15],[r,t,.15],[r,t,-.09],[-r,t,-.09],cap,'trim')
    b.panel(0,t-.08,.15,w,.08,'trim',cap)
  }
  const edge=front?.72:.3
  for(const s of [-1,1])if(open[(s+1)/2]){
    const x=s*r,A=s===1?.1:-d,B=s===1?-d:.1
    b.quad([x,h,A],[x,h,B],[x,h+edge,B],[x,h+edge,A],0xe2ded3,'render',.94)
    b.quad([x-s*.1,h,B],[x-s*.1,h,A],[x-s*.1,h+edge,A],[x-s*.1,h+edge,B],0xe2ded3,'render',.7)
  }
  if(plain||d<5)return
  // Tanks, a stair head, a tin room, a pigeon loft or the bars of one more
  // storey. Every house gets one or two.
  const k=look.roof,s=look.turn,u=s*Math.max(0,r-1.25),z=-d*(.34+(seed>>>5)%5*.06)
  if(k===7)rooftopGarden(b,a,front)
  if(k===0||k===5){
    // The walk-ups of Nikunja 2 have two black tanks side by side.
    const pair=a.zone==='nikunja-2'&&w>4.2?1:0
    crate(b,u-s*pair*.65,h,z,1.35+pair*1.3,.7,1.35,0x8d877c,'concrete')
    for(let i=0;i<=pair;i++)b.lathe(u-s*i*1.3,h+.7,z,[[0,.6],[1.12,.6],[1.36,.012]],pair?0x24282b:[0x24282b,0x2f6699,0xe4e2d8][seed%3],'tank',6)
  }
  if(k===1||k===5||k===7){
    const sw=Math.min(2.2,w*.5),x=-s*(r-sw/2-.05)
    crate(b,x,h,-d*.62,sw,2.4,2.5,0xe2ded3,'render')
    b.panel(x,h+.04,-d*.62+1.262,.8,1.95,'shopDoor',0x8b9a97)
    if(k!==5){
      crate(b,x,h+2.4,-d*.62,1.1,.2,1.1,0x8d877c,'concrete')
      b.lathe(x,h+2.6,-d*.62,[[0,.5],[.95,.5],[1.15,.012]],[0x2f6699,0x24282b,0xe4e2d8][seed%3],'tank',6)
    }
  }
  if(k===2){
    const f=-d*.36,q=-d+.3,c=tin[seed%4]
    b.quad([-r+.1,h+1.95,f],[r-.1,h+1.95,f],[r-.1,h+2.5,q],[-r+.1,h+2.5,q],c,'sheet')
    b.quad([r-.1,h+1.93,f],[-r+.1,h+1.93,f],[-r+.1,h+2.48,q],[r-.1,h+2.48,q],c,'sheet',.5)
    b.panel(0,h,f-.3,w-.5,1.96,'infill',brickTint,.9)
  }
  if(k===3)for(const x of [-r+.2,r-.2])for(const v of [-.2,-d+.4])crate(b,x,h,v,.28,.75,.28,concrete,'concrete')
  if(k===4){
    // Pigeons are kept on the roofs of the old town in wire lofts on stilts.
    crate(b,u,h+.7,z,1.5,1.15,1,0xd8c9a4,'cage1','sheet')
    b.box(u,h+.62,z,1.6,.08,1.1,timber[seed%4])
  }
}
function crown(b,a,kind,col=limestone){
  const {w,h,look:f}=a
  band(b,0,h-.26,w,.2,.36,col)
  ledge(b,0,h-.06,w,.16,.54,col,'trim',true)
  if(kind===0){
    crate(b,0,h+.1,.06,w*.9,.56,.22,f.wall,'render')
    crate(b,0,h+.66,.06,w*.54,.46,.22,col)
    crate(b,0,h+1.12,.06,w*.22,.3,.2,f.accent)
  }else if(kind===1){
    b.panel(0,h+.1,.2,w,.8,'arcade',0xe5d8bf)
    b.quad([w/2,h+.1,.1],[-w/2,h+.1,.1],[-w/2,h+.9,.1],[w/2,h+.9,.1],col,'trim',.75)
    crate(b,0,h+.9,.16,w,.12,.26,col)
  }else{
    crate(b,0,h+.1,.1,w,.42,.22,f.wall,'render')
    const n=Math.max(3,Math.round(w/1.15))
    for(let i=0;i<n;i++)crate(b,((i+.5)/n-.5)*w,h+.52,.1,.5,.42,.2,col)
  }
}
// Boards stacked up a front. The caller letters the lowest ones by name.
const trades=['sign0','sign8','front11','sign12','sign14','sign9','sign32','sign20','front9','sign24','sign17','sign37','front12','sign21','sign4','sign31','front13','sign30']
const shopsigns=['sign3','sign26','sign13','sign10','sign35','sign25','sign36','sign14','sign38','sign20','sign6','sign12','sign19','sign32','sign30','sign4']
const plates=[0x8c2f27,0x1d5a52,0x2c3a4d,0xc78a2c,0x4a2c44,0x24303a,0xb5502e,0x3f6b45]

function outsideStair(b,x,w,floors,col,out){
  // One flight up to the right and one back in every storey.
  const l=x-w/2,r=x+w/2
  for(let k=0;k<floors;k++){
    const y=Math.max(clear+.14,bay+k*step),mid=bay+(k+.5)*step,top=bay+(k+1)*step
    for(const [p,q,z] of [[y,mid,out],[top,mid,out-.55]]){
      b.quad([l,p-.13,z],[r,q-.13,z],[r,q+.12,z],[l,p+.12,z],col,'trim')
      b.quad([l,p-.13,z-.5],[r,q-.13,z-.5],[r,q-.13,z],[l,p-.13,z],col,'trim',.5)
      if(z===out)b.quad([l,p+.12,z],[r,q+.12,z],[r,q+1.02,z],[l,p+1.02,z],0xb9b6ab,'rail')
    }
  }
  for(const u of [l,r])b.box(u,bay,out-.04,.08,floors*step,.08,col)
}

export const houses={
  // Shankhari Bazar: an iron and timber gallery on the first floor, shutters
  // behind it, a plain storey or two above.
  lattice:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=w>3.7?2:1,wood=timber[f.variant],metal=tin[seed%4],out=.94,tall=floors>2&&seed%5<2?2:1
      const cut=seed>>>2,plain=f.fresh>.4
      for(let k=0;k<floors;k++){
        const y=bay+k*step,open=k<tall
        for(const c of equal(w,n))b.panel(c.x,y,.003,c.w,step,open||!plain?'louvre'+(cut+(c.i&k))%3:pick(a,k,c.i,3)?'slider1':'vent',f.wall,open?.84:.98,.92)
        if(!open){
          for(const c of equal(w,n))hood(b,c.x,y+2.84,c.w*.74,.42,limestone)
          band(b,0,y-.1,w,.17,.18,limestone)
          continue
        }
        ledge(b,0,y-.05,w-.04,.17,out,wood,'trim',true)
        for(const c of equal(w-.14,2))b.panel(c.x,y+.12,out-.03,c.w,.88,'castIron',blend(wood,0xffffff,.42))
        for(const s of [-1,1]){
          const x=s*(w/2-.05),A=s<0?0:out,B=s<0?out:0
          b.quad([x,y+.12,A],[x,y+.12,B],[x,y+1,B],[x,y+1,A],blend(wood,0xffffff,.42),'castIron',.88);slice(b,'castIron',0,.45)
        }
        b.panel(0,y+1,out,w-.06,.09,'trim',wood)
        for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.2),y+.1,.1,step-.52,out,wood,'trim',out-.1)
        b.panel(0,y+step-.8,out-.02,w-.1,.38,'arcade',blend(wood,limestone,.55))
        tinHood(b,0,y+step-.06,w+.08,out+.4,metal,.4)
      }
      crown(b,a,f.variant%3)
      roofline(b,a,{front:0})
    },
    near(b,a,rnd){
      const {w,look:f,floors}=a
      if(rnd()<.7)b.panel((rnd()-.5)*w*.3,bay+.5,.99,Math.min(1.9,w*.45),1,rnd()<.65?'cloth':'leaves')
      if(floors>2&&rnd()<.5)condenser(b,f.turn*(w/2-.7),bay+(floors-1)*step+.1)
      b.box(f.turn*(w/2-.12),bay+.1,.2,.09,floors*step-.2,.09,0x6b6a63)
    }
  },
  // Colonial stucco with fanlights, thin pilasters and a proud crown.
  stucco:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,red=f.variant===1,kind='heritage'+(red?1:(seed>>>3)%2*2),col=red?0xf2c4b2:limestone
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        b.panel(0,y,.003,w,step,kind,red?0xffeedd:f.wall,.99,.9)
        if(w<3.6)slice(b,kind,0,.5)
        band(b,0,y-.12,w,.2,k?.26:.5,limestone)
        if(k)b.panel(0,y+.1,.1,w,.07,'trim',red?0x9c4a36:f.accent)
      }
      for(const s of [-1,1])post(b,s*(w/2-.16),bay,.32,h-bay,.24,col,'trim')
      const k=floors>2&&f.turn>0?1:0
      railing(b,0,bay+k*step,w*.76,.78,limestone,'castIron',f.accent,.9)
      crown(b,a,(f.variant+2)%3)
      roofline(b,a,{front:0})
    },
    near(b,a,rnd){
      const {w,h,floors,look:f}=a
      for(let k=0;k<floors;k++)if(rnd()<.4)railing(b,0,bay+k*step+.2,Math.min(1.7,w*.45),.4,limestone,'castIron',iron,.8)
      if(rnd()<.5)foliage(b,-f.turn*w*.28,h-.2,.5,1.4,1)
      b.box(f.turn*(w/2-.42),bay+.1,.28,.1,h-bay-.3,.1,0x8a7f6d)
    }
  },
  // An old two-storey house with newer, bare storeys put on top of it.
  later:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,old=Math.min(2,floors-1),kind=seed%3?'louvre'+seed%3:'heritage'+(seed>>>4)%2*2,n=w>3.7?2:1
      for(let k=0;k<old;k++){
        const y=bay+k*step
        if(kind[0]==='h')b.panel(0,y,.003,w,step,kind,f.wall,.96,.88)
        else for(const c of equal(w,n))b.panel(c.x,y,.003,c.w,step,kind,f.wall,.96,.88)
        band(b,0,y-.12,w,.2,.26,limestone)
      }
      railing(b,0,bay,w-.1,.82,limestone,'castIron',f.accent,.9)
      const from=bay+old*step,out=.34
      ledge(b,0,from-.24,w,.24,.56,limestone,'trim',true)
      // The new part leans out over the old cornice.
      for(let k=old;k<floors;k++){
        const y=bay+k*step,open=(k+seed)%2===0&&k<floors-1
        for(const c of equal(w,n))b.panel(c.x,y,open?.003:out,c.w,step,open?'veranda'+pick(a,k,c.i,2):f.variant===2?'rough':'infill',f.variant===2?0xe9e4d8:brickTint,open?.86:.98,.92)
        band(b,0,y-.16,w,.24,out+.14,concrete,'render')
        if(open)balcony(b,0,y,w-.1,out+.3,f.variant%2?0xb9634c:concrete,concrete,f.variant%2?'coursing':'render')
      }
      for(const s of [-1,1]){
        const x=s*w/2,A=s<0?0:out,B=s<0?out:0
        b.quad([x,from,A],[x,from,B],[x,h,B],[x,h,A],0xdcd6ca,'render',.85)
        post(b,s*(w/2-.13),from,.26,h-from,out+.1,concrete,'render',out)
      }
      band(b,0,h-.18,w,.26,out+.16,concrete,'render')
      for(const s of [-1,1])crate(b,s*(w/2-.16),h+.06,.1,.28,.7,.28,concrete,'concrete')
      roofline(b,{...a,look:{...f,roof:f.roof===3?0:f.roof}},{front:0})
    },
    near(b,a,rnd){
      const {w,h,floors,seed}=a,old=Math.min(2,floors-1)
      for(const s of [-1,1])for(const t of [-1,1])b.box(s*(w/2-.16)+t*.09,h+.7,.1,.03,.7+rnd()*.5,.03,0x6d4734)
      for(let k=old;k<floors-1;k++)if((k+seed)%2===0)cage(b,0,bay+k*step+1,w-.2,step-1.2,.56,0x9a968a,'cage'+(seed>>>4&1),false)
      if(rnd()<.6)b.panel((rnd()-.5)*w*.3,bay+.4,.88,Math.min(2,w*.5),1.05,'cloth')
      condenser(b,-w/2+.75,bay+(floors-1)*step+.2,.34)
    }
  },
  // Sixties infill: a balcony over the whole width of every floor, painted
  // parapets in bottle green or blue, and a grille up to the next slab.
  caged:{
    body(b,a){
      const {look:f,w,h,floors}=a,out=.86,strong=blend(f.accent,f.wall,.24),tex=skin(a)
      for(let k=0;k<floors;k++){
        const y=bay+k*step,col=f.variant===3&&k%2?f.wall:strong
        if(w>4.4)for(const c of equal(w,2))b.panel(c.x,y,.003,c.w,step,'veranda'+(k+c.i+f.variant)%2,f.wall,.84,.84)
        else b.panel(0,y,.003,w,step,'veranda'+(k+f.variant)%2,f.wall,.84,.84)
        b.panel(0,low(y-.14),out,w,y+.94-low(y-.14),f.variant===1?'arcade':tex,f.variant===1?blend(strong,0xffffff,.5):col)
        b.quad([-w/2,low(y-.14),0],[w/2,low(y-.14),0],[w/2,low(y-.14),out],[-w/2,low(y-.14),out],f.wall,'render',.5)
        b.panel(0,y+.94,out+.03,w,.08,'trim',f.variant===1?strong:white)
      }
      for(const s of [-1,1])post(b,s*(w/2-.07),bay-.02,.14,h-bay+.1,out+.02,f.wall,tex)
      ledge(b,0,h-.12,w,.2,out+.14,f.wall,tex,true)
      roofline(b,a,{front:f.variant===2?.8:.62,screen:f.variant===2&&'arcade'})
    },
    near(b,a,rnd){
      const {look:f,w,floors,seed}=a,tint=blend(f.accent,0xffffff,.34)
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(k===0||rnd()<.8)for(const c of equal(w-.28,w>4.4?2:1))b.panel(c.x,y+1.02,.82,c.w,step-1.18,'cage'+(seed>>>4&1),tint)
        else b.panel(0,y+.6,.9,w*.66,1.15,'cloth')
        if(rnd()<.3)foliage(b,(rnd()-.5)*w*.5,y+.42,.93,1.3,.8)
      }
    }
  },
  // Rendered in grey cement and never painted, with one stair window column.
  plain:{
    body(b,a){
      const {look:f,w,h,floors}=a,s=f.turn,shaft=w>4.2?1.15:.8,run=w-shaft,x0=-s*shaft/2,grey=f.fresh>.45?f.wall:0xd9d5cb
      for(let k=0;k<floors;k++){
        const y=bay+k*step,n=run>4.3?2:1
        for(const c of equal(run,n)){
          b.panel(x0+c.x,y,.003,c.w,step,pick(a,k,c.i,3)?'rough':'slider1',grey,.98,.94)
          hood(b,x0+c.x,y+2.3,Math.min(1.9,c.w*.62),.46,concrete)
        }
        if(f.variant===1&&k)railing(b,x0,y+.05,run*.8,.72,concrete,'rail',0x8e8b80,.9)
      }
      const x=s*(w-shaft)/2
      post(b,x,bay,shaft,h-bay+(f.variant>1?2.2:.7),.22,f.variant===2?blend(f.accent,f.wall,.42):grey,'render')
      for(let k=0;k<floors;k++)b.panel(x,bay+k*step+1.2,.235,shaft*.6,1.2,'jali',grey)
      band(b,x0,h-.14,run,.2,.4,concrete,'render')
      // Pierced parapets in Nikunja 2, as on the photograph of 2019.
      roofline(b,a,{front:.7,tint:grey,cap:concrete,screen:a.zone==='nikunja-2'&&f.variant%2&&'arcade'})
    },
    near(b,a,rnd){
      const {w,h,floors,look:f}=a
      for(let j=0;j<2;j++)b.box(-f.turn*(w/2-.16-j*.17),bay+.05,.1,.09,h-bay,.1,j?0x8f8b80:0xb8b3a6)
      for(let k=0;k<floors;k++)if(rnd()<.36)condenser(b,-f.turn*(w/2-.95),bay+k*step+.14)
      if(rnd()<.6)b.panel(0,bay+step*Math.floor(rnd()*floors)+.5,.5,Math.min(2,w*.5),1,'cloth')
    }
  },
  // Brick between a concrete frame. Nobody has plastered it, inside or out.
  bare:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=w>4?2:1,deep=f.variant%2===0,red=f.variant===3?0xe9d3c0:brickTint
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(w,n)){
          const loft=deep&&c.i===(f.turn>0?0:n-1)
          b.panel(c.x,y,.003,c.w,step,loft?'veranda'+pick(a,k,c.i,2):pick(a,k,c.i,4)?'surround'+(pick(a,k,c.i,3)?1:0):'infill',loft?0xd9cdbd:red,loft?.86:.98,.92)
          if(loft)balcony(b,c.x,y,c.w-.1,.78,red,concrete,'coursing',.9)
          else hood(b,c.x,y+2.42,c.w*.68,.42,concrete)
        }
        band(b,0,y-.2,w,.28,.12,concrete,'render')
      }
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.26),bay,.26,h-bay,.14,concrete,'render')
      band(b,0,h-.14,w,.24,.5,concrete,'render')
      roofline(b,a,{front:f.roof===3?0:.74,tint:0xc9886f,cap:concrete})
    },
    near(b,a,rnd){
      const {w,h,floors,look:f}=a,n=w>4?2:1,deep=f.variant%2===0,c=equal(w,n)[f.turn>0?0:n-1]
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        if(deep&&rnd()<.75)cage(b,c.x,y+.98,c.w-.16,step-1.22,.74,0xa39f93,'cage1',true)
        if(rnd()<.3)b.panel(-c.x*.8,y+.5,.5,Math.min(1.7,w*.4),1,'cloth')
      }
      if(f.roof===3)for(const s of [-1,1])for(const t of [-1,1])b.box(s*(w/2-.2)+t*.09,h+.75,-.2+t*.08,.03,.9,.03,0x6d4734)
      b.box(-f.turn*(w/2-.3),bay+.1,.2,.1,h-bay-.2,.1,0x8f8b80)
    }
  },

  // Banani: glass floors one above the other, each let to somebody else, with
  // a board across every spandrel and a steel stair on the outside.
  cafes:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,s=f.turn,side=w>7.2?1.9:1.2,run=w-side,x0=-s*side/2,stair=w>7.2&&f.variant<2
      for(let k=0;k<floors;k++){
        const y=bay+k*step,deck=k>0&&pick(a,k,1,5)===0,kind=pick(a,k,3,4)
        for(const c of equal(run,run>6.4?2:1))b.panel(x0+c.x,y,.003,c.w,step,kind===3?'ribbon1':pane(a,k,c.i),0xf4f0e4,.98,.95)
        if(deck){
          ledge(b,x0,y-.12,run-.1,.2,1.2,f.wall,'trim',true)
          b.panel(x0,y+.08,1.18,run-.14,.95,'glassRail',0xc8e0df)
        }else band(b,x0,y-.14,run,.24,.3,f.wall)
        b.panel(s*(w-side)/2,y,.003,side,step,stair?'vent':k%2?'fins':'jali',f.wall,.92)
      }
      for(const u of [x0-run/2+.13,x0+run/2-.13])post(b,u,bay,.26,h-bay+.7,.34,f.wall)
      if(stair)outsideStair(b,s*(w-side)/2,side-.2,floors,f.variant?0x2f3437:0x9a4a30,1.15)
      band(b,x0,h-.14,run,.86,.42,f.wall)
      roofline(b,a,{front:.7,tint:f.wall})
    },
    boards(a){
      const {look:f,w,floors,seed}=a,s=f.turn,side=w>7.2?1.9:1.2,run=w-side,x0=-s*side/2,list=[]
      for(let k=0;k<floors;k++){
        const deck=k>0&&pick(a,k,1,5)===0
        if(k>1&&pick(a,k,6,6)===0)continue
        const bw=Math.min(run-.3,k<2?5.2:3.2+pick(a,k,7,4)*.7),bh=Math.min(1.16,bw/4.15)
        list.push({x:x0+(pick(a,k,8,3)-1)*(run-.3-bw)/2,y:bay+k*step+(deck?1.86:step-bh-.18),z:.46,w:bw,h:bh,sign:trades[(seed+k*5)%trades.length],plate:plates[(seed>>>3)+k*3&7]})
      }
      return list
    },
    near(b,a,rnd){
      const {look:f,w,floors}=a,s=f.turn,side=w>7.2?1.9:1.2,run=w-side,x0=-s*side/2
      for(let k=1;k<floors;k++){
        if(pick(a,k,1,5)===0)foliage(b,x0+(rnd()-.5)*run*.3,bay+k*step+.3,1.24,run*.5,.8,0xcfe0a4)
        else if(rnd()<.4)condenser(b,x0+s*(run/2-.8),bay+k*step+.1,.3)
      }
    }
  },
  // Banani: stone cheeks and one strip of glass from the shop to the roof,
  // with upright signs down one edge.
  strip:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,s=f.turn,run=w*.46,x0=-s*w*.12,tex=['emerald','bronze','facade27','facade31'][f.variant]
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        b.panel(x0,y,.003,run,step,late(a,k,tex),0xf4f4ee)
        b.panel(x0,low(y-.09),.06,run,.18,'trim',blend(f.accent,0x2f3335,.5))
      }
      const l=x0-run/2,r=x0+run/2,left=l+w/2,right=w/2-r
      post(b,-w/2+left/2,bay-.04,left,h-bay+1.4,.62,f.wall,skin(a))
      post(b,w/2-right/2,bay-.04,right,h-bay+.5,.42,blend(f.wall,f.accent,.5),skin(a))
      const wide=s>0?right:left,u=s>0?w/2-right/2:-w/2+left/2,out=s>0?.42:.62
      for(let k=0;k<floors;k++)b.panel(u,bay+k*step+.7,out+.012,Math.min(1.6,wide*.6),1.7,'slider0',s>0?blend(f.wall,f.accent,.5):f.wall)
      band(b,x0,h-.3,run,1.1,.5,f.accent)
      roofline(b,a,{front:.5})
    },
    boards(a){
      const {look:f,w,floors,seed}=a,s=f.turn,run=w*.46,x0=-s*w*.12,list=[]
      for(let k=0;k<Math.min(3,floors);k++){
        const bw=Math.min(run+.5,4.6),bh=bw/4.15
        list.push({x:x0,y:bay+k*step+.16,z:.66,w:bw,h:bh,sign:trades[(seed+k*7)%trades.length],plate:plates[(seed>>>4)+k*5&7]})
      }
      return list
    },
    near(b,a,rnd){
      const {look:f,w,h,floors,seed}=a,s=f.turn,x=-s*(w/2-.2),out=s>0?.62:.42
      for(let k=0;k<Math.min(3,floors>>1);k++){
        const y=bay+.5+k*3.6,p=x,z=out+.78
        b.box(p,y,z,.16,2.9,1.06,iron)
        for(const t of [-1,1]){const u=p+t*.088;b.quad([u,y+.04,z+t*.5],[u,y+.04,z-t*.5],[u,y+2.86,z-t*.5],[u,y+2.86,z+t*.5],0xffffff,'hanging'+(seed+k*3)%8)}
      }
      for(let k=1;k<floors;k++)if(rnd()<.34)condenser(b,s*(w/2-.7),bay+k*step+.06,s>0?.42:.62)
    }
  },
  // Banani: open concrete decks used as terraces, still a frame at the top.
  decks:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,done=f.variant===3?floors-1:floors,n=Math.max(2,Math.round(w/3.4)),out=1.05
      for(let k=0;k<floors;k++){
        const y=bay+k*step,open=k>=done
        for(const c of equal(w,n)){
          if(open)b.panel(c.x,y,-2.6,c.w,step,'infill',brickTint,.6)
          else b.panel(c.x,y,.003,c.w,step,(k+c.i+seed)%4===0?'bronze':pane(a,k,c.i),0xefeae0,.94,.9)
        }
        ledge(b,0,y-.16,w,.24,out,k%2?concrete:f.wall,'render',true)
        b.panel(0,y+.1,out-.05,w-.1,k%3===1?.62:.95,k%3===1?'battens':'glassRail',k%3===1?0xd9b48c:0xbfd9d7)
        if(k%3===1)foliage(b,0,y+.42,out+.02,w*.8,.72,0xc3d89a)
      }
      for(let j=0;j<=n;j+=n)post(b,(j/n-.5)*(w-.34),bay,.34,h-bay,.5,f.accent)
      ledge(b,0,h-.16,w,.26,1.2,concrete,'render',true)
      if(done<floors)for(let j=0;j<=n;j++)crate(b,(j/n-.5)*(w-.34),h+.1,-.2,.32,.7,.32,concrete,'concrete')
      roofline(b,a,{front:done<floors?0:.6,tint:concrete})
    },
    boards(a){
      const {w,floors,seed}=a,list=[]
      for(let k=0;k<Math.min(4,floors);k++){
        const bw=Math.min(w*.5,3.6),bh=bw/4.15
        list.push({x:(k+seed)%2?-w*.2:w*.2,y:bay+k*step+1.9,z:.96,w:bw,h:bh,sign:trades[(seed+k*11)%trades.length],plate:plates[(seed>>>2)+k*3&7]})
      }
      return list
    },
    near(b,a,rnd){
      const {w,floors}=a
      for(let k=0;k<floors;k++){
        if(rnd()<.6)foliage(b,(rnd()-.5)*w*.6,bay+k*step+.35,1.1,1.8,.8,0xd5e2ae)
        b.panel(0,bay+k*step+step-.3,.99,w*.86,.045,'lamp',0xffcf8a)
      }
    }
  },

  // Gulshan Avenue: a rounded glass tower ringed by white bands, with a crown
  // of raking struts.
  drum:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,out=Math.min(1.55,w*.13),tex=['facade31','facade27','facade28','emerald'][f.variant],ring=w-.5
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        bow(b,0,y,ring,step,out,0xf4f8f8,late(a,k,tex))
        bow(b,0,y-.13,ring+.2,k%4===0?.42:.2,out+(k%4===0?.2:.11),white)
      }
      for(const s of [-1,1])post(b,s*(w/2-.13),bay,.26,h-bay+.6,.2,f.wall)
      const top=h+2.3
      bow(b,0,h-.1,ring+.24,.5,out+.2,white);bow(b,0,top,ring+.4,.34,out+.3,white)
      bowFloor(b,0,h+.02,ring,out,0xa49e90,true)
      for(let i=0;i<7;i++){
        const at=t=>[(t-.5)*ring,(1-Math.abs(2*t-1)**2.6)**.5*(out+.2)],[x,z]=at((i+.5)/7),[u,v]=at(Math.min(.98,(i+(i%2?.1:.9))/7))
        b.quad([x-.07,h+.4,z],[x+.07,h+.4,z],[u+.07,top,v+.06],[u-.07,top,v+.06],white,'trim')
      }
      crate(b,0,h,-a.d*.5,w*.5,2.1,a.d*.46,0xa6acaa,'stripe','concrete')
    },
    near(b,a){
      const {w,h,floors}=a,out=Math.min(1.55,w*.13)
      for(let k=2;k<floors;k+=3)bow(b,0,bay+k*step+.1,w-.44,.05,out+.14,0x9fd2dc,'lamp')
    }
  },
  // Tall blades of stone and bronze over a dark glass field, no two of them
  // equally high.
  finned:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,tex=['bronze','facade30','facade26','emerald'][f.variant],s=f.turn,core=Math.min(3,w*.2),run=w-core,x0=-s*core/2
      const n=Math.max(2,Math.round(run/3.2)),blades=Math.max(5,Math.round(run/1.5)),bronze=blend(f.accent,0x9b7048,.45)
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(run,n))b.panel(x0+c.x,y,.003,c.w,step,late(a,k,tex,c.i),0xf6f4ee)
        b.panel(x0,low(y-.1),.05,run,.2,'trim',blend(f.accent,0x3a4144,.6))
      }
      for(let j=0;j<blades;j++){
        const tall=(hash(seed%4099+j*7,j*13)%9)*.42,warm=j%3===1
        post(b,x0+((j+.5)/blades-.5)*(run-.3),bay-.05,warm?.34:.2,h-bay+.4+tall,warm?.86:.6,warm?f.wall:bronze,warm?'trim':'battens')
      }
      post(b,s*(w-core)/2,bay-.05,core,h-bay+3,.95,f.wall,'stripe')
      ledge(b,x0,h-.1,run,.5,.4,f.wall,'trim',true)
      crate(b,x0,h,-a.d*.5,run*.7,2.5,a.d*.5,0xa6acaa,'stripe','concrete')
    },
    near(b,a){
      const {w,h,look:f}=a,s=f.turn,core=Math.min(3,w*.2)
      b.panel(s*(w-core)/2,h-1.2,.97,core*.5,2.6,'lamp',0xffe2ad)
    }
  },
  // Slabs that slide left and right every other floor, planted at the edge.
  skygarden:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(2,Math.round(w/3.3)),width=w-1.9
      for(let k=0;k<floors;k++){
        const y=bay+k*step,x=((k>>1)%2?1:-1)*f.turn*.95
        for(const c of equal(w-.6,n))b.panel(c.x,y,.003,c.w,step,pane(a,k,c.i),0xeef0ea,.94,.9)
        ledge(b,x,y-.16,width,k%2?.3:.72,1.3,k%4===0?f.wall:white,'trim',true)
        if(k%2===0)foliage(b,x+f.turn*width*.12,y-.4,1.35,width*.62,1.05,0xc3d89a)
        else b.panel(x,y+.14,1.26,width-.1,.92,'glassRail',0xb8d2d2)
      }
      post(b,-f.turn*(w/2-.55),bay-.1,1.1,h-bay+2,.9,f.accent,'battens')
      post(b,f.turn*(w/2-.2),bay-.1,.4,h-bay+.6,.7,f.wall)
      ledge(b,0,h-.16,w,.5,1.36,white,'trim',true)
      foliage(b,f.turn*w*.1,h+.05,1.38,w*.6,1,0xb7cf95)
      crate(b,0,h,-a.d*.5,w*.5,2.4,a.d*.4,0xa6acaa,'stripe','concrete')
    },
    near(b,a,rnd){
      const {w,floors,look:f}=a
      for(let k=0;k<floors;k+=2)if(rnd()<.8)foliage(b,((k>>1)%2?1:-1)*f.turn*.95-f.turn*w*.22,bay+k*step-.3,1.37,w*.24,1,0xe4e6a8)
    }
  },
  // The broad base of an avenue tower, with a hedge round its roof.
  podium:{
    body(b,a){
      const {look:f,w,floors,h,seed}=a,n=Math.max(2,Math.round(w/4.2)),dark=blend(f.accent,0x2c3134,.6)
      for(let k=0;k<floors;k++)for(const c of equal(w,n))b.panel(c.x,bay+k*step,.003,c.w,step,pane(a,k,c.i),0xf0eee4)
      ledge(b,0,bay-.05,w,.42,.62,f.wall,'trim',true)
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.62),bay+.3,.62,h-bay-.2,.5,f.wall)
      ledge(b,0,h-.36,w,1.2,.7,f.wall,'trim',true)
      b.panel(0,h-.2,.715,w*.94,.1,'trim',dark)
      foliage(b,0,h+.5,.6,w*.94,.9,0x9fbf72)
      foliage(b,w*.02,h+.62,.2,w*.9,.9,0xb7cf95)
    },
    near(b,a){
      const {w,h}=a
      b.panel(0,h-.44,.72,w*.94,.05,'lamp',0xffdca0)
      for(const s of [-1,1])for(let j=0;j<3;j++)foliage(b,s*w*(.12+j*.13),h+.72,.45,1.5,1.1,0xd0dca0)
    }
  },

  // Uttara high street: galleries of little shops, and a line of boards on
  // the parapet of every floor.
  market:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(2,Math.round(w/3.7)),deep=1.5
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(w,n)){
          const shop=[0,4,11,3,10,13,2,19][pick(a,k,c.i,8)]
          b.panel(c.x,y,-deep,c.w,step-.2,'shop'+shop,0xf2e6d2,.92,.8);slice(b,'shop'+shop,c.i%2?.5:0,c.i%2?1:.5)
        }
        b.quad([-w/2,y+step-.16,-deep],[w/2,y+step-.16,-deep],[w/2,y+step-.16,0],[-w/2,y+step-.16,0],f.wall,'plaster',.45)
        b.quad([-w/2,y+.04,0],[w/2,y+.04,0],[w/2,y+.04,-deep],[-w/2,y+.04,-deep],0xa79c8c,'plaster',.8)
        ledge(b,0,y-.16,w,1.12,.34,f.wall,skin(a),true)
      }
      for(const s of [-1,1]){
        const x=s*w/2,A=s<0?-deep:0,B=s<0?0:-deep
        b.quad([x,bay,s<0?B:A],[x,bay,s<0?A:B],[x,h,s<0?A:B],[x,h,s<0?B:A],f.wall,'render',.72)
      }
      for(let j=0;j<=n;j+=n>3?2:1)post(b,(j/n-.5)*(w-.42),bay,.42,h-bay,.2,f.wall,skin(a),-.3)
      ledge(b,0,h-.16,w,1.1,.4,f.accent,skin(a),true)
      // A hoarding on steel legs above the parapet.
      if(w>9&&f.variant!==3){
        const bw=Math.min(8.4,w*.62),bh=bw*.46,x=f.turn*(w-bw)*.3
        for(const s of [-1,0,1])b.box(x+s*bw*.4,h+.4,-.5,.12,1.1+bh,.12,iron)
        crate(b,x,h+1.4,-.36,bw,bh,.16,iron)
        b.panel(x,h+1.46,-.27,bw-.16,bh-.12,['clinic','poster0','film','poster1'][f.variant+(seed&1)],0xf6efe0,1,1,7)
      }
      roofline(b,a,{front:0})
    },
    boards(a){
      const {w,floors,seed}=a,n=Math.max(2,Math.round(w/3.7)),list=[]
      for(let k=0;k<floors;k++)for(const c of equal(w,n)){
        if(pick(a,k,c.i+4,7)===0)continue
        const bw=c.w-.2,bh=Math.min(.94,bw/4.15)
        list.push({x:c.x,y:bay+k*step-.1,z:.37,w:bw,h:bh,sign:shopsigns[(seed+k*7+c.i*3)%shopsigns.length],plate:plates[(seed>>>2)+k*3+c.i&7]})
      }
      return list
    },
    near(b,a,rnd){
      const {w,floors}=a,n=Math.max(2,Math.round(w/3.7))
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        b.box(0,y+1.12,.3,w-.1,.05,.05,0xb9b6ab)
        for(const c of equal(w,n)){
          if(rnd()<.5)b.box(c.x,y+step-.3,-.7,c.w*.5,.05,.1,0xfff0c8,'lamp')
          if(rnd()<.2)condenser(b,c.x,y+step-1,.05)
        }
      }
    }
  },
  // Uttara high street: a shopping complex with tall show windows below and
  // tilted bands of blue glass above.
  complex:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,n=Math.max(2,Math.round(w/4)),show=Math.min(2,floors-1),grey=blend(f.wall,0x9a9d9b,.5)
      for(let k=0;k<show;k++)for(const c of equal(w,n)){
        b.panel(c.x,bay+k*step,.003,c.w,step,pane(a,k,c.i),0xf4f0e6,1,.98)
        if(pick(a,k,c.i,3))b.panel(c.x,bay+k*step+.5,.05,c.w*.68,2.1,['paste0-3-240','paste2-3-240','paste4-3-240','paste5-3-240'][pick(a,k,c.i+3,4)],0xe9e4da,1,1,7)
      }
      for(let j=0;j<=n;j++)post(b,(j/n-.5)*(w-.8),bay-.03,.8,show*step+.1,.5,grey,skin(a))
      band(b,0,bay+step-.24,w,.5,.42,grey)
      ledge(b,0,bay+show*step-.2,w,.6,.95,f.accent,'trim',true)
      for(let k=show;k<floors;k++){
        const y=bay+k*step,z=.62
        b.quad([-w/2,y+.72,z-.5],[w/2,y+.72,z-.5],[w/2,y+step,z],[-w/2,y+step,z],0xf2f8fa,'facade'+(27+f.variant%2))
        b.quad([w/2,y+.72,z-.5],[-w/2,y+.72,z-.5],[-w/2,y,z],[w/2,y,z],f.wall,'trim',1.02)
        b.quad([-w/2,y+.72,z-.5],[-w/2,y,z],[-w/2,y,0],[-w/2,y+.72,0],f.wall,'trim',.8)
        b.quad([w/2,y,z],[w/2,y+.72,z-.5],[w/2,y+.72,0],[w/2,y,0],f.wall,'trim',.8)
      }
      ledge(b,0,h-.05,w,1.3,.7,f.wall,'trim',true)
      if(w>9)post(b,f.turn*(w/2-.9),bay+show*step,1.8,h-bay-show*step+2.6,.8,grey,'stripe')
      roofline(b,a,{front:0})
    },
    boards(a){
      const {w,floors,seed,look:f}=a,list=[],n=Math.max(2,Math.round(w/4))
      for(const c of equal(w,n))if(pick(a,0,c.i+2,4)){
        const run=c.w-.9,sign=shopsigns[(seed+c.i*5)%shopsigns.length]
        list.push({x:c.x,y:bay+step-.22,z:.55,w:Math.min(3.1,run),h:Math.min(.74,run/4.15),sign,plate:plates[(seed>>>1)+c.i*3&7]})
      }
      const bw=Math.min(7,w*.5)
      list.push({x:-f.turn*w*.08,y:a.h+.06,z:.74,w:bw,h:Math.min(1.12,bw/4.15),sign:shopsigns[(seed>>>3)%shopsigns.length],plate:0x24303a})
      return list
    },
    near(b,a,rnd){
      const {w,floors}=a
      b.panel(0,bay+Math.min(2,floors-1)*step-.24,.93,w*.96,.05,'lamp',0xffdca0)
      if(rnd()<.6)condenser(b,-w*.36,bay+step*1.3,.5)
    }
  },

  // The block of flats a housing company puts on five katha in Uttara: two
  // flats to a floor, a stair between them, tiled parapets under grilles.
  estate:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,mid=Math.min(2,w*.2),run=(w-mid)/2,tile=['coursing','arcade','coursing','stripe'][f.variant],tint=f.variant%2?blend(f.accent,0xffffff,.55):brickTint
      const out=.92,vw=run*.56,ww=run-vw,turn=f.variant>1
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const s of [-1,1]){
          const vx=s*(mid/2+(turn?ww+vw/2:vw/2)),wx=s*(mid/2+(turn?ww/2:vw+ww/2))
          b.panel(vx,y,.003,vw,step,'veranda'+pick(a,k,s+1,2),f.wall,.86,.86)
          b.panel(wx,y,.003,ww,step,pick(a,k,s+4,3)?'slider0':'slider2',f.wall,.99,.95)
          hood(b,wx,y+2.32,ww*.8,.46,white)
          // The parapet carries the tiles, its underside stays white.
          b.panel(vx,y-.06,out,vw-.08,1,tile,tint);if(tile==='coursing')slice(b,tile,0,.9)
          b.quad([vx-vw/2+.04,y-.06,0],[vx+vw/2-.04,y-.06,0],[vx+vw/2-.04,y-.06,out],[vx-vw/2+.04,y-.06,out],white,'trim',.55)
          for(const t of [-1,1]){
            const x=vx+t*(vw/2-.04),A=t<0?0:out,B=t<0?out:0
            b.quad([x,y-.06,A],[x,y-.06,B],[x,y+.94,B],[x,y+.94,A],f.wall,'trim',.8)
          }
          b.panel(vx,y+.94,out+.03,vw-.04,.08,'trim',white)
        }
        b.panel(0,y+.3,.32,mid*.62,step-.6,f.variant===3?'emerald':'jali',f.variant===3?0xeaf4f3:0xf3ead8)
      }
      post(b,0,bay,mid,h-bay+2.5,.3,f.accent,skin(a))
      for(const s of [-1,1])post(b,s*(w/2-.13),bay,.26,h-bay+.7,.34,white)
      band(b,0,h-.12,w,.2,.5,white)
      roofline(b,a,{front:.82})
    },
    near(b,a,rnd){
      const {look:f,w,floors,seed}=a,mid=Math.min(2,w*.2),run=(w-mid)/2,vw=run*.56,ww=run-vw,turn=f.variant>1
      for(let k=0;k<floors;k++)for(const s of [-1,1]){
        const y=bay+k*step,vx=s*(mid/2+(turn?ww+vw/2:vw/2)),wx=s*(mid/2+(turn?ww/2:vw+ww/2))
        if(k<2||rnd()<.75)cage(b,vx,y+1.02,vw-.12,step-1.2,.88,k%2?0xf4f1e8:0xdedacd,'cage'+(seed>>>4&1),true)
        else b.panel(vx,y+.62,.98,vw*.7,1.15,'cloth')
        if(rnd()<.4)foliage(b,vx,y+.5,.97,vw*.6,.72)
        if(rnd()<.26)condenser(b,wx,y+.12)
      }
    }
  },
  // A house of two or three storeys from the first years of the model towns:
  // porch on columns, gable and balustrade, all in one pale colour.
  villa:{
    body(b,a){
      const {look:f,w,h,floors,seed}=a,s=f.turn,pw=Math.min(4.4,w*.42),px=-s*(w/2-pw/2-.3),n=Math.max(2,Math.round(w/2.9)),pale=blend(f.wall,0xffffff,.5),out=1.5
      for(let k=0;k<floors;k++){
        const y=bay+k*step
        for(const c of equal(w,n))b.panel(c.x,y,.003,c.w,step,Math.abs(c.x-px)<pw/2?'veranda'+(k&1):pick(a,k,c.i,2)?'slider2':'slider0',pale,.99,.95)
        band(b,0,y-.12,w,.22,.24,white)
        for(const c of equal(w,n))if(Math.abs(c.x-px)>=pw/2)band(b,c.x,y+2.36,c.w*.62,.16,.26,white)
      }
      // The porch holds a terrace, two columns and a gable.
      ledge(b,px,bay-.05,pw,.34,out,white,'trim',true)
      b.panel(px,bay+.29,out-.06,pw-.1,.8,'arcade',0xf6f0e2)
      for(const t of [-1,1])post(b,px+t*(pw/2-.18),bay+.28,.3,h-bay-.3,out-.04,white,'trim',out-.34)
      ledge(b,px,h-.24,pw+.24,.32,out+.06,white,'trim',true)
      // Under a tiled roof the gable runs back until the slope swallows it.
      const l=px-pw/2-.1,r=px+pw/2+.1,t=h+.08,rise=pw*.27,z=out,tiles=f.roof===6,into=tiles?-2.4:-1,tint=tiles?clay(seed):0xa85b45
      b.quad([l,t,z],[r,t,z],[px,t+rise,z],[px,t+rise,z],pale,'trim')
      b.quad([l-.1,t,z+.1],[px,t+rise+.14,z+.1],[px,t+rise+.14,into],[l-.1,t,into],tint,'sheet')
      b.quad([px,t+rise+.14,z+.1],[r+.1,t,z+.1],[r+.1,t,into],[px,t+rise+.14,into],tint,'sheet',.92)
      // The edge of the tiles, all that a walker sees of them.
      b.quad([l-.1,t-.1,z+.1],[px,t+rise+.04,z+.1],[px,t+rise+.18,z+.1],[l-.1,t+.04,z+.1],tint,'trim')
      b.quad([px,t+rise+.04,z+.1],[r+.1,t-.1,z+.1],[r+.1,t+.04,z+.1],[px,t+rise+.18,z+.1],tint,'trim')
      ledge(b,0,h-.14,w,.24,.42,white,'trim',true)
      roofline(b,a,{front:.8,tint:0xf6f0e2,screen:'arcade'})
    },
    near(b,a,rnd){
      const {look:f,w,h}=a,s=f.turn
      if(f.roof!==6)foliage(b,s*w*.22,h-.1,.5,w*.4,1.2,0xe7b7cf)
      if(rnd()<.7)foliage(b,-s*w*.25,bay+.3,1.5,2.2,1,0xd2dca0)
      condenser(b,s*(w/2-.8),bay+.3)
    }
  }
}
