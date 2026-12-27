import {posterStrip} from './city-posters.js'
const iron=0x403d3a, timber=0x884d31, stone=0xc9bdab, zinc=0x7d827c
const silk=[0xcb7547,0x358a88,0xa22a2e,0xe5ad66,0xe7ccb4,0x545273]
const fruit=[0x798e32,0xbb4925,0xe79a37,0xe6c36a]

// Split the merchandising from the distant facade. The heavy displays need
// only be present a block or so from the camera. The inset shell remains.
export function shopBay(b,f,x,w,shop,shut,seed,corner) {
  const l=x-w/2,r=x+w/2
  const d=shut?.11:corner?1.28:1.85+(seed%6)*.084
  const warm=shop%3===0||shop===17||shop===8
  const light=warm?0xffc77f:0xffefd2,wall=warm?0x8c6349:0x77776b
  const coat=shop===9||shop===8?'brick':'plaster'
  b.panel(x,.15,-d,w,3.1,'shop'+shop,0xfff8ec,shut?.85:.8,shut?.78:.56)
  b.box(x,.046,.106-d/2,w,.135,d+.42,stone,'plaster')
  b.panel(x,3.02,.007,w,1.34,'plaster',0x665944,.67)
  if(shut) {
    for(const xx of [l+.14,r-.14])b.box(xx,.16,-.04,.073,2.93,.12,zinc)
    if(seed%3===0){
      // Shop tiles 5 and 15 are timber. The others have a roll-up door.
      const paper=shop===5||shop===15?7:13
      b.panel(x,.44,-.089,w*.68,1.18,posterStrip(seed,w*.68/1.18),0xffffff,1,1,paper)
    }
    return
  }
  // Recessed floor, returns, soffit, kick plate and fluted shutter head.
  b.quad([l,.167,0],[l,.167,-d],[l,3.15,-d],[l,3.15,0],wall,coat,.85,.37)
  b.quad([r,.167,-d],[r,.167,0],[r,3.15,0],[r,3.15,-d],wall,coat,.85,.37)
  b.quad([l,3.102,-d],[r,3.102,-d],[r,3.102,.09],[l,3.102,.09],0x896e52,'plaster',.6)
  b.box(x,.176,-.16,w-.14,.059,.59,0x9c8e78,'plaster')
  b.box(x,2.975,-.03,w,.17,.147,zinc,'shopDoor')
  const screen=shop===3||shop===14||shop===6||shop===1||shop===11||shop===12
  const stall=shop===17||shop===18
  const cloth=shop===4||shop===13||shop===19
  const motor=shop===7||shop===16
  const direction=seed%2?1:-1
  const width=w*(screen?.6:.55)
  const center=x-direction*(w-width)*.39
  const lampWidth=Math.min(1.55,w*.31)
  for(const s of [-1,1]){
    const u=x+w*.23*s
    b.box(u,2.773,-.42,lampWidth,.047,.067,light,'lamp')
    f.box(u,2.83,-.42,lampWidth+.12,.056,.135,iron)
    f.box(u,2.874,-.42,.028,.22,.027,iron)
  }
  if(screen) {
    // Recess the central door, bring the display cases forward.
    b.box(x,2.39,-.2,w,.082,.137,iron)
    const wide=(w-1.4)/2
    for(const s of [-1,1]){
      const v=x+s*(w/2-wide/2)
      b.box(v,.22,-.58,wide,.525,.57,0x5a4233,'plank')
      b.box(v,.737,-.57,wide,.052,.64,zinc)
      b.box(x+s*.7,.205,-.24,.096,2.2,.106,iron)
      f.box(x+s*.602,.957,-.204,.035,.52,.037,0xd7c09a)
      f.box(v,.846,-.476,wide,.047,.34,zinc)
      if(shop===3){
        const tv=wide*.64
        f.box(v,.772,-.62,.098,.13,.14,iron)
        f.box(v, .87,-.574,tv,.49,.108,0x16191d)
        f.panel(v,.905,-.511,tv-.068,.419,'screen')
      }else if(shop===6) {
        for(let n=-1;n<=1;n++) {
          const u=v+n*wide*.288
          f.lathe(u,.771,-.51,[[0,.135],[.18,.169],[.264,.095],[.35,.097],[.36,0]],0xefe1c7,'trim',6)
          f.lathe(u,1,-.51,[[0,.142],[.034,.14]],0xffac40,'trim',6)
        }
      }else{
        f.panel(v,.826,-.365,wide-.1,.387,shop===1?'goods':'pantry')
        f.panel(v,.277,-.284,wide-.13,.377,shop===1?'cashier':'plank')
      }
      f.box(v,1.258,-.52,wide,.044,.633,zinc)
      f.box(v,1.3,-.494,wide-.065,.032,.113,light,'lamp')
      if(w>7)f.box(v,.212,-.213,.046,2.2,.063,iron)
    }
  }else if(cloth){
    const rod=width*.92
    b.box(center,2.53,-.27,rod,.047,.053,iron)
    b.panel(center,1.06,-.25,rod,1.48,'sari')
    b.box(center,.243,-.407,width,.451,.812,0x955c3e,'plank')
    for(let i=0;i<4;i++){
      const u=center+(i-1.5)*width*.212
      for(let j=0;j<4+(seed+i)%3;j++) {
        const style=(seed*7+3*i+j)%silk.length
        f.box(u+.015*(j%2),.695+j*.075,-.36,width*.192,.074,.61,silk[style],'plaster')
      }
    }
    f.box(center+direction*width*.407,2.564,-.273,.03,.49,.031,iron)
  }else if(motor) {
    b.box(center,.18,-.68,width,.82,.74,0x703d2f,'stripe')
    b.box(center,1,-.68,width+.1,.08,.79,iron)
    for(const s of [-1,1]) {
      const u=center+s*width*.35
      for(let i=0;i<2+(s<0?1:0);i++) {
        f.lathe(u,1.081+i*.156,-.473,[[0,.272],[.032,.31],[.132,.31],[.156,.26],[.156,.148]],0x252225,'trim',10)
      }
    }
  }else {
    const long=width*.98
    const counter=stall?.58:.95
    b.box(center,.22,-.43,long,counter-.22,.77,0x97633b,'plank')
    b.box(center,counter,-.428,long+.064,.07,.84,0xb28b69)
    if(stall){
      b.panel(center,.56,-.091,long,.72,'sweets')
      b.panel(center,.828,-.554,long,.88,'sweets')
      for(let k=0;k<13;k++){
        const u=center+(k/13-.46)*long
        f.lathe(u,.682,-.067,[[0,.032],[.077,.095],[.15,.05],[.16,0]],fruit[(k+seed)%4],'trim',5)
      }
    }else if(shop===9||shop===8) {
      for(let i=-1;i<=1;i++){
        const u=center+long*.27*i
        f.lathe(u,counter+.08,-.44,[[0,.2],[.033,.27],[.238,.274],[.279,.22],[.31,.3],[.35,.294],[.36,.08],[.409,.051],[.42,0]],i===0?0xb48955:0xb7ada2,'trim',8)
      }
      f.panel(center,.445,-.029,long*.75,.42,'restaurant')
    }else{
      f.panel(center,1.021,-.31,long*.9,.429,'pantry')
      f.panel(center,.273,-.023,long*.93,.53,'goods')
    }
  }
  // A partially raised roller shutter, meter box or switchgear on the jamb.
  if(seed%5===0)b.panel(x,2.271,-.058,w-.073,.71,'shopDoor',0x8a8e84)
  if(seed%3===1) {
    const u=x-direction*(w/2-.15)
    f.box(u,1.48,.085,.227,.373,.178,0x817962)
    f.box(u,1.653,.182,.153,.115,.02,0x222327)
    f.box(u,1.854,.056,.04,1.21,.045,iron)
  }
}
