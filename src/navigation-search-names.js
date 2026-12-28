// These labels complement the city's own names. A missing translation stays
// empty so directions can fall back to the label on the street itself.
const roads=[
  ['Tatibazar','তাঁতীবাজার','Tati Bazar','তাঁতিবাজার','তাতীবাজার'],
  ['Modhubag Bridge','মধুবাগ সেতু','Madhubag Bridge'],
  ['Gulshan Ave','গুলশান অ্যাভিনিউ','Gulshan Avenue'],
  ['Chitta Ranjan Avenue','চিত্তরঞ্জন অ্যাভিনিউ'],
  ['English Road','ইংলিশ রোড','ইংলিশ সড়ক'],
  ['Indira Road','ইন্দিরা রোড'],
  ['Maolana Bhasani Road','মওলানা ভাসানী রোড','Maulana Bhashani Road'],
  ['Gausul Azam Avenue','গাউসুল আজম অ্যাভিনিউ'],
  ['Begum Rokeya Sharani','বেগম রোকেয়া সরণী','Begum Rokeya Sarani','Rokeya Avenue','বেগম রোকেয়া সরণি'],
  ['Motijheel Road','মতিঝিল রোড'],
  ['Hare Road','হেয়ার রোড'],
  ['Kazi Nazrul Islam Avenue','কাজী নজরুল ইসলাম অ্যাভিনিউ','Kazi Nazrul Islam Ave'],
  ['Sayed Nazrul Islam Sharani','সৈয়দ নজরুল ইসলাম সরণি'],
  ['Sabrina Sobhan 4th Avenue Road','সাবরিনা সোবহান ৪র্থ অ্যাভিনিউ রোড'],
  ['Dhaka-Mymensingh Highway','ঢাকা–ময়মনসিংহ মহাসড়ক','Dhaka Mymensigh Highway','Dhaka-Mymensigh Highway','Dhaka - Mymensigh Highway'],
  ['Syed Mahbub Morshed Avenue','সৈয়দ মাহবুব মোর্শেদ অ্যাভিনিউ'],
  ['Titas Road','তিতাস রোড'],
  ['Pragati Sarani','প্রগতি সরণি','Progoti Sarani','প্রগতি সরণী'],
  ['Outer Circular Road','আউটার সার্কুলার রোড'],
  ['Inner Circular Road','ইনার সার্কুলার রোড'],
  ['Azimpur Road','আজিমপুর রোড'],
  ['Uttar Bhasantek Road','উত্তর ভাসানটেক রোড'],
  ['Dhaka Elevated Expressway','ঢাকা এলিভেটেড এক্সপ্রেসওয়ে'],
  ['New Airport Road','নতুন বিমানবন্দর সড়ক','নিউ এয়ারপোর্ট রোড'],
  ['Airport Road','বিমানবন্দর সড়ক','এয়ারপোর্ট রোড'],
  ['Old Airport Road','পুরাতন বিমানবন্দর সড়ক','ওল্ড এয়ারপোর্ট রোড'],
  ['Mirpur Road','মিরপুর রোড','মিরপুর সড়ক'],
  ['Beribadh Road','বেড়িবাঁধ রোড'],
  ['Kurmitola Road','কুর্মিটোলা রোড'],
  ['Hatirjheel Link Road','হাতিরঝিল লিংক রোড','Hatir Jheel Link Road'],
  ['Sonargaon Janapath','সোনারগাঁও জনপথ'],
  ['Jatrabari-Gulistan Flyover','যাত্রাবাড়ী–গুলিস্তান ফ্লাইওভার'],
  ['Purbachal Link Road','পূর্বাচল লিংক রোড'],
  ['Madani Avenue','মাদানী অ্যাভিনিউ'],
  ['Shahid Tajuddin Ahmad Avenue','শহীদ তাজউদ্দীন আহমদ অ্যাভিনিউ'],
  ['Satmasjid Road','সাতমসজিদ রোড','Sat Masjid Road'],
  ['Agargaon Link Road','আগারগাঁও লিংক রোড'],
  ['Dhaka-Mawa Expressway','ঢাকা–মাওয়া এক্সপ্রেসওয়ে'],
  ['DIT Road','ডিআইটি রোড'],
  ['Green Road','গ্রিন রোড','গ্রীন রোড'],
  ['Tajmahal Road','তাজমহল রোড'],
  ['Ring Road','রিং রোড'],
  ['Panthapath','পান্থপথ','Pantha Path'],
  ['Dholaikhal Road','ধোলাইখাল রোড'],
  ['Old Elephant Road','পুরাতন এলিফ্যান্ট রোড'],
  ['New Elephant Road','নতুন এলিফ্যান্ট রোড'],
  ['Kamal Ataturk Avenue','কামাল আতাতুর্ক অ্যাভিনিউ'],
  ['Kakrail Road','কাকরাইল রোড'],
  ['Kamalapur Road','কমলাপুর রোড','Kamalapur Rd','Kamlapur Road'],
  ['KawranBazar Road','কারওয়ান বাজার রোড','Karwan Bazar Road','Kawran Bazar Road'],
  ['Polashi Road','পলাশী রোড','Palashi Road'],
  ['Shahbag Road','শাহবাগ রোড','Shahbagh Road'],
  ['Lake Drive Road','লেক ড্রাইভ রোড'],
  ['Front Road','ফ্রন্ট রোড'],
  ['Ishakha Avenue','ঈশা খাঁ অ্যাভিনিউ','Isha Khan Avenue'],
  ['Kobi Faruk Sharani','কবি ফারুক সরণি','Kabi Faruk Sarani']
]
const lookup=new Map()
for(const row of roads)for(const label of row)lookup.set(label.toLowerCase().normalize(),row)
const labels=name=>lookup.get(name.toLowerCase().normalize())
export const streetAliases=name=>labels(name)||[]
export const banglaDigits=value=>String(value).replace(/[0-9]/g,d=>'০১২৩৪৫৬৭৮৯'[d])
export function streetNames(name=''){
  if(!name)return {bn:'',en:''}
  const pair=labels(name)
  if(pair)return {bn:pair[1],en:pair[0]}
  const numbered=/^(Road|Avenue)(?: No\.?)?\s*(\d+[A-Za-z]?)$/i.exec(name)
  if(numbered)return {bn:(numbered[1].toLowerCase()==='road'?'রোড ':'অ্যাভিনিউ ')+banglaDigits(numbered[2]),en:name}
  return /[\u0980-\u09ff]/.test(name)?{bn:name,en:''}:{bn:'',en:name}
}

