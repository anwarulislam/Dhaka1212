// Take the same pictures from two builds and measure how they differ.
// node scripts/perf-stills.mjs <A url> <B url> [quality] [shots] [name]
// Point both at one build first: that shows what differs by itself.
import {mkdir,writeFile} from 'node:fs/promises'
import {launch,page,record} from './perf-kit.mjs'

const [a,b,quality='High',wanted='',name='stills']=process.argv.slice(2)
// [name, route, frame at which to stop]
const shots=[['bike-start','start',330],['bike-ride','ride',620],['bus-near','car',420],['shahbag','shahbag',520],['nsu-rain-night','nsu',420],['rickshaw','rickshaw',560]]
  .filter(([n])=>!wanted||wanted.split(',').includes(n))
const touch=process.env.TOUCH?{dpr:Number(process.env.TOUCH)}:false,[width,height]=(process.env.SIZE||'1280x720').split('x').map(Number)
const out='tmp/performance/stills/'+name
await mkdir(out,{recursive:true})
const browser=await launch()
async function take(address,route,frames){
  const {page:p,errors}=await page(browser,{address,quality,touch,width,height})
  try{
    const run=await record(p,route,{frames,gpu:false})
    // Time stands still while late art, textures and buildings arrive.
    const shot=await p.evaluate(async()=>{
      for(let i=0;i<150;i++){await new Promise(requestAnimationFrame);g.frame(0)}
      g.frame(0)
      return g.canvas.toDataURL('image/png')
    })
    if(errors.length)throw Error(errors.join('\n'))
    const {x,z,calls,triangles}=run.rows.at(-1)
    return {shot,at:[x,z],calls,triangles}
  }finally{await p.context().close()}
}
try{
  const judge=await browser.newPage(),report=[]
  // Two shots at a time: pictures do not depend on speed, only on the step.
  const jobs=[...shots]
  await Promise.all([0,1].map(async()=>{
    for(let job;job=jobs.shift();){
      const [label,route,frames]=job
      const A=await take(a,route,frames),B=await take(b,route,frames)
      const result=await judge.evaluate(async([A,B])=>{
        const load=async url=>{const i=new Image();i.src=url;await i.decode();const c=new OffscreenCanvas(i.width,i.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height)}
        const [p,q]=[await load(A),await load(B)],n=p.width*p.height,d=new ImageData(p.width,p.height)
        let any=0,seen=0,sum=0,most=0
        for(let i=0;i<n*4;i+=4){
          const e=Math.max(Math.abs(p.data[i]-q.data[i]),Math.abs(p.data[i+1]-q.data[i+1]),Math.abs(p.data[i+2]-q.data[i+2]))
          any+=e>0;seen+=e>16;sum+=e;most=Math.max(most,e)
          d.data[i]=d.data[i+1]=d.data[i+2]=Math.min(255,e*6);d.data[i+3]=255
        }
        const c=document.createElement('canvas');c.width=p.width;c.height=p.height;c.getContext('2d').putImageData(d,0,0)
        return {changed:+(100*any/n).toFixed(3),visible:+(100*seen/n).toFixed(3),mean:+(sum/n).toFixed(4),max:most,diff:c.toDataURL()}
      },[A.shot,B.shot])
      const save=(tag,url)=>writeFile(out+'/'+label+'-'+quality+'-'+tag+'.png',Buffer.from(url.split(',')[1],'base64'))
      await Promise.all([save('a',A.shot),save('b',B.shot),save('diff',result.diff)])
      delete result.diff
      const row={shot:label,quality,samePlace:A.at.join()===B.at.join(),calls:[A.calls,B.calls],triangles:[A.triangles,B.triangles],...result}
      report.push(row);console.log(JSON.stringify(row))
    }
  }))
  await writeFile(out+'/report-'+quality+'.json',JSON.stringify(report,null,1))
}finally{await browser.close()}
