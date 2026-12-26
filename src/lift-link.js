// Optional packet immediately following a pose on the same local link.
// The passenger mirrors a bounded set of traffic slots, identified by their
// permanent pool indices. No ownership or economic state crosses the link.
const tag=0x4c494654
export function encodeLift({mode,drivers=[],line=0}){
  const visible=drivers.filter(c=>c.active&&c.rig.visible).slice(0,36)
  const v=new DataView(new ArrayBuffer(8+20*visible.length))
  v.setUint32(0,tag);v.setUint8(4,mode);v.setUint8(5,line)
  visible.forEach(({id,pos,yaw,speed,line=0},i)=>{
    const k=8+i*20
    v.setUint8(k,id);v.setUint8(k+1,line)
    v.setFloat32(k+4,pos.x,true);v.setFloat32(k+8,pos.z,true)
    v.setFloat32(k+12,yaw,true);v.setFloat32(k+16,speed,true)
  })
  return v.buffer
}
export function decodeLift(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<8||buffer.byteLength>728||(buffer.byteLength-8)%20)return null
  const v=new DataView(buffer)
  const mode=v.getUint8(4),line=v.getUint8(5)
  if(v.getUint32(0)!==tag||mode>2||line>12||mode!==1&&v.byteLength!==8)return null
  const slots=new Map()
  for(let k=8;k<v.byteLength;k+=20){
    const id=v.getUint8(k),board=v.getUint8(k+1)
    const [x,z,yaw,speed]=[4,8,12,16].map(offset=>v.getFloat32(k+offset,true))
    if(id>=36||slots.has(id)||board>12||![x,z,yaw,speed].every(Number.isFinite)||
      Math.abs(x)>20000||Math.abs(z)>21000||Math.abs(yaw)>50||Math.abs(speed)>80)return null
    slots.set(id,{x,z,yaw,speed,line:board})
  }
  return {mode,line,slots}
}
