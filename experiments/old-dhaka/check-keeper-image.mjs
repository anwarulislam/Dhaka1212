import assert from 'node:assert/strict'
import {crc32,inflateSync} from 'node:zlib'

function paeth(a,b,c){
  const da=Math.abs(b-c),db=Math.abs(a-c),dc=Math.abs(a+b-2*c)
  return da<=db&&da<=dc?a:db<=dc?b:c
}

// Only the fixed greeting and purchase close-ups. The previous room mesh
// leaked through the live keeper as a pink cap, shoulders and second hands.
export function assertKeeperImage(png){
  assert.ok(Buffer.isBuffer(png)&&png.length>=45&&png.length<=8*1024*1024&&
    png.toString('hex',0,16)==='89504e470d0a1a0a0000000d49484452'&&
    png.readUInt32BE(16)===1600&&png.readUInt32BE(20)===900&&png[24]===8&&
    [2,6].includes(png[25])&&png[26]===0&&png[27]===0&&png[28]===0,
    'Expected a non-interlaced 1600 × 900 RGB or RGBA keeper PNG')
  const parts=[]
  for(let pos=8;;){
    assert.ok(pos+12<=png.length,'Incomplete keeper PNG')
    const end=pos+8+png.readUInt32BE(pos),type=png.toString('latin1',pos+4,pos+8)
    assert.ok(end+4<=png.length&&crc32(png.subarray(pos+4,end))===png.readUInt32BE(end),
      'Damaged keeper PNG chunk')
    if(type==='IEND'){
      assert.ok(end===pos+8&&end+4===png.length&&parts.length,'Invalid keeper PNG ending')
      break
    }
    if(type==='IDAT'){
      assert.ok(parts.length<4096,'Too many keeper PNG data chunks')
      parts.push(png.subarray(pos+8,end))
    }
    pos=end+4
  }
  const channels=png[25]===6?4:3,stride=1600*channels+1
  const raw=inflateSync(Buffer.concat(parts),{maxOutputLength:900*stride})
  assert.equal(raw.length,900*stride,'Unexpected keeper PNG data length')
  let magentaPixels=0
  for(let y=0;y<900;y++){
    const start=y*stride+1,filter=raw[start-1]
    assert.ok(filter<=4,'Invalid keeper PNG filter')
    // Undo scanline filters in place. Each row depends only on the row
    // above and on its own left side, so the right half can stay filtered.
    if(filter)for(let i=start;i<start+720*channels;i++){
      const a=i>=start+channels?raw[i-channels]:0,b=y?raw[i-stride]:0
      const c=y&&i>=start+channels?raw[i-stride-channels]:0
      raw[i]+=filter===1?a:filter===2?b:filter===3?(a+b)>>1:paeth(a,b,c)
    }
    if(y<140)continue
    for(let i=start+80*channels;i<start+720*channels;i+=channels){
      const r=raw[i],g=raw[i+1],b=raw[i+2]
      if(r>=75&&b>=75&&r-g>=32&&b-g>=32)magentaPixels++
    }
  }
  // Allow isolated color noise while catching even a small patch of the ghost.
  assert.ok(magentaPixels<512,`Possible duplicate keeper in the tea house (${magentaPixels} magenta pixels)`)
  return {magentaPixels}
}
