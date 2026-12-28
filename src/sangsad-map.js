// The Parliament precinct in one frame: metres from the middle of the Assembly
// building, u to the right and v towards Manik Mia Avenue. Outlines are from
// OpenStreetMap (ODbL, like the base map), so the lake, the drives, the plaza
// and the members' hostels lie where they lie in Dhaka.
export const frame={x:-2185,z:-262,yaw:.086}
const c=Math.cos(frame.yaw),s=Math.sin(frame.yaw)
export const toWorld=(u,v)=>({x:frame.x+c*u+s*v,z:frame.z-s*u+c*v})
export const fromWorld=(x,z)=>[(x-frame.x)*c-(z-frame.z)*s,(x-frame.x)*s+(z-frame.z)*c]

// Two plots, because the avenue and Lake Road do not run parallel. The first
// follows the avenue and holds the public edge and the great lawn. The second
// follows Lake Road and holds the building, the lake and the plaza.
const slope=Math.atan(.0379)
export const avenue={u:-27,v:310.1,w:746,d:196,yaw:frame.yaw-slope}
export const precinct={u:-53.5,v:-5,w:877,d:482,yaw:frame.yaw}
export const centre=plot=>toWorld(plot.u,plot.v)
// A plot's own axes, seen from this frame, and back.
export function plotted(plot){
  const t=plot.yaw-frame.yaw,a=Math.cos(t),b=Math.sin(t)
  return {turn:-t,to:(u,v)=>[(u-plot.u)*a-(v-plot.v)*b,(u-plot.u)*b+(v-plot.v)*a],
    from:(x,z)=>[plot.u+a*x+b*z,plot.v-b*x+a*z]}
}
// The fence keeps a strip of pavement outside it, for everybody.
export const strip=6.2
export const front=u=>plotted(avenue).from(0,avenue.d/2-strip)[1]+(u-avenue.u)*Math.tan(slope)
export const back=-238.6
// The grounds between their west and their east side, and the straight part of
// the fence along the avenue.
export const sides=[-489.6,484.6],lawn=[-462.15,340]

// Drives, with the gates where they meet the avenue.
export const drives=[
  {w:7,line:[[-113,front(-113)],[-113,133]]},{w:7,line:[[106,front(106)],[106,133]]},
  {w:7,line:[[-489.6,132.9],[-374.3,132.1],[-240,130.4],[106,128.4],[342,126.8],[479.5,125.9]]},
  {w:6,line:[[-113,254],[106,253]]},
  {w:5,line:[[-489.6,25],[-371.3,27.6]]},{w:5,line:[[-374.3,129],[-371.3,27.6],[-369.9,-40.8]]},
  {w:5,line:[[-237.1,127],[-234.4,24.1]]},{w:5,line:[[-372.8,86.1],[-235.7,83.2]]},
  {w:5,line:[[265.8,124],[263.9,15.4],[377.7,11.6],[378.1,-94.3],[448.3,-93.1],[451.8,back]]},
  // Outside the fence: from the shut west gate to Mirpur Road, and to Lake Road.
  {w:7,low:true,line:[[-490,132.9],[-587.6,130.9]]},{w:5,low:true,line:[[-493.4,129.4],[-493.4,-255]]}]
export const gates=[{u:-113,w:9},{u:106,w:9}]
// The tour stays on this side of the inner drive. North of it are the lake
// and the members' homes.
export const inner=121.5
// The lawn runs on to Mirpur Road in the west and to Begum Rokeya Sarani in the
// east, in shapes that no plot can have. The fence there: from the avenue round
// to the shut west gate, and from Lake Road down to the avenue.
export const corner=[[lawn[0],front(lawn[0])],[-479.4,376],[-560.7,190],[-541,190],[-541,138],[sides[0],138]]
export const flank=[[sides[1],back],[475.6,406],[462,417.3],[lawn[1],front(lawn[1])]]
// Both again, each beginning and ending a little inside a plot.
export const rims=[[[-398,front(-398)],...corner],[[383,back],...flank,[338,front(338)]]]
// All of the grounds inside the fence.
export const yard=[[sides[0],back],...flank,...corner]
// Between the west side and Mirpur Road the staff have their houses, which the
// city draws. The ground there is ours. It lies lower than the lawn and the
// pavement and runs on a little under both.
export const quarter=[[sides[0]+1.5,back-17],[sides[0]+1.5,139.5],[-539.5,139.5],[-539.5,191.5],[-562,191.5],[-566,186],[-596.5,116],[-621.5,60],
  [-648,0],[-674,-60],[-699.5,-120],[-721.5,-180],[-741,-240],[-744,-253.5]]
