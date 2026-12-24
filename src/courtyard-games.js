import {mirpurCup} from './mirpur-cup.js'
// Fixed-step tabletop simulation. Pointer position sets the direction of the
// striker, or use arrow keys to place a shot. Time stops on the street.
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
export function rollDiscs(discs,dt){
  const pocketed=[]
  for(const a of discs){
    if(a.gone)continue
    a.x+=a.vx*dt;a.y+=a.vy*dt
    const v=Math.hypot(a.vx,a.vy),drag=Math.max(0,1-244*dt/(v||1))
    a.vx*=drag;a.vy*=drag
    if(Math.hypot(Math.abs(a.x-220)-184,Math.abs(a.y-220)-184)<19){
      a.gone=true;pocketed.push(a);continue
    }
    for(const [p,k] of [['x','vx'],['y','vy']]){
      if(a[p]<23+a.r||a[p]>417-a.r){
        a[p]=clamp(a[p],23+a.r,417-a.r);a[k]*=-.81
      }
    }
  }
  for(let i=0;i<discs.length;i++)for(let j=0;j<i;j++){
    const a=discs[i],b=discs[j]
    if(a.gone||b.gone)continue
    const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||.001,r=a.r+b.r
    if(d>=r)continue
    const u=dx/d,v=dy/d,rel=(a.vx-b.vx)*u+(a.vy-b.vy)*v
    if(rel<0){
      a.vx-=.94*rel*u;a.vy-=.94*rel*v;b.vx+=.94*rel*u;b.vy+=.94*rel*v
    }
    a.x+=u*(r-d)/2;a.y+=v*(r-d)/2;b.x-=u*(r-d)/2;b.y-=v*(r-d)/2
  }
  return pocketed
}
function dot(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
}
function line(c,x,y,u,v,color,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function carrom(c){
  const coin=(x,y,r,color)=>({x,y,r,color,vx:0,vy:0})
  const discs=[coin(220,357,13,'#e6a128'),coin(220,220,10,'#ac2730')]
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    discs.push(coin(220+21*Math.sin(a),220+21*Math.cos(a),10,i%2?'#302520':'#fff6d3'))
  }
  const striker=discs[0]
  let busy=false,score=0,turn=0,angle=0
  return {
    caption:'Aim with your pointer or ← →. Click or press Space to strike. Pocket two coins in six shots.',
    action:'Strike',status:()=>score+' / 2 coins   ·   '+(6-turn)+' shots left',
    move(x,y){if(!busy)angle=clamp(Math.atan2(x-220,357-y),-1.46,1.46)},
    nudge(n){if(!busy)angle=clamp(angle+n*.03,-1.46,1.46)},
    play(){
      if(busy)return
      turn++;busy=true;striker.vx=Math.sin(angle)*735;striker.vy=-Math.cos(angle)*735
    },
    frame(dt){
      if(busy){
        for(let i=0;i<5;i++)for(const a of rollDiscs(discs,dt/5))score=Math.max(0,score+(a===striker?-1:1))
        if(discs.every(a=>a.gone||Math.hypot(a.vx,a.vy)<1)){
          if(score>=2||turn>=6)return score>=2?'win':'miss'
          busy=false
          let x=220
          while(discs.some(a=>a!==striker&&!a.gone&&Math.hypot(a.x-x,a.y-357)<25))x+=25
          Object.assign(striker,{x,y:357,gone:false,vx:0,vy:0})
        }
      }
      c.fillStyle='#603621';c.fillRect(0,0,440,440)
      c.fillStyle='#edc585';c.fillRect(23,23,394,394)
      for(const r of [68,56,16]){dot(c,220,220,r,'#883c24');dot(c,220,220,r-2,'#f4cd8e')}
      for(let i=0;i<4;i++){
        c.save();c.translate(220,220);c.rotate(Math.PI/2*i);c.translate(-220,-220)
        dot(c,36,36,18,'#1b1518')
        for(const y of [72,94])line(c,85,y,355,y,'#593126',1.7)
        for(const x of [85,355])dot(c,x,83,11,'#a63921')
        line(c,61,61,144,144,'#593126',1.4);c.restore()
      }
      if(!busy){
        c.setLineDash([6,5]);line(c,striker.x,357,striker.x+Math.sin(angle)*265,357-Math.cos(angle)*265,'#174042',2);c.setLineDash([])
      }
      for(const a of discs)if(!a.gone){
        dot(c,a.x+1,a.y+2,a.r+1,'#2519149c');dot(c,a.x,a.y,a.r,a.color)
        dot(c,a.x,a.y,a.r*.7,'#915531');dot(c,a.x,a.y,a.r*.57,a.color)
      }
    }
  }
}

