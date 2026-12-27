// Modhur Canteen in metres, at its mapped place and size. u runs south and v
// runs west, because the door with the sign looks west onto the campus road.
//
// Documented by dated photographs (1967 to March 2026): the single storey with
// its round-arch arcade in yellow plaster, green doors and grilles, the four
// steps under the sign, the stone terrace on the south side with the bust, the
// two round pavilions, and inside the cream arches, the green ceiling with a
// red disc, green tables and the counter at the far end.
// Interpretation: the number and exact place of tables, the kitchen wall.
export const place={x:-639.8,z:2825.7,w:40,d:30,yaw:-Math.PI/2,spawn:[0,13.6],meet:[-2.6,12]}
export const F=.44
export const hall={u:[-4.8,4.8],v:[-12.1,8.1],ceiling:4}
export const bays=Array.from({length:7},(_,k)=>6.5-k*2.83)
export const southDoors=[2,4]                             // bays that open on the terrace
export const terrace={u:[4.8,7.55],v:[-12.1,8.1]}
export const counter={u:-1.35,v:-6.75,w:6.1,front:-6.35}
export const pavilions=[{u:11.5,v:5.5},{u:12.2,v:-11.5}]
export const radius=3.05
export const bust={u:5.42,v:2.42}
export const priceBoard={u:-1.35,v:-8.72,y:F+1.72,w:2.5,h:1.32}

export const chairHeight=.44
// Four chairs round a square table inside, three on the terrace.
export const tables=[]
for(const v of [5.07,2.24,-.59,-3.42])for(const s of [-1,1])tables.push({u:s*2.85,v,size:.95,inside:true})
for(const v of [5.3,-2,-8.6])tables.push({u:6.2,v,size:.78,inside:false})
tables.forEach((t,n)=>{
  t.n=n
  const r=t.size/2+.33,spots=t.inside?[[-r,0],[r,0],[0,-r],[0,r]]:[[0,-r],[0,r],[r-.02,0]]
  t.chairs=spots.map(([a,c],i)=>({id:'t'+n+'-'+i,table:n,i,u:t.u+a,v:t.v+c,yaw:Math.atan2(a,c),
    // Where somebody stands who gets up: beside the chair, away from the table.
    out:[t.u+a*1.62,t.v+c*1.62],kind:t.inside?(n*3+i)%7===2?'plastic':'steel':'plastic'}))
})
export const chairs=tables.flatMap(t=>t.chairs)
// Where a candidate stops to talk to a table, on the side of the aisle.
export const visitOf=t=>t.n===8?[{u:6.95,v:3.95},{u:6.95,v:3.2}]:t.inside?[{u:t.u-Math.sign(t.u)*1.42,v:t.v+.55},{u:t.u-Math.sign(t.u)*1.5,v:t.v-.5}]:[{u:t.u-.2,v:t.v+1.5},{u:t.u+.7,v:t.v+1.55}]
// From the west door along the aisle to a table and back.
export const aisle=v=>[[0,9.9],[0,7.6],[0,v]]

// The second polling place stands under the mango tree beside the terrace.
export const poll={desk:{u:11.1,v:.7},officer:{u:11.85,v:.7,yaw:Math.PI/2},clerk:{u:11.85,v:1.9,yaw:Math.PI/2},ask:{u:10,v:.7},
  booths:[{u:14.6,v:-.6},{u:14.6,v:1.1}],box:{u:13.1,v:2},agent:{u:11.9,v:-.5,yaw:Math.PI/2},
  queue:[[9.7,-.2],[9.5,-1.1],[9.4,-2],[9.35,-2.9],[9.4,-3.8],[9.5,-4.7]],board:{u:9.45,v:2.3,yaw:-Math.PI/2}}
