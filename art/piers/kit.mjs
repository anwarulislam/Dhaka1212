// Drawing kit for the painted piers of the metro line. Everything is vector
// work made for this game: flat wall paint, brush lettering, paper and wear.
export const ink='#17181a',red='#c62a1e',green='#0f6148',yellow='#f0b429',blue='#1c5590',cream='#efe5cd',
  orange='#df6a1c',pink='#d5476f',teal='#25938a',white='#f6f1e4',brown='#6b4429',sky='#8fc3d6'
export function random(seed){
  let s=seed*7919+17|0
  return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296
}
export const n=v=>+v.toFixed(1)
export const at=(x,y,body,turn=0,size=1)=>'<g transform="translate('+n(x)+' '+n(y)+')'+(turn?' rotate('+n(turn)+')':'')+(size===1?'':' scale('+size+')')+'">'+body+'</g>'
export const fill=(d,color,more='')=>'<path d="'+d+'" fill="'+color+'" '+more+'/>'
export const line=(d,color,w=5,more='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+more+'/>'
export const dot=(x,y,r,color,more='')=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="'+color+'" '+more+'/>'
export const oval=(x,y,a,b,color,turn=0,more='')=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(a)+'" ry="'+n(b)+'" fill="'+color+'" '+(turn?'transform="rotate('+turn+' '+n(x)+' '+n(y)+')" ':'')+more+'/>'
export const rect=(x,y,w,h,color,more='')=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" fill="'+color+'" '+more+'/>'
export const poly=(pts,color,more='')=>'<polygon points="'+pts.map(p=>p.map(n).join()).join(' ')+'" fill="'+color+'" '+more+'/>'
// Hand lettering. `edge` paints an outline first, `shade` a dropped shadow.
export function words(text,x,y,size,color,{anchor='middle',weight=800,turn=0,edge,edgeWidth=.16,shade,shift=.05,lean=0,squeeze=1,latin=false,spacing=0}={}){
  const face=latin?"'Anton','DM Sans Variable'":"'Noto Sans Bengali','DM Sans Variable'"
  const one=(c,dx,dy,more='')=>'<text x="'+n(dx)+'" y="'+n(dy)+'" text-anchor="'+anchor+'" font-family="'+face+'" font-weight="'+weight+'" font-size="'+size+'" letter-spacing="'+spacing+'" fill="'+c+'" '+more+'>'+text+'</text>'
  return '<g transform="translate('+n(x)+' '+n(y)+') rotate('+turn+') skewX('+lean+') scale('+squeeze+' 1)">'+
    (shade?one(shade,size*shift,size*shift):'')+
    (edge?one(edge,0,0,'stroke="'+edge+'" stroke-width="'+n(size*edgeWidth)+'" stroke-linejoin="round"'):'')+one(color,0,0)+'</g>'
}
// A coat of paint put on with a roller: uneven ends, a few lanes that stick out.
export function coat(x,y,w,h,color,seed=1,{lanes=7,ragged=10,opacity=1}={}){
  const r=random(seed),d=[],step=w/lanes
  for(let i=0;i<lanes;i++){const v=y+r()*ragged;d.push([x+i*step,v],[x+(i+1)*step,v+r()*ragged*.3])}
  for(let i=lanes;i>0;i--){const v=y+h-r()*ragged;d.push([x+i*step,v],[x+(i-1)*step,v-r()*ragged*.3])}
  return poly(d,color,opacity<1?'opacity="'+opacity+'"':'')
}
// Paint that ran down before it dried.
export function runs(list,color,seed=1,{long=60,thick=4}={}){
  const r=random(seed)
  return list.map(([x,y])=>{
    const l=long*(.35+r()*.9),w=thick*(.6+r()*.7)
    return line('M'+n(x)+' '+n(y)+'q'+n((r()-.5)*3)+' '+n(l*.5)+' '+n((r()-.5)*4)+' '+n(l),color,n(w))+dot(x+(r()-.5)*2,y+l,w*.75,color)
  }).join('')
}
// Paint thrown from a cup or a bag: heavy overlapping patches where it hit,
// a tail of drops in the direction of the throw, and long runs below.
export function splash(x,y,size,color,seed=1,{turn=-50,specks=46,drip=8,long=1.6}={}){
  const r=random(seed),t=turn/57.3,out=[]
  for(let i=0;i<15;i++){
    const a=r()*6.2832,q=size*Math.sqrt(r())*.62,s=size*(.2+r()*.34)
    out.push(oval(x+Math.cos(a)*q,y+Math.sin(a)*q*.82,s*(1+r()*.5),s*(.6+r()*.35),color,n(turn+(r()-.5)*70)))
  }
  for(let i=0;i<7;i++){
    const a=t+(r()-.5)*1.5,q=size*(.5+r()*.5),l=size*(.35+r()*.8),w=size*(.03+r()*.06)
    const sx=x+Math.cos(a)*q,sy=y+Math.sin(a)*q
    out.push(fill('M'+n(sx-Math.sin(a)*w*2)+' '+n(sy+Math.cos(a)*w*2)+'L'+n(sx+Math.cos(a)*l)+' '+n(sy+Math.sin(a)*l)+'L'+n(sx+Math.sin(a)*w*2)+' '+n(sy-Math.cos(a)*w*2)+'Z',color)+dot(sx+Math.cos(a)*l,sy+Math.sin(a)*l,w*1.5,color))
  }
  for(let i=0;i<specks;i++){
    const a=t+(r()-.5)*(r()<.6?1.7:6.2),q=size*(.9+r()*r()*2.1),s=size*(.012+r()*r()*.06)
    out.push(oval(x+Math.cos(a)*q,y+Math.sin(a)*q,s*(1+r()*1.6),s,color,n(a*57.3)))
  }
  return out.join('')+runs(Array.from({length:drip},()=>[x+(r()-.5)*size*1.5,y+size*(.1+r()*.35)]),color,seed+3,{long:size*long,thick:size*.075})
}
let count=0
// Everything in `body` gets a hand-drawn edge, bristle marks and worn patches.
// `wear` 0 is fresh paint, 1 has lost about half of it. `fade` bleaches.
export function painted(w,h,body,{seed=1,wear=.25,fade=0,wobble=8,grain=.34}={}){
  const id='p'+(++count),box='filterUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'" color-interpolation-filters="sRGB"'
  const cut=.24+wear*.2
  return '<defs><filter id="'+id+'a" '+box+'><feTurbulence type="fractalNoise" baseFrequency=".016 .02" numOctaves="3" seed="'+seed+'" result="t"/>'+
    '<feDisplacementMap in="SourceGraphic" in2="t" scale="'+wobble+'" xChannelSelector="R" yChannelSelector="G"/></filter>'+
    '<filter id="'+id+'b" '+box+'>'+
    '<feTurbulence type="fractalNoise" baseFrequency=".5 .018" numOctaves="3" seed="'+(seed+11)+'" result="s"/>'+
    '<feColorMatrix in="s" values="0 0 0 0 .07 0 0 0 0 .06 0 0 0 0 .05 2.1 0 0 0 -.98" result="dark"/>'+
    '<feComponentTransfer in="dark" result="d2"><feFuncA type="linear" slope="'+grain+'"/></feComponentTransfer>'+
    '<feColorMatrix in="s" values="0 0 0 0 1 0 0 0 0 .98 0 0 0 0 .93 0 -2.1 0 0 1.08" result="light"/>'+
    '<feComponentTransfer in="light" result="l2"><feFuncA type="linear" slope="'+grain+'"/></feComponentTransfer>'+
    '<feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="d2"/><feMergeNode in="l2"/></feMerge>'+
    (fade?'<feColorMatrix in="m" type="saturate" values="'+n(1-fade*.8)+'" result="m1"/><feComponentTransfer in="m1" result="m2"><feFuncR type="linear" slope="'+(1-fade*.45)+'" intercept="'+fade*.36+'"/><feFuncG type="linear" slope="'+(1-fade*.45)+'" intercept="'+fade*.34+'"/><feFuncB type="linear" slope="'+(1-fade*.45)+'" intercept="'+fade*.31+'"/></feComponentTransfer>':'<feOffset in="m" dx="0" dy="0" result="m2"/>')+
    '<feTurbulence type="fractalNoise" baseFrequency=".034 .05" numOctaves="6" seed="'+(seed+23)+'" result="w"/>'+
    '<feColorMatrix in="w" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 13 0 0 0 '+(-13*cut).toFixed(2)+'" result="mask"/>'+
    '<feComposite in="m2" in2="mask" operator="in" result="worn"/>'+
    '<feComposite in="worn" in2="SourceAlpha" operator="in"/></filter></defs>'+
    '<g filter="url(#'+id+'b)"><g filter="url(#'+id+'a)">'+body+'</g></g>'
}
// Paper on glue: soft wrinkles, grime, and an edge that is torn where asked.
export function paper(w,h,body,{seed=1,torn=0,dirt=.3,color='#f1ead8',lost=[]}={}){
  const id='k'+(++count),r=random(seed),edge=[]
  const side=(x0,y0,x1,y1,steps)=>{for(let i=0;i<steps;i++){const t=i/steps,j=torn*(r()-.3)*14;edge.push([x0+(x1-x0)*t+(y1!==y0?(x0?-j:j):0),y0+(y1-y0)*t+(x1!==x0?(y0?-j:j):0)])}}
  const pad=3+torn*8
  side(pad,pad,w-pad,pad,14);side(w-pad,pad,w-pad,h-pad,18);side(w-pad,h-pad,pad,h-pad,14);side(pad,h-pad,pad,pad,18)
  const shape=edge.map(p=>p.map(n).join()).join(' ')
  const box='filterUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'" color-interpolation-filters="sRGB"'
  const holes=lost.map(([x,y,s],i)=>{const q=random(seed+i*7+3),d=[];for(let k=0;k<13;k++){const a=k/13*6.2832,o=s*(.65+q()*.6);d.push([x+Math.cos(a)*o,y+Math.sin(a)*o])}return poly(d,'#000')}).join('')
  return '<defs><clipPath id="'+id+'c"><polygon points="'+shape+'"/></clipPath><mask id="'+id+'m" maskUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="#fff"/>'+holes+'</mask>'+
    '<filter id="'+id+'f" '+box+'><feTurbulence type="fractalNoise" baseFrequency=".025 .012" numOctaves="4" seed="'+(seed+5)+'" result="t"/>'+
    '<feDiffuseLighting in="t" surfaceScale="5" diffuseConstant="1" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting>'+
    '<feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.05" k2=".06" k3="0" k4="0" result="p"/>'+
    '<feColorMatrix in="t" values="0 0 0 0 .3 0 0 0 0 .24 0 0 0 0 .16 0 3 0 0 -1.45" result="g"/><feComponentTransfer in="g" result="g2"><feFuncA type="linear" slope="'+dirt+'"/></feComponentTransfer>'+
    '<feMerge result="q"><feMergeNode in="p"/><feMergeNode in="g2"/></feMerge><feComposite in="q" in2="SourceAlpha" operator="in"/></filter></defs>'+
    '<g mask="url(#'+id+'m)"><g filter="url(#'+id+'f)"><g clip-path="url(#'+id+'c)">'+rect(0,0,w,h,color)+body+'</g></g></g>'
}
export const cell=(x,y,w,h,body)=>'<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" overflow="hidden">'+body+'</svg>'
