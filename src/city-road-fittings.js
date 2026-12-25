import * as T from 'three'

// Access covers and tar repairs are one UV atlas and one draw call for the
// entire streamed district. Positions depend on OSM edge id, never load order.
const tiles=[[4,4,1016,1016],[1028,4,1016,1016],[4,1028,1016,1016],[1028,1028,1016,1016]]
const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)

export function roadFittings(batch,point,edge,start,end,free){
  const half=edge.width*.5,rand=rng(edge.id+4487)
  // Batch UV axes are across the road first, then along it.
  const pad=(s,t,w,h,tile,shade=0xffffff)=>{
    const y=tile===3?.005:.009
    batch.quad(point(s-h/2,t-w/2,y),point(s-h/2,t+w/2,y),
      point(s+h/2,t+w/2,y),point(s+h/2,t-w/2,y),shade,tiles[tile])
  }
  const first=start+1.8+rand()*8
  for(let s=first;s<end-1;s+=11+rand()*5.2){
    const side=rand()>.5?1:-1,gutter=side*(half-.339)
    const [x,,z]=point(s,side*half,0)
    if(free(x,z))pad(s,gutter,.52,.866,1)
  }
  for(let s=start+3.7+rand()*12;s<end-2.1;s+=16+rand()*29){
    const side=rand()>.5?1:-1
    const t=Math.min(half*.56,1.018)*side
    const [x,,z]=point(s,t,0)
    if(!free(x,z))continue
    if(rand()<.688)pad(s,t,1.235+rand()*.66,1.562+rand(),3)
    if(rand()<.83)pad(s,t,.932,.932,rand()<.57?0:2)
  }
}

let atlas
export function utilityMaterial(){
  if(atlas)return atlas
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d'),rand=rng(255917)
  const rectangle=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const circle=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  const grit=(n,scale=1)=>{
    for(let i=0;i<n;i++){
      const x=rand()*512,y=rand()*512
      rectangle(x,y,(.6+rand()*6)*scale,(.43+rand()*2)*scale,rand()<.36?'#ffddad34':'#211a1a4c')
    }
  }
  for(let j=0;j<4;j++){
    c.save();c.translate(j%2*512,Math.floor(j/2)*512)
    if(j===1){
      // Cast iron drain. The thin highlights catch sunlight on one edge.
      rectangle(25,20,462,472,'#1e1c1b')
      rectangle(28,22,452,462,'#6e6154')
      rectangle(48,48,415,417,'#1b1916')
      for(let i=0;i<13;i++){
        rectangle(42,46+i*34,427,13,'#534e48')
        rectangle(42,46+i*34,427,3,'#98846d')
      }
      for(const x of [43,139,241,345,447]){
        rectangle(x,38,23,434,'#635c51')
        rectangle(x,38,4,434,'#a0947e')
      }
      for(const x of [45,467])for(const y of [35,474])circle(x,y,8,'#282421')
    }else if(j===3){
      // Irregular cold asphalt overlay and discoloured sealing bead.
      c.beginPath();c.moveTo(21,24)
      for(let side=0;side<4;side++)for(let k=0;k<96;k++){
        const u=24+k*4.81,v=22+(rand()-.5)*24
        c.lineTo([u,512-v,512-u,v][side],[v,u,512-v,512-u][side])
      }
      c.closePath();c.fillStyle='#2523226a';c.fill()
      c.strokeStyle='#15161867';c.lineWidth=6;c.stroke()
    }else{
      for(const [r,col] of [[242,'#2b2928'],[232,'#72675a'],[222,'#201e1c'],[209,'#686158'],[198,'#3b3c38']])
        circle(256,256,r,col)
      c.save();c.beginPath();c.arc(256,256,194,0,Math.PI*2);c.clip()
      c.translate(256,256);c.rotate((j?.25:.125)*Math.PI)
      for(let i=-9;i<10;i++)for(let k=-9;k<10;k++){
        const x=24*i,y=24*k
        rectangle(x,y,16,14,'#807566')
        rectangle(x,y+3,15,14,'#5f5b55')
      }
      c.restore()
      for(const s of [-1,1]){
        rectangle(s*149+236,245,44,24,'#171716')
        for(const t of [-1,1])circle(s*154+256,t*155+256,8,'#171716')
      }
      rectangle(160,215,192,82,'#292929')
      rectangle(166,221,180,70,'#57534f')
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#b4a995'
      c.font='900 39px "Noto Sans Bengali", sans-serif';c.fillText(j?'ঢাকা':'WASA',256,260,162)
    }
    c.globalCompositeOperation='source-atop'
    grit(j===3?18608:12744,j===3?2:1)
    c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  atlas=new T.MeshStandardMaterial({map,roughness:.794,metalness:.218,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  return atlas
}

// Shallow interlocking brick grooves. Use the same solar lighting and
// vertex colours as the physical kerb. Keep time out of material cache keys.
export function pavingMaterial(grit){
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:grit,color:new T.Color(1.63,1.62,1.61),side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 brick=vMapUv*vec2(7.9,14.8);
      vec2 footprint=fwidth(brick);
      float visibility=1.-smoothstep(.132,.45,max(footprint.x,footprint.y));
      brick.x+=mod(floor(brick.y),2.)*.5;
      vec2 id=floor(brick);
      float tint=fract(52.9819*fract(dot(id,vec2(.06711056,.00583715))));
      vec2 seam=abs(fract(brick)-.5);
      float joint=smoothstep(.44,.5,max(seam.x,seam.y));
      float highlight=smoothstep(.941,.969,fract(brick.y))*(1.-joint);
      diffuseColor.rgb*=1.+visibility*((tint-.5)*.19-joint*.353+highlight*.194);
    `)
  }
  return mat
}
