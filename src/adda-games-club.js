// All courts use the same 800 × 440 coordinate system. Advance by small
// fixed steps so cue contact, tackles and the boxing guard work at low FPS.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),tau=2*Math.PI
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
const ice='#e9f9e9',mint='#7af3bb',gold='#ffc769',red='#fa645b',ink='#112631'
function rect(c,x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function line(c,x,y,u,v,color,w=2){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(c,str,x,y,size,color=ice){
  c.fillStyle=color;c.textAlign='center'
  c.font='bold '+size+'px "DM Sans Variable", "Noto Sans Bengali", sans-serif'
  c.fillText(str,x,y)
}
function progress(c,x,y,w,h,f,color){
  rect(c,x,y,w,h,'#071e2a',4)
  if(f>0)rect(c,x,y,w*Math.min(1,f),h,color,4)
}
function banner(c,str){
  rect(c,228,181,344,72,'#0c1a27ec',12)
  text(c,str,400,227,24,gold)
}
function match(title,rival,prize){
  return {title,rival,prize,player:0,rivalScore:0,elapsed:0,finished:false,
    finish(){
      this.finished=true
      this.won=this.player>this.rivalScore
      this.drawn=this.player===this.rivalScore
    }}
}

export function football(){
  const game=match('Three-a-side','Mirpur FC',375)
  const ball={x:400,y:220,vx:0,vy:0},players=[]
  let selected,pause=0,aim,loft=0
  for(const s of [1,-1])for(const [x,y] of [[61,220],[236,124],[336,232]]){
    players.push({s,x:s>0?x:800-x,y,home:s>0?x:800-x,lane:y,keeper:x===61,cool:0})
  }
  function chase(a,x,y,rate,dt){
    const u=x-a.x,v=y-a.y,f=Math.min(1,dt*rate/(Math.hypot(u,v)||1))
    a.x=clamp(a.x+u*f,38,762);a.y=clamp(a.y+v*f,36,404)
  }
  function nearest(s){
    const field=players.filter(p=>p.s===s&&!p.keeper)
    return dist(ball,field[0])<dist(ball,field[1])?field[0]:field[1]
  }
  selected=nearest(1)
  function kick(p,x,y,power){
    const dx=x-ball.x,dy=y-ball.y,k=power/(Math.hypot(dx,dy)||1)
    ball.vx=dx*k;ball.vy=dy*k;p.cool=.38
  }
  return Object.assign(game,{
    help:'Attack the right goal. Your runner chases the ball. Steer with WASD or drag on the pitch. Kick while the ring glows. First to three or lead after 55 seconds.',
    actions:['Shoot high','Shoot low','Pass'],
    status:()=>Math.ceil(55-game.elapsed)+' s   •   '+(dist(selected,ball)<39?'In range':'Chase the ball'),
    point(x,y){aim={x,y}},release(){aim=null},
    act(i){
      if(pause>0||dist(selected,ball)>39||selected.cool>0)return
      const mate=players.find(a=>a.s>0&&a!==selected&&!a.keeper)
      if(i===2)kick(selected,mate.x+36,mate.y,422)
      else {kick(selected,784,i===0?166:274,694);loft=.27}
    },
    step(dt,keys){
      if(pause>0){pause-=dt;return}
      this.elapsed+=dt
      loft-=dt
      if(this.elapsed>=55){this.finish();return}
      const enemy=nearest(-1)
      if(dist(selected,ball)>dist(nearest(1),ball)+50)selected=nearest(1)
      const input=v=>+keys.has(v)
      for(const a of players){
        a.cool-=dt
        const dir=a.s,dx=input('KeyD')-input('KeyA'),dy=input('KeyS')-input('KeyW')
        if(a.keeper)chase(a,a.home,clamp(220+(ball.y-220)*.71,174,266),64,dt)
        else if(a===selected&&(dx||dy))chase(a,a.x+dx*30,a.y+dy*30,226,dt)
        else if(a===selected&&aim)chase(a,aim.x,aim.y,226,dt)
        else if(a===selected||a===enemy)chase(a,ball.x-16*dir,ball.y,a===selected?149:145,dt)
        else chase(a,clamp(ball.x+98*dir,146,654),ball.y>220?127:317,114,dt)
        if(dist(a,ball)>25||a.cool>0||!a.keeper&&loft>0)continue
        if(a.keeper)kick(a,400,ball.y<220?322:116,408)
        else if(dir<0){
          if(a.x>464)kick(a,210,ball.y<220?326:114,322)
          else {kick(a,14,(Math.random()<.5?161:258)+Math.random()*21,583);loft=.084}
        }else if(a!==selected)kick(a,selected.x,selected.y,263)
        else if(Math.hypot(ball.vx,ball.vy)<185||ball.vx<0){
          const moving=aim||dx||dy
          kick(a,782,220,moving?153:31)
          a.cool=moving?.19:.08
        }
      }
      ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
      ball.vx*=Math.exp(-.68*dt);ball.vy*=Math.exp(-.68*dt)
      if(ball.y<32||ball.y>408){ball.y=clamp(ball.y,32,408);ball.vy*=-.73}
      if(ball.x<31||ball.x>769){
        if(Math.abs(ball.y-220)<61){
          if(ball.x>400)this.player++;else this.rivalScore++
          if(Math.max(this.player,this.rivalScore)>=3){this.finish();return}
          for(const a of players){a.x=a.home;a.y=a.lane}
          Object.assign(ball,{x:400,y:220,vx:0,vy:0});pause=.97
        }else{ball.x=clamp(ball.x,31,769);ball.vx*=-.7}
      }
    },
    draw(c){
      rect(c,0,0,800,440,'#164839')
      for(let i=0;i<12;i++)rect(c,26+i*62.34,24,63,392,i%2?'#287659':'#2c805e')
      c.lineWidth=2;c.strokeStyle='#d9f4ccbb';c.strokeRect(26,24,748,392)
      line(c,400,24,400,416,'#d9f4ccbb');c.beginPath();c.arc(400,220,66,0,tau);c.stroke()
      for(let s of [1,-1]){
        const x=s>0?26:774
        c.strokeRect(x,103,s*114,234);c.strokeRect(x,156,-s*21,128)
        for(let i=0;i<13;i++)line(c,x,160+10*i,x-s*21,160+10*i,'#d9f4cc60',1)
        dot(c,x+s*74,220,3,ice)
      }
      for(const a of players){
        if(a===selected)dot(c,a.x,a.y,21,dist(a,ball)<39?gold:mint)
        dot(c,a.x,a.y+4,17,'#04272966')
        rect(c,a.x-17,a.y-9,34,18,a.keeper?gold:a.s>0?'#124675':red,8)
        dot(c,a.x,a.y,11,a.s>0?'#15353f':'#772939')
        dot(c,a.x+2*a.s,a.y,8,'#a56548');dot(c,a.x-a.s*2,a.y-1,7,'#271f21')
      }
      const height=loft>0?9*Math.sin(loft/.27*Math.PI):0
      dot(c,ball.x,ball.y+4,9,'#10171a66');dot(c,ball.x,ball.y-height,9,ice);dot(c,ball.x+2,ball.y-height,4,ink)
      if(pause>0)banner(c,'GOAL!')
    }
  })
}

export function boxing(random=Math.random){
  const game=match('Ring nights','Shuvo',450)
  let hp=100,opponent=100,energy=100,cool=0,guard=0,attack=0,counter=0,swing=0
  let stage=0,next=2.14,windup=0,warning='',message='Watch their gloves',rest=0,heavy=false
  const names=['Shuvo','Arif','Rony']
  function fighter(c,x,y,side,color,hit,block,swing){
    c.save();c.translate(x,y);c.scale(side,1)
    const lean=hit?23:0
    line(c,-23,-66,-46,0,ink,30);line(c,26,-66,57,0,ink,30)
    for(const k of [-1,1])rect(c,52*k-15,-14,47,21,'#17202e',9)
    rect(c,-43,-115,92,69,color,15);rect(c,-43,-115,92,11,ice)
    rect(c,-46+lean,-197,95,86,'#af6341',25)
    rect(c,-19+lean,-248,61,64,hit?'#ee9272':'#cb855c',23)
    rect(c,-22+lean,-255,65,23,'#211c24',10);dot(c,28+lean,-218,4,ink)
    for(const k of [-1,1]){
      const px=swing&&k===1?176:52+21*k,py=block?-219:swing&&k===1?-205:-155+12*k
      line(c,lean+26*k,-176,px-38,-151,'#9a563b',30)
      line(c,px-38,-151,px,py,'#c68254',25)
      dot(c,px,py,30,ink);dot(c,px,py-3,27,color);dot(c,px+8,py-15,7,'#ffffff66')
    }
    c.restore()
  }
  return Object.assign(game,{
    help:'Win three bouts. Jab between attacks. Guard as the warning bar empties, then counter with a hook. Rest to refill the gold stamina bar. Each bout lasts 35 seconds.',
    actions:['Jab','Hook','Guard'],
    status:()=>rest?'Next bout…':'Bout '+(stage+1)+' / 3   •   '+Math.max(0,Math.ceil(35-game.elapsed))+' s   •   '+(windup>0?'Guard!':message),
    act(i){
      if(rest||cool>0)return
      if(i===2){
        if(energy<9)return
        energy-=9;guard=.57;cool=.48;message='Guard up';return
      }
      const cost=i?33:15
      if(guard>0||energy<cost)return
      attack=.19;cool=i?.59:.32;energy-=cost
      const hit=counter>0?(i?39:21):windup>0?0:i?14:8
      opponent=Math.max(0,opponent-hit)
      message=hit?(counter>0?'Counter  −':'Hit  −')+hit:'Blocked'
      counter=0
      if(!opponent){
        this.player++
        if(this.player===3)this.finish()
        else rest=1.25
      }
    },
    step(dt){
      if(rest>0){
        rest-=dt
        if(rest<=0){
          this.rival=names[++stage];hp=opponent=energy=100
          this.elapsed=cool=attack=windup=counter=guard=rest=0
          next=1.77;message='Round '+(stage+1)
        }
        return
      }
      this.elapsed+=dt
      attack-=dt;guard-=dt;cool-=dt;counter-=dt;swing-=dt
      if(cool<=0)energy=Math.min(100,energy+dt*43)
      next-=dt
      if(next<=0&&windup<=0){
        windup=.78-stage*.095;heavy=random()<.44
        warning=heavy?'HOOK  /  GUARD':'JAB  /  GUARD'
      }
      if(windup>0){
        windup-=dt
        if(windup<=0){
          swing=.22
          next=1.38-stage*.22+random()*.43
          if(guard>0){cool=guard=0;counter=.83;message='Counter now!'}
          else{hp=Math.max(0,hp-(heavy?28:18));message=heavy?'Heavy hook!':'Jab!'}
        }
      }
      if(hp===0||this.elapsed>=35){this.rivalScore=3;this.finish()}
    },
    draw(c){
      rect(c,0,0,800,440,'#141b2b')
      for(let j=0;j<3;j++)for(let i=0;i<26;i++){
        dot(c,8+i*32,127+j*43+4*Math.sin(i*6+game.elapsed*4),14,'#412736')
        rect(c,i*32-5,139+j*43,30,32,i%2?'#21344c':'#2e3446',6)
      }
      rect(c,0,296,800,144,'#294359')
      for(const y of [162,218,274,399])line(c,0,y,800,y,y===218?ice:'#953646',6)
      fighter(c,287,361,1,'#25b49b',swing>0&&counter<=0,guard>0,attack>0)
      fighter(c,513,361,-1,red,attack>0&&windup<=0,windup>0,swing>0)
      text(c,'YOU',65,38,20,mint);text(c,this.rival.toUpperCase(),724,38,20,red)
      progress(c,38,52,306,14,hp/100,mint);progress(c,456,52,306,14,opponent/100,red)
      progress(c,38,74,171,7,energy/100,gold)
      text(c,windup>0?warning:message,400,40,22,windup>0?gold:ice)
      if(windup>0)progress(c,291,89,218,8,windup/.78,gold)
      if(rest)banner(c,'Bout won')
    }
  })
}

export function fuchka(random=Math.random){
  const game=match('Fuchka dash','Mita',225)
  const queue=[],colors=['#b15b24','#6ab894','#d94520']
  let heat=0,combo=0,delay=0,note=''
  const more=()=>queue.push(Math.floor(random()*3))
  for(let i=0;i<6;i++)more()
  return Object.assign(game,{
    help:'Match the front bowl from the left before Mita finishes. Chilli adds heat, mint cools it. Drink water before the meter fills. Every fifth correct bite scores double. Beat 21 in 30 seconds.',
    actions:['Tetul','Mint','Chilli','Water'],
    status:()=>Math.max(0,Math.ceil(30-game.elapsed))+' s   •   Streak '+combo+'   •   '+(delay>.25?note:'Next '+game.actions[queue[0]]),
    act(i){
      if(delay>0)return
      if(i===3){heat=0;delay=.66;note='Cooling off';return}
      if(i!==queue[0]){combo=0;delay=.74;note='Wrong sauce';return}
      heat=Math.max(0,heat+[13,-19,35][i])
      this.player+=++combo%5?1:2
      queue.shift();more()
      if(heat>=100){combo=0;heat=0;delay=1.74;note='Too hot!'}
      else delay=.16
    },
    step(dt){
      delay-=dt;this.elapsed+=dt
      this.rivalScore=Math.min(21,Math.floor(this.elapsed*.71))
      if(this.elapsed>=30)this.finish()
    },
    draw(c){
      rect(c,0,0,800,440,'#123c3e')
      for(let i=0;i<14;i++)rect(c,58*i,-14,58,62,i%2?'#c84934':'#f6d189',14)
      text(c,'ফুচকা  •  ধানমন্ডি',400,96,31,gold)
      text(c,'NEXT',87,147,21,mint)
      rect(c,0,202,800,238,'#854331')
      for(let i=0;i<6;i++){
        const x=88+125*i,y=218
        dot(c,x,y+6,60,'#412328')
        dot(c,x,y,58,i?'#c9bda2':mint)
        dot(c,x,y,51,ice);dot(c,x,y,45,'#d58127');dot(c,x,y-3,41,'#fbbb61')
        dot(c,x,y,29,colors[queue[i]])
        for(let j=0;j<8;j++)dot(c,x+18*Math.cos(j*7),y+19*Math.sin(j*4),3,'#ffecae')
        text(c,this.actions[queue[i]],x,313,22,i?ice:mint)
      }
      progress(c,170,362,458,19,heat/100,heat>64?red:gold)
      text(c,'HEAT',111,380,19);text(c,heat+'%',689,380,19)
      if(delay>.25)banner(c,note)
    }
  })
}

const pockets=[[38,40],[400,33],[762,40],[38,400],[400,407],[762,400]].map(([x,y])=>({x,y}))
const radius=11
function ball(x,y,n,color){return {x,y,n,color,home:{x,y},vx:0,vy:0,gone:false}}
function shoot(b,angle,power){b.vx=Math.cos(angle)*power;b.vy=Math.sin(angle)*power}

// Equal-mass impulse solver. The controller supplies steps of 1/120 s,
// limiting even the break to less than one ball radius per collision pass.
export function rollBalls(balls,dt,shot){
  for(const b of balls){
    if(b.gone)continue
    b.x+=b.vx*dt;b.y+=b.vy*dt
    const v=Math.hypot(b.vx,b.vy),damping=Math.max(0,1-163*dt/(v||1))
    b.vx*=damping;b.vy*=damping
    if(pockets.some(p=>dist(p,b)<21)){
      b.gone=true;shot.potted.push(b);continue
    }
    for(const [k,s,low,high] of [['x','vx',49,751],['y','vy',51,389]]){
      if(b[k]<low||b[k]>high){
        b[k]=clamp(b[k],low,high)
        b[s]*=-.81
      }
    }
  }
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
    const a=balls[i],b=balls[j]
    if(a.gone||b.gone)continue
    const d=dist(a,b)
    if(d>=radius*2)continue
    const u=d?(b.x-a.x)/d:1,v=d?(b.y-a.y)/d:0
    const impulse=(a.vx-b.vx)*u+(a.vy-b.vy)*v
    if(impulse>0){
      if(!i&&!shot.first)shot.first=b
      a.vx-=u*impulse*.977;a.vy-=v*impulse*.977
      b.vx+=u*impulse*.977;b.vy+=v*impulse*.977
    }
    const overlap=radius-d*.5
    a.x-=u*overlap;a.y-=v*overlap;b.x+=u*overlap;b.y+=v*overlap
  }
}
function clearLine(a,b,c){
  const x=b.x-a.x,y=b.y-a.y
  const f=clamp(((c.x-a.x)*x+(c.y-a.y)*y)/(x*x+y*y||1),0,1)
  return Math.hypot(a.x+f*x-c.x,a.y+f*y-c.y)>=radius*2
}
function cuePlan(balls,valid){
  const cue=balls[0]
  let best=-Infinity,plan
  for(const b of balls){
    if(b.gone||b===cue||!valid(b))continue
    for(const p of pockets){
      // Aim at the ghost centre two radii behind the target, then penalise
      // obstructed lines and steep cuts that lose too much cue speed.
      const d=dist(b,p),u=(p.x-b.x)/d,v=(p.y-b.y)/d
      const contact={x:b.x-u*radius*2,y:b.y-v*radius*2}
      const run=dist(cue,contact),angle=Math.atan2(contact.y-cue.y,contact.x-cue.x)
      const fit=u*Math.cos(angle)+v*Math.sin(angle)
      let score=fit*2-(run+d)/790
      for(const c of balls)if(c!==cue&&c!==b&&!c.gone){
        if(!clearLine(cue,contact,c))score-=3
        if(!clearLine(b,p,c))score-=1.6
      }
      if(score>best){
        best=score
        plan={angle,power:Math.min(819,Math.sqrt(326*(run+d/Math.max(.2,fit*fit)))+52)}
      }
    }
  }
  return plan||{angle:0,power:553}
}

export function billiards(snooker=false){
  const game=match(snooker?'Three-red snooker':'Six-ball pool','Salah',snooker?550:325)
  const cue=ball(167,220,0,'#fff6dc'),balls=[cue]
  const colors=['',red,'#ffc734','#219569','#91502d','#488cff','#ea88af','#1b1326']
  if(snooker){
    for(const [x,y,n] of [[174,297,2],[174,143,3],[174,220,4],[400,220,5],[544,220,6],[685,220,7]]){
      balls.push(ball(x,y,n,colors[n]))
    }
    cue.y=cue.home.y=185;cue.x=cue.home.x=121
  }
  let n=1
  for(let i=0;i<(snooker?2:3);i++)for(let j=0;j<=i;j++){
    const id=snooker?1:n++
    balls.push(ball(567+i*20,220+(j-i/2)*23,id,colors[id]))
  }
  const names=['Colour','Red','Yellow','Green','Brown','Blue','Pink','Black']
  const powers=[366,563,786]
  let target=1,bot=false,angle=snooker?Math.atan2(35,446):0,power=2,shot,wait=0,turn=0
  let message='Your break'
  const valid=b=>b.n>0&&(!snooker||(target===0?b.n>1:b.n===target))
  const reds=()=>balls.some(b=>!b.gone&&b.n===1)
  function replace(b){
    // Respot on its own mark, then search to either side along the line.
    for(let i=0;i<66;i++){
      const p={x:b.home.x+Math.ceil(i/2)*(i%2?23:-23),y:b.home.y}
      if(p.x<50||p.x>750||balls.some(a=>a!==b&&!a.gone&&dist(a,p)<22.5))continue
      Object.assign(b,p,{vx:0,vy:0,gone:false});return
    }
  }
  function settle(){
    const pots=shot.potted.filter(b=>b!==cue)
    const foul=cue.gone||!shot.first||!valid(shot.first)||pots.some(b=>!valid(b))||
      (snooker&&target!==1&&pots.length>1)
    const worth=snooker?pots.reduce((total,b)=>total+b.n,0):pots.length
    const gain=foul?0:worth
    if(bot)game.rivalScore+=gain;else game.player+=gain
    message=foul?'Foul':gain?'Potted +'+gain:'Missed'
    if(cue.gone)replace(cue)
    if(snooker){
      if(foul){
        const value=Math.max(4,target,shot.first?.n||0,...pots.map(b=>b.n))
        if(bot)game.player+=value;else game.rivalScore+=value
        message='Foul +'+value+' to opponent'
      }
      for(const b of pots)if(b.n>1&&(target<2||foul))replace(b)
      if(target===1&&gain)target=0
      else if(reds())target=1
      else target=balls.filter(b=>b.n&&!b.gone).sort((a,b)=>a.n-b.n)[0]?.n||0
    }else if(foul){
      for(const b of pots)replace(b)
    }
    if(!gain)bot=!bot
    shot=null;turn++
    if(balls.slice(1).every(b=>b.gone)||(!snooker&&Math.max(game.player,game.rivalScore)>=4)||turn>=(snooker?38:22)){
      game.finish();return
    }
    wait=bot?.93:.27
    const aim=cuePlan(balls,valid)
    angle=aim.angle
    power=aim.power<438?0:aim.power<645?1:2
  }
  function strike(strength){
    shot={potted:[],first:null}
    shoot(cue,angle,strength)
  }
  return Object.assign(game,{
    help:(snooker?'Alternate red and colour, then clear colours from yellow to black. Fouls cost at least four points. 38 shots.':'Pot any four balls or lead after 22 shots. A scratch returns your pots.')+
      ' Aim on the cloth or use ← →. Cycle power, then shoot. A pot keeps your turn.',
    actions:['Fine left','Fine right','Power','Shoot'],
    status:()=>(shot?'Rolling':bot?'Salah aims':'Your cue')+'  •  '+(snooker?names[target]+'  •  ':'')+['Soft','Medium','Hard'][power]+'  •  '+message+'  •  '+((snooker?38:22)-turn)+' shots left',
    point(x,y){if(!bot&&!shot)angle=Math.atan2(y-cue.y,x-cue.x)},
    act(i){
      if(bot||shot||wait>0)return
      if(i===0||i===1)angle+=i?.009:-.009
      else if(i===2)power=(power+1)%3
      else if(i===3)strike(powers[power])
    },
    step(dt,keys){
      if(shot){
        rollBalls(balls,dt,shot)
        if(!balls.some(b=>!b.gone&&Math.hypot(b.vx,b.vy)>.03))settle()
        return
      }
      wait-=dt
      if(bot&&wait<=0){
        const plan=cuePlan(balls,valid)
        angle=plan.angle+(Math.random()-.5)*.097
        strike(plan.power)
      }else if(!bot)angle+=(+keys.has('KeyD')-keys.has('KeyA'))*dt*.55
    },
    draw(c){
      rect(c,0,0,800,440,'#562e24',28)
      rect(c,17,18,766,404,'#134033',14)
      rect(c,38,40,724,360,snooker?'#126447':'#14667a',6)
      for(let j=0;j<8;j++)for(const y of [11,429])dot(c,88+j*89,y,3,gold)
      line(c,174,40,174,400,'#e8f6d36b')
      c.beginPath();c.arc(174,220,77,Math.PI/2,Math.PI*1.5);c.stroke()
      for(const p of pockets){dot(c,p.x,p.y,22,'#bd9150');dot(c,p.x,p.y,19,'#0b1318')}
      if(!shot){
        const u=Math.cos(angle),v=Math.sin(angle)
        let span=750
        for(let k=0;k<span;k+=3){
          const q={x:cue.x+u*k,y:cue.y+v*k}
          if(q.x<49||q.x>751||q.y<51||q.y>389||balls.slice(1).some(b=>!b.gone&&dist(q,b)<22)){span=k;break}
        }
        c.save();c.setLineDash([5,7])
        line(c,cue.x,cue.y,cue.x+u*span,cue.y+v*span,bot?'#fa645b88':'#ffffff8c')
        c.restore()
        dot(c,cue.x+u*span,cue.y+v*span,11,'#f7ebc552')
        line(c,cue.x-16*u,cue.y-16*v,cue.x-174*u,cue.y-174*v,'#e1ba81',6)
        line(c,cue.x-16*u,cue.y-16*v,cue.x-26*u,cue.y-26*v,ice,6)
      }
      for(const b of balls)if(!b.gone){
        dot(c,b.x+1,b.y+3,12,'#00000050')
        dot(c,b.x,b.y,11,b.color)
        if(!snooker&&b.n){dot(c,b.x,b.y,7,ice);text(c,b.n,b.x,b.y+4,11,ink)}
        dot(c,b.x-5,b.y-5,2.7,'#ffffff83')
      }
    }
  })
}

export const clubs={
  ludo:{make:ludo,area:'Old Dhaka',bn:'লুডু',color:'#b7adfc'},
  football:{make:football,area:'Mirpur',bn:'ফুটবল',color:'#8aedb5'},
  boxing:{make:boxing,area:'Mohammadpur',bn:'বক্সিং',color:'#ff9888'},
  pool:{make:()=>billiards(),area:'Gulshan',bn:'পুল',color:'#8adafc'},
  snooker:{make:()=>billiards(true),area:'Dhanmondi',bn:'স্নুকার',color:'#ffd683'},
  fuchka:{make:fuchka,area:'Dhanmondi',bn:'ফুচকা',color:'#ffb676'}
}

export function award(g,id,game){
  if(!game.finished||!clubs[id])return 0
  const key='adda-'+id,day=g.clock.ordinal,last=g.ledger.events[key]
  const pay=game.won&&last?.day!==day?game.prize:0
  g.ledger.events[key]={score:Math.max(last?.score||0,game.player),day:pay?day:(last?.day??0)}
  if(pay){
    g.cash+=pay;g.rep+=12
    g.post?.('Para Club • '+game.title+' won against '+game.rival+'. +৳'+pay)
  }
  g.saveWallet()
  return pay
}

const track=[]
for(let corner=0;corner<4;corner++){
  for(let [x,y] of [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0]]){
    for(let i=0;i<corner;i++)[x,y]=[14-y,x]
    track.push([x,y])
  }
}
const safe=i=>i%13===0||i%13===8
const ring=(team,d)=>(d+26*team)%52

