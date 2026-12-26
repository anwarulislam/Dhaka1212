// Playable segments of Dhaka routes. Coordinates use the offline OSM grid
// in metres. The route compiler moves each stop to a bus-accessible curb.
// References and deviations from real service are in docs/immersion.md.
const stops=[
  ['tongimill','Mill Gate','মিল গেট',-64,-15149],
  ['station','Station Road','স্টেশন রোড',207,-14819],
  ['tongi','Tongi','টঙ্গী',66,-13831],
  ['abd','Abdullahpur','আব্দুল্লাহপুর',121,-13325],
  ['dia','Dia Bari','দিয়াবাড়ি',-3333,-12265],
  ['house','House Building','হাউজ বিল্ডিং',60,-12695],
  ['azam','Azampur','আজমপুর',49,-12029],
  ['raj','Rajlakshmi','রাজলক্ষ্মী',22,-11635],
  ['jash','Jashimuddin','জসীমউদ্দীন',42,-11234],
  ['air','Airport','বিমানবন্দর',747,-10201],
  ['khil','Khilkhet','খিলক্ষেত',2036,-7760],
  ['kuril','Kuril Bishwa Road','কুড়িল বিশ্বরোড',1922,-6832],
  ['kc','Kuril Chourasta','কুড়িল চৌরাস্তা',2180,-6462],
  ['jamuna','Jamuna Future Park','যমুনা ফিউচার পার্ক',2205,-6014],
  ['bash','Bashundhara Gate','বসুন্ধরা গেট',2170,-5784],
  ['nadda','Nadda','নর্দা',2168,-5500],
  ['notun','Notun Bazar','নতুন বাজার',2395,-4169],
  ['bashtola','Bashtola','বাঁশতলা',2453,-3828],
  ['shahj','Shahjadpur','শাহজাদপুর',2496,-3573],
  ['uttar','Uttar Badda','উত্তর বাড্ডা',2610,-2862],
  ['badda','Badda','বাড্ডা',2618,-1988],
  ['merul','Merul Badda','মেরুল বাড্ডা',2574,-1307],
  ['rbridge','Rampura Bridge','রামপুরা ব্রিজ',2213,-887],
  ['ramp','Rampura Bazar','রামপুরা বাজার',1895,14],
  ['malrail','Malibagh Railgate','মালিবাগ রেলগেট',1350,1123],
  ['khilgaon','Khilgaon','খিলগাঁও',2414,1324],
  ['basabo','Basabo','বাসাবো',2843,2311],
  ['mugda','Mugdapara','মুগদাপাড়া',2921,3186],
  ['sayed','Sayedabad','সায়েদাবাদ',2986,4950],
  ['jatra','Jatrabari','যাত্রাবাড়ী',3452,5508],
  ['dhola','Dholairpar','ধোলাইপাড়',3583,6367],
  ['posto','Postogola','পোস্তগোলা',3314,7558],
  ['she','Shewra','শেওড়া',1528,-6580],
  ['mes','MES','এমইএস',800,-6202],
  ['staff','Staff Road','স্টাফ রোড',376,-5756],
  ['banani','Banani','বনানী',135,-3925],
  ['kakali','Kakali','কাকলী',148,-3821],
  ['chair','Chairman Bari','চেয়ারম্যান বাড়ি',10,-3074],
  ['moha','Mohakhali','মহাখালী',-160,-2026],
  ['nab','Nabisco','নাবিস্কো',88,-1074],
  ['sat','Sat Rasta','সাতরাস্তা',141,-238],
  ['mog','Moghbazar','মগবাজার',370,1238],
  ['mouch','Mouchak','মৌচাক',1241,1573],
  ['mal','Malibagh Mor','মালিবাগ মোড়',1451,1752],
  ['kamal','Kamalapur','কমলাপুর',2551,3035],
  ['tt','TT Para','টিটিপাড়া',2702,3815],
  ['manik','Manik Nagar','মানিকনগর',2948,4175],
  ['shanti','Shantinagar','শান্তিনগর',1201,2035],
  ['kak','Kakrail','কাকরাইল',847,2488],
  ['paltan','Paltan','পল্টন',1000,3305],
  ['mot','Motijheel','মতিঝিল',2240,3422],
  ['gpo','GPO','জিপিও',1088,3564],
  ['golap','Golap Shah Mazar','গোলাপ শাহ মাজার',988,3870],
  ['naya','Naya Bazar','নয়াবাজার',870,5051],
  ['ray','Ray Saheb Bazar','রায়সাহেব বাজার',1151,5137],
  ['sadar','Sadarghat','সদরঘাট',1050,5870],
  ['mir12','Mirpur 12','মিরপুর ১২',-3622,-7145],
  ['mir11','Mirpur 11','মিরপুর ১১',-3451,-6198],
  ['mir10','Mirpur 10','মিরপুর ১০',-3200,-5297],
  ['kazi','Kazipara','কাজীপাড়া',-2752,-4131],
  ['shew','Shewrapara','শেওড়াপাড়া',-2491,-3394],
  ['agar','Agargaon','আগারগাঁও',-2162,-1766],
  ['bijoy','Bijoy Sarani','বিজয় সরণি',-1103,-550],
  ['khamar','Khamarbari','খামারবাড়ি',-1642,97],
  ['farm','Farmgate','ফার্মগেট',-990,202],
  ['kawran','Kawran Bazar','কারওয়ান বাজার',-711,1079],
  ['bangla','Bangla Motor','বাংলামোটর',-549,1563],
  ['shah','Shahbag','শাহবাগ',-468,2415],
  ['press','Press Club','প্রেস ক্লাব',699,3351],
  ['guli','Gulistan','গুলিস্তান',1215,3941],
  ['ful','Fulbaria','ফুলবাড়িয়া',1053,4141]
]
export const busStops=Object.fromEntries(stops.map(([id,name,bn,x,z])=>[id,{id,name,bn,x,z}]))
const common='house azam raj jash air khil kuril'
const east='kc jamuna bash nadda notun bashtola shahj uttar badda merul rbridge ramp malrail'
const south='khilgaon basabo mugda sayed jatra'
const west='she mes staff banani kakali chair moha nab sat mog mouch mal'
function service(id,name,bn,route,display,variant=id){
  const calls=route.split(' '),via=display.split(' ')
  return {id,name,bn,variant,calls,via}
}
export const lines=[
  service('raida','Raida','রাইদা','abd '+common+' '+east+' '+south,'kuril badda ramp'),
  service('balaka','Balaka','বলাকা','tongimill station tongi abd '+common+' '+west+' kamal tt manik sayed','moha mog kamal'),
  service('victor','Victor Classic','ভিক্টর ক্লাসিক','kuril '+east+' mouch mal shanti kak paltan gpo golap naya ray sadar','badda ramp paltan'),
  service('bihanga','Bihanga','বিহঙ্গ','mir12 mir11 mir10 kazi shew agar bijoy khamar farm kawran bangla shah press guli ful naya ray sadar','farm shah guli'),
  service('brtc','BRTC','বিআরটিসি','abd '+common+' '+west+' shanti kak paltan mot','air moha kak'),
  service('raida','Raida','রাইদা','dia '+common+' '+east+' '+south+' dhola posto','kuril ramp jatra','raida-dia')
]
export function busBoard(line,direction=1){
  const reverse=direction<0,via=line.via.map(id=>busStops[id])
  if(reverse)via.reverse()
  const start=busStops[line.calls.at(reverse?-1:0)],end=busStops[line.calls.at(reverse?0:-1)]
  return {id:line.id,name:line.name,bn:line.bn,direction,variant:line.variant,from:start.name,fromBn:start.bn,to:end.name,toBn:end.bn,via:via.map(p=>p.name).join(' · '),viaBn:via.map(p=>p.bn).join(' · ')}
}