// Gates that stay shut, and which way they look.
export const shut=[[10,back,Math.PI],[451.8,back,Math.PI],[sides[0],132.9,-Math.PI/2],[479.5,125.9,Math.PI/2]]
// The pavement outside: along the avenue, round the west, round the east and
// on Lake Road. It ends under the city's own footpath, so no bare strip is left.
const from=-393,out=(u,d)=>[u,front(u)+d]
export const kerbs=[
  [out(lawn[1],9.7),out(90,8),out(-115,11.4),out(from,9.8)],
  [[-565,190],[-487.6,369.6],[-481.5,379.2],[-466.3,387.3],[-440,391.6],out(from,9.8)],
  [out(lawn[1],9.7),[346,425.9],[354,422.3],[361,420.8],[467.5,422.1],[472,427],[474.2,432],[474,436.4],[478,437.2],[479.4,433],[479.6,424],[479.9,400],[481.1,372],[482.9,250],[485.7,90],[486.8,-38],[488.9,-230],[488.9,back]],
  [[488.9,back],[488.9,back-8.5],[383,back-9],[sides[0],back-18.2]]]
export const kerbside=[[out(from,0),out(lawn[1],0),...kerbs[0]],[out(from,0),...corner.slice(0,3),...kerbs[1]],[...flank,...kerbs[2]],[[sides[0],back],...kerbs[3]]]
// Across Lake Road lies the crescent lake of the park, which the city draws. Its
// near shore, from east to west, the paving between it and the footpath, and
// the far shore where the park begins.
export const shore=[[353.2,-278.7],[350.1,-277],[120.3,-277.7],[119.1,-286.8],[3.6,-286.7],[-118.8,-287.3],[-119.6,-277.3],[-333.3,-278.7]]
export const promenade=[[489,-274.5],[489,-277.8],[354,-277.8],[352,-279.5],[121.5,-279.5],[120.4,-288],[-120,-288.5],[-121,-279.5],[-332.5,-279.5],[-332.5,-274.5]]
export const farShore=[[-261.4,-309.6],[-161.3,-329.1],[-80.3,-338.1],[-4.8,-340.7],[93.2,-336.2],[183.5,-324.4],[255.6,-310.2],[353.7,-283.7]]
// The park itself. The city paints lawns with the photo of its asphalt, which
// makes them nearly black, so this one gets the grass of the grounds. In the
// west it runs on under the bank of the canal, which the museum draws.
export const park=[[-262.4,-308.6],[-347.2,-287],[-348.4,-317],[-345.4,-656],[480.7,-651.1],[487.1,-434.8],[485.4,-402.8],[487.6,-277.3],
  [355,-277.3],[353,-282.4],[255.4,-309],[183.3,-323.2],[93.1,-335],[-4.8,-339.5],[-80.2,-336.9],[-161.1,-327.9],[-261.2,-308.4]]
// The city draws its footpath street by street, with slits and open corners
// where two of them meet. A little lower than the road the paving runs on under
// both, in strips along such an edge.
export const skirts=(line,paved,reach=3)=>line.slice(1).map((p,i)=>{
  const a=line[i],l=Math.hypot(p[0]-a[0],p[1]-a[1]),x=(p[0]-a[0])/l,z=(p[1]-a[1])/l
  const side=paved((a[0]+p[0])/2+z*.3,(a[1]+p[1])/2-x*.3)?-1:1,at=([u,v],k,d)=>[u+x*k+z*side*d,v+z*k-x*side*d]
  const early=i?-reach:0,late=i<line.length-2?reach:0
  return [at(a,early,-.5),at(p,late,-.5),at(p,late,reach),at(a,early,reach)]
})
// Bare ground where the children of the staff play.
export const fields=[[[-482.4,-226],[-458.6,-226],[-475.9,-25.9],[-484.7,-26]],[[348.8,-54],[349.4,-86.3],[365.8,-85.5],[365.8,-53.1]],
  [[399.8,-162.1],[414.6,-161.9],[414.5,-134.5],[400.2,-134]],[[415.7,22.5],[446.3,25.1],[444.1,56.8],[419.5,55.2]],[[413.5,-27.6],[433.8,-28],[432.9,-10.6],[412.5,-10.7]]]

