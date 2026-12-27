// Paints the texture sheet of the TSC hall and the lettering for the front.
// node art/du/atlas.mjs [folder for the raw PNG files]
// Writes atlas.json (where every cell is) next to this script, and the
// compressed sheets to public/dhaka/du/.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright-core'
const here=new URL('.',import.meta.url),root=new URL('../../',here),raw=new URL('file://'+(process.argv[2]||root.pathname+'tmp/living-dhaka/hall-art/raw')+'/')
const out=new URL('public/dhaka/du/',root)
mkdirSync(raw,{recursive:true});mkdirSync(out,{recursive:true})
const font=(name,path,weight)=>`@font-face{font-family:"${name}";src:url(data:font/woff2;base64,${readFileSync(new URL('node_modules/'+path,root)).toString('base64')});font-weight:${weight}}`
// All four are free fonts under the SIL Open Font License.
const css=[
  font('Hall Bangla','@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2','100 900'),
  font('Hall Latin','@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2','100 1000')
].join('\n')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage()
  page.on('pageerror',e=>{console.error(e.stack);process.exitCode=1})
  await page.setContent('<style>'+css+'</style><p style="font-family:Hall Bangla">মিলনায়তন</p><p style="font-family:Hall Latin">Hall</p>')
  await page.evaluate(()=>Promise.all([400,700,800,900].flatMap(w=>[document.fonts.load(w+' 20px "Hall Bangla"','ক'),document.fonts.load(w+' 20px "Hall Latin"','A')])))
  await page.addScriptTag({content:readFileSync(new URL('atlas-paint.js',here),'utf8')})
  const png=async name=>Buffer.from((await page.evaluate(n=>window[n](),name)).split(',')[1],'base64')
  writeFileSync(new URL('atlas.png',raw),await png('sheet'))
  writeFileSync(new URL('lettering.png',raw),await png('lettering'))
  writeFileSync(new URL('atlas.json',here),JSON.stringify(await page.evaluate(()=>window.where)).replace(/("\w+":\{)/g,'\n $1')+'\n')
}finally{await browser.close()}
const webp=(size,q,name)=>execFileSync('cwebp',['-quiet','-q',String(q),'-m','6','-sharp_yuv',...(size<2048?['-resize',String(size),String(size)]:[]),new URL('atlas.png',raw).pathname,'-o',new URL(name,out).pathname])
webp(2048,88,'hall-2048.webp')
webp(1024,86,'hall-1024.webp')
