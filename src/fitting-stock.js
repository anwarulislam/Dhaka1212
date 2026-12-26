const lengths={cloth:4,salon:3}
const valid=(mode,index)=>Number.isInteger(index)&&index>=0&&index<lengths[mode]
const patterns=['blue','red']

export function grantEmbroidery(closet,persona,pattern){
  const entry=closet[persona]
  if(!entry||!patterns.includes(pattern))return false
  entry.patterns??=[]
  if(!entry.patterns.includes(pattern))entry.patterns.push(pattern)
  entry.embroidery=pattern
  return true
}

export function fittingStock(mode,persona){
  const woman=persona===1
  if(mode==='salon')return [
    [woman?'খোঁপা':'নিজের ছাঁট',woman?'Twisted bun':'Original cut',60],
    [woman?'বব কাট':'ছোট ছাঁট',woman?'Short bob':'Close crop',60],
    [woman?'পনিটেল':'সাইড পার্ট',woman?'Low ponytail':'Side sweep',60]
  ]
  return [
    ['নিজের পোশাক',['Rider jacket','Press kit','Camp shirt'][persona],0],
    ['নীল কাঁথা',woman?'Kantha kameez':'Kantha panjabi',275],
    ['পহেলা বৈশাখ',woman?'Boishakhi kurti':'Boishakhi panjabi',360],
    ['বিয়েবাড়ি',woman?'Wedding kameez':'Wedding koti',495]
  ]
}

// Only clothing is owned. Haircuts stay in the city-guide save so the
// home hairstylist and the salon always quote against the same last cut.
export function wardrobe(raw){
  let data
  try{data=JSON.parse(raw)}catch{}
  return [0,1,2].map(i=>{
    const prior=data?.[i]
    const owned=Array.isArray(prior?.owned)?[...new Set([0,...prior.owned.filter(n=>valid('cloth',n))])]:[0]
    const entry={owned,wearing:owned.includes(prior?.wearing)?prior.wearing:0}
    if(Array.isArray(prior?.patterns)){
      const unlocked=[...new Set(prior.patterns.filter(p=>patterns.includes(p)))]
      if(unlocked.length){
        entry.patterns=unlocked
        entry.embroidery=unlocked.includes(prior.embroidery)?prior.embroidery:null
      }
    }
    return entry
  })
}

export function quote(mode,persona,index,closet,hair,cash){
  if(!valid(mode,index)||!closet[persona])return null
  const collection=closet[persona]
  const owned=mode==='cloth'&&collection.owned.includes(index)
  const wearing=index===(mode==='cloth'?collection.wearing:hair)
  const [bn,name,price]=fittingStock(mode,persona)[index]
  const cost=owned||wearing?0:price
  return {bn,name,owned,wearing,cost,short:Math.max(0,cost-cash)}
}

export function fit(g,closet,mode,persona,index){
  if(persona!==g.persona)return false
  const item=quote(mode,persona,index,closet,g.outings.getHair(persona),g.cash)
  if(!item||item.wearing||item.short)return false
  g.cash-=item.cost
  if(mode==='cloth'){
    const collection=closet[persona]
    if(!item.owned)collection.owned.push(index)
    collection.wearing=index
  }else g.outings.setHair(persona,index)
  g.saveWallet()
  return true
}
