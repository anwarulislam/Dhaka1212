// Shared by street conversations, New Market, the walk-in shops and table service.
// Keep text solid. The slider controls only the backing immediately under it.
export const dialogueDefaults={backing:55,dialogueSize:'Standard',dialogueView:'Cinematic'}
export function applyDialogue(settings,root=document.documentElement){
  const n=settings.backing
  settings.backing=Number.isFinite(n)?Math.min(100,Math.max(0,n)):dialogueDefaults.backing
  root.style.setProperty('--backing',String(settings.backing/100))
  root.style.setProperty('--dialogue-scale',settings.dialogueSize==='Large'?'1.25':'1')
  root.dataset.dialogue=settings.dialogueView
}

const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function captionLine(bn,en){
  return '<span class="caption-pair"><span lang="bn">'+escapeText(bn)+'</span><span lang="en">'+escapeText(en)+'</span></span>'
}

// Only the reply list scrolls. Long Bangla lines, the location and balance
// stay on screen while the player browses products or picks an answer.
export function arrangeChoices(panel,header,dialogue,numbered){
  const list=document.createElement('div')
  list.className='counter-choices'
  for(const child of [...panel.children]){
    if(!child.matches(header)&&!child.matches(dialogue))list.append(child)
  }
  panel.append(list)
  if(numbered){
    const choices=[...list.querySelectorAll(numbered)]
    for(const [i,button] of choices.slice(0,9).entries()){
      button.dataset.reply=i+1
      button.setAttribute('aria-keyshortcuts',String(i+1))
    }
  }
}

export function selectReply(panel,code){
  if(!/^(Digit|Numpad)[1-9]$/.test(code))return false
  const button=panel.querySelector('[data-reply="'+code.at(-1)+'"]')
  if(!button||button.disabled)return false
  button.click()
  return true
}

export function counterSale(g,{cost,name,items,venue}){
  if(typeof document==='undefined'||!(cost>0))return
  document.querySelector('.counter-slip')?.remove()
  const slip=document.createElement('aside')
  slip.className='counter-slip'
  slip.setAttribute('role','status')
  const row=(title,amount='')=>{
    const entry=document.createElement('div'),price=document.createElement('span')
    entry.textContent=title
    price.textContent=amount
    entry.append(price)
    slip.append(entry)
  }
  row(venue||g.shops?.active?.name||'New Market','রসিদ')
  for(const item of items||[{name,price:cost}])row(item.name,'৳'+item.price)
  row('Paid','৳'+cost)
  document.body.append(slip)
  // A single recent sale, even if the user orders repeatedly or exits early.
  setTimeout(()=>slip.remove(),3900)
}

// Only handle controls with a visible context. Bind a standard pad to the
// same actions as the keyboard. Never repeat a purchase on a held button.
export function counterPad(){
  let held=0,previous=new Map()
  return (g,dialog,close,pad)=>{
    if(!pad&&!held)return
    const codes=new Map()
    let next=0
    if(pad?.mapping==='standard'&&g){
      const seated=g.dining?.seated
      const menu=g.footTalk?.active||g.shops?.talking||g.bazaar?.inMenu||g.fitting?.active
      const shop=g.shops?.inside||g.bazaar?.inside
      const reading=dialog==='dining'||dialog==='scanner'
      if(menu||shop||reading||seated||(!dialog&&g.type==='foot'&&pad.buttons[0]?.pressed&&g.prompt?.()?.[0]==='E')){
        const select=menu||reading
        for(const [i,code] of [
          [0,select?'Enter':'KeyE'],[1,seated&&!reading?'KeyY':'Escape'],
          [2,dialog==='dining'?'Space':g.bazaar?.inside?'KeyM':null],
          [4,g.shops?.inside?'KeyQ':null],[5,g.shops?.inside?'KeyR':null],
          [12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight']
        ]){
          if(!code||!pad.buttons[i]?.pressed)continue
          if(!menu&&!reading&&!shop&&i>=(seated?2:1))continue
          next|=1<<i
          if(held&(1<<i)){
            if(previous.has(i))codes.set(i,previous.get(i))
            continue
          }
          if(reading){
            if(code==='Escape')close()
            else if(dialog==='scanner')g.scanner.input({code})
            else g.dining.menuKey({code})
          }else if(!dialog){
            g.input(code,true)
            codes.set(i,code)
          }
        }
      }
    }
    for(const [i,code] of previous)if(!codes.has(i))g?.input(code,false)
    held=next;previous=codes
  }
}