export function ludo(random=Math.random){
  const game=match('Ludo sprint','Shila',310)
  let team=0,roll=0,wait=0,legal=[],note='Roll the dice'
  const pawns=[[0,-1],[0,-1]],tones=[mint,red]
  function result(i){return pawns[team][i]===-1?0:pawns[team][i]+roll}
  function victim(i){
    const destination=result(i),square=ring(team,destination)
    if(destination>50||safe(square))return -1
    return pawns[1-team].findIndex(d=>d>=0&&d<=50&&ring(1-team,d)===square)
  }
  function pass(skip,extra){
    if(!extra)team=1-team
    legal=[];wait=team?.68:skip?.34:.22
  }
  function throwDie(){
    roll=1+Math.floor(random()*6)
    legal=[0,1].filter(i=>pawns[team][i]<0?roll===6:result(i)<=56)
    note=(team?'Shila rolled ':'You rolled ')+roll
    if(!legal.length){note+=' · No move';pass(true,false)}
    else note+=team?'':' · Move '+legal.map(i=>i+1).join(' or ')
  }
  function move(i){
    if(!legal.includes(i))return
    const eaten=victim(i),value=result(i)
    pawns[team][i]=value
    note=(team?'Shila':'You')+(value===56?' got home!':eaten>=0?' captured a pawn':' moved '+roll)
    if(eaten>=0)pawns[1-team][eaten]=-1
    game.player=pawns[0].filter(p=>p===56).length
    game.rivalScore=pawns[1].filter(p=>p===56).length
    if(game.player===2||game.rivalScore===2){game.finish();return}
    pass(false,roll===6)
  }
  return Object.assign(game,{
    help:'Race both green pawns home. One starts on the track. Roll six to unlock the second and earn another turn. Capture rivals outside stars and starting tiles. Finish by exact roll.',
    actions:['Roll','Pawn 1','Pawn 2'],
    enabled:i=>!team&&wait<=0&&(!i?!legal.length:legal.includes(i-1)),
    status:()=>(team?'Shila’s turn':'Your turn')+'  •  '+note,
    act(i){
      if(team||wait>0)return
      if(!i&&!legal.length)throwDie()
      else if(i)move(i-1)
    },
    step(dt){
      wait-=dt
      if(!team||wait>0)return
      if(!legal.length){throwDie();if(legal.length)wait=.47}
      else{
        const weight=i=>(result(i)===56?100:victim(i)>=0?85:pawns[1][i]<0?75:0)+result(i)
        move(legal.slice().sort((a,b)=>weight(b)-weight(a))[0])
      }
    },
    draw(c){
      const pos=n=>218+n*26,top=n=>38+n*26
      rect(c,0,0,800,440,'#152834')
      rect(c,197,17,406,406,'#f9e9be',11)
      for(const [x,y,tone] of [[0,0,mint],[9,0,'#536879'],[0,9,'#536879'],[9,9,red]]){
        rect(c,pos(x)-12,top(y)-12,154,154,tone,5)
        rect(c,pos(x)+12,top(y)+12,106,106,'#fff5d6',19)
        for(let j=1;j<=2;j++)for(let k=1;k<=2;k++)dot(c,pos(x)+j*42,top(y)+k*42,17,tone)
      }
      for(let i=0;i<track.length;i++){
        const [x,y]=track[i],fill=i===0?mint:i===26?red:'#fffae5'
        rect(c,pos(x)-12,top(y)-12,24,24,fill,2)
        if(safe(i))text(c,'✦',pos(x),top(y)+6,17,ink)
      }
      for(let j=0;j<2;j++){
        const tone=tones[j]
        for(let i=1;i<=6;i++)rect(c,pos(j?14-i:i)-12,top(7)-12,24,24,tone,2)
        const mid=j?701:96
        text(c,j?'Shila':'You',mid,104,27,tone)
        text(c,(j?this.rivalScore:this.player)+' / 2 home',mid,134,17)
        if(j===team){
          rect(c,mid-41,179,82,82,tone,16)
          if(!roll)text(c,'?',mid,230,34,ink)
          const spots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
          for(const k of spots[roll])dot(c,mid+(k%3-1)*22,220+(Math.floor(k/3)-1)*22,6,ink)
        }
        for(let i=0;i<2;i++){
          const d=pawns[j][i]
          const [x,y]=d===-1?[j?12.2:3.2,j?12.2:3.2]:d>50?[j?64-d:d-50,7]:track[ring(j,d)]
          const offset=pawns[j][1-i]===d?(i?7:-7):0
          const u=pos(x)+offset,v=top(y)-offset
          if(j===team&&legal.includes(i))dot(c,u,v,17,gold)
          dot(c,u,v,12,'#0e1d2e');dot(c,u,v,10,tone);text(c,i+1,u,v+5,15,ink)
        }
      }
      text(c,'ঘর',400,225,19,ink)
    }
  })
}