const districts={
  'Old Dhaka':['পুরান ঢাকা','Puran Dhaka','পুরোনো ঢাকা'],
  Hatirjheel:['হাতিরঝিল','Hatir Jheel','Hatirjhil'],
  Gulshan:['গুলশান'],Dhanmondi:['ধানমন্ডি','Dhanmandi','ধানমণ্ডি'],Sadarghat:['সদরঘাট'],
  Farmgate:['ফার্মগেট','Farm Gate'],Shahbag:['শাহবাগ','Shahbagh'],Banani:['বনানী'],
  Badda:['বাড্ডা'],Uttara:['উত্তরা'],Mirpur:['মিরপুর'],Motijheel:['মতিঝিল','Motijhil'],
  Tejgaon:['তেজগাঁও','Tejgaun'],Mohammadpur:['মোহাম্মদপুর','Mohammedpur'],
  Lalbagh:['লালবাগ','Lalbag'],Ramna:['রমনা'],
  'Kawran Bazar':['কারওয়ান বাজার','Karwan Bazar','Kawran Bazaar','কাওরান বাজার'],
  Paltan:['পল্টন'],Bashundhara:['বসুন্ধরা','Basundhara'],
  Airport:['বিমানবন্দর','Biman Bandar','এয়ারপোর্ট'],Agargaon:['আগারগাঁও'],
  Khilgaon:['খিলগাঁও'],Kuril:['কুড়িল'],Kamalapur:['কমলাপুর','Kamlapur'],
  Azimpur:['আজিমপুর'],Cantonment:['ক্যান্টনমেন্ট','সেনানিবাস'],
  Keraniganj:['কেরানীগঞ্জ','কেরানিগঞ্জ'],Jatrabari:['যাত্রাবাড়ী','যাত্রাবাড়ি'],
  Pallabi:['পল্লবী'],Khilkhet:['খিলক্ষেত'],
  // Two areas inside the districts, see nikunja-names.js.
  Nikunja:['নিকুঞ্জ','Nikunjo'],'Nikunja 1':['নিকুঞ্জ ১','Nikunjo 1'],'Nikunja 2':['নিকুঞ্জ ২','Nikunjo 2']
}
export const districtAliases=name=>districts[name]||[]
export const districtName=(name,bn)=>bn&&districtAliases(name)[0]||name

