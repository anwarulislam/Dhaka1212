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
