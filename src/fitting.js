import {createWalker} from './streetlife-people.js'
import {fittingStudio} from './fitting-studio.js'
import {wardrobe,fittingStock,fit,quote,grantEmbroidery} from './fitting-stock.js'
import './fitting.css'

const storage='dhaka-tailoring-v1'
const cash=value=>'৳'+value.toLocaleString('en-US')
const names=['Rafi','Nila','Babu']
const icons={
  left:'M6 7v6h6M6 13c1-4 4-6 8-6s7 2 7 5-4 6-9 6c-2 0-4-.5-6-1.5',
  zoom:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 10h8M10 6v8',
  walk:'M12 4a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0M5 13l2-4 5-1 3 4 4 1M12 8l-2 6 5 3 1 5M10 14l-1 4-5 3',
  close:'M5 5l14 14M5 19L19 5',
  check:'M4 12l5 5 11-11',
  compare:'M12 3v18M9 5H3v14h6M15 5h6v14h-6'
}
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
const control=(action,name,key=action)=>'<button data-fn="'+action+'" title="'+name+'" aria-label="'+name+'">'+icon(key)+'</button>'

export function createFitting(g,renderer){
  const ui=document.createElement('aside')
  ui.className='fitting'
  ui.setAttribute('role','dialog')
  ui.setAttribute('aria-modal','true')
  ui.setAttribute('aria-labelledby','fit-title')
  ui.hidden=true
  ui.innerHTML=`
    <div class="fit-stage">
      <div class="fit-label"><strong></strong><span></span></div>
      <div class="fit-tools">
        ${control('left','Rotate left · A')}
        ${control('right','Rotate right · D','left')}
        ${control('zoom','Change camera · Z')}
        ${control('walk','Walk or pose · Space')}
        ${control('compare','Compare with current look · C')}
      </div>
    </div>
    <div class="fit-panel">
      <div class="fit-heading">
        <div><small lang="bn"></small><strong id="fit-title"></strong></div>
        ${control('close','Cancel · Esc')}
      </div>
      <div class="fit-bal"><span></span><b></b></div>
      <div class="fit-options" aria-label="Styles"></div>
      <button data-fn="stitch" hidden></button>
      <p class="fit-summary" aria-live="polite"></p>
      <button data-fn="buy"></button>
      <div class="fit-help"><kbd>↑</kbd><kbd>↓</kbd> Try on <kbd>Enter</kbd> Confirm <kbd>Esc</kbd> Back</div>
    </div>`
  document.body.append(ui)
  const find=s=>ui.querySelector(s)
  const button=key=>find('[data-fn="'+key+'"]')
  const stage=find('.fit-stage'),list=find('.fit-options'),buy=button('buy')
  let closet=wardrobe(),mode,persona,selected,initial,options,onClose,stitch
  let room,actor,drag,walking,compare,angle,target,zoom,zoomTarget,time,phase
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function dress(model,i=g.persona){
    model.userData.setTailoring(closet[i].wearing,g.outings.getHair(i),closet[i].embroidery??null)
    model.userData.setOutfit(g.outfits[i])
  }
  const serialize=()=>JSON.stringify(closet)
  function save(){
    g.saveWallet()
  }
  function reward(pattern,i=g.persona){
    if(!grantEmbroidery(closet,i,pattern))return false
    save()
    dress(g.playerActors[i],i)
    return true
  }
  function reset(){
    close()
    let raw
    try{raw=localStorage.getItem(storage)}catch{}
    closet=wardrobe(raw)
    g.playerActors.forEach(dress)
  }
  const selection=index=>quote(mode,persona,index,closet,g.outings.getHair(persona),g.cash)
  const stitched=()=>stitch!==(closet[persona].embroidery??null)
  function preview(){
    const index=compare?initial:selected
    actor.userData.setTailoring(mode==='cloth'?index:closet[persona].wearing,
      mode==='salon'?index:g.outings.getHair(persona),compare?(closet[persona].embroidery??null):stitch)
    const item=selection(selected)
    find('.fit-bal b').textContent=cash(g.cash)
    find('.fit-label strong').textContent=names[persona]
    find('.fit-label span').textContent=(compare?'Before · ':'')+options[index][1]
    button('compare').disabled=selected===initial&&!stitched()
    button('stitch').hidden=mode!=='cloth'||!closet[persona].patterns
    button('stitch').textContent='B  ·  Sleeves  /  '+(stitch==='blue'?'Blue flowers':stitch==='red'?'Red vine':'Plain')+'   ↻'
    for(const [key,value] of Object.entries({walk:walking,compare,zoom:!!zoomTarget})){
      button(key).setAttribute('aria-pressed',String(value))
    }
    for(const row of list.children)row.setAttribute('aria-pressed',String(+row.dataset.index===selected))
    find('.fit-summary').textContent=compare?'Showing your current look.':item.short?'Short by '+cash(item.short):
      mode==='salon'?'Each new cut costs ৳60.':g.outfits[persona]?'Your tailor’s dye carries over.':'Wear purchased outfits again for free.'
    buy.disabled=!compare&&(item.wearing&&!stitched()||!!item.short)
    buy.textContent=compare?'Back to preview':item.wearing?(stitched()?'Wear sleeves':'Currently worn'):item.short?'Insufficient cash':
      item.owned?'Wear outfit':(mode==='salon'?'Get haircut':'Buy & wear')+'   ·   '+cash(item.cost)
  }
  function open(type,callback){
    if(mode||!['cloth','salon'].includes(type))return
    room??=fittingStudio()
    mode=type;persona=g.persona;onClose=callback
    walking=compare=false;drag=null;time=phase=0
    const salon=mode==='salon'
    zoom=zoomTarget=salon?1:0
    initial=selected=salon?g.outings.getHair(persona):closet[persona].wearing
    stitch=closet[persona].embroidery??null
    angle=target=Math.PI+(salon?.48:.2)
    options=fittingStock(mode,persona)
    room.show(mode)
    actor=createWalker(persona)
    actor.userData.setOutfit(g.outfits[persona])
    room.scene.add(actor)
    ui.dataset.mode=mode
    find('.fit-heading small').textContent=salon?'শাপলা সেলুন':'ট্রায়াল রুম'
    find('#fit-title').textContent=salon?'Shapla Salon':'Fitting Room'
    find('.fit-bal span').textContent=names[persona]+'  /  Wallet'
    list.innerHTML=options.map(([bn,name],index)=>{
      const item=selection(index)
      return `<button data-index="${index}">
        <i>${salon?'0'+(index+1):''}</i>
        <span><strong>${name}</strong><small lang="bn">${bn}</small></span>
        <b>${item.wearing?icon('check')+' Worn':item.owned?'Owned':cash(item.cost)}</b>
      </button>`
    }).join('')
    preview()
    g.clearKeys()
    document.body.classList.add('fitting-open')
    ui.hidden=false
  }
  function close(changed=false){
    if(!mode)return
    room.scene.remove(actor)
    // The base rig and dye-free material are shared. Only dispose objects
    // constructed for this visit, including a private replacement garment.
    actor.userData.setTailoring(0,0,null)
    const mesh=actor.children[0]
    actor.userData.disposeDye()
    mesh.skeleton.dispose()
    actor=drag=mode=null
    ui.hidden=true
    document.body.classList.remove('fitting-open')
    g.clearKeys()
    const callback=onClose;onClose=null
    callback?.(changed)
  }
  function choose(index){
    compare=false
    selected=(index+options.length)%options.length
    preview()
  }
  function act(key){
    if(!mode)return
    switch(key){
      case 'left': target-=Math.PI/4;return
      case 'right': target+=Math.PI/4;return
      case 'zoom': zoomTarget=1-zoomTarget;break
      case 'walk': walking=!walking;break
      case 'compare': compare=!compare&&(selected!==initial||stitched());break
      case 'stitch': {
        if(button('stitch').hidden)return
        compare=false
        const order=[null,...closet[persona].patterns]
        stitch=order[(order.indexOf(stitch)+1)%order.length]
        break
      }
      case 'close': return close()
      case 'next': return choose(selected+1)
      case 'prev': return choose(selected-1)
      case 'buy':
        if(compare){compare=false;break}
        if((stitched()&&selected===initial)||fit(g,closet,mode,persona,selected)){
          if(mode==='cloth'){
            if(stitched())closet[persona].embroidery=stitch
            save()
          }
          dress(g.playerActors[persona],persona)
          return close(true)
        }
        break
      default:return
    }
    preview()
  }
  function input(code){
    if(!mode)return
    const n=Number(code.replace(/^Digit/,''))
    if(n>=1&&n<=options.length)return choose(n-1)
    act(({ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowUp:'prev',ArrowDown:'next',
      KeyW:'prev',KeyS:'next',KeyZ:'zoom',Space:'walk',KeyC:'compare',KeyB:'stitch',Enter:'buy',KeyE:'buy',Escape:'close'})[code])
  }
  ui.onclick=e=>{
    const el=e.target.closest('button')
    if(!el||el.disabled||!mode)return
    if(el.dataset.index!==undefined)choose(+el.dataset.index)
    else act(el.dataset.fn)
  }
  stage.onpointerdown=e=>{
    if(drag||e.target.closest('button'))return
    stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,yaw:target}
  }
  stage.onpointermove=e=>{
    if(drag?.id===e.pointerId)angle=target=drag.yaw+(e.clientX-drag.x)*6.28/stage.clientWidth
  }
  stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  function frame(dt){
    if(!mode)return
    const {camera,scene}=room
    time+=dt
    const blend=reduced.matches?1:1-Math.exp(-11*dt)
    angle+=(target-angle)*blend;zoom+=(zoomTarget-zoom)*blend
    if(walking){
      phase+=dt*6.1
      actor.userData.walk(phase,.42,time)
    }else actor.userData.idle(time)
    actor.rotation.y=angle
    const scale=actor.children[0].scale.y
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    const margin=Math.min(.26,Math.max(0,112/h-.155))
    const full=Math.max(2.21+margin,1.2*h/w),detail=Math.max(mode==='salon'?.635:1.077,.86*h/w)
    const height=(full+(detail-full)*zoom)*scale
    const y=(.836-.5*margin*(1-zoom)+zoom*(mode==='salon'?.714:.46))*scale
    camera.position.set(0,y+.18*(1-zoom),height*1.54)
    camera.lookAt(0,y,0)
    camera.setViewOffset(w,h,0,0,innerWidth,innerHeight)
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate=true
    renderer.render(scene,camera)
    g.mixer?.update(g.settings,g,true)
  }
  return {open,close,reset,frame,input,dress,serialize,grantEmbroidery:reward,get active(){return !!mode}}
}
