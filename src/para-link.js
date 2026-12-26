// Two peers, no server discovery or relays. The invite includes ICE details
// and a DTLS fingerprint. Exchange it privately with the intended player.
import {encodeLift,decodeLift} from './lift-link.js'
import {encodeAppearance,decodeAppearance} from './appearance-link.js'
const types=['foot','bike','sedan','rickshaw','cng','bus','police','ambulance','speedboat','cycle']
const label='dhaka-pose-v1'
const bytes=7*4
const tau=2*Math.PI
const bounded=(n,max)=>Number.isFinite(n)&&Math.abs(n)<=max
function valid(x,y,z,yaw,type,persona,speed){
  return bounded(x,200000)&&bounded(z,200000)&&bounded(y,2000)&&bounded(yaw,100000)&&
    Number.isInteger(type)&&type>=0&&type<types.length&&Number.isInteger(persona)&&
    persona>=0&&persona<3&&bounded(speed,175)
}

// Fixed size, little endian. A peer cannot supply strings, asset names,
// scripts, arbitrary object keys, persistent progress or economy changes.
export function encodePose(pose){
  if(!pose)return null
  const {x,y,z,yaw,type,persona,speed}=pose,id=types.indexOf(type)
  if(!valid(x,y,z,yaw,id,persona,speed))return null
  const data=new DataView(new ArrayBuffer(bytes))
  data.setFloat32(0,x,true);data.setFloat32(4,y,true);data.setFloat32(8,z,true)
  data.setFloat32(12,yaw%tau,true);data.setUint32(16,id,true)
  data.setUint32(20,persona,true);data.setFloat32(24,speed,true)
  return data.buffer
}
export function decodePose(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==bytes)return null
  const data=new DataView(buffer)
  const x=data.getFloat32(0,true),y=data.getFloat32(4,true),z=data.getFloat32(8,true)
  const yaw=data.getFloat32(12,true),id=data.getUint32(16,true)
  const persona=data.getUint32(20,true),speed=data.getFloat32(24,true)
  if(!valid(x,y,z,yaw,id,persona,speed)||!bounded(yaw,tau+.00001))return null
  return {x,y,z,yaw,type:types[id],persona,speed}
}

function localAddress(host){
  if(/^[a-z0-9-]{1,63}\.local\.?$/i.test(host))return true
  if(host.includes(':')){
    if(!/^(?:::1|f[cd][0-9a-f]{2}:[0-9a-f:]+|fe[89ab][0-9a-f]:[0-9a-f:]+)$/i.test(host))return false
    try{return new URL('http://['+host+']/').hostname.length>0}catch{return false}
  }
  const parts=host.split('.')
  if(parts.length!==4||parts.some(p=>!/^(?:0|[1-9]\d{0,2})$/.test(p)||+p>255))return false
  const [a,b]=parts.map(Number)
  return a===10||a===127||a===192&&b===168||a===172&&b>=16&&b<=31||a===169&&b===254
}
const badCode='Invalid Dhaka link code'
const prefix=type=>'DHA1-'+(type==='offer'?'O':'A')+'-'
function signal(sdp,local){
  if(!sdp||sdp.length>12288||/[^\x20-\x7e\r\n]/.test(sdp))throw Error(badCode)
  const output=[]
  let candidates=0,media=0
  for(let line of sdp.trim().split(/\r?\n/)){
    if(!line||line.length>1024||line.includes('\r'))throw Error(badCode)
    if(line.startsWith('a=candidate:')){
      const fields=line.split(' ')
      const allowed=media===1&&fields[1]==='1'&&fields[2]?.toLowerCase()==='udp'&&
        localAddress(fields[4]||'')&&/^\d{1,5}$/.test(fields[5])&&+fields[5]>0&&+fields[5]<=65535&&
        fields[6]==='typ'&&fields[7]==='host'&&!/\b(?:raddr|rport)\b/i.test(line)
      if(!allowed){
        if(local)continue
        throw Error(badCode)
      }
      candidates++
    }else if(line.startsWith('m=')){
      if(!/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel$/.test(line)||++media>1)throw Error(badCode)
      line='m=application 9 UDP/DTLS/SCTP webrtc-datachannel'
    }else if(line.startsWith('c='))line='c=IN IP4 0.0.0.0'
    else if(!/^(?:v=0$|o=- |s=-$|t=0 0$|a=(?:group:|extmap-allow-mixed$|msid-semantic:|ice-ufrag:|ice-pwd:|ice-options:|fingerprint:|setup:|mid:|sctp-port:|max-message-size:|end-of-candidates$))/.test(line)){
      if(local&&line.startsWith('a='))continue
      throw Error(badCode)
    }
    output.push(line)
  }
  if(!candidates&&local)throw Error('No local network address. Check Wi-Fi or LAN access.')
  const session=output.join('\r\n')+'\r\n'
  if(!candidates||media!==1||!session.startsWith('v=0\r\n')||
    !['ice-ufrag','ice-pwd','fingerprint','sctp-port','setup'].every(k=>session.includes('\na='+k+':')))throw Error(badCode)
  return session
}
export function readInvite(code,type){
  if(typeof code!=='string'||code.length>18000)throw Error(badCode)
  const cleaned=code.replace(/\s/g,'')
  if(!cleaned.startsWith(prefix(type)))throw Error('Paste the '+type+' from the other player.')
  try{return {type,sdp:signal(atob(cleaned.slice(prefix(type).length)),false)}}
  catch{throw Error(badCode)}
}

