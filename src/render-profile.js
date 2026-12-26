// Electron's packaged renderer loads dhaka://city with nodeIntegration off.
// The desktop badge is a graphics capability hint, never a security check.
export function desktopRenderer(protocol=globalThis.location?.protocol,ua=globalThis.navigator?.userAgent){
  return protocol==='dhaka:'&&/\bElectron\/\d+/.test(ua||'')
}

export const graphicsOptions=desktop=>desktop?['Performance','High','Ultra','Ultra+']:['Performance','High','Ultra']

export function selectQuality(settings,option,desktop=desktopRenderer()){
  const quality=option==='Ultra+'?'Ultra':option
  settings.quality=graphicsOptions(false).includes(quality)?quality:'High'
  // Keep the existing Ultra LOD, crowd and photo budgets. Ultra+ is a
  // superset, so comparisons in the rest of the game keep working.
  settings.ultraPlus=desktop&&option==='Ultra+'
}

export function displayQuality(settings){
  return settings.ultraPlus&&settings.quality==='Ultra'?'Ultra+':settings.quality
}

const profiles=Object.fromEntries(graphicsOptions(true).map(option=>{
  const plus=option==='Ultra+'
  return [option,Object.freeze({
    shadows:plus?4096:2048,
    reflectionWidth:plus?1280:option==='Ultra'?896:640,
    contact:plus?14:option==='Ultra'?9:option==='High'?5:0,
    roadSteps:plus?18:option==='Ultra'?14:option==='High'?9:0,
    roadRadius:plus?362:306,
    details:plus?131:95
  })]
}))
export function renderProfile(settings){
  return profiles[displayQuality(settings)]||profiles.High
}

// Only the first visit gets a suggested quality. A saved choice always wins.
export function phoneScreen(width=innerWidth,height=innerHeight,coarse=matchMedia('(pointer: coarse)').matches){
  return coarse&&Math.min(width,height)<600
}

// Width alone leaves tall phones drawing the same pixels on all three
// presets. Cap 3D work in either orientation and keep HTML at device scale.
export function gamePixelRatio(quality,metro,width,height,dpr,phone){
  const limit=quality==='High'?(metro?1600:1900):quality==='Ultra'?2880:1240
  const ratio=Math.min(dpr,limit/Math.max(1,width),2)
  if(!phone||quality!=='Performance')return ratio
  return Math.min(ratio,limit/Math.max(1,height),Math.sqrt(720000/Math.max(1,width*height)))
}
