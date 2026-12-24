import {rides,clock} from './rally-rules.js'
import './rally.css'

const palettes=['#ffb048','#6fe4cd','#f89790']
const symbols=['৭','৩','৯']
function routeTicket(c){
  const xs=c.points.map(p=>p.x),zs=c.points.map(p=>p.z)
  const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,h=Math.max(...zs)-z
  const scale=Math.min(224/w,110/h)
  const xy=p=>[Math.round(126+(p.x-x-w/2)*scale),Math.round(65+(p.z-z-h/2)*scale)]
  const points=c.points.map(xy).join(' ')
  const dot=(p,fill,r)=>{const [a,b]=xy(p);return '<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="'+fill+'"/>'}
  return '<svg viewBox="0 0 252 130" role="img" aria-label="Street route through '+c.area+'"><polyline points="'+points+'" stroke="#07191c" stroke-width="13" fill="none"/><polyline points="'+points+'" stroke="currentColor" stroke-width="5" stroke-linejoin="round" fill="none"/>'+
    c.gates.map(p=>dot(p,'#fff3d5',p.finish?7:3)).join('')+dot(c.start,'#54eac9',7)+'</svg>'
}
function card(c,summary){
  return '<div class="cup-card" style="--ink:'+palettes[c.index]+'">'+routeTicket(c)+'<div><small>0'+(c.index+1)+' &nbsp; / &nbsp; '+c.area+' &nbsp; · &nbsp; '+Math.round(c.length)+' m</small><h3 lang="bn">'+c.bn+'</h3><p>'+summary+'</p></div></div>'
}
export function rallyBoard({page,run,chosen,courses,state,chase,blocked,show,option,heat}){
  const rows=[]
  const add=(...args)=>rows.push(option(...args))
  if(!run){
    if(page==='cup-grid'&&chosen){
      const c=chosen
      for(const [id,ride] of Object.entries(rides)){
        const best=state.cup[c.id+'/'+id]
        add('race-'+id,ride.name,ride.brief+(best?' Best '+clock(best.best)+' · '+best.wins+' wins':''),'Start →',blocked)
      }
      add('chase',chase?'After the flag · Police chase':'After the flag · Club run',
        chase?'Evade two levels of heat for ৳450 extra. Using a connection or paying a fine forfeits the bonus.':'Optional police chase for ৳450 extra. Collisions can still attract a patrol.',chase?'ON ✓':'OFF',blocked)
      return show(c.name,'গলি কাপ  /  Meet '+c.rival,'E for focus · Pass three clean gates to refill it.',rows,card(c,c.tip))
    }
    let wins=0
    for(const c of courses){
      const count=Object.keys(rides).filter(id=>state.cup[c.id+'/'+id]?.wins>0).length
      wins+=count
      add('course-'+c.id,'0'+(c.index+1)+'  '+c.area+'  ·  '+c.name,c.bn+' · '+Math.round(c.length)+' m · '+c.gates.length+' gates · '+count+'/3 wins','৳'+c.prize,blocked)
    }
    return show('গলি কাপ  /  Goli Cup','Street racing',blocked?'Finish the current job and clear any wanted level.':'Pick a course, then choose a loan vehicle.',rows,
      '<div class="cup-strip"><b>'+wins+' / 9</b> class wins <i></i><b>'+state.teaRuns.length+' / 3</b> tea stalls <i></i>Clean run +৳125</div>')
  }
  const r=run,c=r.course
  if(r.phase==='race'||r.phase==='escape'){
    const chase=r.phase==='escape'
    add('cup-tea',chase?'Resume pursuit':'Back to the race',chase?'Get out of sight of the patrols.':'Follow the amber gates. E slows time. R returns to the last gate for three seconds.','Resume')
    if(heat)add('cup-call','Call a connection','Use one favour to clear your heat and give up the escape bonus.','B')
    if(!chase)add('cup-rematch','Restart at the line','Begin again with the same ride and rival.','Retry',!!heat)
    return show(c.name,'গলি কাপ',chase?'Lose the patrol to bank your prize.':c.tip,rows)
  }
  const {won,record,payout,clean,escape,personal}=r.result
  const tea=r.phase==='adda'
  if(!tea)add('cup-tea','Join '+c.rival+' for tea','Step out with F and walk to the tea stand. Press E to share a cup.','৳0')
  add('cup-rematch','Race '+c.rival+' again',record.wins?'Your rival will try to beat your best time.':'Same car class, same route. Try for a cleaner run.','Rematch',!!heat)
  add('cup-tour','Next · '+courses[(c.index+1)%courses.length].area,'Choose a new route or switch vehicle class.','Choose',!!heat)

  const times='Best '+clock(record.best)+' · Wins '+record.wins+' / '+record.runs
  const msg=won?'হারলাম তো! চা আমার তরফ থেকে।':'মামা, পরের বার আগে ব্রেক কইরেন!'
  const details=tea?'<strong>'+c.rival+' · '+msg+'</strong><p>'+(won?'You got me! Tea’s on me.':'Brake a little earlier next time, mate!')+'</p>':
    '<strong>'+rides[r.type].name+' · '+Math.round(r.peak)+' km/h</strong><p>'+r.hits+' impacts · '+r.recovered+' resets'+(clean?' · Clean +৳125':'')+(escape?' · Escaped +৳450':'')+'</p>'
  show(tea?'চায়ের আড্ডা':won?'First over the line':'Runner-up',c.area+' / গলি কাপ',tea?'+20 health · 60s sprint'+(r.first?' · +1 connection':''):'Prize ৳'+payout+' · '+times,rows,
    '<div class="cup-strip"><b>'+clock(r.time)+'</b>'+(personal?'New best':'Your time')+' <i></i> '+c.rival+' '+(r.rivalTime>r.time?'behind you':clock(r.rivalTime))+'</div><div class="cup-recap">'+details+'</div>')
}

export function rallyDisplay(){
  const root=document.createElement('div')
  root.className='cup-live'
  root.innerHTML='<div class="cup-time"><strong></strong><span></span><i></i></div><div class="cup-signal"></div><div class="cup-call"></div>'
  document.getElementById('hud').append(root)
  const [bar,count,line]=root.children,[time,gap,fill]=bar.children
  function hide(){root.hidden=true}
  function update(r,rival,g){
    root.hidden=false
    const race=r.phase==='race',lead=Math.round(r.metres-rival.metres)
    const start=race&&r.elapsed<.66
    root.classList.toggle('focusing',race&&r.slow>0)
    const value=r.elapsed>0?clock(r.elapsed+3*r.recovered):'0:00.0'
    if(time.textContent!==value)time.textContent=value
    const status=!race?'LOSE THE PATROL':r.elapsed<0?'VS '+r.course.rival.toUpperCase()+'  '+symbols[r.course.index]:
      rival.finished?'RIVAL FINISHED':Math.abs(lead)<2?'SIDE BY SIDE':Math.abs(lead)+' M '+(lead>0?'AHEAD':'BEHIND')
    if(gap.textContent!==status)gap.textContent=status
    fill.style.transform='scaleX('+(race?(r.slow?r.slow/3.2:r.focus):1)+')'
    const text=start?r.elapsed<=-3?'READY':r.elapsed<=0?Math.ceil(-r.elapsed)||'GO':'GO':''
    if(count.textContent!==String(text))count.textContent=text
    const cue=race&&r.elapsed<r.until&&g.alertTime<=0?r.message:''
    if(line.textContent!==cue)line.textContent=cue
    bar.hidden=!race
  }
  return {update,hide}
}
