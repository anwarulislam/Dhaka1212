// What part of a walkers' line over the road is asphalt.
export function lineHalf(city,[a,b]){
  let n=0
  for(let i=1;i<20;i++)if(city.surface(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20,0))n++
  return n/19
}
