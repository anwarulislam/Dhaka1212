// Local metres in the street graph. Use the same style for buildings,
// transport and the pavement so details do not change as the camera turns.
export function districtStyle(x,z){
  if(z>3780&&z<6450&&x>-2680&&x<2370&&z>3610+.22*Math.abs(x-350))return 'old'
  if(x>245&&x<2780&&z< -1570&&z> -5230&&z< -1570-.32*Math.abs(x-1520))return 'gulshan'
  if(z< -3090&&x< -1600&&z> -9470&&x< -1600-.17*Math.abs(z+6240))return 'mirpur'
  return 'central'
}

// Named zones inside those styles, each with its own buildings, kerb,
// furniture and sound. The first zone that holds a point wins, so the narrow
// ones stand above the wide ones. A `ring` is a closed outline and a `line`
// the middle of an avenue with `half` metres to either side; both follow the
// lakes, canals and roads of the street graph. See docs/district-kits.md.
export const zones=[
  {id:'shankhari',name:'Shankhari Bazar and Tati Bazar',ring:[[780,5150],[965,5150],[965,5505],[1080,5535],[1080,5615],[780,5615]]},
  {id:'chawk',name:'Chawk Bazar',ring:[[-690,4640],[-240,4640],[-240,5090],[-690,5090]]},
  {id:'gulshan-avenue',name:'Gulshan Avenue and its two circles',half:36,line:[[1710,-2270],[1698,-2310],[1700,-2380],[1709,-2460],[1724,-2600],[1733,-2700],[1730,-2822],[1723,-2970],[1706,-3076],[1668,-3262],[1619,-3437],[1507,-3765],[1447,-3883],[1405,-3961],[1340,-4160],[1257,-4404],[1157,-4697],[1092,-4880]]},
  {id:'gulshan-avenue',half:105,line:[[1447,-3885],[1452,-3880]]},
  {id:'gulshan-avenue',half:95,line:[[1702,-2290],[1706,-2285]]},
  {id:'gulshan-avenue',half:32,line:[[1080,-3750],[1253,-3804],[1394,-3846],[1451,-3877]]},
  {id:'banani-commercial',name:'Banani Road 11 and Kamal Ataturk Avenue',half:32,line:[[56,-3493],[1131,-3330]]},
  {id:'banani-commercial',half:32,line:[[94,-3839],[181,-3825],[317,-3803],[460,-3780],[675,-3745],[860,-3725],[1010,-3730]]},
  {id:'uttara-highstreet',name:'Both sides of the highway in Uttara, and the avenues between the sectors',half:58,line:[[510,-10560],[300,-10824],[165,-11010],[60,-11160],[33,-11206],[10,-11274],[-3,-11360],[-4,-11427],[8,-11667],[14,-11776],[27,-11928],[36,-12005],[51,-12260],[61,-12400],[61,-12570],[58,-12760],[68,-12860],[110,-13070],[132,-13200],[115,-13350]]},
  {id:'uttara-highstreet',half:30,line:[[24,-12012],[-458,-11962],[-621,-11946]]},
  {id:'uttara-highstreet',half:30,line:[[47,-12015],[571,-12034]]},
  {id:'uttara-highstreet',half:30,line:[[15,-11208],[-458,-11274],[-663,-11302]]},
  {id:'uttara-highstreet',half:32,line:[[71,-12762],[-176,-12754],[-343,-12748],[-572,-12741],[-932,-12732],[-1179,-12726],[-1650,-12718],[-1800,-12719]]},
  {id:'uttara-highstreet',half:28,line:[[-942,-13280],[-937,-12737],[-923,-12450],[-915,-12180]]},
  {id:'airport-road',name:'Airport Road',half:62,line:[[1896,-8500],[1862,-8642],[1822,-8756],[1772,-8855],[1695,-8962],[1655,-9042],[1560,-9175],[1300,-9512],[1140,-9735],[1052,-9860],[975,-9965],[880,-10070],[724,-10263],[510,-10560]]},
  {id:'nikunja-1',name:'Nikunja 1',ring:[[1590,-7190],[1580,-6930],[1690,-6785],[1850,-6790],[1960,-6930],[2060,-7200],[2045,-7462],[1790,-7468],[1770,-7270]]},
  {id:'nikunja-2',name:'Nikunja 2',ring:[[1700,-7470],[2040,-7470],[2000,-7700],[1955,-7940],[1925,-8140],[1885,-8490],[1560,-8490],[1430,-8370],[1500,-8170],[1560,-8040],[1650,-7860],[1700,-7640]]},
  {id:'banani-residential',name:'Residential Banani',ring:[[250,-4330],[420,-4420],[690,-4450],[770,-4300],[830,-4190],[965,-4150],[965,-3600],[1010,-3480],[1110,-3350],[1130,-3290],[1010,-3180],[760,-3060],[560,-3060],[250,-3040]]},
  {id:'gulshan-residential',name:'Residential Gulshan and Baridhara',ring:[[830,-5010],[760,-4560],[860,-4330],[1010,-4190],[1010,-3580],[1080,-3440],[1230,-3310],[1400,-3070],[1490,-2900],[1480,-2540],[1300,-2420],[1230,-2230],[1290,-2000],[1480,-1760],[1500,-1580],[1960,-1580],[2000,-2100],[2060,-2700],[2110,-3200],[2160,-3560],[2400,-3900],[2400,-5220],[1560,-5220]]},
  {id:'uttara-sector',name:'The planned sectors of Uttara',ring:[[-1800,-12960],[-1800,-12180],[-1640,-11600],[-1060,-11540],[-1040,-11330],[-760,-11290],[-150,-11200],[420,-10460],[640,-10420],[620,-11000],[610,-12900],[150,-13330],[-560,-13380],[-1000,-13320],[-1400,-13130]]},
  // Everything else inside the old town.
  {id:'old-lanes',name:'The other lanes of the old town',style:'old'}
]
for(const zone of zones){
  const points=zone.ring??zone.line
  if(!points)continue
  const pad=zone.half??0,xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  zone.box=[Math.min(...xs)-pad,Math.min(...zs)-pad,Math.max(...xs)+pad,Math.max(...zs)+pad]
}
function inside(ring,x,z){
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)odd=!odd
  }
  return odd
}
function beside(line,half,x,z){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    if((x-a-u*t)**2+(z-b-v*t)**2<half*half)return true
  }
  return false
}
// The id of the zone at a point, or undefined in the rest of the city.
export function zoneAt(x,z){
  for(const zone of zones){
    if(zone.style){if(districtStyle(x,z)===zone.style)return zone.id;continue}
    const {box}=zone
    if(x<box[0]||x>box[2]||z<box[1]||z>box[3])continue
    if(zone.ring?inside(zone.ring,x,z):beside(zone.line,zone.half,x,z))return zone.id
  }
}
