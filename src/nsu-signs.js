// Native campus metres. The three large English names are already modelled
// in relief on the two academic buildings and the library's angled lintel.
export function wayfinding(b){
  const ink=0x173351,white=0xfff3db,gold=0xffc449,red=0xa62b40
  function plaque(x,y,z,yaw,w,h,label){
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    b.box(x,y,z,w,h,.062,ink,'metal',yaw)
    b.box(x,y+h,z,w,.034,.068,gold,'metal',yaw)
    b.sign(x+.04*dx,y,z+.04*dz,w,h,label,ink,white,yaw)
  }

  // The east stairs from the sunken courtyard are on opposite hands.
  plaque(-11.2,-.6,-6.918,0,4.18,.59,'NAC   ·   উত্তর ভবন   ↗')
  plaque(-11.2,-.6,15.318,Math.PI,4.18,.59,'↖   দক্ষিণ ভবন   ·   SAC')
  plaque(-17.2,-.49,15.28,Math.PI,3.25,.52,'EXIT   ·   বের হওয়ার পথ')

  // The middle arch is recessed. Mount the sign on its glass transom.
  plaque(53.31,3.51,3.61,Math.atan2(-10,-9),2.72,.47,'কেন্দ্রীয় গ্রন্থাগার')

  // A student debate banner on the rail above the court stair landing.
  const west=-Math.PI/2
  b.box(-5.69,-.83,4.2,7,1.82,.04,red,'plain',west)
  b.sign(-5.73,-.18,4.2,4.6,1,'বিতর্ক উৎসব','transparent',white,west)
  b.sign(-5.73,-.7,4.2,4.74,.48,'NSU  DEBATE  FESTIVAL','transparent',gold,west)
  for(const y of [-.82,.95])b.box(-5.72,y,4.2,7,.045,.044,gold,'metal',west)
  for(const s of [-1,1]){
    const z=4.2+s*2.9
    b.beam(-5.71,.95,z,-5.44,1.04,z,.027,ink)
    for(const i of [-1,1])for(const j of [-1,1])
      b.beam(-5.743,.06+i*.53,z,-5.743,.06,z+j*.39,.028,gold)
    b.box(-5.747,-.075,z,.025,.27,.21,gold,'plain')
  }
}
