import {createPlaceSearch} from './place-search.js'
import {banglaDigits,districtName,searchKinds} from './navigation-search-names.js'

export function mapDistance(d,bn){
  d=Math.round(d)
  const km=d>=1000,value=km?(d/1000).toFixed(1):Math.round(d)
  return bn?banglaDigits(value)+(km?' কিমি':' মি'):value+(km?' km':' m')
}

export function mountPlaceSearch(header,g,destinations,locked,choose){
  const bn=g.settings?.subtitle==='বাংলা'
  const field=document.createElement('div')
  field.className='placeSearch'
  field.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'+
    '<input id="placeSearch" type="text" inputmode="search" enterkeyhint="search" maxlength="100" autocomplete="off" spellcheck="false" role="combobox" aria-controls="placeResults" aria-autocomplete="list" aria-expanded="false">'+
    '<button type="button" tabindex="-1" hidden>×</button>'+
    '<div class="placePopup" hidden><div role="status"></div><div id="placeResults" role="listbox"></div></div>'
  header.insertBefore(field,header.lastElementChild)
  const input=field.querySelector('input'),clear=field.querySelector('button')
  const popup=field.querySelector('.placePopup'),list=popup.lastElementChild,status=popup.firstElementChild
  input.placeholder=locked?(bn?'যাত্রা চলছে':'Route in progress'):(bn?'স্থান বা রাস্তা খুঁজুন':'Search places & streets')
  input.setAttribute('aria-label',input.placeholder)
  clear.setAttribute('aria-label',bn?'খোঁজা মুছুন':'Clear search')
  list.setAttribute('aria-label',bn?'গন্তব্য':'Destinations')
  input.disabled=!!locked
  if(locked)return

  let search,results=[],active=-1
  function select(index){
    if(active>=0)list.children[active].setAttribute('aria-selected','false')
    active=index
    const option=list.children[index]
    if(!option){input.removeAttribute('aria-activedescendant');return}
    option.setAttribute('aria-selected','true')
    input.setAttribute('aria-activedescendant',option.id)
    if(option.offsetTop<list.scrollTop)list.scrollTop=option.offsetTop
    if(option.offsetTop+option.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight
  }
  function show(){
    search??=createPlaceSearch(g.city,destinations)
    results=search(input.value,g.pos)
    clear.hidden=!input.value
    active=-1
    list.replaceChildren()
    for(const [i,result] of results.entries()){
      const option=document.createElement('div'),name=document.createElement('strong')
      const detail=document.createElement('span'),distance=document.createElement('b')
      option.id='placeResult-'+i
      option.dataset.destination=result.id
      option.setAttribute('role','option')
      option.setAttribute('aria-selected','false')
      name.textContent=bn&&result.bn||result.name
      const kind=searchKinds[result.kind][+bn]
      detail.textContent=result.kind==='district'?kind:kind+' · '+districtName(result.district,bn)
      distance.textContent=mapDistance(result.distance,bn)
      option.append(name,detail,distance)
      option.onclick=()=>pick(i)
      list.appendChild(option)
    }
    status.textContent=!results.length?(bn?'কিছু পাওয়া যায়নি। অন্য নাম চেষ্টা করুন।':'No matches. Try another name.'):
      input.value.trim()?(bn?'গন্তব্য · সরাসরি দূরত্ব':'Destinations · Straight-line distance'):(bn?'কাছাকাছি':'Nearby')
    popup.hidden=false
    input.setAttribute('aria-expanded','true')
    list.scrollTop=0
    select(results.length?0:-1)
  }
  function pick(index){
    if(!results[index])return
    const row=results[index]
    input.blur()
    choose(row)
  }
  input.onfocus=input.oninput=show
  input.onblur=()=>{
    popup.hidden=clear.hidden=true
    input.value=''
    input.setAttribute('aria-expanded','false')
    input.removeAttribute('aria-activedescendant')
  }
  // Keep focus on the combobox through clicks. Touch drags still scroll
  // suggestions, and only a completed tap changes the route.
  list.onmousedown=clear.onmousedown=e=>e.preventDefault()
  clear.onclick=()=>{input.value='';show();input.focus()}
  input.onkeyup=e=>e.stopPropagation()
  input.onkeydown=e=>{
    e.stopPropagation()
    if(e.isComposing)return
    if(e.key==='Escape'){e.preventDefault();input.blur()}
    if(e.key==='Enter'){e.preventDefault();pick(active)}
    if((e.key==='ArrowUp'||e.key==='ArrowDown')&&results.length){
      e.preventDefault()
      select((active+(e.key==='ArrowDown'?1:-1)+results.length)%results.length)
    }
  }
}