export const searchKinds={
  district:['District','এলাকা'],street:['Street','রাস্তা'],shop:['Shop','দোকান'],
  university:['University','বিশ্ববিদ্যালয়'],mosque:['Mosque','মসজিদ','Masjid'],
  academy:['Academy','একাডেমি'],school:['School','স্কুল','বিদ্যালয়'],
  dining:['Restaurant','রেস্তোরাঁ','খাবার','রেস্টুরেন্ট','Cafe'],
  landmark:['Landmark','দর্শনীয় স্থান'],cycle:['Bicycle hire','সাইকেল ভাড়া'],
  flight:['Flying club','ফ্লাইং ক্লাব'],airport:['Airport','বিমানবন্দর'],
  rail:['Railway station','রেলওয়ে স্টেশন','Train station','রেলস্টেশন'],
  metro:['Metro station','মেট্রো স্টেশন','MRT Line 6','MRT 6','মেট্রোরেল']
}
const aliases={
  novotheatre:['Novotheatre','Planetarium','Dhaka Planetarium','Bhasani Novo Theatre','নভো থিয়েটার','প্ল্যানেটেরিয়াম'],'military-museum':['Bangladesh Military Museum','Shamorik Jadughor','বাংলাদেশ সামরিক জাদুঘর','Army Museum','আর্মি মিউজিয়াম'],
  nsu:['নর্থ সাউথ ইউনিভার্সিটি','এনএসইউ','North South','North South University Bashundhara'],
  brac:['BRACU','ব্র্যাক ইউনিভার্সিটি'],tsc:['টিএসসি','Teacher Student Center','Teacher Student Centre','TSC Auditorium','টিএসসি মিলনায়তন','Raju','Raju Bhashkorjo','Raju Memorial Sculpture','রাজু ভাস্কর্য','সন্ত্রাসবিরোধী রাজু স্মারক ভাস্কর্য'],
  // The campus as students call it.
  arts:['Kala Bhaban','Kola Bhobon','Arts Building','Aparajeyo Bangla','অপরাজেয় বাংলা','Bottola','Bot Tola','বটতলা'],
  library:['Central Library','DU Library','কেন্দ্রীয় গ্রন্থাগার','কেন্দ্রীয় লাইব্রেরি'],
  charukala:['Fine Arts','Charukola','Faculty of Fine Art','Faculty of Fine Arts','চারুকলা অনুষদ','Zainul Gallery','জয়নুল গ্যালারি'],
  hakim:['Hakim Chottor','Hakim Square'],doyel:['Doel Chattar','Doyel Chottor','Doel Square'],
  dhakagate:['Mir Jumla Gate','Mir Jumla’s Gate','Ramna Gate','মীর জুমলা গেট'],
  ruqayyah:['Rokeya Hall','Begum Rokeya Hall','Ruqayyah Hall','রোকেয়া হল'],
  smhall:['SM Hall','Salimullah Hall','এসএম হল'],
  sangsad:['Parliament','Parliament House','National Parliament','Jatiya Sangsad Bhaban','জাতীয় সংসদ ভবন','সংসদ ভবন','সংসদ'],
  'july-museum':['July Mass Uprising Memorial Museum','July Museum','July 36 Museum','জুলাই গণঅভ্যুত্থান স্মৃতি জাদুঘর','জুলাই স্মৃতি জাদুঘর','Ganabhaban Museum'],
  airport:['Shahjalal Airport','শাহজালাল বিমানবন্দর','HSIA','Hazrat Shahjalal International Airport','Dhaka Airport','DAC'],
  jamuna:['JFP'],mirpur:['Mirpur Stadium'],minar:['Shaheed Minar','শহিদ মিনার','Shahid Minar'],
  'baitul-mukarram':['Baitul Mukarram Masjid','Baitul Mokarram'],
  'kamalapur-rail':['Kamlapur Station','Kamalapur Station'],
  'airport-rail':['Airport Station','Biman Bandar Station'],
  ducsu:['ডাকসু','ডাকসু ভবন','DUCSU Building','Central Students’ Union'],modhu:['মধুর ক্যান্টিন','মধু','Madhur Canteen','Madhu Canteen'],
  // Old Dhaka is written in more than one way too.
  shankhari:['শাঁখারি বাজার','শাখারি বাজার','Shakhari Bazar','Sakhari Bazar','শাঁখারীবাজার','Shankhari Bazaar'],
  tatibazar:['তাঁতিবাজার','তাতিবাজার','তাতীবাজার','Tantibazar'],
  'tatibazar-lane':['তাঁতিবাজার • পাশের গলি','Tantibazar side lane'],
  chawk:['Chowk Bazar','Chawkbazar','Chowkbazar','চক বাজার'],
  'gulshan-lane':['Gulshan Night Market','Gulshan 2 Night Market','গুলশানের রাতের খাবার'],
  // Uttara and Nikunja, in the spellings people really type.
  'uttara-park':['Uttara Sector 7','Sector 7','Sector 7 Park','উত্তরা সেক্টর ৭','সেক্টর ৭','সেক্টর ৭ পার্ক','উত্তরা ৭ নম্বর সেক্টর'],
  'uttara-sector':['Sector 7','সেক্টর ৭','Uttara 7'],
  rajlaxmi:['Rajlaxmi','Rajlakshmi','Raj Lakshmi','Rajlokkhi','Rajluxmi','Rajlaxmi Market','রাজলক্ষ্মী','রাজলক্ষী','রাজলক্ষ্মি','রাজলক্ষ্মী মার্কেট','Rajlaxmi Overbridge','রাজলক্ষ্মী ওভারব্রিজ'],
  azampur:['Azampur','আজমপুর','Azampur Bazar','আজমপুর বাজার','BDR Market','বিডিআর মার্কেট'],
  'nikunja-1':['Nikunja','Nikunjo','নিকুঞ্জ','Nikunja 1','Nikunjo 1','নিকুঞ্জ ১','Nikunja Lake','নিকুঞ্জ লেক'],
  'nikunja-2':['Nikunja','Nikunjo','নিকুঞ্জ','Nikunja 2','Nikunjo 2','নিকুঞ্জ ২']
}
const shopKinds={
  tea:['চা','Cha','Tea stall'],tech:['মোবাইল','Electronics'],garage:['গ্যারেজ'],
  pharmacy:['ফার্মেসি','ওষুধ','Medicine'],books:['বই','Bookstore'],
  tailor:['দর্জি'],bakery:['বেকারি'],gym:['জিম'],hotel:['হোটেল']
}
export const siteAliases=site=>[site.id,...(aliases[site.id]||[])]
export const shopAliases=shop=>[shop.kind,...(shopKinds[shop.kind]||[])]