export const lake=[[154,-78],[154.2,-81.3],[281,-209],[313.4,-208.5],[314.1,-237],[386.5,-237],[386.5,-209.3],[349.7,-210.8],
  [349.1,-171.3],[317.9,-172.4],[315.9,-123.8],[272.7,-125.3],[271.3,-96.9],[237.5,-98.8],[234.9,-56.7],[204.4,-58.3],
  [201.6,-12.9],[153,-15.5],[150.1,10.6],[139,12.9],[134.4,9.8],[131.6,9.5],[128.8,9.9],[124.2,12.7],[120.4,11.9],
  [117.2,56.1],[89.7,55.8],[89.7,101.4],[88.2,106.2],[87.8,110.6],[54.9,110.4],[54.5,114.8],[-2.1,116.5],[-7.6,116.1],
  [-15.6,113.2],[-50.6,112.4],[-50.4,109.6],[-85.4,108.8],[-84.2,43.6],[-219.1,43.5],[-218.5,17.8],[-183.3,16.4],
  [-182.4,-32.4],[-227.2,-34],[-227.7,-80.2],[-269.3,-80.4],[-269.5,-123.8],[-307.1,-126.4],[-304.7,-166.3],
  [-311.4,-171.8],[-365.5,-173.7],[-363.6,-231],[-480.7,-231.4],[-480.7,-237],[-341,-237],[-170.3,-64.2],[-53.5,-64.5],[-41.5,-82.2]]

// The one house the map has on the lawn, by the foot bridge over Mirpur Road.
export const lodge=[[-538.9,221.6],[-525.8,216.1],[-516.3,238.9],[-529.4,244.4]]
// Members' hostels and offices along the stepped shore, all of dark red brick,
// and four low houses of the staff near the west gate.
export const hostels=[{h:6,low:true,p:lodge},
  {h:5,low:true,p:[[-443.3,3.3],[-437.3,3.8],[-437.8,9.2],[-430.7,9.8],[-431.4,17],[-452.6,15.2],[-452,8],[-443.8,8.7]]},
  {h:5,low:true,p:[[-402.7,4],[-396.8,5.1],[-397.3,10.6],[-390.2,11.2],[-390.8,18.3],[-412,16.5],[-411.4,9.4],[-403.3,10.1]]},
  {h:6,low:true,p:[[-416.3,58.4],[-393.7,58.1],[-393.4,73.5],[-416,74.2]]},{h:6,low:true,p:[[-451.9,58],[-429.3,57.7],[-429.1,73.1],[-451.6,73.9]]},
  {h:11,ring:true,p:[[140.8,17.5],[142.4,17.6],[144.4,14],[146.7,11.9],[151.8,10.8],[157.1,12.3],[160.6,17],[160.9,20.3],[160.1,23.5],[155.8,28.1],[159.6,29.5],[159.2,58.6],[145.6,57.9],[144.8,41.4],[143.7,41.3],[142.3,44.5],[139.8,47.6],[136.4,48.9],[133.1,49.7],[129.8,49.4],[126.7,47.6],[122.3,41.7],[122,38.3],[122.8,35.1],[124.2,32],[127.1,29.4],[130.6,28.1],[126.9,26.7],[122.9,21.9],[122.1,18.6],[124.2,12.7],[128.8,9.9],[134.4,9.8],[139,12.9]]},
  {h:11,p:[[94.8,60.7],[112.9,60.6],[112.9,73.8],[108.6,73.4],[108.3,88.7],[124.2,89],[124.4,73.7],[120,73.8],[120,60.6],[139.8,60.7],[139.8,73.4],[134.3,73.4],[134.7,88.8],[139,88.7],[138.9,102.9],[94.6,102.4],[94.6,89.2],[100,89.1],[99.7,73.7],[94.8,73.8]]},
  {h:11,p:[[162,-11.9],[180.1,-11.5],[180.1,1.1],[175.1,1.2],[175.4,16.6],[191.4,16.3],[191,1.5],[187.2,1.2],[187.2,-12],[206.4,-12],[206.4,1.1],[201.4,1.3],[201.3,16.1],[205.6,16.5],[206.1,30.2],[161.6,30.2],[161.7,16.5],[166.7,17],[166.9,1.6],[162,1.2]]},
  {h:11,p:[[207.2,-52.5],[225.3,-52.6],[225.3,-40],[220.9,-39.8],[220.6,-24.4],[236.6,-24.8],[236.8,-39.5],[233,-39.8],[233,-52.5],[252.1,-52.4],[252.2,-39.9],[247.2,-39.7],[247,-24.4],[251.4,-24.6],[251.3,-10.9],[207.4,-10.8],[207.4,-24],[212.4,-24],[212.1,-39.4],[207.1,-39.4]]},
  {h:11,p:[[275.3,-122.4],[326.6,-119.7],[324.4,-75.9],[271.4,-78.3],[270.4,-53.7],[238,-55.4],[239.5,-95.9],[274,-94]]},
  {h:11,p:[[390.8,-235.3],[439.6,-234.9],[439.4,-188.9],[390.7,-189.2],[390.6,-169.5],[352.8,-169.4],[353.3,-207.2],[390.5,-206.7]]},
  {h:11,p:[[320.6,-167.4],[365.6,-165.1],[363.7,-124.6],[318.4,-125.9]]},
  {h:9,p:[[-217.8,66.6],[-227.6,65.8],[-227.1,53.2],[-215.6,53.7],[-215.5,47.1],[-204.6,46.9],[-204,53],[-180.4,52.9],[-179.9,47.4],[-168.9,46.8],[-168.4,52.8],[-145.3,53.1],[-145.4,47.1],[-134.9,46.9],[-135,53.5],[-111.4,53.8],[-111.3,46.7],[-100.5,47.6],[-101,53.7],[-88.3,53.1],[-87.9,67.4],[-98.3,67.6],[-98.5,76.4],[-109.9,76.5],[-114.3,68.4],[-132.4,69.1],[-132.5,76.2],[-147.3,76.5],[-147.4,70],[-167.6,69.4],[-168.2,76.4],[-183.5,75.6],[-183.5,68.5],[-202,68],[-201.7,76.3],[-217.5,75.5]]},
  ...[[-341.5,-137],[-296.5,-92.5],[-253.5,-49],[-210.5,-5.5]].map(([x,z])=>({h:9,p:[[-14,-7],[-7,-14],[7,-14],[7,-8],[14,-7],[14,7],[7,8],[7,14.5],[-14,14.5],[-14,3],[-23,3],[-23,-10],[-14,-10]].map(([a,b])=>[x+a,z+b])}))]

