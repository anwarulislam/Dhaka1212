// Optional companion to the unchanged pose message. Older peers ignore
// this length. No wardrobe inventory, names or save data leave the game.
const tag=0x57454152
const stitches=[null,'blue','red']
const original=0x1000000
const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max

export function encodeAppearance(persona,wearing){
  if(!wearing||typeof wearing!=='object')return null
  const {cut=0,hair=0,dye=null,embroidery=null}=wearing
  const stitch=stitches.indexOf(embroidery)
  if(!index(persona,2)||!index(cut,3)||!index(hair,2)||stitch<0||
    dye!=null&&!index(dye,0xffffff))return null
  const data=new DataView(new ArrayBuffer(12))
  data.setUint32(0,tag)
  data.setUint8(4,persona);data.setUint8(5,cut)
  data.setUint8(6,hair);data.setUint8(7,stitch)
  data.setUint32(8,dye??original)
  return data.buffer
}

export function decodeAppearance(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==12)return null
  const data=new DataView(buffer)
  if(data.getUint32(0)!==tag)return null
  const persona=data.getUint8(4),cut=data.getUint8(5),hair=data.getUint8(6)
  const stitch=data.getUint8(7),dye=data.getUint32(8)
  if(persona>2||cut>3||hair>2||stitch>=stitches.length||dye>original)return null
  return {persona,cut,hair,embroidery:stitches[stitch],dye:dye===original?null:dye}
}
