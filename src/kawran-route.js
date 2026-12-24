export const tailgate=[-1.84,-7.53]
export const goods=[
  ['tomatoes','Fresh vegetables',0xce4229,4.12,10.58],
  ['lemons','Fruit stall',0xb7b837,-4.12,-14.23],
  ['onions','Onion seller',0xc07774,4.1,-2.04]
]
export function loaderStops(site,round=0){
  const point=(p,label,load,pickup)=>({...site.world(p),y:0,site:site.id,activity:true,
    name:site.name,yaw:site.yaw,kind:'loader',label,load,pickup})
  const stops=[]
  for(let i=0;i<goods.length;i++){
    const n=(i+round)%goods.length
    const [name,stall,,x,z]=goods[n]
    stops.push(point(tailgate,'Lift '+name+' from truck',n,true),point([x,z],stall+' · Deliver '+name,n,false))
  }
  return stops
}
