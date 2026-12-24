// Adjust only the 3D draw targets. A missed frame while streaming a block,
// a paused tab, or a large fast-travel jump must not drop the resolution.
export function createRenderBudget(){
  let level=0,last,samples=0,elapsed=0
  function clear(){
    samples=0
    elapsed=0
  }
  return (active,now)=>{
    const interval=now-last
    last=now
    if(!active||!(interval>0)||interval>150){
      clear()
      if(!active)return 1
    }else{
      elapsed+=Math.min(interval,75)
      samples++
      // Step down after two seconds below 36 fps. Require substantially
      // more headroom for twice as long to avoid pumping the image size.
      if(elapsed>=2000&&elapsed>samples*28&&level<2){
        level++
        clear()
      }else if(elapsed>=4000){
        if(level>0&&elapsed<samples*21)level--
        clear()
      }
    }
    return 1-level*.125
  }
}