export function inside(poly,x,z){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[p,q]=poly[j]
    if(b>z!==q>z&&x<(p-a)*(z-b)/(q-b)+a)hit=!hit
  }
  return hit
}
export function edgeDistance(poly,x,z){
  let best=Infinity
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[j],dx=poly[i][0]-a,dz=poly[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t))
  }
  return best
}

// ----- heights -----
// Kahn poured the walls in lifts of five feet, so every level is a multiple.
export const lift=1.524
export const roof=22*lift,crown=31*lift,hall=20*lift
// South Plaza: red brick terraces climbing to the entrance, 20 ft 6 in up.
// `v` counts from the top terrace towards the lawn.
export const plaza={u:[-61,62],top:6.25,v:[122.6,222],arms:[[-84.3,-66.4],[66.8,82.8]],ramps:[[-66.4,-61],[62,66.8]],
  flights:[[158,162.6,6.25,4.7],[176.4,181,4.7,3.15],[196.6,201.2,3.15,1.6],[217.2,222,1.6,0]]}
export const bridge={u:[-6.4,5.6],v:[89.5,122.6]}
export function terrace(v){
  for(const [a,b,high,low] of plaza.flights){
    if(v<=a)return high
    if(v<b)return high-(high-low)*(v-a)/(b-a)
  }
  return 0
}
export const ramp=v=>plaza.top*Math.max(0,Math.min(1,(231-v)/(231-146)))

// Does a circle of the generated city touch the west or the east of the grounds,
// which no plot covers? Houses are also kept off the narrow bank between Lake
// Road and the crescent lake. Posts, trees and the railing there may stay.
export function beyond(u,v,r=0){
  if(r>4&&v<-270&&v>-300&&u>-372&&u<356)return true
  if(u>-380&&u<330||u<-570-r||u>490+r||v<-250-r||v>425+r)return false
  return inside(yard,u,v)||rims.some(line=>line.some((p,i)=>i&&edgeDistance([line[i-1],p],u,v)<r*.85))
}
