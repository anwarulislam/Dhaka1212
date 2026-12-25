import test from 'node:test'
import assert from 'node:assert/strict'
import {createLink,encodePose,decodePose,readInvite} from '../src/para-link.js'
import {encodeAppearance,decodeAppearance} from '../src/appearance-link.js'
import {decodeLift} from '../src/lift-link.js'

const pose={x:38.5,y:0,z:-773,yaw:1.125,type:'bike',persona:2,speed:13.5}
const description=[
  'v=0','o=- 7 1 IN IP4 127.0.0.1','s=-','t=0 0',
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',
  'a=candidate:1 1 udp 123 dhaka-test.local 49154 typ host generation 0',
  'a=ice-ufrag:aaaa','a=ice-pwd:bbbbbbbbbbbbbbbbbbbbbb',
  'a=fingerprint:sha-256 '+'00:'.repeat(31)+'00','a=setup:actpass','a=sctp-port:5000',''
].join('\r\n')
const offer=s=>'DHA1-O-'+btoa(s)
const response='DHA1-A-'+btoa(description)

test('pose packet round-trips finite numeric fields and discards extra data',()=>{
  for(const type of ['bike','foot','rickshaw','cng','sedan','police','ambulance','bus','speedboat','cycle']){
    const packet=encodePose({...pose,type,cash:9999,score:10,message:'extra'})
    assert.equal(packet.byteLength,28)
    assert.deepEqual(decodePose(packet),{...pose,type})
  }
  const yaw=decodePose(encodePose({...pose,yaw:40})).yaw
  assert.ok(Math.abs(Math.sin(yaw)-Math.sin(40))<1e-6)
})

test('cosmetic messages have fixed bounds, omit inventory and are ignored by v1 pose and lift readers',()=>{
  const look={cut:3,hair:2,dye:0x078262,embroidery:'red'}
  const data=encodeAppearance(1,{...look,owned:[0,1,3],patterns:['red','blue'],cash:10})
  assert.equal(data.byteLength,12)
  assert.deepEqual(decodeAppearance(data),{...look,persona:1})
  assert.equal(decodePose(data),null)
  assert.equal(decodeLift(data),null)
  assert.equal(decodeAppearance(encodePose(pose)),null)
  assert.deepEqual(decodeAppearance(encodeAppearance(0,{})),{cut:0,hair:0,dye:null,embroidery:null,persona:0})
  for(const bad of [null,{cut:4},{hair:'2'},{hair:1.5},{dye:0x1000000},{embroidery:'custom'}]){
    assert.equal(encodeAppearance(0,bad),null)
  }
  for(const offset of [0,4,5,6,7,8]){
    const copy=data.slice(0)
    new DataView(copy).setUint8(offset,255)
    assert.equal(decodeAppearance(copy),null)
  }
})

test('malformed, non-finite and out-of-range data is never accepted',()=>{
  for(const bad of [null,'{}',{},new ArrayBuffer(27),new ArrayBuffer(29),new Uint8Array(28)]){
    assert.equal(decodePose(bad),null)
  }
  for(const bad of [{x:NaN},{yaw:Infinity},{z:'1'},{y:Infinity},{persona:3},{persona:.3},{type:'arbitrary'},{speed:-9999}]){
    assert.equal(encodePose({...pose,...bad}),null)
  }
  for(let i=0;i<7;i++){
    const packet=encodePose(pose)
    new DataView(packet).setFloat32(i*4,NaN,true)
    assert.equal(decodePose(packet),null)
  }
})

test('invites only accept a single data session with local host addresses',async()=>{
  for(const address of ['localhost-ab.local','192.168.50.6','172.23.2.1','10.3.4.5','127.0.0.1','fe80::2','fd02::1']){
    const sdp=description.replace('dhaka-test.local',address)
    assert.deepEqual(readInvite(offer(sdp),'offer'),{type:'offer',sdp})
  }
  for(const bad of ['public.example','localhost.test','999.1.2.3','192.168.1000.1','172.33.1.1','192.0.2.1','2001:db8::1']){
    assert.throws(()=>readInvite(offer(description.replace('dhaka-test.local',bad)),'offer'))
  }
  for(const bad of ['audio','video','application']){
    assert.throws(()=>readInvite(offer(description+'m='+bad+' 9 UDP/DTLS/SCTP webrtc-datachannel\r\n'),'offer'))
  }
  for(const bad of [response,'not-a-code',null,offer(description.replace('typ host','typ relay')),offer('s'.repeat(18100))]){
    await assert.rejects(createLink().join(bad))
  }
  await assert.rejects(createLink().accept(response),/offer first/)
})

