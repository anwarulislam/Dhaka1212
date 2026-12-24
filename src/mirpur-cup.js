// The quick over keeps its original rules. Cup matches have their own
// release times, length, flight and a persistent scorecard.
export const draw=[
  {side:'Pallabi Kites',round:'Qualifier',target:10,kit:'#b84c40',style:'Medium pace',pace:.78,bend:8},
  {side:'Shyamoli Strikers',round:'Semi-final',target:14,kit:'#603c90',style:'Off spin',pace:.94,bend:46},
  {side:'Buriganga Royals',round:'Final',target:18,kit:'#df7730',style:'Swing bowling',pace:1.17,bend:25}
]
const storage='dhaka-mirpur-cup-v1'
export function readCup(raw){
  let v
  try{v=JSON.parse(raw)}catch{}
  const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0
  return {titles:count(v?.titles,999999),runs:count(v?.runs,57),balls:count(v?.balls,18)}
}
export function cupSeries(record=readCup(),save=()=>{},random=Math.random){
  const game={record,innings:[],round:0,balls:[],points:0,phase:'ready',flight:0,rest:0,
    call:'',variation:1,curve:0,clock:0}
  let pace=1
  function release(){
    const team=draw[game.round]
    game.variation=.76+.37*random()
    game.curve=team.bend*(random()>.5?1:-1)
    pace=team.pace*(.91+random()*(.19+.12*game.round))
    game.flight=-.29
    game.phase='bowl'
    game.call=''
  }
  function score(error){
    const d=Math.abs(error)
    const n=d<.075?6:d<.156?4:d<.235?2:d<.285?1:0
    game.points+=n;game.balls.push(n)
    game.call=n===6?'Six!':n===4?'Four!':n?'+'+n:error<0?'Early':'Late'
    game.rest=.79
    game.phase='result'
  }
  function play(){
    if(game.phase==='ready')release()
    else if(game.phase==='bowl'&&game.flight>0)score(game.flight-1)
    else if(game.phase==='between'){
      game.round++
      game.balls=[];game.points=0
      release()
    }
  }
  function step(dt){
    game.clock+=dt
    if(game.phase==='bowl'){
      game.flight+=dt*pace
      if(game.flight>1.31)score(1)
    }else if(game.phase==='result'){
      game.rest-=dt
      if(game.rest>0)return
      const won=game.points>=draw[game.round].target
      if(!won&&game.balls.length<6){release();return}
      game.innings.push({runs:game.points,balls:game.balls.length})
      if(won&&game.round<draw.length-1){game.phase='between';return}
      const total=game.innings.reduce((sum,m)=>sum+m.runs,0)
      const balls=game.innings.reduce((sum,m)=>sum+m.balls,0)
      if(won){
        record.titles++
        record.balls=Math.min(record.balls||18,balls)
      }
      record.runs=Math.max(total,record.runs)
      game.phase=won?'won':'lost'
      game.rest=2.25
      save(record)
    }else if(game.phase==='won'||game.phase==='lost'){
      game.rest-=dt
      if(game.rest<=0){
        const result=game.phase==='won'?'win':'miss'
        game.phase='done'
        return result
      }
    }
  }
  return {game,play,step}
}