function sports(c,kite){
  let cycle=-.6,turn=0,runs=0,tip='Ready',delay=0,pace=1
  const target=kite?14:12
  function result(d){
    const score=d<.085?6:d<.16?4:d<.26?2:0
    runs+=score;turn++;tip=score===6?(kite?'Perfect pull!':'Six!'):score?'+'+score:'Miss'
    delay=.7;pace=1+Math.random()*.63
  }
  return {
    caption:kite?'Time the pull when the red kite crosses your gold string. Score 14 points in six passes.':'Swing as the ball reaches the orange crease. Chase 12 runs in one over.',
    action:kite?'Pull':'Swing',status:()=>runs+' / '+target+'    ·    '+turn+' of 6    ·    '+tip,
    play(){if(delay<=0&&cycle>-.1)result(Math.abs(cycle-1))},
    frame(dt){
      if(delay>0){
        delay-=dt
        if(delay<=0){if(turn>=6||runs>=target)return runs>=target?'win':'miss';cycle=-.14;tip='Ready'}
      }else{cycle+=dt*.61*pace;if(cycle>1.32)result(2)}
      if(kite){
        c.fillStyle='#49788a';c.fillRect(0,0,440,440)
        for(let i=0;i<12;i++){c.fillStyle=['#294750','#263942','#32484b'][i%3];c.fillRect(i*39,355-39*Math.sin(i*4.7),40,160)}
        const x=220+208*(cycle-1),y=172+62*Math.sin(cycle*4.67)
        line(c,220,415,220,40,'#ffbc44',3)
        line(c,375,440,x,y,'#fff6d5',1)
        c.save();c.translate(x,y);c.rotate(.13*Math.sin(cycle*5));c.beginPath();c.moveTo(0,-46);c.lineTo(44,0);c.lineTo(0,58);c.lineTo(-44,0);c.fillStyle='#f14b36';c.fill()
        line(c,0,-46,0,58,'#f7cc69',2);line(c,-44,0,44,0,'#f7cc69',2);c.restore()
      }else{
        c.fillStyle='#2f654a';c.fillRect(0,0,440,440)
        c.fillStyle='#c89e6d';c.fillRect(130,0,180,440)
        for(const y of [30,365])line(c,105,y,335,y,'#fff1bf',3)
        line(c,116,331,324,331,'#ff7128',9)
        for(const x of [206,220,234])line(c,x,372,x,403,'#fcde95',6)
        const y=28+303*cycle
        dot(c,220,y+8,13,'#25240e55');dot(c,220,y,12,'#b6212d');line(c,211,y-6,229,y+6,'#ffebcc',1.4)
        c.save();c.translate(304,346);c.rotate(delay>0?.17:1.2)
        c.fillStyle='#713824';c.fillRect(-62,-4,62,8);c.fillStyle='#f3d39b';c.fillRect(-131,-14,78,28);c.restore()
      }
    }
  }
}
export function startGame(sheet,id,finish){
  const host=sheet.querySelector('.pastime')
  const pad=host.querySelector('canvas'),c=pad.getContext('2d')
  if(id==='cup')import('./mirpur-cup.css')
  const game=id==='cup'?mirpurCup(c,host):id==='carrom'?carrom(c):sports(c,id==='kite')
  const action=host.querySelector('button'),text=host.querySelector('output')
  host.querySelector('p').textContent=game.caption;action.textContent=game.action
  function aim(e){
    const r=pad.getBoundingClientRect()
    game.move?.(440*(e.clientX-r.left)/r.width,440*(e.clientY-r.top)/r.height)
  }
  pad.onpointermove=aim;pad.onpointerdown=e=>{aim(e);game.play()}
  if(id==='cup'){
    action.onpointerdown=e=>{e.preventDefault();game.play()}
    action.onclick=e=>{if(!e.detail)game.play()}
  }else action.onclick=()=>game.play()
  let before=performance.now()
  function frame(now){
    if(!pad.isConnected||sheet.hidden)return
    const result=game.frame(Math.min(.036,(now-before)/1000))
    before=now
    const status=game.status()
    if(text.textContent!==status)text.textContent=status
    if(result){finish(result==='win');return}
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.code))game.nudge?.(e.code==='ArrowLeft'?-1:1)
    else if(e.code==='Space')game.play()
    else return false
    return true
  }
}
