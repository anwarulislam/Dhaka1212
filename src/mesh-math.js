import {BufferAttribute} from 'three'

// The same vertex normals as BufferGeometry.computeVertexNormals, bit for bit,
// read and written straight from the arrays. Detailed people and vehicles are
// built while the game runs, and three's version spends most of its time in
// attribute getters. Anything unusual goes back to the original.
export function vertexNormals(geo){
  const {position,normal}=geo.attributes,{index}=geo
  if(!index||!plain(position)||normal)return geo.computeVertexNormals()
  const p=position.array,ids=index.array,n=new Float32Array(p.length)
  for(let i=0,l=ids.length;i<l;i+=3){
    const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3
    const bx=p[b],by=p[b+1],bz=p[b+2]
    const ux=p[c]-bx,uy=p[c+1]-by,uz=p[c+2]-bz
    const vx=p[a]-bx,vy=p[a+1]-by,vz=p[a+2]-bz
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    // Read all three corners before writing any. A collapsed triangle names
    // one vertex twice, and then only the last sum counts.
    const ax=n[a]+x,ay=n[a+1]+y,az=n[a+2]+z
    const qx=n[b]+x,qy=n[b+1]+y,qz=n[b+2]+z
    const rx=n[c]+x,ry=n[c+1]+y,rz=n[c+2]+z
    n[a]=ax;n[a+1]=ay;n[a+2]=az
    n[b]=qx;n[b+1]=qy;n[b+2]=qz
    n[c]=rx;n[c+1]=ry;n[c+2]=rz
  }
  for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2],q=1/(Math.sqrt(x*x+y*y+z*z)||1)
    n[i]=x*q;n[i+1]=y*q;n[i+2]=z*q
  }
  const made=new BufferAttribute(n,3)
  geo.setAttribute('normal',made)
  made.needsUpdate=true
}
const plain=a=>a?.array instanceof Float32Array&&a.itemSize===3&&!a.normalized&&!a.isInterleavedBufferAttribute