function waitFor(session,event,ready,timeout){
  return new Promise((resolve,reject)=>{
    const target=event==='open'?session.channel:session.pc,signal=session.controller.signal
    const timer=setTimeout(()=>finish(Error('Link timed out. Check both devices are on the same network.')),timeout)
    function finish(error){
      clearTimeout(timer)
      target.removeEventListener(event,check)
      signal.removeEventListener('abort',aborted)
      if(error)reject(error);else resolve()
    }
    function aborted(){finish(Error('Connection closed. Start a fresh link.'))}
    function check(){if(signal.aborted)aborted();else if(ready())finish()}
    target.addEventListener(event,check)
    signal.addEventListener('abort',aborted)
    check()
  })
}

export function createLink(){
  let current,state='offline'
  function stop(reason){
    const old=current
    current=null;state=reason
    if(!old)return
    clearTimeout(old.timeout)
    old.controller.abort()
    old.channel?.close()
    old.pc.close()
  }
  function bind(session,channel){
    if(session!==current||session.channel||channel.label!==label){channel.close();return}
    session.channel=channel
    channel.binaryType='arraybuffer'
    const options={signal:session.controller.signal}
    const update=()=>{
      if(channel.readyState==='open'){
        state='connected';clearTimeout(session.timeout)
      }
    }
    channel.addEventListener('open',update,options)
    channel.addEventListener('close',()=>stop('disconnected'),options)
    channel.addEventListener('error',()=>stop('failed'),options)
    channel.addEventListener('message',event=>{
      const pose=decodePose(event.data)
      if(pose){session.pose=pose;session.last=performance.now();return}
      const lift=decodeLift(event.data)
      if(lift){session.lift=lift;session.at=performance.now();return}
      const look=decodeAppearance(event.data)
      if(look&&look.persona===session.pose?.persona){
        const now=performance.now()
        const prior=session.wardrobe[look.persona]
        if(!prior||now-prior.at>=350)session.wardrobe[look.persona]={look,at:now}
      }
    },options)
    update()
  }
  async function begin(offer){
    stop('offline')
    if(!globalThis.RTCPeerConnection)throw Error('WebRTC is unavailable on this device.')
    const pc=new RTCPeerConnection({iceServers:[],iceCandidatePoolSize:0})
    const session=current={pc,controller:new AbortController(),sent:-Infinity,wardrobe:[]}
    state='gathering'
    const options={signal:session.controller.signal}
    pc.addEventListener('connectionstatechange',()=>{
      if(pc.connectionState==='failed')stop('failed')
      else if(['disconnected','closed'].includes(pc.connectionState))stop('disconnected')
    },options)
    try{
      if(offer){
        pc.addEventListener('datachannel',e=>bind(session,e.channel),options)
        await pc.setRemoteDescription(offer)
      }else bind(session,pc.createDataChannel(label,{ordered:true,maxRetransmits:0}))
      await pc.setLocalDescription(offer?await pc.createAnswer():await pc.createOffer())
      await waitFor(session,'icegatheringstatechange',()=>pc.iceGatheringState==='complete',12000)
      if(current!==session)throw Error('Connection closed')
      const code=prefix(pc.localDescription.type)+btoa(signal(pc.localDescription.sdp,true))
      if(offer){
        state='connecting'
        session.timeout=setTimeout(()=>{if(current===session)stop('failed')},90000)
      }else state='waiting'
      return code
    }catch(error){
      if(session===current)stop('failed')
      throw error instanceof DOMException?Error('Could not create the link. Exchange fresh codes.'):error
    }
  }
  return {
    host:()=>begin(null),
    async join(code){return begin(readInvite(code,'offer'))},
    async accept(code){
      if(state!=='waiting')throw Error('Create an offer first.')
      const answer=readInvite(code,'answer'),session=current
      state='connecting'
      try{
        await session.pc.setRemoteDescription(answer)
        await waitFor(session,'open',()=>session.channel.readyState==='open',20000)
      }catch(error){
        if(session===current)stop('failed')
        throw error instanceof DOMException?Error('Answer rejected. Exchange fresh codes.'):error
      }
    },
    send(pose,lift,wearing){
      const channel=current?.channel
      if(channel?.readyState!=='open'||channel.bufferedAmount>bytes*3)return false
      const now=performance.now()
      if(now-current.sent<40)return false
      const data=encodePose(pose)
      if(!data)return false
      try{
        channel.send(data);current.sent=now
        if(lift)channel.send(encodeLift(lift))
        if(wearing&&(pose.persona!==current.hero||now-current.lastLook>1000)){
          const packet=encodeAppearance(pose.persona,wearing)
          if(packet){
            channel.send(packet)
            current.hero=pose.persona;current.lastLook=now
          }
        }
        return true
      }catch{return false}
    },
    get lift(){return current?.lift&&performance.now()-current.at<2500?current.lift:null},
    get appearance(){return current?.wardrobe[current.pose?.persona]?.look??null},
    get other(){return current?.pose&&performance.now()-current.last<=6000?current.pose:null},
    get connected(){return state==='connected'&&current?.channel?.readyState==='open'},
    get state(){return state},
    close(){stop('offline')}
  }
}
