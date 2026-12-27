// The ground of the campus and its flat roofs: one material, one mesh per
// square. The pattern comes from world metres, so lanes, lawns and courts
// join without a seam and nothing repeats between two squares.
import * as T from 'three'
import {weather} from './landmark-surfaces.js'

const {abs,floor,hypot,max,min}=Math
// Order matters: the shader tells the kinds apart by number.
export const kinds=['earth','lawn','field','brick','concrete','lane','bed','leaves','stone','roof','tin','step','sand']
// Thin layers over each other, all below the kerb and below landmark floors.
export const layer={earth:-.044,yard:-.036,lawn:-.032,field:-.031,bed:-.03,verge:-.0275,apron:-.024,path:-.018,lane:-.018,edge:.03}

// Streets and older sites are also lit by the picture of the sky. All of this
// ground looks up, so for it that light is a single colour: the average of
// public/texture/sky.hdr above the horizon, weighted by height. Without it
// lawns and lanes lie in far deeper shade than the floors beside them.
const openSky=new T.Color(.661,.83,1.108),skylight={value:new T.Color()}
export const setSkylight=strength=>{skylight.value.copy(openSky).multiplyScalar(strength)}

let texture
// Four independent periodic noises in one mipmapped picture.
function noise(){
  if(texture)return texture
  const n=256,bytes=new Uint8Array(n*n*4)
  let seed=1921
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const add=(ch,size,amount)=>{
    const grid=Float32Array.from({length:size*size},random),k=size/n
    for(let y=0;y<n;y++){
      const v=y*k,j=floor(v),f=v-j,t=f*f*(3-2*f),a=j*size,b=(j+1)%size*size
      for(let x=0;x<n;x++){
        const u=x*k,i=floor(u),q=(i+1)%size,g=u-i,s=g*g*(3-2*g)
        const p=grid[a+i]+(grid[a+q]-grid[a+i])*s,r=grid[b+i]+(grid[b+q]-grid[b+i])*s
        bytes[4*(y*n+x)+ch]+=amount*(p+(r-p)*t)
      }
    }
  }
  add(0,8,120);add(0,16,75);add(0,32,55)
  add(1,24,130);add(1,64,120)
  add(2,128,150);add(2,256,100)
  add(3,5,150);add(3,11,100)
  texture=new T.DataTexture(bytes,n,n)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true;texture.anisotropy=4;texture.needsUpdate=true
  return texture
}

