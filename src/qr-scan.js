import * as T from 'three'
import qr from 'qrcode-generator'
import jsQR from 'jsqr'

// The placard and phone use the same in-world identifier. No device camera,
// external links, or QR-supplied commands. Only the current interaction can run.
export function qrMatrix(payload){
  const code=qr(0,'M')
  code.addData(payload)
  code.make()
  const length=code.getModuleCount()
  return Array.from({length},(_,row)=>Array.from({length},(_,col)=>code.isDark(row,col)))
}

export function drawQr(ctx,payload,x,y,size){
  const modules=qrMatrix(payload)
  const at=n=>Math.round((4+n)*size/(modules.length+8))
  ctx.save()
  ctx.fillStyle='#fff'
  ctx.fillRect(x,y,size,size)
  ctx.fillStyle='#09191b'
  modules.forEach((row,j)=>row.forEach((dark,i)=>{
    if(dark)ctx.fillRect(x+at(i),y+at(j),at(i+1)-at(i),at(j+1)-at(j))
  }))
  ctx.restore()
}

export function qrTexture(payload){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  drawQr(canvas.getContext('2d'),payload,0,0,256)
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.magFilter=T.NearestFilter
  tex.anisotropy=4
  return tex
}

export function readQr(image,expected){
  return jsQR(image.data,image.width,image.height,{inversionAttempts:'dontInvert'})?.data===expected
}

export function createScanner(g,panel){
  let pending,canvas
  function dismiss(){pending=canvas=null}
  function scan(){
    if(!pending||!canvas)return
    const {payload,onScan}=pending
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height)
    dismiss()
    panel('')
    if(readQr(pixels,payload))onScan(payload)
    else g.alert('Code unreadable · try again')
  }
  return {
    open(options){pending=options;panel('scanner')},
    dismiss,
    input(e){
      if(!['Enter','KeyE'].includes(e.code))return false
      if(!e.repeat)scan()
      return true
    },
    render(sheet){
      if(!pending)return panel('')
      sheet.innerHTML=`<section class="alapScan" role="dialog" aria-labelledby="scanTitle">
        <header><strong>আলাপ</strong> ALAP &nbsp; / &nbsp; SCAN<button data-scan-close aria-label="Close scanner">×</button></header>
        <h2 id="scanTitle"></h2>
        <div class="codeView"><canvas width="320" height="320" aria-label="QR code"></canvas></div>
        <p></p><button data-scan-confirm></button>
      </section>`
      canvas=sheet.querySelector('canvas')
      drawQr(canvas.getContext('2d',{willReadFrequently:true}),pending.payload,0,0,320)
      sheet.querySelector('#scanTitle').textContent=pending.title
      sheet.querySelector('p').textContent=pending.caption
      const btn=sheet.querySelector('[data-scan-confirm]')
      btn.textContent=pending.confirm+'   ·   E'
      btn.onclick=scan
      sheet.querySelector('[data-scan-close]').onclick=()=>panel('')
      btn.focus({preventScroll:true})
    }
  }
}
