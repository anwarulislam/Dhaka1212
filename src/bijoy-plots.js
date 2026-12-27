// Two houses beside the footbridge at Bijoy Sarani stand further back than
// their plots allow, so that no canopy, sign or window cage reaches into the
// stairs or the head room above them. The city asks while it builds, long
// before the crossing itself is loaded, so this file is small and on its own.
export const set=[
  {seed:827795881,x:-1128.27,z:-359.99,fx:.997,fz:-.083,w:19.4,by:.6},
  {seed:3551363739,x:-1092.01,z:-367,fx:-.995,fz:.096,w:15.9,by:1.35}]
export function besideStairs(lot){
  const by=set.find(s=>s.seed===lot.seed)?.by
  return by&&{...lot,x:lot.x-lot.fx*by,z:lot.z-lot.fz*by,d:lot.d-by}
}
