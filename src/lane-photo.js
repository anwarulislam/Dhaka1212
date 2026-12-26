import {cast} from './lane-people.js'
import {ids} from './lane-story.js'

// The family portrait. Like Rupa's print it lives outside the wallet, which
// is saved every few seconds. The wallet only remembers which picture it was.
const key='dhaka-lane-portrait'
export const size=[720,480]
// Two rows in front of the launches, in Sadarghat's own metres. The last
// place is kept for whoever took the trouble to be there.
export const group={at:[0,14.6],jui:[-.36,0],ratul:[.36,0],mita:[-1.12,.05],hasib:[1.12,.05],munir:[-.78,-.78],hannan:[.78,-.78],hero:[1.86,.12]}
export function keepPrint(id,image){
  try{localStorage.setItem(key,JSON.stringify({id,image}));return true}catch{return false}
}
export function readPrint(id){
  try{
    const data=JSON.parse(localStorage.getItem(key))
    if(data?.id===id&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.image))return data.image
  }catch{}
}
let painted
// Another browser, an older save slot or a stranger behind the camera all
// lead here: the same six people, drawn by hand.
export function paint(){
  if(painted||typeof document==='undefined')return painted
  const c=document.createElement('canvas');[c.width,c.height]=size
  const x=c.getContext('2d'),sky=x.createLinearGradient(0,0,0,300)
  sky.addColorStop(0,'#e9a75c');sky.addColorStop(1,'#f6dcae')
  x.fillStyle=sky;x.fillRect(0,0,720,480)
  x.fillStyle='#7f98a0';x.fillRect(0,262,720,70);x.fillStyle='#cbbd9f';x.fillRect(0,326,720,154)
  for(const [y,h,color] of [[120,54,'#f3efe2'],[178,54,'#f3efe2'],[234,44,'#1d6b50']]){
    x.fillStyle=color;x.fillRect(60,y,600,h);x.fillStyle='#40545b'
    if(y<230)for(let i=0;i<15;i++)x.fillRect(78+i*39,y+14,26,26)
  }
  x.fillStyle='#1d6b50';x.fillRect(250,92,220,30);x.fillStyle='#fff';x.font='700 20px "Noto Sans Bengali",sans-serif';x.textAlign='center';x.fillText('এম ভি রূপসী বাংলা',360,114)
  const person=(id,px,py,s)=>{
    const hex='#'+cast[id].wedding[1].toString(16).padStart(6,'0')
    x.fillStyle='#0002';x.beginPath();x.ellipse(px,py+4,46*s,9*s,0,0,7);x.fill()
    x.fillStyle=hex;x.beginPath();x.roundRect(px-34*s,py-150*s,68*s,150*s,[30*s,30*s,8,8]);x.fill()
    x.fillStyle='#8c5a3d';x.beginPath();x.arc(px,py-176*s,24*s,0,7);x.fill()
    x.fillStyle=id==='munir'?'#f2efe4':'#1c1512';x.beginPath();x.arc(px,py-183*s,25*s,Math.PI,0);x.fill()
    if(id==='jui'||id==='mita'){x.fillStyle=id==='jui'?'#d9a441':'#f0e2bd';x.fillRect(px-34*s,py-146*s,18*s,96*s)}
  }
  for(const [id,px] of [['munir',262],['hannan',458]])person(id,px,398,1)
  for(const [id,px] of [['mita',196],['jui',312],['ratul',408],['hasib',524]])person(id,px,442,1.12)
  return painted=c.toDataURL('image/jpeg',.9)
}
export const print=w=>w.portrait==='taken'?w.photo&&readPrint(w.photo)||paint():undefined
export const present=mask=>ids.filter((_,i)=>mask&(1<<i))
