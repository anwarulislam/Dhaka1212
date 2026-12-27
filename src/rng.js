// The small random numbers everything here is grown from. They stand alone,
// so that sound and the start menu need no 3D library for them.
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
