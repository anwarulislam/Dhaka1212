const reach=2.92,ahead=75
// Frames until somebody comes within reach at the present closing speed, or
// Infinity when they are standing still, passing wide or walking away.
function arrival(w,x,z){
  const vx=x-(w.awayX??x),vz=z-(w.awayZ??z),v=vx*vx+vz*vz
  w.awayX=x;w.awayZ=z
  if(v<1e-8||v>4)return Infinity
  const t=Math.min(ahead,-(x*vx+z*vz)/v)
  return t>0&&(x+vx*t)**2+(z+vz*t)**2<(reach+.2)**2?(Math.hypot(x,z)-reach)/Math.sqrt(v):Infinity
}

// A detailed mesh can be expensive to build on its first visit. Keep the
// closest two residents sharp, changing at most one to high detail per frame.
// Someone already in focus keeps a half-metre advantage over a challenger,
// in addition to the wider exit radius. This avoids flicker in passing pairs.
export function updatePeopleDetail(people,at,quality){
  let first,second,best=Infinity,next=Infinity,coming,soonest=Infinity
  if(quality!=='Performance'){
    for(const w of people){
      if(!w.body.visible)continue
      const p=w.body.position,d=(at.x-p.x)**2+(at.z-p.z)**2
      if(!w.detail&&!w.portrait){
        const frames=arrival(w,p.x-at.x,p.z-at.z)
        if(frames<soonest){soonest=frames;coming=w}
      }
      if(d>=(w.detail?3.8:reach)**2)continue
      const score=Math.sqrt(d)-(w.detail?.5:0)
      if(score<best){
        second=first;next=best
        first=w;best=score
      }else if(score<next){
        second=w;next=score
      }
    }
  }
  const promote=first?.detail?second:first
  // Whoever is about to come close gets their detailed body made on the way.
  if(coming&&coming!==promote)coming.body.userData.prepare?.()
  for(const w of people){
    const close=w===promote||w.detail&&(w===first||w===second)
    if(!close)w.held=0
    if(close===w.detail)continue
    // Somebody who turned up without warning keeps their street body for the
    // few frames that the rest takes, instead of stopping the game for it.
    if(close&&w.body.userData.prepare?.(true)===false&&(w.held=(w.held??0)+1)<=24)continue
    w.detail=close
    if(!w.portrait)w.body.userData.detail(close)
  }
}

// A conversation always gets portrait detail, including in Performance.
// When the camera returns to the street, restore the current street level.
export function portraitDetail(w,enabled){
  if(w.portrait===enabled)return
  w.portrait=enabled
  if(!w.detail)w.body.userData.detail(enabled)
}

// A recycled street rig must not inherit the former resident's wider radius.
export function resetPeopleDetail(w){
  if(w.detail||w.portrait)w.body.userData.detail(false)
  w.detail=w.portrait=false
  w.awayX=w.awayZ=null;w.held=0
}
