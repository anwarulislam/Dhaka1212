// PLACEHOLDER by the integrator so the hall can run before the recordings
// exist. The voices worker replaces this whole file. Silent, captions only.
export const cast={
  nabila:{bn:'নাবিলা',en:'Nabila',female:true,note:'moderator'},
  arif:{bn:'আরিফ',en:'Arif',female:false,note:'for the motion'},
  mitu:{bn:'মিতু',en:'Mitu',female:true,note:'against the motion'},
  sohel:{bn:'সোহেল',en:'Sohel',female:false,note:'asks from the back'},
  tapan:{bn:'তপন ভাই',en:'Tapan bhai',female:false,note:'stage hand'}
}
const line=(at,to,who,bn,en)=>({at,to,who,bn,en})
const talk=(id,kind,bn,en)=>({id,kind,bn,en,note:['পরীক্ষামূলক','Test item'],silent:true,seconds:60,clips:[{id:id+'-1',seconds:60}],
  people:{nabila:'lectern',arif:'left',mitu:'right',sohel:'floor'},
  lines:[line(1,6,'nabila','পেছনের সারি থেকে শুনতে পাচ্ছেন?','Can you hear me in the back row?'),
    line(8,18,'arif','পরীক্ষার সময় হলে পড়ার জায়গা থাকে না।','There is nowhere to study in the halls during exams.'),
    line(20,30,'mitu','রাতে যারা কাজ করেন, তাঁদের কথাও ভাবতে হবে।','We have to think of the people who work at night, too.'),
    line(33,40,'sohel','আমার একটা প্রশ্ন আছে।','I have a question.'),line(42,54,'nabila','ভালো প্রশ্ন। ধন্যবাদ সবাইকে।','Good question. Thank you all.')],
  crowd:[{at:18,to:20.5,what:'applause'},{at:30.5,to:33,what:'hands'},{at:54,to:59,what:'applause'}]})
export const programmes=[talk('library-hours','debate','রাতভর লাইব্রেরি?','A library open all night?'),
  talk('city-water','lecture','ঢাকার বৃষ্টি কোথায় যায়','Where Dhaka’s rain goes'),
  talk('recital','rehearsal','আবৃত্তির মহড়া','Recital rehearsal'),
  {id:'change-1',kind:'changeover',bn:'মঞ্চ প্রস্তুত হচ্ছে','en':'Setting up',note:['',''],silent:true,seconds:36,clips:[{id:'change-1',seconds:36}],
    people:{tapan:'stand'},lines:[line(2,5,'tapan','হ্যালো, মাইক টেস্ট, ওয়ান, টু…','Hello, mic test, one, two…')],crowd:[]}]
