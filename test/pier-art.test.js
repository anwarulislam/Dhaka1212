import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {piers} from '../src/metro-corridor.js'
import {angleTo,artOf,atlas,facing,pages,paint,paste,raju,readable,sides,spots,tall} from '../src/pier-art-plan.js'
import {buildArt,pillarPage,wrap} from '../src/pier-art.js'

const pier=n=>piers[n-piers[0].number]
const walls=n=>artOf(pier(n))?.list.map(i=>i[0]).filter(name=>atlas.sheets.campus[name]?.[2]===512)||[]

test('every picture is on its sheet and every sheet is there in two sizes',()=>{
  for(const p of piers){
    const art=artOf(p);if(!art)continue
    for(const [name] of art.list)assert.ok(name==='pier-541'||atlas.sheets[art.book][name],p.number+' '+name)
  }
  for(const [book,parts] of Object.entries(atlas.sheets)){
    const list=Object.entries(parts)
    for(const [name,[x,y,w,h]] of list)assert.ok(x>=0&&y>=0&&x+w<=atlas.size&&y+h<=atlas.size,name)
    for(const [i,[a,[x,y,w,h]]] of list.entries())for(const [b,[X,Y,W,H]] of list.slice(i+1))
      assert.ok(x+w<=X||X+W<=x||y+h<=Y||Y+H<=y,book+': '+a+' lies on '+b)
    for(const end of ['','-small'])assert.ok(existsSync('public/dhaka/piers/'+book+end+'.webp'))
  }
  for(const end of ['','-small'])assert.ok(existsSync('public/dhaka/piers/pier-541'+end+'.webp'))
})

test('paint and paper stay between the street and the head of the pier',()=>{
  for(const p of piers)for(const [name,,w,y,h] of artOf(p)?.list||[]){
    assert.ok(y>=1&&y+h<=p.height-2.09,p.number+' '+name+' '+y+' '+h)
    assert.ok(w<=Math.PI*paint*1.02)
  }
})

test('the campus has many pictures and no pier repeats its neighbour',()=>{
  const seen=new Set()
  for(let n=518;n<=556;n++){
    const own=walls(n),next=walls(n+1);own.forEach(v=>seen.add(v))
    if(own.length>1&&own.join()===next.join())assert.fail('Piers '+n+' and '+(n+1)+' look the same')
  }
  assert.equal(seen.size,12)
  // Bare piers with nothing but notices belong to the street as well.
  assert.ok(Array.from({length:66},(_,i)=>518+i).filter(n=>!walls(n).length&&n!==541).length>12)
})

test('pillar 541 shows its one picture towards the Raju memorial, and nothing covers it',()=>{
  const p=pier(541),{list}=artOf(p),front=angleTo(p,...raju),[picture,...more]=list.filter(i=>i[0]==='pier-541')
  assert.equal(more.length,0);assert.equal(picture[1],front);assert.equal(picture[4],tall.height)
  for(const [name,angle,width,,,,radius] of list)if(radius===paste){
    const off=Math.abs(Math.atan2(Math.sin(angle-front),Math.cos(angle-front)))
    assert.ok(off-width/2/radius>1.4,name+' covers the picture')
  }
  assert.deepEqual(walls(542),[])
})

test('a picture lies flush on the shaft, faces outwards and reads from left to right',()=>{
  for(const n of [520,541,464])for(const item of artOf(pier(n)).list){
    const p=pier(n),out={position:[],normal:[],uv:[],index:[]},[,angle,width,y,height,tilt,radius]=item
    wrap(out,p,{x:p.x,z:p.z},item,[.2,.3,.6,.7])
    const at=i=>out.position.slice(i*3,i*3+3)
    for(let i=0;i<out.position.length/3;i++){
      const [x,Y,z]=at(i),r=Math.hypot(x,z)
      assert.ok(r<=radius+1e-6&&r>=radius*Math.cos(Math.PI/sides)-1e-6)
      assert.ok(Y>=y-width*Math.abs(tilt)-1e-6&&Y<=y+height+width*Math.abs(tilt)+1e-6)
    }
    for(let i=0;i<out.index.length;i+=3){
      const [a,b,c]=out.index.slice(i,i+3).map(at),u=b.map((v,k)=>v-a[k]),v=c.map((q,k)=>q-a[k])
      const nx=u[1]*v[2]-u[2]*v[1],nz=u[0]*v[1]-u[1]*v[0]
      assert.ok(nx*a[0]+nz*a[2]>0,'A face looks inwards')
    }
    // Seen from outside, the left edge of the picture is on the left hand.
    const last=out.position.length/3-2,right=[Math.sin(angle),-Math.cos(angle)],side=i=>at(i)[0]*right[0]+at(i)[2]*right[1]
    assert.ok(width>2*radius||side(0)<side(last));assert.ok(out.uv[0]<out.uv[last*2])
  }
})

test('two pictures of one pier look to opposite sides, each a little into its traffic',()=>{
  for(const p of piers.slice(500,560)){
    const a=facing(p,1),b=facing(p,-1)
    assert.ok(Math.abs(Math.cos(a)+Math.cos(b))<1e-9&&Math.abs(Math.sin(a)+Math.sin(b))<1e-9)
    // Traffic keeps left: beside the first face it runs along the track, so
    // drivers come from behind.
    assert.ok(Math.cos(a)*-p.dx+Math.sin(a)*-p.dz>.4)
  }
})

test('the readable pillars give dates and sources and name what is invented',()=>{
  assert.equal(readable.length,7)
  for(const {id,pier:p} of readable){
    const page=pages[id];assert.ok(p&&artOf(p),id)
    assert.ok(page.from.length&&page.ours[0]&&page.ours[1]&&page.facts.every(f=>/২০২[৪-৬]/.test(f[0])&&f[1]&&f[2]),id)
    const {extra}=pillarPage(id);assert.ok(!/undefined/.test(extra)&&extra.includes(page.from[0]))
  }
  assert.ok(pages.hate.facts.length===4&&pages.hate.from.length===4)
})

test('six piers with everything on them are a small mesh',()=>{
  const list=piers.slice(piers.indexOf(pier(538)),piers.indexOf(pier(538))+6),[many,one]=buildArt(list,{x:-400,z:3050})
  assert.ok(many.index.count/3<2600,String(many.index.count/3));assert.ok(one.index.count/3<=44)
  assert.ok(many.boundingSphere.radius<120)
})
