// Private universities on the connected road mesh. OSM campus POIs and
// university address maps provide anchors, adjusted to fit the street blocks.
// The larger campuses have hand-composed courts. For smaller urban sites
// a study hall and shaded colonnade represent the university frontage.
import {northSouth} from './nsu-campus.js'
import {brac,aiub,iub,uiu,ewu,ulab,aust} from './uni-grounds.js'
import {southeast,buft,uttara,northern,worldUniversity,dhakaInternational} from './uni-north.js'
import {smuct,sonargaon} from './uni-city.js'
import {cityIndex} from './uni-registry.js'
export {remoteSites} from './uni-visits.js'
import {college} from './uni-court.js'

function campus(id,name,bn,x,z,yaw,w,d,spawn,meet,build){
  return {id,directory:cityIndex[id],name,bn,x,z,yaw,w,d,spawn,meet,build,university:true}
}
function hall(id,name,bn,x,z,yaw,w,d,floors,style,accent){
  return campus(id,name,bn,x,z,yaw,w,d,[0,d*.4],[3,d*.2],
    b=>college(b,{id,name,bn,w,d,floors,style,accent}))
}

export const sites=[
  {...campus('nsu','North South University','নর্থ সাউথ বিশ্ববিদ্যালয়',2660,-6157,.079,198,126),...northSouth},
  campus('brac','BRAC University','ব্র্যাক বিশ্ববিদ্যালয়',2483,-1451,1.43,142,160,[0,67],[-6,49],brac),
  campus('aiub','American International University-Bangladesh','আমেরিকান ইন্টারন্যাশনাল ইউনিভার্সিটি-বাংলাদেশ',2758,-6913,.214,162,158,[34,67],[36,42],aiub),
  campus('iub','Independent University, Bangladesh','ইন্ডিপেনডেন্ট ইউনিভার্সিটি, বাংলাদেশ',2823,-6175,.078,74,108,[0,43],[4,29],iub),
  campus('uiu','United International University','ইউনাইটেড ইন্টারন্যাশনাল ইউনিভার্সিটি',5081,-4340,-1.378,182,150,[0,61],[6,38],uiu),
  campus('ewu','East West University','ইস্ট ওয়েস্ট ইউনিভার্সিটি',2617,-965,-.491,92,78,[0,33],[4,19],ewu),
  campus('ulab','University of Liberal Arts Bangladesh','ইউনিভার্সিটি অব লিবারেল আর্টস বাংলাদেশ',-5268,-47,-.596,122,98,[0,39],[3,26],ulab),
  campus('aust','Ahsanullah University of Science and Technology','আহ্‌ছানউল্লা বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়',718,-401,-.33,95,79,[0,33],[5,20],aust),
  // Recent relocations are represented at the current campus, including
  // the two neighbouring Turag campuses near the BUFT bus stop.
  campus('seu','Southeast University','সাউথইস্ট ইউনিভার্সিটি',497,-999,2.9893,78,90,[0,36],[3,27],southeast),
  campus('buft','BGMEA University of Fashion & Technology','বিজিএমইএ ইউনিভার্সিটি অফ ফ্যাশন অ্যান্ড টেকনোলজি',-3943,-13891,-.3805,93,67,[0,27.5],[3,19],buft),
  campus('uu','Uttara University','উত্তরা ইউনিভার্সিটি',-3935,-13793,2.9229,76,60,[0,24],[3,18],uttara),
  campus('wub','World University of Bangladesh','ওয়ার্ল্ড ইউনিভার্সিটি অব বাংলাদেশ',-2947,-10143,1.4322,76,67,[0,30.5],[3,26.4],worldUniversity),
  campus('nub','Northern University Bangladesh','নর্দান ইউনিভার্সিটি বাংলাদেশ',1415,-11563,1.7467,75,64,[0,26],[4,17],northern),
  campus('diu','Dhaka International University','ঢাকা ইন্টারন্যাশনাল ইউনিভার্সিটি',4769,-3778,1.8014,97,78,[0,32],[3,21],dhakaInternational),
  hall('fiu','Fareast International University','ফারইস্ট ইন্টারন্যাশনাল ইউনিভার্সিটি',-4543,-12783,1.4431,69,59,7,'frame',0x25556b),
  hall('rud','Royal University of Dhaka','রয়েল ইউনিভার্সিটি অব ঢাকা',-532,143,-1.7009,39,39,7,'brick',0x164562),
  hall('buhs','Bangladesh University of Health Sciences','বাংলাদেশ ইউনিভার্সিটি অব হেলথ সায়েন্সেস',-4752,-2548,-2.0842,71,66,7,'veranda',0x136954),
  hall('isu','International Standard University','ইন্টারন্যাশনাল স্ট্যান্ডার্ড ইউনিভার্সিটি',674,-2247,-.3772,29,23,11,'glass',0x133867),
  hall('eub','European University of Bangladesh','ইউরোপিয়ান ইউনিভার্সিটি অব বাংলাদেশ',-5523,-2698,-1.9365,40,35,11,'timber',0x2f437a),
  hall('pau','Primeasia University','প্রাইমএশিয়া ইউনিভার্সিটি',255,-3704,2.9889,32,27,12,'glass',0x325686),
  hall('uap','University of Asia Pacific','ইউনিভার্সিটি অব এশিয়া প্যাসিফিক',-1077,570,-1.975,42,32,10,'timber',0x385b37),
  hall('bubt','Bangladesh University of Business and Technology','বাংলাদেশ ইউনিভার্সিটি অব বিজনেস অ্যান্ড টেকনোলজি',-4359,-5770,-1.30,72,68,11,'frame',0x204980),
  hall('iubat','IUBAT','ইন্টারন্যাশনাল ইউনিভার্সিটি অব বিজনেস এগ্রিকালচার অ্যান্ড টেকনোলজি',-950,-14300,-1.36,50,51,6,'veranda',0x216454),
  hall('uits','University of Information Technology and Sciences','ইউনিভার্সিটি অব ইনফরমেশন টেকনোলজি অ্যান্ড সায়েন্সেস',2669,-4601,-1.996,57,35,10,'frame',0x1c3e68),
  hall('stamford','Stamford University Bangladesh','স্টামফোর্ড ইউনিভার্সিটি বাংলাদেশ',852,1727,1.25,74,94,7,'veranda',0x10345e),
  hall('ndub','Notre Dame University Bangladesh','নটর ডেম বিশ্ববিদ্যালয় বাংলাদেশ',2180,3448,1.37,63,51,7,'brick',0x213656),
  hall('cub','Canadian University of Bangladesh','কানাডিয়ান ইউনিভার্সিটি অব বাংলাদেশ',2599,-1650,1.48,29,24,12,'glass',0xa32732),
  hall('atish','Atish Dipankar University','অতীশ দীপঙ্কর বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়',-2316,-11863,3.13,56,55,7,'frame',0x184b76),
  hall('asa','ASA University Bangladesh','আশা ইউনিভার্সিটি বাংলাদেশ',-3403,-1469,-.67,42,43,12,'glass',0x2a4879),
  hall('bu','Bangladesh University','বাংলাদেশ ইউনিভার্সিটি',-5555,-812,1.95,34,36,8,'brick',0x8e4128),
  hall('cwub','Central Women’s University','সেন্ট্রাল উইমেন্স ইউনিভার্সিটি',2050,4641,1.46,32,28,9,'veranda',0x625580),
  hall('biu','Bangladesh Islami University','বাংলাদেশ ইসলামী বিশ্ববিদ্যালয়',5309,3442,.026,63,72,8,'frame',0x1d6752),
  hall('prime','Prime University','প্রাইম ইউনিভার্সিটি',-4710,-3993,-1.465,43,37,9,'brick',0x284375),
  hall('miu','Manarat International University','মানারাত ইন্টারন্যাশনাল ইউনিভার্সিটি',2131,-3379,-1.436,49,48,6,'veranda',0x23645b),
  hall('uoda','University of Development Alternative','ইউনিভার্সিটি অব ডেভেলপমেন্ট অল্টারনেটিভ',-3357,912,2.31,23,20,7,'brick',0x2e6153),
  hall('ius','University of Scholars','ইউনিভার্সিটি অব স্কলার্স',289,-3747,1.4136,34,26,10,'glass',0x652d38),
  hall('pub','People’s University of Bangladesh','দ্য পিপলস ইউনিভার্সিটি অব বাংলাদেশ',-3020,-33,.036,38,25,6,'veranda',0x27566c),
  // Keep the legacy rabindra save key for TUCA at 97 Shah Makhdum Avenue.
  hall('rabindra','Tagore University of Creative Arts','টেগোর ইউনিভার্সিটি অব ক্রিয়েটিভ আর্টস',-1673,-12690,3.13,23,21,5,'timber',0x883e26),
  campus('smuct','Shanto-Mariam University of Creative Technology','শান্ত-মারিয়াম সৃজনশীল প্রযুক্তি বিশ্ববিদ্যালয়',-3089,-11642,-2.7202,66,57,[0,23],[3,14],smuct),
  campus('su','Sonargaon University','সোনারগাঁও ইউনিভার্সিটি',5879,256,1.3316,59,56,[0,23],[3,14],sonargaon),
  hall('tmu','The Millennium University','দ্য মিলেনিয়াম ইউনিভার্সিটি',1192,1920,.0322,28,24,7,'veranda',0x235539),
  hall('vub','Victoria University of Bangladesh','ভিক্টোরিয়া ইউনিভার্সিটি অব বাংলাদেশ',-1319,948,1.17,26,23,8,'glass',0x283b71),
  hall('presidency','Presidency University','প্রেসিডেন্সি ইউনিভার্সিটি',1733,-4030,1.7682,30,26,8,'veranda',0x982927),
  hall('cust','Central University of Science and Technology','সেন্ট্রাল ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি',-1688,-5331,-2.8667,37,28,7,'timber',0x326197),
  hall('akmu','Anwer Khan Modern University','আনোয়ার খান মডার্ন ইউনিভার্সিটি',-1892,-12856,-3.1344,29,24,7,'frame',0x913331),
  hall('zums','ZNRF University of Management Sciences','জেডএনআরএফ ইউনিভার্সিটি অব ম্যানেজমেন্ট সায়েন্সেস',1488,-4408,-1.3346,37,32,10,'glass',0x25295a),
  hall('micro','Microland University of Science and Technology','মাইক্রোল্যান্ড বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়',-1006,-12215,1.597,30,25,6,'brick',0x2d4461),
  hall('grameen','Grameen University','গ্রামীণ ইউনিভার্সিটি',-3016,-12638,-.3347,42,34,5,'timber',0x275347)
]
