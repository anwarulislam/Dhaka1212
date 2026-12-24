import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle=metal']})
try{
const page=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||810}})
page.on('console',msg=>console.log(msg.type(),msg.text().slice(0,1200)))
page.on('pageerror',msg=>console.log('error',msg.stack))
await page.goto('http://127.0.0.1:1212/',{waitUntil:'networkidle'})
const shot=name=>page.screenshot({path:'tmp/'+name+'.jpg',quality:91})
console.log(await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl2');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
if(!process.argv[2])await shot('menu')
else{
 await page.locator('#'+process.argv[2]).click()
 await page.waitForFunction(()=>!document.getElementById('hud').hidden,null,{timeout:35000})
 await page.waitForTimeout(1700)
 await shot('play')
 for(const arg of process.argv.slice(3)){
 const [key,ms,name]=arg.split(',')
 if(key==='eval')await page.evaluate(ms)
 else{await page.keyboard.down(key);await page.waitForTimeout(+ms||100);await page.keyboard.up(key)}
 if(name){await page.waitForTimeout(350);await shot(name)}
 }
 await page.evaluate(()=>console.log('Game:',document.getElementById('hud').innerText))
}
}finally{await browser.close()}
