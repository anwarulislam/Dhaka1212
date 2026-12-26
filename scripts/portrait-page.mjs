// Shared pieces of the character checks: one local server, one browser at a
// time, and a way to serve the character modules as they were before 0.20.
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {execFileSync} from 'node:child_process'
import {mkdirSync,rmSync,writeFileSync,readFileSync} from 'node:fs'

export const base='5e4a18d'
const lock='/tmp/dhaka020-gpu.lock',owner=lock+'/owner',me='portraits '+process.pid

// Browser runs share one graphics chip with other work on this machine.
// Wait for a free turn and only ever remove a lock taken by this process.
export async function gpu(work,patience=40*60e3){
  const until=Date.now()+patience
  for(let said=false;;said=true){
    try{mkdirSync(lock);break}catch(e){
      if(e.code!=='EEXIST'||Date.now()>until)throw e
      if(!said)console.log('Waiting for '+lock)
      await new Promise(r=>setTimeout(r,2500))
    }
  }
  writeFileSync(owner,me)
  const release=()=>{try{if(readFileSync(owner,'utf8')===me)rmSync(lock,{recursive:true})}catch{}}
  process.once('exit',release)
  for(const s of ['SIGINT','SIGTERM'])process.once(s,()=>process.exit(1))
  try{return await work()}finally{release()}
}
export async function serve(){
  const server=await createServer({server:{port:5503,strictPort:true,host:'127.0.0.1',hmr:false,watch:null},logLevel:'error'})
  await server.listen()
  return {url:'http://127.0.0.1:5503/',close:()=>server.close()}
}
export const launch=()=>chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio',
  ...(process.platform==='darwin'?['--use-angle=metal']:[])]})

// Every module this work may touch, taken from the commit it started from.
const old=()=>execFileSync('git',['ls-tree','--name-only',base,'src/'],{encoding:'utf8'}).split('\n')
  .filter(f=>/^src\/(human-[\w-]+|streetlife-people)\.js$/.test(f))
export async function useBaseline(page){
  const files=new Map(old().map(f=>[f,execFileSync('git',['show',base+':'+f],{encoding:'utf8',maxBuffer:1<<26})]))
  // Only the bare "three" specifier needs Vite's resolved address.
  let three
  await page.route(/\/src\/(human-[\w-]+|streetlife-people)\.js/,async route=>{
    const file=new URL(route.request().url()).pathname.slice(1)
    if(!files.has(file))return route.continue()
    three??=(await (await page.request.get(new URL('/src/human-skin.js',route.request().url()).href)).text())
      .match(/from\s*["']([^"']*three[^"']*)["']/)?.[1]
    if(!three)throw Error('Could not resolve three through the server')
    await route.fulfill({contentType:'text/javascript',body:files.get(file).replace(/from\s*(['"])three\1/g,"from '"+three+"'")})
  })
}
