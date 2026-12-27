// The sixteen stations of MRT Line 6 from north to south, with the names the
// operator uses (dmtcl.gov.bd, station list, read on 27 December 2026).
// The id never changes. Tickets, jobs and saves keep the id, never a position
// in this list.
export const stops=[
  ['uttara-north','Uttara North','উত্তরা উত্তর'],
  ['uttara-center','Uttara Center','উত্তরা সেন্টার'],
  ['uttara-south','Uttara South','উত্তরা দক্ষিণ'],
  ['pallabi','Pallabi','পল্লবী'],
  ['mirpur-11','Mirpur 11','মিরপুর-১১'],
  ['mirpur-10','Mirpur 10','মিরপুর-১০'],
  ['kazipara','Kazipara','কাজীপাড়া'],
  ['shewrapara','Shewrapara','শেওড়াপাড়া'],
  ['agargaon','Agargaon','আগারগাঁও'],
  ['bijoy-sarani','Bijoy Sarani','বিজয় সরণি'],
  ['farmgate','Farmgate','ফার্মগেট'],
  ['karwan-bazar','Karwan Bazar','কারওয়ান বাজার'],
  ['shahbag','Shahbag','শাহবাগ'],
  ['dhaka-university','Dhaka University','ঢাকা বিশ্ববিদ্যালয়'],
  ['secretariat','Bangladesh Secretariat','বাংলাদেশ সচিবালয়'],
  ['motijheel','Motijheel','মতিঝিল']
].map(([id,name,bn],index)=>({id,name,bn,index}))
const byId=new Map(stops.map(s=>[s.id,s]))
// Until this line was drawn in full it had five stations, counted from the
// south, and tickets were called rail-0 to rail-4.
const five=['shewrapara','kazipara','mirpur-10','mirpur-11','pallabi']
const plain=s=>s.toLowerCase().replace(/[^a-z0-9ঀ-৿]+/g,'')
// A station from any reference that was ever in use: its id, a ticket id, an
// old number, or a name in English or Bangla. Unknown references give null.
export function stationId(ref){
  if(ref==null)return null
  if(typeof ref==='object')return stationId(ref.id??ref.name)
  if(typeof ref==='number')return five[ref]??null
  const key=String(ref).replace(/^rail-/,'')
  if(byId.has(key))return key
  if(/^\d+$/.test(key))return five[Number(key)]??null
  const name=plain(key)
  return stops.find(s=>name&&(plain(s.name)===name||plain(s.bn)===name||plain(s.id)===name))?.id??null
}
export const stationInfo=ref=>byId.get(stationId(ref))
const digits='০১২৩৪৫৬৭৮৯'
export const bangla=n=>String(n).replace(/\d/g,d=>digits[d])