// An in-memory transport to test expiry, backpressure and shutdown without
// opening sockets. Chrome interoperability is checked separately.
class Channel extends EventTarget{
  readyState='connecting'
  bufferedAmount=0
  label='dhaka-pose-v1'
  send(data){this.data=data}
  close(){this.readyState='closed'}
  open(){this.readyState='open';this.dispatchEvent(new Event('open'))}
  receive(data){this.dispatchEvent(new MessageEvent('message',{data}))}
}
class Peer extends EventTarget{
  iceGatheringState='complete'
  constructor(options){
    super()
    assert.deepEqual(options.iceServers,[])
    Peer.latest=this
  }
  createDataChannel(){return this.channel=new Channel()}
  async createOffer(){return {type:'offer',sdp:description}}
  async setLocalDescription(d){this.localDescription=d}
  async setRemoteDescription(){this.channel.open()}
  close(){this.closed=true}
}
function simulate(t,Constructor=Peer){
  const original=globalThis.RTCPeerConnection
  globalThis.RTCPeerConnection=Constructor
  t.after(()=>{if(original)globalThis.RTCPeerConnection=original;else delete globalThis.RTCPeerConnection})
  return createLink()
}

test('connection state, bounded sends, stale pose expiry and cleanup',async t=>{
  const link=simulate(t)
  let now=3200
  t.mock.method(performance,'now',()=>now)
  assert.equal(link.other,null)
  assert.equal(link.send(pose),false)
  assert.equal(await link.host(),offer(description))
  assert.equal(link.state,'waiting')
  await assert.rejects(link.accept('bad code'))
  assert.equal(link.state,'waiting')
  await link.accept(response)
  assert.equal(link.connected,true)
  const {channel}=Peer.latest
  assert.equal(link.send(pose),true)
  assert.equal(link.send(pose),false)
  now+=41;channel.bufferedAmount=20000
  assert.equal(link.send(pose),false)
  channel.receive(channel.data)
  assert.deepEqual(link.other,pose)
  now+=5999
  channel.receive('invalid')
  assert.deepEqual(link.other,pose)
  now+=2
  assert.equal(link.other,null)
  channel.receive(channel.data)
  link.close()
  channel.receive(channel.data)
  assert.equal(link.other,null)
  assert.equal(link.connected,false)
  assert.equal(Peer.latest.closed,true)
})

test('pending ICE gathering rejects on timeout and can be explicitly cancelled',async t=>{
  const link=simulate(t,class extends Peer{iceGatheringState='gathering'})
  t.mock.timers.enable({apis:['setTimeout']})
  const pending=link.host()
  await new Promise(resolve=>setImmediate(resolve))
  t.mock.timers.tick(12000)
  await assert.rejects(pending,/timed out/)
  assert.equal(link.state,'failed')
  const pending2=link.host()
  await new Promise(resolve=>setImmediate(resolve))
  link.close()
  await assert.rejects(pending2,/closed/)
  assert.equal(link.state,'offline')
})

test('optional appearance follows its own persona, repeats after packet loss, and expires on disconnect',async t=>{
  const link=simulate(t),look={cut:1,hair:2,dye:0x123456,embroidery:'blue'}
  let now=1200
  t.mock.method(performance,'now',()=>now)
  await link.host();await link.accept(response)
  const {channel}=Peer.latest,messages=[]
  channel.send=data=>messages.push(data)
  link.send(pose,null,look)
  assert.deepEqual(messages.map(v=>v.byteLength),[28,12])
  channel.receive(messages[0])
  assert.deepEqual(link.other,pose)
  assert.equal(link.appearance,null)
  now+=100
  link.send(pose,null,look)
  assert.equal(messages.length,3)
  now+=1000
  link.send(pose,null,look)
  assert.equal(messages.length,5)
  channel.receive(messages.at(-1))
  assert.deepEqual(link.appearance,{...look,persona:2})
  channel.receive(encodePose({...pose,persona:0}))
  channel.receive(messages.at(-1))
  assert.equal(link.appearance,null)
  channel.receive(encodePose(pose))
  assert.deepEqual(link.appearance,{...look,persona:2})
  link.close()
  assert.equal(link.appearance,null)
})
