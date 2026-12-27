// A transparent sheet of faded ink, soot and the fine grit that collects
// along a board's lower lip. Stamp a different section into each sign while
// painting its existing atlas. Never read pixels back or upload a dirt map.
import {random} from './city-build-plots.js'

const width=768,height=96
let film

function buildFilm(){
  const sheet=document.createElement('canvas')
  sheet.width=width;sheet.height=height
  const ctx=sheet.getContext('2d'),pixels=ctx?.createImageData?.(width,height)
  if(!pixels?.data)return // Geometry-only canvas in the offline facade survey.
  const rnd=random(653172),grid=Float32Array.from({length:65536},rnd)
  function noise(x,y){
    const u=x|0,v=y|0,ix=u&255,jx=(u+1)&255,k=(v&255)*256,l=((v+1)&255)*256
    const s=x-u,t=y-v
    return (grid[k+ix]*(1-s)+grid[k+jx]*s)*(1-t)+(grid[l+ix]*(1-s)+grid[l+jx]*s)*t
  }
  const {data}=pixels
  for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
    const v=y/(height-1),grain=rnd()
    const patch=noise(x*.038,y*.063),fiber=noise(x*.38,y*.51)
    const cloud=patch*.65+fiber*.22+grain*.13
    const run=noise(19+x*.26+patch*.3,17+y*.025)*.76+fiber*.24
    const drip=Math.max(0,run-.58)*(.8+1.1*(1-v))
    const ledge=Math.max(0,1-Math.min(y*1.3,height-1-y)/(3+cloud*13))
    const edge=ledge*(.3+cloud*.66)
    // Sun bleaches dark ink and rain leaves darker runs through the dust.
    const chalk=.07+.19*(1-v)+cloud*.17+Math.max(0,cloud-.62)*.94
    const flake=grain+.42*fiber+.33*edge>1.35?.6:0
    const soot=Math.min(.87,.1+grain*.13+drip+edge*.6+Math.max(0,.43-cloud)*.47)
    const ash=Math.min(.84,chalk+flake)*(1-soot)
    const alpha=soot+ash
    data[i]=(218*ash+58*soot)/alpha
    data[i+1]=(198*ash+41*soot)/alpha
    data[i+2]=(161*ash+26*soot)/alpha
    data[i+3]=alpha*255
  }
  ctx.putImageData(pixels,0,0)
  return sheet
}

export function weatherSign(c,board,w=320,h=80){
  if(!board.wear)return
  const n=board.seed>>>0,wear=board.wear/15
  film??=buildFilm()
  if(!film)return
  c.save()
  // Select a horizontal slice, keeping the drip direction and sill intact.
  const span=Math.round(height*w/h)
  c.globalAlpha=(.13+.83*wear)*(.89+.18*((n>>>6)%11)/10)
  c.drawImage(film,n%(width-span+1),0,span,height,0,0,w,h)
  // Small rusty fasteners bleed into the raised edge on older painted boards.
  if(wear>.46&&w===320&&board.layout!=='atelier'&&board.layout!=='filigree'){
    c.globalAlpha=wear*.62
    for(const x of [6,w-4]){
      const length=6+(n>>>(x%19))%18
      c.fillStyle='#6a371998';c.fillRect(x-1.8,5,3.8,length*.56)
      c.fillStyle='#502408b3';c.fillRect(x-.55,7,1.28,length)
      c.fillStyle='#382a21';c.fillRect(x-1.5,4.7,3,2.6)
    }
  }
  c.restore()
}
