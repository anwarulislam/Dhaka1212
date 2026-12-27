import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {parseAst} from 'vite'

// A name nobody declared only fails when its line runs, which can be during a
// power cut in the middle of applause. This reads every module of the game and
// lists the names that are neither declared, imported nor part of a browser.
// Short window functions such as open, close or find are left out on purpose:
// in this code they are far more often a forgotten import.
const browser=new Set(`window document navigator location localStorage sessionStorage history screen performance
  requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback matchMedia getComputedStyle innerWidth innerHeight devicePixelRatio
  addEventListener removeEventListener dispatchEvent self caches indexedDB
  Image Option Audio AudioContext OfflineAudioContext webkitAudioContext AudioWorkletNode AudioWorkletProcessor registerProcessor sampleRate currentTime AudioBuffer Path2D
  HTMLElement HTMLInputElement HTMLButtonElement HTMLCanvasElement HTMLImageElement HTMLAudioElement HTMLVideoElement HTMLSelectElement HTMLTextAreaElement Element Node Event CustomEvent
  KeyboardEvent MouseEvent PointerEvent TouchEvent WheelEvent InputEvent DOMParser XMLSerializer MutationObserver ResizeObserver IntersectionObserver
  OffscreenCanvas ImageData ImageBitmap createImageBitmap ImageDecoder VideoFrame CanvasRenderingContext2D FontFace DOMMatrix DOMPoint DOMRect
  Worker SharedWorker importScripts postMessage onmessage FileReader File Notification SpeechSynthesisUtterance speechSynthesis visualViewport
  WebGLRenderingContext WebGL2RenderingContext XMLHttpRequest PointerLockOptions CSS ServiceWorkerGlobalScope clients skipWaiting registration
  MediaRecorder MediaStream RTCPeerConnection undefined NaN Infinity`.split(/\s+/))
const known=name=>name in globalThis||browser.has(name)

const bind=(pattern,add)=>{
  if(!pattern)return
  if(pattern.type==='Identifier')add(pattern.name)
  else if(pattern.type==='ObjectPattern')for(const p of pattern.properties)bind(p.type==='RestElement'?p.argument:p.value,add)
  else if(pattern.type==='ArrayPattern')for(const p of pattern.elements)bind(p,add)
  else if(pattern.type==='AssignmentPattern')bind(pattern.left,add)
  else if(pattern.type==='RestElement')bind(pattern.argument,add)
}
const nested=node=>/Function/.test(node.type)
const parts=function*(node){
  for(const k in node){
    if(k==='type'||k==='start'||k==='end'||k==='range')continue
    const v=node[k]
    if(Array.isArray(v)){for(const q of v)if(q&&typeof q.type==='string')yield [k,q]}
    else if(v&&typeof v.type==='string')yield [k,v]
  }
}
// `var` belongs to the whole function, whatever block it stands in.
const vars=(node,add)=>{
  if(node.type==='VariableDeclaration'&&node.kind==='var')for(const d of node.declarations)bind(d.id,add)
  for(const [,q] of parts(node))if(!nested(q))vars(q,add)
}
const own=(list,add)=>{
  for(let s of list||[]){
    if(/^Export(Named|Default)/.test(s.type)&&s.declaration)s=s.declaration
    if(s.type==='VariableDeclaration')for(const d of s.declarations)bind(d.id,add)
    else if(/^(Function|Class)Declaration$/.test(s.type)&&s.id)add(s.id.name)
    else if(s.type==='ImportDeclaration')for(const q of s.specifiers)add(q.local.name)
  }
}
export function strangers(text){
  const out=[],tree=parseAst(text)
  const visit=(node,scope,key,parent)=>{
    const t=node.type
    if(t==='Identifier'){
      for(let s=scope;s;s=s.up)if(s.names.has(node.name))return
      if(!known(node.name))out.push([node.name,text.slice(0,node.start).split('\n').length])
      return
    }
    if(t==='ImportDeclaration'||t==='ExportAllDeclaration'||t==='MetaProperty'||t==='BreakStatement'||t==='ContinueStatement')return
    if(t==='ExportNamedDeclaration'){
      if(node.declaration)visit(node.declaration,scope,'declaration',node)
      else if(!node.source)for(const s of node.specifiers)visit(s.local,scope,'local',s)
      return
    }
    let inner=scope
    const open=()=>inner={names:new Set(),up:scope},add=n=>inner.names.add(n)
    if(t==='Program'){open();vars(node,add);own(node.body,add)}
    else if(nested(node)){
      open();if(node.id&&t!=='FunctionDeclaration')add(node.id.name)
      if(t!=='ArrowFunctionExpression')add('arguments')
      for(const p of node.params)bind(p,add)
      vars(node.body,add)
    }else if(t==='BlockStatement'||t==='StaticBlock'){open();own(node.body,add)}
    else if(t==='SwitchStatement'){open();for(const c of node.cases)own(c.consequent,add)}
    else if(t==='ForStatement'){open();own([node.init].filter(Boolean),add)}
    else if(t==='ForInStatement'||t==='ForOfStatement'){open();own([node.left],add)}
    else if(t==='CatchClause'){open();bind(node.param,add)}
    else if(t==='ClassExpression'&&node.id){open();add(node.id.name)}
    for(const [k,q] of parts(node)){
      if(!node.computed&&((t==='MemberExpression'&&k==='property')||(/^(Property|MethodDefinition|PropertyDefinition)$/.test(t)&&k==='key')))continue
      if(t==='LabeledStatement'&&k==='label')continue
      visit(q,inner,k,node)
    }
  }
  visit(tree,null)
  return out
}

test('the check itself finds a missing name and nothing else',()=>{
  const names=text=>strangers(text).map(([n])=>n)
  assert.deepEqual(names('const {min}=Math\nexport const f=a=>max(min(a,1),0)'),['max'])
  assert.deepEqual(names('import {a as b} from "x"\nexport {b}\nfor(const [k,v] of Object.entries(b)){var z=k+v}\nz;({k:b,b,[b]:1}).k;out:for(;;)break out'),[])
  assert.deepEqual(names('const f=({a:{b=1}={},...c})=>{try{b(c)}catch{}};a'),['a'])
  assert.deepEqual(names('switch(1){case 1:let q=2;q}\nq;class K{m(){return K}static s=missing}'),['q','missing'])
})

test('every name the game uses is declared somewhere',()=>{
  const bad=[]
  for(const file of readdirSync('src').filter(f=>f.endsWith('.js'))){
    let found
    try{found=strangers(readFileSync('src/'+file,'utf8'))}catch(e){bad.push(file+' cannot be read: '+e.message.split('\n')[0]);continue}
    for(const [name,line] of found)bad.push(`${file}:${line} ${name}`)
  }
  assert.deepEqual(bad,[])
})
