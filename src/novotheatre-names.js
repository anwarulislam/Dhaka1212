// Where the names go in the sky of the planetarium. Seven stars close together
// would carry seven names on top of each other, so every name looks for the
// free side of its star and stays there while the sky turns.
// All places are flat ones as the eye sees them, 1 being 45 degrees off the
// middle. A star has its half `w` and half `h` of the written words with it.
const {PI,abs,cos,sin,min,max}=Math
const gap=.016,ways=[1,1.7].flatMap(far=>Array.from({length:16},(_,i)=>({x:sin(i*PI/8),y:cos(i*PI/8),far})))
export const spot=(s,way)=>{const {x,y,far}=ways[way],t=min(s.w/max(abs(x),1e-6),s.h/max(abs(y),1e-6))+gap*far*far;return [x*t,y*t]}
const share=(x,y,s,b,pad=.004)=>max(0,min(x+s.w,b.x+b.w)-max(x-s.w,b.x-b.w)+pad)*max(0,min(y+s.h,b.y+b.h)-max(y-s.h,b.y-b.h)+pad)
// Whether a line of the figure runs through the box.
function crosses(x,y,s,[x0,y0,x1,y1]){
  let a=0,b=1
  for(const [p,d,lo,hi] of [[x0,x1-x0,x-s.w,x+s.w],[y0,y1-y0,y-s.h,y+s.h]]){
    if(abs(d)<1e-9){if(p<lo||p>hi)return false;continue}
    const m=(lo-p)/d,n=(hi-p)/d;a=max(a,min(m,n));b=min(b,max(m,n))
  }
  return a<b
}
// `fixed` are boxes that stay free, `lines` the drawn figure, `old` the ways of
// a moment ago. A name only moves when that is really better.
export function settle(stars,fixed=[],lines=[],old=new Map()){
  const way=new Map(stars.map(s=>[s.id,old.get(s.id)??0]))
  const price=(s,k)=>{
    const [dx,dy]=spot(s,k),x=s.x+dx,y=s.y+dy,own=4*s.w*s.h
    let sum=(k%16?.5+.4*(1-ways[k].y):0)+(k>15?1.4:0)+(old.get(s.id)===k?0:old.has(s.id)?3.2:0)
    for(const b of fixed){const v=share(x,y,s,b);if(v)sum+=4+30*v/own}
    for(const o of stars)if(o!==s){
      if(abs(o.x-x)<s.w+.008&&abs(o.y-y)<s.h+.008)sum+=5
      const [ox,oy]=spot(o,way.get(o.id)),v=share(x,y,s,{x:o.x+ox,y:o.y+oy,w:o.w,h:o.h});if(v)sum+=8+60*v/own
    }
    for(const l of lines)if(crosses(x,y,s,l))sum+=2.2
    return sum
  }
  for(let turn=0;turn<6;turn++){
    let moved=false
    for(const s of stars){
      let best=way.get(s.id),least=price(s,best)-1e-6
      for(let k=0;k<ways.length;k++){const p=price(s,k);if(p<least){least=p;best=k}}
      if(best!==way.get(s.id)){way.set(s.id,best);moved=true}
    }
    if(!moved)break
  }
  return way
}
