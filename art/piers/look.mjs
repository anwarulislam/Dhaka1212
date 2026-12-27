// Turns vector pictures into pixels in headless Chrome, and shows a contact
// sheet while drawing: node art/piers/look.mjs out.png campus|city [name ...]
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import {cell} from './kit.mjs'
const modules=new URL('../../node_modules/',import.meta.url)
const face=(name,file,weight)=>'@font-face{font-family:"'+name+'";'+(weight?'font-weight:'+weight+';':'')+'src:url(data:font/woff2;base64,'+readFileSync(new URL(file,modules)).toString('base64')+')}'
// All three faces are under the SIL Open Font License.
const fonts=()=>face('Noto Sans Bengali','@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2','100 900')+
  face('DM Sans Variable','@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2','100 900')+face('Anton','@fontsource/anton/files/anton-latin-400-normal.woff2')
export async function shoot(sheets){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    for(const {body,w,h,path,ground} of sheets){
      const page=await browser.newPage({viewport:{width:w,height:h}})
      await page.setContent('<style>'+fonts()+'body{margin:0;background:'+(ground||'transparent')+'}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+body+'</svg>')
      await page.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())))
      await page.screenshot({path,omitBackground:!ground})
      await page.close()
    }
  }finally{await browser.close()}
}
if(import.meta.url==='file://'+process.argv[1]){
  const [out,file,...names]=process.argv.slice(2),{pictures,W,H}=await import('./pictures.mjs')
  const all=file==='city'?(await import('./pictures-city.mjs')).cityPictures:pictures
  const list=names.length?names:Object.keys(all),cols=Math.min(3,list.length),rows=Math.ceil(list.length/cols)
  await shoot([{body:list.map((k,i)=>cell(i%cols*(W+12)+6,Math.floor(i/cols)*(H+12)+6,W,H,all[k]())).join(''),w:cols*(W+12),h:rows*(H+12),path:out,ground:'#a7a39a'}])
}
