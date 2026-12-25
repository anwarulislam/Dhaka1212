// Rotating machinery. A low pulse excites the housing, a harmonic buzz
// gives the propeller its bite, and blade pass modulates filtered air noise.
// Everything feeds the existing volume/mute bus. No permanent audio nodes.
export function flightFoley(mixer,kind){
  const ctx=mixer?.ctx
  if(!ctx||!mixer.bus)return
  const plane=kind==='plane'
  const output=ctx.createGain()
  output.gain.value=0;output.connect(mixer.bus)
  const sources=[]
  function source(node,destination){
    sources.push(node);node.connect(destination);node.start()
    return node
  }
  function gain(level,destination){
    const g=ctx.createGain()
    g.gain.value=level;g.connect(destination)
    return g
  }
  function filter(hz){
    const f=ctx.createBiquadFilter()
    f.type='lowpass';f.frequency.value=hz;f.Q.value=.48;f.connect(output)
    return f
  }
  function oscillator(type,amplitude,dest){
    const s=ctx.createOscillator()
    s.type=type
    return source(s,gain(amplitude,dest)).frequency
  }
  const duct=filter(plane?418:207)
  const motor=oscillator('sawtooth',.093,duct)
  const body=oscillator('triangle',.071,duct)
  const chop=gain(.21,filter(1576))
  const blades=oscillator('sine',plane?.127:.196,chop.gain)
  const wind=gain(0,filter(2440))
  const noise=ctx.createBufferSource()
  noise.buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*1.412),ctx.sampleRate)
  const samples=noise.buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  noise.loop=true;noise.connect(wind)
  source(noise,chop)
  let previous=-1
  function update(a,inside){
    const t=ctx.currentTime
    if(t-previous<.028)return
    previous=t
    const rpm=a.rpm,speed=Math.abs(a.speed)
    const hz=plane?32+rpm*86:46+rpm*49
    motor.setTargetAtTime(hz,t,.048);body.setTargetAtTime(hz*.497,t,.052)
    blades.setTargetAtTime(plane?16+98*rpm:4+21*rpm,t,.045)
    wind.gain.setTargetAtTime(.0029*speed,t,.14)
    duct.frequency.setTargetAtTime((inside?178:265)+(plane?490:126)*rpm,t,.082)
    output.gain.cancelScheduledValues(t)
    output.gain.setTargetAtTime((inside?.53:.79)*Math.min(1,rpm*2),t,.048)
    // If the simulation is paused during an active flight, fade to silence.
    output.gain.setTargetAtTime(0,t+.227,.059)
  }
  function stop(){
    const t=ctx.currentTime
    output.gain.cancelScheduledValues(t)
    output.gain.setTargetAtTime(0,t,.05)
    noise.onended=()=>output.disconnect()
    for(const s of sources)s.stop(t+.281)
  }
  return {update,stop}
}
