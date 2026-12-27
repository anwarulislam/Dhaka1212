// Boards whose letters keep their shape. The sign sheet of a site has cells of
// 512 to 112, so a square board or a very long one would squeeze or stretch the
// writing. Here the ground of the board and the writing on it are two layers:
// the ground takes any size, the writing keeps the shape of its cell and may
// reach over the edge, where it is transparent anyway.
const cell=512/112,{max,min}=Math
// How much of a cell a line fills. Vowel signs and joiners take no room.
const width=t=>max(...String(t).split('\n').map(l=>[...l].reduce((n,c)=>n+(/[\u0981\u09bc\u09c1-\u09c4\u09cd\u200c\u200d]/.test(c)?0:/[\s.,•·:|/'’-]/.test(c)?.5:/[A-Zমঅআশষউঊঝ]/.test(c)?1.15:1),0)))
export function writing(b,x,y,z,w,h,label,fg,yaw=0){
  const lines=String(label).split('\n').length,share=min(.93,width(label)*.088/lines+.02),full=cell*h
  // Long lines are drawn a little wider if there is room, else they get smaller.
  const wide=share*full>.92*w?.92*w/share:share>.9?min(full*1.35,w*1.06):full
  b.sign(x,y,z,wide,h,label,'transparent',fg,yaw)
}
export function plate(b,x,y,z,w,h,label,bg,fg,yaw=0){
  const s=Math.sin(yaw)*.012,c=Math.cos(yaw)*.012
  if(bg!=='transparent')b.sign(x,y,z,w,h,'',bg,fg,yaw)
  writing(b,x+s,y,z+c,w,h,label,fg,yaw)
}
// One line below the other, each with its own cell. For menus.
export function list(b,x,y,z,w,h,rows,bg,fg,yaw=0){
  const s=Math.sin(yaw)*.012,c=Math.cos(yaw)*.012,step=h/(rows.length+.3)
  b.sign(x,y,z,w,h,'',bg,fg,yaw)
  rows.forEach((t,i)=>t&&writing(b,x+s,y+h-step*(i+1.15),z+c,w,step,t,fg,yaw))
}
