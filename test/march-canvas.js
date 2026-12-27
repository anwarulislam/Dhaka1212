// A canvas that swallows every drawing call. Some modules of the game paint
// their first texture while they load, so this has to be imported before them.
const context=()=>new Proxy({},{set:(o,k,v)=>{o[k]=v;return true},get:(o,k)=>k in o?o[k]:k==='canvas'?{width:64,height:64}:
  k==='measureText'?()=>({width:10}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(4*w*h),width:w,height:h}):
  k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h),width:w,height:h}):
  /^create/.test(k)?()=>({addColorStop(){}}):()=>{}})
globalThis.document??={createElement:()=>({width:64,height:64,style:{},firstChild:{},getContext:context,addEventListener(){},toDataURL:()=>''}),
  querySelector:()=>null,body:{appendChild(e){globalThis.document.strip=e}},
  createElementNS:()=>({addEventListener(){},removeEventListener(){}})}