let material
export function groundMaterial(){
  if(material)return material
  material=new T.MeshLambertMaterial({vertexColors:true})
  material.name='Campus ground'
  material.onBeforeCompile=s=>{
    s.uniforms.uNoise={value:noise()};s.uniforms.uWeather=weather;s.uniforms.uSky=skylight
    s.vertexShader='attribute vec2 spot;varying vec3 vAt;varying vec2 vSpot;varying float vUp;\n'+
      s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=(modelMatrix*vec4(position,1.)).xyz;vSpot=spot;vUp=normal.y;')
    s.fragmentShader=`
      uniform sampler2D uNoise;uniform vec3 uWeather,uSky;varying vec3 vAt;varying vec2 vSpot;varying float vUp;
      float hash2(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      // One fallen leaf in every cell of 1/n metre: x is its shape, y its tone.
      vec2 litter(vec2 p,float n,float share){
        vec2 q=p*n,cell=floor(q);float h=hash2(cell),a=h*39.;
        vec2 o=fract(q)-.5-(vec2(hash2(cell+5.),hash2(cell+9.))-.5)*.55;
        o=vec2(o.x*cos(a)+o.y*sin(a),(o.y*cos(a)-o.x*sin(a))*2.3);
        float far=smoothstep(.03,.16,fwidth(p.x)+fwidth(p.y));
        float seen=step(1.-share,hash2(cell+2.));
        return vec2(mix(smoothstep(.3,.22,length(o))*seen,share*.16,far),h);
      }
      // Joints of a course bond: x says joint, y a value of its own per stone.
      vec2 bond(vec2 p,vec2 size,float shift,float gap){
        vec2 q=p/size;q.x+=shift*mod(floor(q.y),2.);
        vec2 e=min(fract(q),1.-fract(q))*size,fw=fwidth(p)*.8+.0004;
        vec2 l=smoothstep(vec2(gap),vec2(gap)+fw+.004,e);
        float fade=1.-smoothstep(.02,.14,max(fw.x,fw.y));
        return vec2((1.-min(l.x,l.y))*fade,hash2(floor(q)));
      }
      `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec2 p=vAt.xz;float kind=floor(vSpot.x+.5),edge=vSpot.y;
        vec4 wide=texture2D(uNoise,p*.0113),mid=texture2D(uNoise,p*.071+.37),fine=texture2D(uNoise,p*.53);
        vec4 grit=texture2D(uNoise,p*2.3+.11);
        float speck=(grit.b-.5)+(fine.b-.5);
        vec3 earth=mix(vec3(.235,.165,.105),vec3(.375,.285,.185),clamp(mid.r*.8+fine.g*.45-.12,0.,1.));
        earth*=1.+.34*speck;
        vec3 grass=mix(vec3(.085,.155,.035),vec3(.215,.265,.07),clamp(mid.g*.65+wide.r*.75-.2,0.,1.));
        grass=mix(grass,vec3(.3,.27,.115),.5*smoothstep(.56,.78,wide.a*.55+mid.r*.5));
        grass*=.82+.62*(fine.b-.5)+.95*(grit.b-.5)+.28;
        vec3 c=earth;float full=1.;
        // Kinds from 20 on are the frayed rim of a lawn or field. It goes over
        // into the bare ground, so no map line is seen as a cut in the grass.
        if(kind>19.5){
          kind-=20.;full=smoothstep(.2,.8,edge+(1.5*(fine.r-.5)+1.3*(mid.g-.5)+.5*(grit.b-.5))*4.*edge*(1.-edge));edge=9.;
        }
        vec3 bareGround=earth;
        if(kind<.5||full<1.){
          // Bare ground between the buildings: trodden, with weeds along it.
          float weeds=smoothstep(.45,.63,wide.r*.55+mid.g*.42+.16*(fine.r-.5));
          bareGround=mix(earth,grass*vec3(1.06,.94,.86),weeds*.86);
          vec2 fallen=litter(p,6.5,.22*smoothstep(.35,.7,mid.a));
          bareGround=mix(bareGround,mix(vec3(.24,.12,.045),vec3(.36,.27,.08),fallen.y),fallen.x*.85);
        }
        if(kind<.5){
          c=bareGround;
        }else if(kind<1.5){
          float bare=smoothstep(.67,.8,mid.r*.62+wide.g*.5);
          c=mix(grass,earth,bare*.75);
        }else if(kind<2.5){
          // A playing field, worn where the wickets and the goals stand.
          float worn=smoothstep(.5,.72,wide.r*.62+mid.a*.42);
          c=mix(grass*vec3(1.1,1.02,1.),earth*1.12,worn*.82);
        }else if(kind<3.5){
          vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071;
          vec2 b=bond(q,vec2(.25,.125),.5,.006);
          c=mix(vec3(.33,.112,.062),vec3(.43,.19,.115),b.y)*(.82+.36*mid.g+.3*speck);
          c=mix(c,vec3(.17,.145,.115),b.x*.8);
          float moss=smoothstep(.6,.85,mid.a*.6+wide.g*.5);
          c=mix(c,vec3(.16,.19,.085),moss*.35);
          c=mix(c,earth,smoothstep(.26,.02,edge+.22*(fine.r-.5)+.12*(mid.g-.5))*.75);
        }else if(kind<4.5){
          vec2 b=bond(p,vec2(1.5),0.,.008);
          c=mix(vec3(.36,.345,.31),vec3(.47,.455,.415),b.y*.5+.5*mid.g)*(.88+.3*speck);
          c*=1.-.45*b.x;c*=1.-.32*smoothstep(.55,.85,wide.a*.5+mid.r*.5);
        }else if(kind<5.5){
          // Campus lanes: old bitumen, patched, with dust swept to the sides.
          c=mix(vec3(.165,.158,.148),vec3(.275,.262,.242),clamp(mid.g*.7+wide.r*.4-.1,0.,1.))*(.92+.6*speck);
          vec2 patchy=floor(p*vec2(.21,.33));
          c*=1.-.24*step(.86,hash2(patchy))*smoothstep(.3,.5,mid.r);
          float dust=smoothstep(1.05,.05,edge+.5*(mid.g-.5)+.3*(fine.r-.5));
          c=mix(c,earth*1.06,dust*.72);
        }else if(kind<6.5){
          c=mix(vec3(.12,.075,.045),vec3(.2,.13,.08),mid.g)*(1.+.5*speck);
          vec2 plant=floor(p*2.6);float h=hash2(plant);
          vec2 o=fract(p*2.6)-.5+(vec2(h,hash2(plant+7.))-.5)*.5;
          float green=smoothstep(.42,.24,length(o)+.25*(fine.b-.5));
          c=mix(c,mix(vec3(.08,.17,.04),vec3(.2,.29,.08),h),green*.92);
          float bloom=smoothstep(.11,.05,length(o+.08*(h-.5)))*step(.42,h);
          c=mix(c,h>.78?vec3(.72,.09,.06):h>.6?vec3(.86,.44,.05):vec3(.82,.66,.62),bloom*(1.-smoothstep(.05,.2,fwidth(p.x))));
        }else if(kind<7.5){
          c=mix(earth*.72,grass*.6,smoothstep(.4,.7,mid.r));
          vec2 fallen=litter(p,7.,.62),under=litter(p+3.7,5.3,.55);
          c=mix(c,mix(vec3(.17,.09,.035),vec3(.29,.2,.065),under.y),under.x*.8);
          c=mix(c,mix(vec3(.22,.12,.045),vec3(.35,.25,.08),fallen.y),fallen.x*.85);
        }else if(kind<8.5){
          vec2 b=bond(p,vec2(.9,.45),.5,.006);
          c=mix(vec3(.4,.375,.33),vec3(.53,.5,.45),b.y)*(.86+.25*mid.g+.3*speck);c*=1.-.4*b.x;
        }else if(kind<9.5){
          // Flat roofs: lime terracing, black with old rain where it stands.
          c=mix(vec3(.27,.255,.225),vec3(.42,.4,.36),mid.g)*(.9+.32*speck);
          c*=1.-.52*smoothstep(.42,.75,wide.g*.45+mid.a*.55);
          vec2 b=bond(p,vec2(3.4),0.,.02);c*=1.-.22*b.x;
        }else if(kind<10.5){
          // Corrugated sheets with rust running down from their nails.
          float rib=.5+.5*sin((p.x+p.y)*41.);float keep=1.-smoothstep(.02,.09,fwidth(p.x+p.y));
          c=mix(vec3(.3,.32,.33),vec3(.47,.49,.49),mix(.5,rib,keep));
          c=mix(c,vec3(.29,.115,.05),smoothstep(.45,.72,mid.r*.6+fine.g*.4)*.75);
        }else if(kind<11.5){
          vec2 b=bond(vec2(p.x+p.y,vAt.y),vec2(.25,.075),.5,.006);
          c=mix(vec3(.34,.13,.08),vec3(.44,.21,.13),b.y)*(.8+.4*mid.g);c=mix(c,vec3(.2,.17,.14),b.x*.7);
          c=mix(c,vec3(.12,.15,.07),smoothstep(-.15,-.85,vAt.y)*.7);
        }else{
          c=mix(vec3(.43,.35,.23),vec3(.55,.46,.31),mid.g)*(1.+.4*speck);
        }
        c=mix(bareGround,c,full);
        float wet=uWeather.y*step(.3,vUp);
        float low=smoothstep(.47,.67,wide.g*.5+mid.r*.52);
        c*=1.-wet*(.3+.22*low);
        diffuseColor.rgb*=c*.78;
      }`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uSky;')
  }
  return material
}

// Collects triangles for one square.
export function createGround(){
  const position=[],normal=[],spot=[],tint=[],index=[],shade=new T.Color()
  let red=1,green=1,blue=1
  const vertex=(x,y,z,k,e=9,nx=0,ny=1,nz=0)=>{
    position.push(x,y,z);normal.push(nx,ny,nz);spot.push(k,e);tint.push(red,green,blue)
    return position.length/3-1
  }
  const of=name=>max(0,kinds.indexOf(name))
  const paint=hex=>{if(hex===undefined)red=green=blue=1;else{shade.set(hex);red=shade.r;green=shade.g;blue=shade.b}}
  return {
    get size(){return index.length/3},
    polygon(rings,y,kind,hex,edge=9){
      const [outer,...holes]=Array.isArray(rings[0][0])?rings:[rings],k=of(kind)
      const flat=ps=>ps.map(([x,z])=>new T.Vector2(x,z))
      const contour=flat(outer),cutouts=holes.map(flat)
      paint(hex)
      const start=position.length/3
      for(const ps of [outer,...holes])for(const [x,z] of ps)vertex(x,y,z,k,edge)
      const all=[outer,...holes].flat()
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,cutouts)){
        const [p,q,r]=[all[a],all[b],all[c]],up=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
        if(up<0)index.push(start+a,start+b,start+c);else index.push(start+a,start+c,start+b)
      }
    },
    // The rim of a lawn, half outside its outline and half inside. Parts for
    // which `skip` says yes stay as they are.
    verge(ring,y,kind,skip,w=.95){
      const k=20+of(kind),n=ring.length
      let turn=0;for(let i=0,j=n-1;i<n;j=i++)turn+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1]
      const side=i=>{const a=ring[i%n],b=ring[(i+1)%n],l=(hypot(b[0]-a[0],b[1]-a[1])||1)*(turn>0?1:-1);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
      const open=i=>skip?.(ring[i%n],ring[(i+1)%n])
      const at=(p,u,v,o)=>{const s=o*w/max(.5,1+u[0]*v[0]+u[1]*v[1]);return [p[0]+(u[0]+v[0])*s,p[1]+(u[1]+v[1])*s]}
      paint()
      for(let i=0;i<n;i++){
        if(open(i))continue
        const a=ring[i],b=ring[(i+1)%n],u=side(i),before=open(i+n-1)?u:side(i+n-1),after=open(i+1)?u:side(i+1)
        const four=[at(a,before,u,1),at(b,u,after,1),at(b,u,after,-1),at(a,before,u,-1)],start=position.length/3
        four.forEach(([x,z],j)=>vertex(x,y,z,k,j<2?0:1))
        for(const [p,q,r] of [[0,1,2],[0,2,3]]){
          const up=(four[q][0]-four[p][0])*(four[r][1]-four[p][1])-(four[q][1]-four[p][1])*(four[r][0]-four[p][0])
          if(up<0)index.push(start+p,start+q,start+r);else index.push(start+p,start+r,start+q)
        }
      }
    },
    // Grass that runs out over open ground, on the outer side of a line that
    // follows the lawn slab of an older landmark site.
    fringe(ps,y,kind,w=1.9){
      const k=20+of(kind),n=ps.length,side=i=>{const a=ps[i],b=ps[i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
      paint()
      let last
      for(let i=0;i<n;i++){
        const u=side(max(0,i-1)),v=side(min(n-2,i)),m=1/max(.5,1+u[0]*v[0]+u[1]*v[1]),nx=(u[0]+v[0])*m,nz=(u[1]+v[1])*m
        const row=[vertex(ps[i][0]-nx*.12,y,ps[i][1]-nz*.12,k,1),vertex(ps[i][0]+nx*w,y,ps[i][1]+nz*w,k,0)]
        if(last)index.push(last[0],row[0],last[1],last[1],row[0],row[1])
        last=row
      }
    },
    // A lane or path. The second number of `spot` is the distance to its edge.
    strip(ps,w,y,kind,hex){
      const k=of(kind),h=w/2,n=ps.length
      paint(hex)
      let last
      for(let i=0;i<n;i++){
        const a=ps[max(0,i-1)],b=ps[min(n-1,i+1)],p=ps[i]
        let ux=b[0]-a[0],uz=b[1]-a[1],l=hypot(ux,uz)||1;ux/=l;uz/=l
        // Keep the full width round a bend.
        let m=1
        if(i&&i<n-1){
          const vx=p[0]-a[0],vz=p[1]-a[1],d=hypot(vx,vz)||1
          m=min(1.9,1/max(.35,abs((vx*ux+vz*uz)/d)))
        }
        const row=[-1,0,1].map(s=>vertex(p[0]-uz*s*h*m,y,p[1]+ux*s*h*m,k,s?0:h))
        if(last)for(const j of [0,1])index.push(last[j],last[j+1],row[j],row[j],last[j+1],row[j+1])
        last=row
      }
    },
    disc(x,z,r,y,kind,hex,n=10){
      const k=of(kind);paint(hex)
      const c=vertex(x,y,z,k,r)
      for(let i=0;i<n;i++)vertex(x+Math.cos(i/n*Math.PI*2)*r,y,z+Math.sin(i/n*Math.PI*2)*r,k,0)
      for(let i=0;i<n;i++)index.push(c,c+1+(i+1)%n,c+1+i)
    },
    // Any flat face, three or four points, for roofs, steps and banks.
    face(points,kind,hex){
      const [a,b,c]=points,k=of(kind)
      let nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
      const l=hypot(nx,ny,nz)||1,flip=ny<0
      if(flip){nx=-nx;ny=-ny;nz=-nz}
      paint(hex)
      const start=position.length/3
      for(const [x,y,z] of points)vertex(x,y,z,k,9,nx/l,ny/l,nz/l)
      for(let i=1;i<points.length-1;i++)flip?index.push(start,start+i+1,start+i):index.push(start,start+i,start+i+1)
    },
    // An upright strip between two points of a line, facing `n`.
    upright(a,b,low,high,[nx,nz],kind,hex){
      const k=of(kind);paint(hex)
      const start=position.length/3
      for(const [q,y] of [[a,low],[b,low],[b,high],[a,high]])vertex(q[0],y,q[2],k,9,nx,0,nz)
      const front=(b[0]-a[0])*nz-(b[2]-a[2])*nx>0
      if(front)index.push(start,start+1,start+2,start,start+2,start+3);else index.push(start,start+2,start+1,start,start+3,start+2)
    },
    mesh(sphere){
      if(!index.length)return null
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
      g.setAttribute('spot',new T.Float32BufferAttribute(spot,2));g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
      g.setIndex(index);g.boundingSphere=sphere.clone()
      const mesh=new T.Mesh(g,groundMaterial())
      mesh.receiveShadow=true;mesh.name='Campus ground'
      return mesh
    }
  }
}
