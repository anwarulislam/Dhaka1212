// The sheet for notice boards, stalls and public places. It looks like the
// activity book, works with a thumb, with the arrow keys and with numbers,
// and closes on Escape like every other sheet.
const escapes={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}
export const escape=text=>String(text??'').replace(/[&<>"]/g,c=>escapes[c])

// A page is {title,caption,area,note,rows,extra,foot,act}. A row is
// {id,label,description,tag,disabled,pressed}. `page` may be a function, so
// that refresh() shows new prices, times and choices.
export function createSheet(g,panel){
  let page=null,root=null,cursor=-1
  const now=()=>typeof page==='function'?page():page
  const buttons=()=>[...root.querySelectorAll('.out-list button:not(:disabled)')]
  function render(el){
    root=el
    const p=now()
    if(!p)return panel('')
    const row=r=>'<button type="button" data-row="'+escape(r.id)+'"'+(r.disabled?' disabled':'')+(r.pressed==null?'':' aria-pressed="'+!!r.pressed+'"')+'><strong>'+
      escape(r.label)+'</strong><em>'+escape(r.tag??'')+'</em><span>'+escape(r.description??'')+'</span></button>'
    root.innerHTML='<div class="sheet outing living'+(p.kind?' '+p.kind:'')+'"><header><div><small>DHAKA 1212  /  '+escape(p.caption||'')+'</small><h2>'+escape(p.title)+'</h2></div>'+
      '<div class="date">'+escape(g.clock?.label||'')+' · '+escape(g.clock?.stamp||'')+(p.cash===false?'':'<b>৳'+g.cash+'</b>')+'</div><button class="round" aria-label="Back" data-shut>✕</button></header>'+
      (p.area||p.note?'<div class="out-head"><strong>'+escape(p.area)+'</strong><span>'+escape(p.note)+'</span></div>':'')+(p.extra||'')+
      '<div class="out-list">'+(p.rows||[]).map(row).join('')+'</div><footer><span>'+escape(p.foot||'')+'</span><button data-shut>'+escape(p.back||'Back to the street')+'</button></footer></div>'
    for(const b of root.querySelectorAll('[data-shut]'))b.onclick=()=>panel('')
    for(const b of root.querySelectorAll('[data-row]'))b.onclick=()=>press(b.dataset.row)
    p.ready?.(root)
  }
  function press(id){
    const keep=page
    now()?.act?.(id)
    if(page&&page===keep&&root&&!root.hidden)render(root)
  }
  return {
    open(next){page=next;cursor=-1;panel('living')},
    render,
    refresh(){if(page&&root&&!root.hidden)render(root)},
    dismiss(){const p=now();page=null;p?.closed?.()},
    close(){panel('')},
    key(e){
      if(e.repeat)return false
      const list=buttons()
      if(/^Digit[1-9]$/.test(e.code)){list[+e.code.at(-1)-1]?.click();return true}
      if(e.code.startsWith('Arrow')&&list.length){
        const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.code]
        cursor=((cursor<0?(step>0?-1:0):cursor)+step+list.length)%list.length
        list[cursor].focus();list[cursor].scrollIntoView?.({block:'nearest'})
        return true
      }
      return false
    },
    get active(){return !!page}
  }
}
