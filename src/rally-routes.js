// Anchor both ends to junctions on the playable map. The linked streets in
// between (including bends) come from the same graph the driver navigates.
const courses=[
  {
    id:'hatirjheel',area:'Hatirjheel',name:'Lakeside sprint',bn:'ঝিলপাড়ের দৌড়',
    start:[1275,-611],finish:[1889,-920],
    tip:'Keep the lake on your left. Ease right around the long bend, then sprint for the line.'
  },
  {
    id:'mirpur',area:'Mirpur',name:'Stadium sweep',bn:'স্টেডিয়াম ঘুরে',
    start:[-3939,-4874],finish:[-3270,-5481],
    tip:'Pass the stadium, then brake before Mirpur 10 Circle. Take the sharp left alongside the metro.'
  },
  {
    id:'old-dhaka',area:'Old Dhaka',name:'Tatibazar to Babu Bazar',bn:'তাঁতীবাজার থেকে বাবুবাজার',
    start:[957,4530],finish:[218,5590],
    tip:'Turn right onto Nawab Yusuf Road and follow the bends towards the bridge.'
  }
]

const position=([x,z])=>({x,z})
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)

// Keep the start and finish arches, the grid and the spectators clear of
// intersections. All six approaches have at least 39 m of straight road.
function inset(a,b){
  const t=24/distance(a,b)
  a.x+=(b.x-a.x)*t
  a.z+=(b.z-a.z)*t
}

export function rallyRoutes(city){
  return courses.map(({start,finish,...course})=>{
    const path=city.route(position(start),position(finish))
    // Routing returns both the requested and snapped endpoints. These
    // coincide on our grid, so omit zero-length spans before computing yaw.
    const points=path.filter((p,i)=>!i||distance(p,path[i-1])>.01)
    if(points.length<3)return null
    inset(points[0],points[1])
    inset(points.at(-1),points.at(-2))
    let length=0
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      // At a junction several named streets can share a node. Sample the
      // outgoing stretch instead so the turn sign names the road ahead.
      const {edge}=city.nearest((a.x+b.x)/2,(a.z+b.z)/2)
      a.width=edge.width
      a.name=edge.name
      length+=distance(a,b)
    }
    points.at(-1).width=points.at(-2).width
    points.at(-1).name=points.at(-2).name
    return {...course,points,length}
  }).filter(Boolean)
}