const white='#fff4da',gold='#ffbb47',mint='#80f2ce',ink='#0c2328'
function ellipse(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,points,col,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.stroke()
}
function label(c,text,x,y,size,color=white,align='center'){
  c.font='700 '+size+'px "Barlow Condensed", sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y)
}
function stadium(c){
  const sunset=c.createLinearGradient(0,0,0,139)
  sunset.addColorStop(0,'#333f61');sunset.addColorStop(.94,'#e8976d')
  rect(c,0,0,440,440,sunset)
  for(let k=0;k<31;k++){
    const x=k*15,y=55+32*Math.abs(Math.sin(k*8.31+22))
    rect(c,x,y,16,65,'#41404b')
    for(let j=0;j<2;j++)rect(c,x+2+6*j,y+6,3,4,k%4?'#f3bd76':'#766b64')
    if(k%5===0)rect(c,x+3,y-8,8,8,'#444552')
  }
  for(const x of [45,395]){
    rect(c,x-2,44,4,60,'#3d4048')
    rect(c,x-21,42,42,20,'#413f42')
    for(let i=0;i<24;i++)ellipse(c,x-17+i%8*5,47+5*Math.floor(i/8),1.93,1.93,'#ffffdd')
    const halo=c.createRadialGradient(x,51,1,x,51,46)
    halo.addColorStop(0,'#fff9d157');halo.addColorStop(1,'#fff9d100')
    rect(c,x-46,5,92,92,halo)
  }
  for(let j=0;j<7;j++){
    const y=87+j*7
    rect(c,0,y,440,7,j%2?'#302e3a':'#555266')
    for(let i=0;i<76;i++){
      const x=i*5.87+(j%2)*3
      if(i%16===7||i%16===8)continue
      const hue=['#a97d52','#c2b997','#295d5e','#1e3d45','#bc5047','#3e476b'][(i*11+j*7+i*j)%6]
      ellipse(c,x,y+5,2.45,2.76,hue)
      ellipse(c,x,y+1.6,1.62,1.61,'#483331')
    }
  }
  rect(c,0,134,440,22,'#114443')
  for(const x of [64,220,376])label(c,x===220?'MIRPUR   •   DHAKA':'1212   /   SPORT',x,145,14,gold)
  for(let i=0;i<10;i++){
    const y=156+15*i+1.16*i*i
    rect(c,0,y,440,18+2.32*i,i%2?'#32704f':'#397854')
  }
  for(let y=162;y<399;y++){
    const w=37+(y-162)*.38
    rect(c,220-w,y,2*w,1,y%17===2?'#c29a6a':'#caab78')
  }
  for(let i=0;i<240;i++){
    const y=174+(i*47)%216
    rect(c,220+Math.sin(i*168.66)*(23+(y-163)*.36),y,2+i%7,1.35,'#41281e23')
  }
  for(const y of [188,359]){
    const w=y===188?62:126
    rect(c,220-w,y,w*2,2.65,white)
  }
  for(const x of [208,220,232]){
    rect(c,x-2,169,3,16,white)
    rect(c,x-3,363,6,31,'#dfbd75')
  }
  rect(c,206,169,29,2,white);rect(c,203,363,34,3,white)
  rect(c,112,320,216,28,'#fcab4f62')
  rect(c,106,331,228,6,'#fc6a2b')
  label(c,'HIT',75,334,21,'#ffdd8a')
  path(c,[[93,329],[100,334],[93,339]],gold,3)
  c.lineCap='round'
}
function polygon(c,points,color){
  c.fillStyle=color
  c.beginPath();c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.closePath();c.fill()
}
function bowler(c,team,f){
  const angle=Math.max(-1,Math.min(1,f*5))*1.5
  const x=189
  ellipse(c,x,186,17,3,'#12161458')
  path(c,[[x-9,183],[x,158],[x+6,185]],team.kit,7)
  for(const i of [-1,1])ellipse(c,x+i*8,183.5,4,2.4,white)
  path(c,[[x,158],[x,137]],team.kit,16)
  path(c,[[x-3,137],[x-16,148],[x-8,155]],team.kit,5)
  path(c,[[x+4,138],[x+7-21*Math.sin(angle),137-22*Math.cos(angle)]],'#894d34',5)
  ellipse(c,x,127,6,7,'#965536')
  ellipse(c,x,123,6,3,'#21201e')
  path(c,[[x-6,138],[x,142],[x+6,138]],white,1.4)
  rect(c,x-5,151,11,1,white)
}
function batter(c,swing,drive){
  const navy='#092e36',jade='#167965',skin='#955537'
  ellipse(c,281,378,62,10,'#15201c48')
  const lean=8*swing,x=283-swing*24,y=301+swing*27
  const hx=280-lean
  path(c,[[259,372],[269,339],[285,318],[300,340],[311,371]],navy,19)
  path(c,[[293,321],[307,341],[318,369]],'#13604e',3)
  for(const boot of [259,311]){
    const sign=boot>280?1:-1
    ellipse(c,boot-5,376,16,5,'#1e201f')
    path(c,[[boot,369],[boot-4,374],[boot-18,376]],white,8)
    path(c,[[boot-14,371],[boot-8,373]],'#d17135',3)
    path(c,[[boot,363],[boot-sign*8,340]],'#e1d6bd',16)
    path(c,[[boot-3,361],[boot-sign*8-3,338]],white,5)
    for(let j=0;j<3;j++){
      const bx=boot-sign*(2+j*2),by=359-j*7
      path(c,[[bx-7,by],[bx+7,by-2*sign]],j===2?'#bd9360':'#ab9f87',2)
    }
  }
  path(c,[[hx,256],[hx,280]],'#74402b',19)
  path(c,[[hx-9,281],[hx-16,298],[x-5,y-4]],skin,10)
  path(c,[[hx-10,279],[hx-17,291]],jade,15)
  path(c,[[hx-23,289],[hx-12,294]],gold,2)
  polygon(c,[[hx-16,275],[hx,269],[hx+17,275],[300,312],[304,324],[266,324]],jade)
  polygon(c,[[hx+12,277],[hx+19,277],[304,324],[294,324]],'#0f5e4e')
  path(c,[[hx-8,272],[hx+2,275],[hx+11,272]],gold,3)
  path(c,[[269,318],[297,317]],'#0e5b43',2)
  label(c,'MIRPUR',hx+2,285,9,white)
  label(c,'12',hx+3,303,23,white)
  ellipse(c,hx-4,254,14,15,skin)
  ellipse(c,hx,249,18,16,navy)
  path(c,[[hx-24,249],[hx+13,249]],'#194452',4)
  path(c,[[hx-19,247],[hx+12,247]],'#34706e',2)
  path(c,[[hx-20,252],[hx-17,267],[hx,266],[hx,254]],'#263a42',2)
  path(c,[[hx-20,257],[hx-3,256]],'#bbc3b7',1)
  ellipse(c,hx+7,256,6,8,'#092533')
  path(c,[[hx+16,277],[307,297],[x,y]],skin,11)
  path(c,[[hx+14,278],[303,290]],jade,16)
  path(c,[[298,295],[309,287]],gold,2)
  c.save();c.translate(x,y)
  c.rotate(-2.05+2.02*swing+drive*1.24)
  rect(c,-92,-9,63,18,'#e6c186')
  rect(c,-92,-9,63,4,'#fff2c9')
  rect(c,-82,-8,19,16,'#ae3929')
  rect(c,-31,-3,39,6,navy)
  c.restore()
  ellipse(c,x-5,y-4,8,7,'#eecd99')
  ellipse(c,x,y,9,8,white)
  path(c,[[x+1,y-6],[x+4,y+5]],'#d69d60',2)
}
function paint(c,g,background){
  const team=draw[g.round],f=g.flight
  c.drawImage(background,0,0,440,440)
  c.lineCap='round'
  const live=g.phase==='bowl',contact=g.phase==='result'
  const drive=contact?Math.min(1,(.79-g.rest)*5):0
  bowler(c,team,live?f:1)
  const swing=contact?1:live?Math.max(0,f-.74)*.54:0
  batter(c,swing,drive)
  if((live&&f>0)||contact){
    const swingX=220+g.curve*Math.sin(Math.PI*f)
    const run=g.balls.at(-1)||0
    const progress=contact?1-g.rest/.79:0
    const x=swingX+progress*(run>0?(g.curve>0?190:-190):0)
    const surface=173+161*f
    const bounce=.61*g.variation
    const height=f<bounce?54*(1-(f/bounce)**2):17*Math.sin(Math.PI*(f-bounce)/(1-bounce))
    const y=surface-height+(run>0?-progress*(140+run*45):progress*68)
    const r=Math.max(2,4+6*f-progress*5)
    ellipse(c,x,surface+4,r+1,r*.42,'#49230f63')
    ellipse(c,x,y,r+1.1,r+1.1,'#fff2bd')
    ellipse(c,x,y,r,r,'#c71c29')
    path(c,[[x-r*.59,y-r*.47],[x+r*.59,y+r*.47]],'#fff4d4',1.4)
  }
  if(contact)label(c,g.call,50,226,32,gold)
  rect(c,0,0,440,40,ink)
  label(c,team.round.toUpperCase()+'   '+(g.round+1)+'/3',14,20,19,mint,'left')
  label(c,team.side,426,20,21,white,'right')
  rect(c,0,395,440,45,ink)
  label(c,g.points+' / '+team.target,14,417,26,gold,'left')
  for(let i=0;i<6;i++){
    const value=g.balls[i],x=139+33*i
    ellipse(c,x,417,13,13,value==null?'#28434b':value>3?mint:white)
    if(value!=null)label(c,String(value),x,418,18,ink)
  }
  label(c,'BALLS',422,417,17,white,'right')
  if(!live&&!contact){
    if(g.phase==='won'){
      for(let k=0;k<54;k++){
        const x=(k*89+12*Math.sin(k*3+g.clock*3))%440
        const y=40+(k*57+g.clock*(48+k))%350
        rect(c,x,y,4,6,[mint,gold,white,'#ed805e'][k%4])
      }
    }
    rect(c,28,144,384,89,'#092328ee')
    const next=draw[g.round+1]
    const title=g.phase==='ready'?'Mirpur takes the crease':g.phase==='between'?'Match won':g.phase==='won'?'Champions!':'Run chase over'
    label(c,title,220,171,31,gold)
    const hint=g.phase==='ready'?'Chase 10 in six balls':g.phase==='between'?'Next  ·  '+next.side+'  ·  '+next.target+' runs':
      g.innings.reduce((n,x)=>n+x.runs,0)+' runs in '+g.innings.reduce((n,x)=>n+x.balls,0)+' balls'
    label(c,hint,220,208,20,white)
  }
}
export function mirpurCup(c,host){
  let raw
  try{raw=localStorage.getItem(storage)}catch{}
  const {game:g,play,step}=cupSeries(readCup(raw),record=>{
    try{localStorage.setItem(storage,JSON.stringify(record))}catch{}
  })
  const stadiumLayer=document.createElement('canvas')
  stadiumLayer.width=stadiumLayer.height=880
  const staticView=stadiumLayer.getContext('2d')
  staticView.scale(2,2)
  stadium(staticView)
  c.canvas.width=c.canvas.height=880
  c.scale(2,2)
  host.classList.add('mirpur-cup')
  const scores=document.createElement('div')
  scores.className='innings'
  host.querySelector('div').prepend(scores)
  host.querySelector('output').setAttribute('aria-live','polite')
  const button=host.querySelector('button')
  let previous=''
  function update(){
    const key=g.round+g.phase+g.balls.join(',')
    if(key===previous)return
    previous=key
    button.disabled=g.phase==='won'||g.phase==='lost'
    button.textContent=button.disabled?'Returning to Mirpur…':g.phase==='ready'?'Start cup':g.phase==='between'?'Next match':'Swing'
    const current=draw[g.round]
    scores.innerHTML=draw.map((team,i)=>{
      const result=g.innings[i]
      const score=result?result.runs+' in '+result.balls:i===g.round?g.points+' / '+team.target:'Target '+team.target
      return '<div class="'+(i===g.round?'batting':'')+'"><b>'+team.side+'</b><span>'+score+'</span></div>'
    }).join('')+'<small>'+current.style+' · '+g.record.titles+(g.record.titles===1?' cup':' cups')+' · Best '+g.record.runs+' runs'+(g.record.balls?' · Fastest '+g.record.balls+' balls':'')+'</small>'
  }
  return {
    caption:'Tap or press Space to start. Swing as the ball crosses the orange line.',
    action:'Start cup',play,
    frame(dt){
      const result=step(dt)
      if(result)return result
      update()
      paint(c,g,stadiumLayer)
    },
    status(){
      if(g.phase==='between')return 'Won  ·  Continue to the '+draw[g.round+1].round.toLowerCase()
      if(g.phase==='won')return 'Mirpur champions'
      if(g.phase==='lost')return 'Eliminated in the '+draw[g.round].round.toLowerCase()
      return Math.max(0,draw[g.round].target-g.points)+' needed from '+(6-g.balls.length)+(g.balls.length===5?' ball':' balls')+(g.call?'  ·  '+g.call:'')
    }
  }
}
