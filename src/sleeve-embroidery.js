import {PI,TAU,cos,sin,cloth,smooth} from './human-geometry.js'

// Sew directly into each sleeve's own skinning grid. The raised satin
// border and stitches keep their thread colours under a tailor's dye.
export function embroider(b,cross,weight,pattern){
  const blue=pattern==='blue',thread=blue?0x0052bc:0xc51025,highlight=blue?0x49bfff:0xff5a42
  const gold=0xe7ad47,centre=1.234
  const at=(angle,y,lift=0)=>{
    const [x,h,z]=cross(angle,y,weight*smooth(1.438,1.24,y))
    return [x+cos(angle)*(.004+lift),h,z+sin(angle)*(.004+lift)]
  }
  b.kind=cloth
  const ring=(y,width,color,lift=0)=>b.grid(48,Math.ceil(width/.008),(u,v)=>{
    b.point(...at(u*TAU,y+(v-.5)*width,lift),color)
  },true,true)
  ring(centre,.106,0xffefcb)
  for(const s of [-1,1]){
    ring(centre+s*.049,.008,thread,.002)
    ring(centre+s*.043,.003,gold,.002)
  }
  // Work in metres on the unwrapped band, then project onto its folds.
  function petal(a,h,angle,length,width,color){
    b.grid(5,2,(u,v)=>{
      const x=length*u,y=width*(2*v-1)*sin(PI*u)
      b.point(...at(a+(x*cos(angle)-y*sin(angle))/.069,h+x*sin(angle)+y*cos(angle),.003),color)
    })
  }
  if(blue){
    for(let n=0;n<5;n++){
      const a=n*TAU/5
      for(let k=0;k<6;k++)petal(a,centre,k*PI/3+.22,.039,.011,k%2?highlight:thread)
      b.grid(10,1,(u,v)=>b.point(...at(a+.133*v*cos(u*TAU),centre+.009*v*sin(u*TAU),.005),gold),true)
    }
  }else{
    b.grid(72,2,(u,v)=>b.point(...at(TAU*u,centre+.018*sin(u*TAU*4)+.01*(v-.5),.003),thread),true)
    for(let n=0;n<8;n++){
      const a=n*PI/4,s=n%2?1:-1
      petal(a,centre,s*.91,.045,.013,highlight)
      petal(a,centre,-s*2.29,.041,.012,thread)
    }
  }
}
