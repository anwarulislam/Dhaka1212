import {quote,sell} from './shop-economy.js'
import {capacity,goods,useItem} from './neighbourhood.js'
import {BIPONI_COUNTERS} from './biponi-layout.js'

export const counters={
  fabric:['Shirin apa','শিরিন আপা','Try a Boishakhi cut. Turn around and check the stitching.','বৈশাখেরটা পরে দেখুন। ঘুরে দেখলেই সেলাইটা বুঝবেন।','Try on clothes'],
  fuchka:['Rashed mama','রাশেদ মামা','How spicy? I keep a little extra tamarind for the regulars.','ঝাল কতটুকু দেব? পরিচিতদের জন্য একটু বেশি তেঁতুল রাখি।','Eat or pack a snack'],
  phone:['Tania','তানিয়া','The light test failed. Can you get all nine pads to light up?','লাইট টেস্টে আটকে গেছি। নয়টা বাতি জ্বালিয়ে দিতে পারবেন?','Fix a phone'],
  books:['Anis bhai','আনিস ভাই','Take a book home, or try my riddle of the day.','বই নিয়ে যান, নাকি আজকের ধাঁধার উত্তর দেবেন?','Browse & solve a riddle'],
  salon:['Sohel','সোহেল','Big wedding tonight? Sit down, let’s see what suits you.','রাতে বিয়ের দাওয়াত? বসেন, দেখি কোন ছাঁটটা মানায়।','Preview a haircut'],
  cinema:['Mala','মালা','The Goli Cup short is on. There are still a few balcony seats.','গলি কাপ চলছে। ব্যালকনিতে কয়েকটা সিট আছে।','Watch Goli Cup']
}

export const riddles=[
  ['শত শত দাঁত, তবু ভাত খাই না।','A hundred teeth and I never eat rice.',['Comb · চিরুনি','Key · চাবি','Fan · পাখা'],0],
  ['পা নেই, তবু চলি। দুই পাড় ছুঁয়ে থাকি।','No feet, yet I run. I touch both banks.',['Bridge · সেতু','River · নদী','Boat · নৌকা'],1],
  ['পেটে কথা, মুখে তালা। খুললে পড়ে সারা পাড়া।','Full of stories, silent when closed. Open me and the whole para reads.',['Radio · রেডিও','Shop · দোকান','Book · বই'],2],
  ['নিজে ভিজি, তোমায় শুকাই।','I get wet while drying you.',['Rain · বৃষ্টি','Towel · গামছা','Cloud · মেঘ'],1],
  ['শীতেও মাথায় ঘুরি, সুইচ টিপলেই থামি।','I whirl overhead even in winter. Touch a switch and I stop.',['Ceiling fan · পাখা','Kite · ঘুড়ি','Wheel · চাকা'],0]
]
export function readPass(raw){
  let data
  try{data=JSON.parse(raw)}catch{}
  const stamps=BIPONI_COUNTERS.map(c=>c.id).filter(id=>data?.stamps?.[id]===true)
  const day=key=>Number.isSafeInteger(data?.[key])?data[key]:-1
  const gifts=Array.from({length:6},(_,i)=>Number.isSafeInteger(data?.gifts?.[i])?data.gifts[i]:-1)
  return {gifts,stamps:Object.fromEntries(stamps.map(id=>[id,true])),riddle:day('riddle'),repair:day('repair')}
}

const branch=id=>['design','memoir'].includes(id)?'newmarket-books':'newmarket-fuchka'
export function marketOffer(g,key){
  const [bn,name,base]=goods[key]
  const {price,left,delivery}=quote(g,branch(key),key,base)
  return [bn,name,price,left,delivery]
}
export function order(g,bag,key,pack){
  if(!['fuchka','chotpoti','sherbet','memoir','design'].includes(key))return
  const [bn,name,price,left,delivery]=marketOffer(g,key)
  if(!left)return {error:'Sold out · Next delivery '+delivery}
  if(pack&&capacity(bag)>=8)return {error:'Your bag is full. Make room in G → Shoulder bag.'}
  if(g.cash<price)return {error:'Short by ৳'+(price-g.cash)+'. Tania pays for repairs downstairs.'}
  if(!sell(g,branch(key),key,price))return {error:'Sold out'}
  g.cash-=price
  bag[key]=(bag[key]||0)+1
  const receipt=pack?bn+' · '+name+' packed in your shoulder bag':useItem(g,bag,key)
  return {receipt:receipt+' · −৳'+price}
}

// Each lit segment affects its immediate neighbours in the keypad grid.
// Scramble from a completed board so that every generated test is solvable.
export function toggle(bits,i){
  if(!Number.isInteger(i)||i<0||i>8)return bits
  let mask=1<<i
  if(i>=3)mask|=1<<(i-3)
  if(i<6)mask|=1<<(i+3)
  if(i%3>0)mask|=1<<(i-1)
  if(i%3<2)mask|=1<<(i+1)
  return bits^mask
}
export const solved=511
export function phoneBoard(day){
  return [day%9,(day+5)%9,(day+7)%9].reduce(toggle,solved)
}
