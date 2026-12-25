// Six of the original street names now belong to one resident each on Lane
// 12. Newcomers get their own names. Contacts saved before 0.17 keep the
// name their player already knows, even when a Lane 12 resident shares it.
const men=[['Sohel','সোহেল'],['Rubel','রুবেল'],['Shahin','শাহিন'],['Faisal','ফয়সাল'],['Nayeem','নাঈম'],['Mizan','মিজান'],
  ['Liton','লিটন'],['Tareq','তারেক'],['Mamun','মামুন'],['Alamgir','আলমগীর'],['Rashed','রাশেদ'],['Sajib','সজীব'],['Bappi','বাপ্পি'],['Jamal','জামাল']]
const women=[['Lima','লিমা'],['Sharmin','শারমিন'],['Nasrin','নাসরিন'],['Poly','পলি'],['Salma','সালমা'],['Tania','তানিয়া'],
  ['Rima','রিমা'],['Keya','কেয়া'],['Mousumi','মৌসুমী'],['Shathi','সাথী'],['Nipa','নিপা'],['Afroza','আফরোজা'],['Lucky','লাকী'],['Sumi','সুমি']]
const original=[['Hasib','হাসিব'],['Tisha','তিশা'],['Munir','মুনীর'],['Ratul','রাতুল'],['Jui','জুঁই'],['Mita','মিতা'],['Hannan','হান্নান'],
  ['Shakila','শাকিলা'],['Raka','রাকা'],['Aziz','আজিজ'],['Kamal','কামাল']]
const pool=id=>[1,4,5,7,8].includes(id)?women:men
export const aliases=men.length
export function aliasFor(id,path){
  if(!path)return 0
  const place=path.edgeId??Math.round(path.x||0)*31+Math.round(path.z||0)
  let h=Math.imul(place+1,0x45d9f3b)^Math.imul((path.side||0)+3,0x2545f491)^Math.imul(id+7,0x119de1f3)
  h=Math.imul(h^(h>>>15),0x45d9f3b)
  return 1+((h^(h>>>16))>>>0)%aliases
}
// Alias 0 is a contact from before 0.17.
export function personName(id,alias=0){
  const [name,bn]=alias>0&&alias<=aliases?pool(id)[alias-1]:original[id]||original[0]
  return {name,bn}
}
