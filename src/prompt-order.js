// One ordered list answers both "what does the hint say" and "what does E
// do", so the two can never disagree. The first system with an offer wins.
export function promptOrder(systems){
  const current=()=>systems.find(s=>s.prompt())
  return {
    prompt(){return current()?.prompt()||null},
    interact(){
      const system=current()
      if(!system)return false
      system.interact()
      return true
    },
    // For tests and debugging: the name of the system that owns E now.
    owner(){return current()?.name||''}
  }
}
