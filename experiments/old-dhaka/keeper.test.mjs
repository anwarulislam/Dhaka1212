// node --test experiments/old-dhaka/keeper.test.mjs
// Read the packaged controller inputs directly. Do not import the exporter,
// the game, the production viseme estimator or the Three.js skinning code.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

const input=name=>new URL('Unreal/Content/CompareData/'+name,import.meta.url)
const read=name=>readFileSync(input(name))
const files=['keeper.bin','hello.pcm','cup.pcm','walk.bin','start.txt','route.json']
if(!files.some(name=>existsSync(input(name)))){
  test('Haji Tea House fixture',{skip:'No prepared assets in this checkout'},()=>{})
}else{
  // DHA1. Positions are local metres, +Y up. Each matrix has 3 affine rows.
  const rig=read('keeper.bin')
  const u=i=>rig.readUInt32LE(i),f=i=>rig.readFloatLE(i)
  // Derive offsets from the known fixture, never counts from a malformed file.
  const header=[0x31414844,47614,205122,41,30,120,89,82]
  const [,vertices,indices,bones,fps,idle,hello,cup]=header
  const triangles=32+vertices*60,poses=triangles+4*indices,stride=48*bones
  const matrix=(frame,joint)=>poses+stride*frame+48*joint
  const xyz=(buffer,i)=>[0,4,8].map(k=>buffer.readFloatLE(i+k))
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
  const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
  const transform=(frame,joint,point,dir=false)=>{
    const p=matrix(frame,joint)
    return [p,p+16,p+32].map(i=>dot(xyz(rig,i),point)+(dir?0:f(i+12)))
  }
  const hands=[12,14],jaw=19,upper=24,lower=25,tongue=26
  const centres=Array.from({length:bones},()=>[0,0,0,0])

  test('DHA1 layout, topology, weights and pose matrices satisfy the native reader',()=>{
    assert.deepEqual(Array.from({length:8},(_,i)=>u(i*4)),header)
    assert.equal(rig.length,matrix(idle+hello+cup,0))
    for(let p=triangles;p<poses;p+=4)assert.ok(u(p)<vertices,'out of bounds index')
    for(let p=32;p<triangles;p+=60){
      assert.ok(xyz(rig,p).every(v=>Math.abs(v)<2))
      assert.ok(Math.abs(Math.hypot(...xyz(rig,p+12))-1)<1e-5,'invalid normal')
      assert.ok(xyz(rig,p+24).every(v=>v>=0&&v<=1))
      let sum=0
      for(let j=0;j<4;j++){
        const id=rig.readUInt16LE(p+36+2*j),w=f(p+44+4*j)
        assert.ok(id<bones&&w>=0&&w<=1)
        sum+=w
      }
      assert.ok(Math.abs(sum-1)<1e-6)
    }
    for(let i=poses;i<rig.length;i+=4)assert.ok(Math.abs(f(i))<100,'invalid transform')
    for(let p=poses;p<rig.length;p+=48){
      const [a,b,c]=xyz(rig,p),[d,e,g]=xyz(rig,p+16),[h,i,j]=xyz(rig,p+32)
      const det=a*(e*j-g*i)-b*(d*j-g*h)+c*(d*i-e*h)
      assert.ok(det>.5&&det<1.5,'joint collapsed, flipped or stretched')
    }
  })

  test('all neutral vertices, normals, colours and indices reproduce tea.glb material 0021',()=>{
    const glb=readFileSync(new URL('../../tmp/compare12/assets/tea.glb',import.meta.url))
    const size=glb.readUInt32LE(12),scene=JSON.parse(glb.subarray(20,20+size))
    const part=scene.meshes[0].primitives.find(p=>scene.materials[p.material].name==='DhakaTea_M_0021')
    assert.ok(part,'missing Haji Karim material')
    const channel=(id,count,componentType)=>{
      const a=scene.accessors[id],v=scene.bufferViews[a.bufferView]
      assert.equal(a.count,count)
      assert.equal(a.componentType,componentType)
      assert.ok(!v.byteStride&&!a.sparse)
      const at=28+size+(v.byteOffset||0)+(a.byteOffset||0)
      return glb.subarray(at,at+v.byteLength)
    }
    const [positions,normals,colors]=['POSITION','NORMAL','COLOR_0'].map(key=>channel(part.attributes[key],vertices,5126))
    assert.ok(channel(part.indices,indices,5125).equals(rig.subarray(triangles,poses)),'triangle order changed')
    for(let i=0;i<vertices;i++){
      const p=32+60*i,bind=xyz(rig,p),normal=xyz(rig,p+12),point=[0,0,0],up=[0,0,0]
      assert.ok(colors.subarray(i*12,i*12+12).equals(rig.subarray(p+24,p+36)),'linear RGB mismatch')
      for(let j=0;j<4;j++){
        const w=f(p+44+4*j)
        if(!w)continue
        const joint=rig.readUInt16LE(p+36+2*j)
        const x=transform(0,joint,bind),n=transform(0,joint,normal,true)
        for(let a=0;a<3;a++){point[a]+=w*x[a];up[a]+=w*n[a]}
      }
      assert.ok(distance(point,xyz(positions,12*i))<1e-6,'neutral position mismatch')
      const length=Math.hypot(...up)
      assert.ok(distance(up.map(n=>n/length),xyz(normals,12*i))<1e-5,'neutral normal mismatch')
    }
  })

  // Use centres of actual rigidly attached vertices, so whole-body motion
  // cannot stand in for articulation of the two lips or the tongue.
  for(let p=32;p<triangles;p+=60)for(let j=0;j<4;j++){
    if(f(p+44+4*j)<.999)continue
    const c=centres[rig.readUInt16LE(p+36+2*j)]
    for(let k=0;k<3;k++)c[k]+=f(p+k*4)
    c[3]++
  }
  const bind=centres.map(c=>c.slice(0,3).map(x=>x/c[3]))
  const point=(frame,bone)=>transform(frame,bone,bind[bone])
  const lipGap=frame=>distance(point(frame,upper),point(frame,lower))
  const pose=frame=>rig.subarray(matrix(frame,0),matrix(frame+1,0))
  test('idle breathes with quiet lips and wraps without a jump or a duplicated frame',()=>{
    assert.ok(!pose(0).equals(pose(idle-1)))
    for(let i=0;i<idle;i++)assert.ok(Math.abs(lipGap(i)-lipGap(0))<1e-5)
    for(const id of [2,...hands]){
      const deltas=Array.from({length:idle},(_,i)=>distance(point(i,id),point(0,id)))
      assert.ok(Math.max(...deltas)>.002,'missing idle motion')
      assert.ok(deltas.at(-1)<.001,'idle seam exceeds one millimetre')
    }
  })

  for(const [name,start,count] of [['hello',idle,hello],['cup',idle+hello,cup]]){
    test(name+' lip aperture follows its own PCM, both hands serve and the tongue articulates',()=>{
      const pcm=read(name+'.pcm'),rate=24000,duration=pcm.length/(2*rate)
      assert.equal(pcm.length%2,0)
      assert.equal(count,1+Math.ceil((duration+.4)*fps))
      assert.ok(pose(start).equals(pose(0))&&pose(start+count-1).equals(pose(0)),'clip must return to rest')
      const energy=[],opening=[],tip=[],palms=[[],[]]
      for(let t=0;t<duration*fps;t++){
        const frame=start+t,mid=t*rate/fps
        // Independent 26 ms RMS window. Exclude the silent release from
        // correlation so padded clips cannot inflate the agreement.
        let sum=0
        for(let i=Math.max(0,mid-312);i<Math.min(pcm.length/2,mid+312);i++)sum+=(pcm.readInt16LE(i*2)/32768)**2
        energy.push((sum/624)**.25)
        opening.push(lipGap(frame)-lipGap(0))
        tip.push(distance(point(frame,tongue),transform(frame,jaw,bind[tongue])))
        hands.forEach((id,j)=>palms[j].push(distance(point(frame,id),point(0,id))))
      }
      const centered=values=>{
        const mean=values.reduce((a,b)=>a+b)/values.length
        return values.map(v=>v-mean)
      }
      const a=centered(energy),b=centered(opening)
      const correlation=dot(a,b)/(Math.hypot(...a)*Math.hypot(...b))
      assert.ok(correlation>.85,'speech vs lip correlation '+correlation)
      assert.ok(Math.max(...opening)>.008&&Math.max(...opening)<.02)
      assert.ok(Math.max(...tip)>.003&&Math.max(...tip)<.01)
      for(const hand of palms)assert.ok(Math.max(...hand)>.12&&Math.max(...hand)<.3)
    })
  }

  test('controller spawn, walk raster, tea price and camera sequence form a playable approach',()=>{
    const fields=read('start.txt').toString().trim().split(/\s+/).map(Number)
    assert.ok(fields.length===6&&fields.every(Number.isFinite))
    const [sx,sz,yaw,dx,dz,price]=fields
    assert.equal(price,20)
    const grid=read('walk.bin')
    assert.equal(grid.length,601*601)
    assert.ok(grid.every(v=>v===0||v===1))
    const clear=(x,z)=>grid[(300+Math.round(z*10))*601+300+Math.round(x*10)]===1
    assert.ok(clear(sx,sz)&&clear(dx,dz)&&!clear(-6.017,-9.108))
    // The 60 Hz smoke walk is 3.6 seconds forward, then 1.35 seconds left.
    let x=sx,z=sz
    for(let i=0;i<297;i++){
      const angle=yaw+(i<216?0:Math.PI/2)
      x-=2.6*Math.sin(angle)/60;z-=2.6*Math.cos(angle)/60
      assert.ok(clear(x,z),'blocked on smoke step '+i)
    }
    assert.ok(Math.hypot(x-dx,z-dz)<3.25,'outside the door trigger')
    const {phases}=JSON.parse(read('route.json'))
    assert.deepEqual(phases.map(p=>[p.name,p.seconds,p.poses.length]),
      [['street',5,1],['pan',5,241],['interior',4,1],['counter',4,1]])
    for(const {poses} of phases)for(const p of poses)assert.ok(p.length===7&&p.every(Number.isFinite))
    const view=phases[3].poses[0],forward=view.slice(3,6)
    assert.equal(view[6],48)
    for(let frame=0;frame<idle+hello+cup;frame++){
      const toLip=point(frame,upper).map((v,k)=>v-view[k])
      const cosine=dot(toLip,forward)/(Math.hypot(...toLip)*Math.hypot(...forward))
      assert.ok(cosine>Math.cos(view[6]*Math.PI/360),'mouth outside counter shot')
    }
  })
}
