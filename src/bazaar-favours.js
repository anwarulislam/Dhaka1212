import {goods} from './neighbourhood.js'

// In visitor route order. Books and snacks can be brought from outside
// New Market as well. The same request pays once per Dhaka calendar day.
export const regulars=[
  ['Rupa','রূপা','design','My cousin needs a pattern for her first kurti. I promised I’d find one.','বোনের প্রথম কুর্তির নকশা খুঁজছি। কথা দিয়েছি এনে দেব।','She’ll add little flowers to the sleeves. Thank you!','হাতায় ছোট ছোট ফুল দেবে ও। ধন্যবাদ!'],
  ['Masud','মাসুদ','sherbet','Three buses from Mirpur and I’m parched. Know where to get rose sherbet?','মিরপুর থেকে তিনটা বাস বদলে আসছি। গোলাপের শরবত কোথায় পাই?','That hit the spot. I’ll tell my mates at the bus stand.','আহা, শান্তি! স্ট্যান্ডের সবাইকে আপনার কথা বলব।'],
  ['Asha','আশা','fuchka','I’m holding a place for my friends. I’d love a plate of fuchka.','বান্ধবীদের জন্য জায়গা রাখছি। এক প্লেট ফুচকা হলে ভালো হতো।','They’ll be jealous. You even brought the tamarind!','ওরা হিংসা করবে। তেঁতুলের পানিও এনেছেন!'],
  ['Kamal','কামাল','memoir','My father grew up by the river. I want to take him a book about old Dhaka.','বাবা বড় হয়েছেন নদীর পাড়ে। পুরান ঢাকার একটা বই নেব ওঁর জন্য।','He’ll read this out loud after dinner.','রাতের খাবারের পর বাবা এটা পড়ে শোনাবেন।'],
  ['Farid','ফরিদ','chotpoti','I left my lunch on the 8 o’clock bus. Is the chotpoti stall still open?','আটটার বাসে টিফিন রেখে এসেছি। চটপটির দোকানটা কি খোলা?','That’s lunch sorted! Tell them I sent you.','দুপুরের খাবার হয়ে গেল! দোকানে আমার কথা বলবেন।'],
  ['Joy','জয়','fuchka','Our show starts soon. Could you bring fuchka for the queue?','শো শুরু হবে এখনই। লাইনে দাঁড়িয়ে খাওয়ার জন্য ফুচকা এনে দেবেন?','You made it before the lights went out!','আলো নেভার আগেই চলে এলেন!']
]
export const supplier=key=>['design','memoir'].includes(key)?'books':'fuchka'
export const tip=key=>goods[key][2]+35
export function handover(g,pass,i){
  const row=regulars[i]
  if(!row||pass.gifts[i]===g.clock.ordinal)return false
  const key=row[2]
  if(!(g.outings.bag[key]>0))return false
  g.outings.bag[key]--
  g.cash+=tip(key);g.rep+=12
  pass.gifts[i]=g.clock.ordinal
  return true
}
