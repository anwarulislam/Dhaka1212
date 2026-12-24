// Local metres in the street graph. Use the same style for buildings,
// transport and the pavement so details do not change as the camera turns.
export function districtStyle(x,z){
  if(z>3780&&z<6450&&x>-2680&&x<2370&&z>3610+.22*Math.abs(x-350))return 'old'
  if(x>245&&x<2780&&z< -1570&&z> -5230&&z< -1570-.32*Math.abs(x-1520))return 'gulshan'
  if(z< -3090&&x< -1600&&z> -9470&&x< -1600-.17*Math.abs(z+6240))return 'mirpur'
  return 'central'
}
