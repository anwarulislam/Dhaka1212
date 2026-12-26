// A detailed mesh can be expensive to build on its first visit. Keep the
// closest two residents sharp, changing at most one to high detail per frame.
// Someone already in focus keeps a half-metre advantage over a challenger,
// in addition to the wider exit radius. This avoids flicker in passing pairs.
export function updatePeopleDetail(people,at,quality){
  let first,second,best=Infinity,next=Infinity
  if(quality!=='Performance'){
    for(const w of people){
      if(!w.body.visible)continue
      const p=w.body.position,d=(at.x-p.x)**2+(at.z-p.z)**2
      if(d>=(w.detail?3.8:2.92)**2)continue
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
  for(const w of people){
    const close=w===promote||w.detail&&(w===first||w===second)
    if(close===w.detail)continue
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
}
