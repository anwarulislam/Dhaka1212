// three.js throws a shader program away together with the last material that
// used it. A station or a district that is left and visited again would link
// the same programs once more, and each of them can stop a phone for a moment.
// So every program is held from its first frame on. There are not many of
// them, because all materials of one kind share one.
export function keepShaders(renderer,limit=220){
  let list,seen=0,held=new Set()
  // Call after each frame.
  return ()=>{
    const now=renderer.info.programs
    if(!now)return
    // A lost and restored graphics chip begins with a new list.
    if(now!==list){list=now;seen=0;held=new Set()}
    if(now.length===seen||held.size>=limit)return
    seen=now.length
    for(const p of now)if(!held.has(p)){held.add(p);p.usedTimes++}
  }
}
