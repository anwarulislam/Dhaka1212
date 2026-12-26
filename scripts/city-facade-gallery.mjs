// Build one self-contained before and after page from two capture folders.
//   node scripts/city-facade-gallery.mjs before after
import {readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
const [a='before',b='after']=process.argv.slice(2),root='tmp/architecture/'
const pairs=[
  ['tatibazar','Tatibazar, Old Dhaka','Row houses with iron verandas and raking struts on the left. The right side is a landmark set outside this work. Pavement and banner height stay as they were.'],
  ['shop-door-dhanmondi','A playable tea shop, Dhanmondi','The doorway, sign and shop line are untouched. Only the storeys above changed.'],
  ['motijheel-left','Motijheel offices','Ribbon windows, egg-crate concrete and pale piers replace one repeated glass grid.'],
  ['mohammadpur-left','Mohammadpur homes','Bowed verandas, brick, cement and mint stand side by side.'],
  ['dhanmondi','Dhanmondi apartments','Brick with pale slabs, window boxes, planters and walled compounds.'],
  ['gulshan-left','Gulshan offices','Stone piers and framed glass over the same forecourts.'],
  ['pallabi','Pallabi, Mirpur','Mint and rose paint, spandrel bands and a mill with a coloured stair tower.'],
  ['badda','Badda crossing','Hooded windows, caged verandas and a round corner block.'],
  ['keraniganj','Keraniganj','Riverside shophouses, shutters and iron rails.'],
  ['mohammadpur-roofs','Mohammadpur from above','Cement flanks, stair heads, tanks and parapets.'],
  ['tatibazar-roofs','Old Dhaka from above','Near roofs and distant blocks now share one skyline.'],
  ['tatibazar-night','Tatibazar at night','Shop light leads. Homes stay quieter.'],
  ['mohammadpur-night','Mohammadpur at night','Curtained rooms glow warm, a few per building.'],
  ['tatibazar-blackout','Load shedding, Tatibazar','Every ordinary window and sign goes dark, as before.'],
  ['mohammadpur-rain','Mohammadpur in the monsoon','The same wet streets and reflections, with new fronts.']
]
// Open each slider where most of the new work shows.
const start={tatibazar:12,'tatibazar-roofs':12,'tatibazar-night':12,'tatibazar-blackout':12,'mohammadpur-rain':8,'motijheel-left':20,'mohammadpur-left':20,'gulshan-left':18,dhanmondi:30,'mohammadpur-roofs':15}
// Shrink each still, so the page stays light enough to send to a phone.
const image=async(folder,id)=>'data:image/jpeg;base64,'+execFileSync('ffmpeg',['-loglevel','error','-i',root+folder+'/'+id+'.jpg','-vf','scale=1280:-2','-q:v','5','-f','image2','-c:v','mjpeg','-'],{maxBuffer:2e7}).toString('base64')
const cards=[]
for(const [id,title,note] of pairs){
  const [p,q]=await Promise.all([image(a,id),image(b,id)])
  cards.push(`<section><h2>${title}</h2><p>${note}</p><figure style="--cut:${start[id]??35}%"><img src="${p}" alt="${title} before"><img class="new" src="${q}" alt="${title} after"><b>Before</b><b class="r">After</b><input type="range" min="0" max="100" value="${start[id]??35}" aria-label="Compare ${title}" oninput="this.parentNode.style.setProperty('--cut',this.value+'%')"></figure></section>`)
}
await writeFile(root+'gallery.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dhaka 1212 facades, before and after</title>
<style>body{margin:0;background:#f3efe6;color:#26221d;font:17px/1.5 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:28px 16px 60px}h1{font-size:30px;line-height:1.15;margin:0 0 6px}h2{font-size:20px;margin:38px 0 2px}p{margin:0 0 10px;color:#5b534a}figure{position:relative;margin:0;aspect-ratio:16/9;overflow:hidden;border-radius:6px;background:#222}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.new{clip-path:inset(0 0 0 var(--cut))}figure:after{content:"";position:absolute;top:0;bottom:0;left:var(--cut);width:2px;background:#fff}b{position:absolute;top:10px;left:10px;background:#0009;color:#fff;font-size:13px;padding:3px 9px;border-radius:4px}.r{left:auto;right:10px}input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}</style>
<main><h1>Dhaka 1212 facades, before and after</h1><p>Each pair uses the same camera, time and weather. Drag across a picture to compare. Traffic and people move freely between runs.</p>${cards.join('')}</main></html>`)
console.log('Wrote',root+'gallery.html',pairs.length,'pairs',((await readFile(root+'gallery.html')).length/1e6).toFixed(1)+' MB')
