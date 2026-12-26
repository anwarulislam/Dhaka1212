// The regulars' page in Alap: who remembers you, where they will be, and
// one line about what is between you.
import {stampOf} from './story-clock.js'
// Two people anybody can meet. The others are mentioned by somebody.
const leads=['jalil','oishi']
export function regularsPage(g,{row,note,sub}){
  const R=()=>g.regulars,L=(bn,en)=>R().say(bn,en)
  const known=()=>R().list().filter(s=>s.met||s.known||leads.includes(s.id)).sort((a,b)=>b.open-a.open||a.from-b.from)
  function card(){
    const all=known(),here=all.filter(s=>s.open),promised=all.find(s=>s.kind==='meet'),next=promised||here[0]||all[0]
    if(!next)return ''
    return row('regulars','নিয়মিত যাত্রী · Regular passengers',(next.met?L(next.c.bn,next.c.name):L(next.c.jobBn,next.c.job))+' · '+L(next.place.bn,next.place.name)+' · '+next.when,here.length?L('এখন','Now'):'›')
  }
  function content(){
    const all=known(),missing=6-all.length
    return note(L('চেনা মানুষ, চেনা রাস্তা। সময়মতো কিনারে থামুন, কথা বলুন।','People who remember you. Stop at the kerb at their hour and talk.'))+
      all.map(s=>{
        const who=s.who?s.who:s.c,name=s.met?who.bn+' · '+who.name:L(s.c.jobBn,s.c.job)
        const ride=s.kind==='meet'?L('আপনার অপেক্ষায়','Waiting for you'):s.c.need==='cng'?L('সিএনজি','CNG'):L('রিকশা','Rickshaw')
        return sub(name)+note(L(...s.line)+(s.p.bond?'  ·  '+'♥'.repeat(Math.min(5,Math.ceil(s.p.bond/2))):''))+
          row('regulars:pin:'+s.id,L(s.place.bn,s.place.name)+(s.kind==='meet'?'':' → '+L(s.trip.to.bn,s.trip.to.name)),s.when+' · '+ride,'↗')+
          (s.open||s.from-s.now>=2880?'':row('regulars:rest:'+s.id,stampOf(s.from)+L(' পর্যন্ত জিরিয়ে নিন',' · Rest until then'),R().canRest()?L('সময় কেটে যাবে','Time passes'):L('হাঁটা অবস্থায়, কাজ না থাকলে','On foot, with no job running'),'☾',!R().canRest()))
      }).join('')+
      (missing?note(L('আরও '+String(missing).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])+' জন আছেন। যাত্রীরা একে অন্যের কথা বলেন, রাস্তায়ও দেখা হতে পারে।',missing+' more are out there. Passengers mention each other, or you may just spot them waving.')):'')
  }
  return {card,content}
}
