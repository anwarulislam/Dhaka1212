// PLACEHOLDER by the integrator, replaced by the voices worker.
const mama=(id,bn,en)=>({id,who:'ফুচকা মামা',name:'Fuchka mama',bn,en,stall:'food',silent:true})
const cha=(id,bn,en)=>({id,who:'চা মামা',name:'Tea mama',bn,en,stall:'tea',silent:true})
const say=(id,who,name,bn,en)=>({id,who,name,bn,en,silent:true})
export const stall={call:[mama('c1','ফুচকা, ফুচকা! গরম গরম পুরি!','Fuchka! Fresh and crisp!')],
  order:[mama('o1','ঝাল কতটুকু দেব মামা?','How hot do you want it?')],
  serve:[mama('s1','নেন, সাবধানে ধরেন, টক পড়ে যাবে।','Here you go, careful, the tamarind spills.')],
  poor:[mama('p1','সমস্যা নাই, পরে আইসেন।','No problem, come back later.')],rain:[mama('r1','বৃষ্টি থামুক, তারপর ভাজা দিই।','Let the rain stop first.')]}
export const tea={call:[cha('t1','চা লাগবে মামা?','Tea?')],serve:[cha('t2','এই নেন, আদা দিছি একটু।','Here, I put some ginger in.')],poor:[cha('t3','পরে দিয়েন।','Pay me later.')]}
export const queue={welcome:[say('q1','রিমি','Rimi','বসেন, এখানে খালি আছে।','Sit, this one is free.')],
  eat:[say('q2','রিমি','Rimi','মামার টকটাই আসল।','It’s all about his tamarind water.')],hot:[say('q3','তানভীর','Tanvir','পানি দেন মামা, আপনার মুখ লাল হয়ে গেছে!','Water, quick, you’re all red!')]}
export const adda=[{id:'umbrella',lines:[say('a1','জিসান','Zisan','ছাতাটা বাসে ফেলে আসছি।','I left my umbrella on the bus.'),say('a2','লাবণ্য','Labanya','আবার? এই মাসে তিনটা হলো।','Again? That’s three this month.')]}]
export const usher=[say('u1','আয়োজক','Organiser','পেছন দিয়ে যান, সামনে আলোচনা চলছে।','Go round the back, they’re in the middle of it.')]
export const scoot=[say('u2','পাশের জন','Neighbour','বসেন, এখানে খালি আছে।','Sit down, it’s free.')]
