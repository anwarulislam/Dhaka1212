// The cutting table: when each line starts, when the room answers, and where
// a programme may be cut into clips. Only numbers go in and out, so a new
// recording of one line moves everything after it by itself.
export const rate=44100
export const frame=1152/rate                         // one MP3 frame, clips are whole frames
const {max,round,ceil}=Math,r2=v=>round(v*100)/100

// People begin again while the last few are still clapping or laughing.
export const answered={applause:.84,laugh:.74,murmur:.74,hands:.72}
// `lengths` are the seconds from first to last sound of every line. A `gap`
// in the script is the pause before its line, otherwise people breathe.
export function arrange(script,lengths){
  const night=script.kind==='night',lines=[],crowd=[]
  let t=night?1.2:.6,room=0,last=null
  for(const [i,l] of script.lines.entries()){
    const breath=!last?0:last.who===l.who?.5:.42,at=t+(l.gap??max(breath,room))
    lines.push({at:r2(at),to:r2(at+lengths[i]),who:l.who,bn:l.bn,en:l.en})
    t=at+lengths[i];room=0
    for(const c of l.crowd||[]){
      crowd.push({at:r2(t+c.after),to:r2(t+c.after+c.length),what:c.what})
      room=max(room,c.after+c.length*answered[c.what])
    }
    last=l
  }
  return {lines,crowd,seconds:max(t+(night?1.6:.9),...crowd.map(c=>c.to+.25))}
}
// Cuts lie in the middle of a pause, 40 to 75 seconds apart, as even as the
// pauses allow. Returns the borders, the first is 0 and the last the end.
export function cuts({lines,seconds}){
  const n=seconds<=75?1:max(2,round(seconds/60)),total=ceil(seconds/frame)*frame
  if(n===1)return [0,total]
  const gaps=lines.slice(1).map((l,i)=>({at:round((lines[i].to+l.at)/2/frame)*frame,wide:l.at-lines[i].to})).filter(g=>g.wide>.34)
  let best=null
  const walk=(from,left,list,cost)=>{
    if(left===1){
      const d=total-from
      if(d<40||d>75)return
      cost+=((d-total/n)/9)**2
      if(!best||cost<best.cost)best={cost,list:[...list,total]}
      return
    }
    for(const g of gaps){
      const d=g.at-from
      if(d>=40&&d<=75)walk(g.at,left-1,[...list,g.at],cost+((d-total/n)/9)**2+max(0,.8-g.wide)*3)
    }
  }
  walk(0,n,[0],0)
  if(!best)throw Error('No good place to cut '+round(seconds)+' seconds')
  return best.list
}
// Every id of a line in a set, grouped by its label without the number.
export const groupOf=label=>label.replace(/-\d+$/,'')
