// Draws the pier art and packs it: node art/piers/render.mjs
// Writes public/dhaka/piers/*.webp and the map of the pictures in
// src/pier-art-atlas.json. Needs Google Chrome, ffmpeg and cwebp.
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {cell} from './kit.mjs'
import {shoot} from './look.mjs'
import {W,H,pictures} from './pictures.mjs'
import {cityPictures} from './pictures-city.mjs'
import {height541,pillar541,sheets,width541} from './papers.mjs'

const root=fileURLToPath(new URL('../../',import.meta.url)),out=join(root,'public/dhaka/piers'),size=2048,gap=6
// Broad washes and stains need fewer pixels than print.
const reduce={washA:.6,washB:.6,wash541:.6,grimeA:.6,grimeB:.6}
const everywhere=['tuition','room','blood','lost','sums','film','scrapA','scrapB','scrapC','scrapD','ban','washA','washB','grimeA','grimeB',...Array.from({length:10},(_,i)=>'digit'+i)]
const books={
  campus:{pictures,papers:[...everywhere,'tutor','stage','seats','vote','wash541','plaque']},
  city:{pictures:cityPictures,papers:everywhere}
}
// Rows of equal height, the tallest first. Wall pictures have a clear rim of
// their own and stand edge to edge.
function pack(items){
  let x=0,y=0,row=0
  for(const i of [...items].sort((a,b)=>b.h-a.h||b.w-a.w)){
    if(x+i.w>size){x=0;y+=row;row=0}
    if(y+i.h>size)throw Error('The sheet is full at '+i.name)
    i.x=x;i.y=y;x+=i.w+(i.wall?0:gap);row=Math.max(row,i.h+(i.wall?0:gap))
  }
  return items
}
const dir=mkdtempSync(join(tmpdir(),'piers-'))
mkdirSync(out,{recursive:true})
const atlas={},jobs=[]
for(const [book,{pictures:walls,papers}] of Object.entries(books)){
  const items=pack([
    ...Object.entries(walls).map(([name,draw])=>({name,w:W,h:H,real:[W,H],draw,wall:true})),
    ...papers.map(name=>{const [w,h,draw]=sheets[name],k=reduce[name]||1;return {name,w:Math.round(w*k),h:Math.round(h*k),real:[w,h],draw}})
  ])
  atlas[book]={}
  // Pixels in the sheet, then the size it was drawn at.
  for(const i of items)atlas[book][i.name]=[i.x,i.y,i.w,i.h,...(i.real[0]===i.w?[]:i.real)]
  jobs.push({name:book,w:size,h:size,body:items.map(i=>'<svg x="'+i.x+'" y="'+i.y+'" width="'+i.w+'" height="'+i.h+'" viewBox="0 0 '+i.real.join(' ')+'" overflow="hidden">'+i.draw()+'</svg>').join('')})
}
jobs.push({name:'pier-541',w:width541,h:height541,body:cell(0,0,width541,height541,pillar541())})
await shoot(jobs.map(j=>({...j,path:join(dir,j.name+'.png')})))
const quiet={stdio:['ignore','ignore','ignore']}
for(const {name,w,h} of jobs){
  const png=join(dir,name+'.png'),raw=join(dir,name+'.raw'),clean=join(dir,name+'-clean.png')
  execFileSync('ffmpeg',['-y','-i',png,'-f','rawvideo','-pix_fmt','rgba',raw],quiet)
  // Clear pixels take the tone of the concrete, so small copies of the
  // picture get no dark rim.
  const px=readFileSync(raw)
  for(let i=0;i<px.length;i+=4)if(px[i+3]<6){px[i]=170;px[i+1]=166;px[i+2]=157;px[i+3]=0}
  writeFileSync(raw,px)
  execFileSync('ffmpeg',['-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i',raw,clean],quiet)
  for(const k of [1,2]){
    const file=join(out,name+(k===1?'':'-small')+'.webp')
    execFileSync('cwebp',['-quiet','-exact','-m','6','-q',k===1?'76':'80','-alpha_q','70',...(k===1?[]:['-resize',String(w/2),String(h/2)]),clean,'-o',file])
    console.log(file.slice(root.length),Math.round(statSync(file).size/1024)+' KB')
  }
}
rmSync(dir,{recursive:true})
writeFileSync(join(root,'src/pier-art-atlas.json'),JSON.stringify({size,sheets:atlas}).replaceAll('],"','],\n"')+'\n')
