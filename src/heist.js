import * as T from 'three'
import { dist, pt } from './routes.js'
import { Batch } from './streetlife-geometry.js'
import { createWalker } from './streetlife-people.js'
import './heist.css'

const tower = pt(-87, -57)
const hideout = pt(-122, 154)
const reward = 4500
const tau = 2 * Math.PI
const amount = '৳ ' + reward.toLocaleString('en-US')

// Use a static engraved face beneath the needle. The SVG arc and needle then
// need just a pair of transforms as the dial turns, even on high-DPI screens.
function paintDial(canvas) {
  const ctx = canvas.getContext('2d')
  const disc = (radius, fill, border, thickness = 1) => {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, tau)
    ctx.fillStyle = fill
    ctx.fill()
    if (border) {
      ctx.strokeStyle = border
      ctx.lineWidth = thickness
      ctx.stroke()
    }
  }
  ctx.translate(450, 450)
  const metal = ctx.createLinearGradient(-300, -380, 340, 370)
  for (const [at, color] of [[0, '#c8b598'], [.26, '#475053'], [.46, '#172628'], [.74, '#77776b'], [1, '#293233']]) {
    metal.addColorStop(at, color)
  }
  disc(439, metal, '#d9c9a397', 2)
  disc(424, '#101b1c', '#101416', 8)
  disc(411, '#203033', '#a19d8c', 2)
  disc(401, '#0a1416', '#060d0e', 5)
  disc(353, metal, '#927b5e', 2)
  disc(343, '#0b1719')
  for (let i = 0; i < 100; i++) {
    ctx.save()
    ctx.rotate(tau * i / 100)
    const length = i % 10 === 0 ? 52 : i % 5 === 0 ? 39 : 22
    const width = i % 5 === 0 ? 6 : 3
    ctx.fillStyle = i % 5 === 0 ? '#f9eacf' : '#78908f'
    ctx.fillRect(-width / 2, -336, width, length)
    if (i % 10 === 0) {
      ctx.font = '600 41px "Barlow Condensed", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(i).padStart(2, '0'), 0, -232)
    }
    ctx.fillStyle = '#c3b29585'
    ctx.fillRect(-1, -408, 2, 5)
    ctx.restore()
  }
  disc(212, metal, '#050e0f', 5)
  disc(201, '#172529', '#7a786b', 2)
  disc(177, '#0b1517', '#070c0d', 5)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.rotate(.125 * tau + i * .25 * tau)
    ctx.translate(0, -189)
    disc(9, '#766f5d', '#081213', 2)
    ctx.rotate(i * 1.5)
    ctx.fillStyle = '#1b201f'
    ctx.fillRect(-7, -2, 14, 4)
    ctx.restore()
  }
}

function worldMarker(scene) {
  const c = document.createElement('canvas')
  c.width = c.height = 192
  const ctx = c.getContext('2d')
  ctx.translate(96, 96)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = '#091d20'
  ctx.strokeStyle = '#ffb34f'
  ctx.lineWidth = 7
  ctx.fillRect(-59, -59, 118, 118)
  ctx.strokeRect(-59, -59, 118, 118)
  ctx.rotate(-Math.PI / 4)
  ctx.beginPath()
  ctx.arc(0, 0, 32, 0, tau)
  ctx.stroke()
  ctx.fillStyle = '#fff6df'
  for (let j = 0; j < 6; j++) {
    ctx.fillRect(-3, -44, 6, 30)
    ctx.rotate(Math.PI / 3)
  }
  ctx.beginPath()
  ctx.arc(0, 0, 8, 0, tau)
  ctx.fill()
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const icon = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, toneMapped: false }))
  icon.name = 'Kazi vault job'
  icon.visible = false
  scene.add(icon)
  return icon
}

function dropContact(scene) {
  const agent = createWalker(9)
  agent.name = 'Sadarghat receiver'
  agent.position.set(-120.9, .133, 150.1)
  agent.visible = false
  agent.add(briefcase())
  scene.add(agent)
  return agent
}

export function briefcase() {
  const casework = new Batch()
  casework.box(.32, .464, -.09, .137, .313, .49, 0x392920)
  casework.box(.32, .601, -.09, .151, .023, .505, 0x684831)
  casework.box(.32, .69, -.09, .028, .026, .138, 0x2c231c)
  for (const side of [-1, 1]) {
    casework.box(.32, .654, -.09 + side * .064, .02, .077, .02, 0xac8449)
    casework.box(.32, .464, -.09 + side * .15, .146, .325, .04, 0x171716)
    casework.box(.398, .585, -.09 + side * .15, .01, .045, .038, 0xc39149)
  }
  return casework.mesh(new T.MeshLambertMaterial({ vertexColors: true }))
}

function controls() {
  const root = document.createElement('div')
  root.id = 'heist'
  root.hidden = true
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'Kazi Tower safe')
  root.innerHTML = `
    <div class="vault-content">
      <button type="button" class="vault-dial" aria-label="Stop the dial">
        <canvas width="900" height="900" aria-hidden="true"></canvas>
        <svg viewBox="0 0 900 900" aria-hidden="true">
          <circle class="vault-window" cx="450" cy="450" r="376" fill="none" stroke-width="38" pathLength="360"/>
          <g class="vault-needle">
            <path d="M427 23H473L457 196L450 236L443 196Z" fill="#ff5724" stroke="#251a15" stroke-width="4"/>
            <path d="M444 34H456L450 196Z" fill="#fff8dc"/>
          </g>
        </svg>
        <span class="vault-center"><span>Lock</span><b></b><span class="vault-state"></span></span>
      </button>
      <div class="vault-info">
        <div class="vault-kicker">Gulshan &nbsp; / &nbsp; Kazi Tower</div>
        <div class="vault-title">BLACK MONEY</div>
        <div class="vault-price"><span lang="bn">কালো টাকা</span> · ${amount}</div>
        <p>Stop the needle inside the gold arc three times. Three misses trip the alarm.</p>
        <div class="vault-readout"><span class="vault-feedback" role="status"></span><span class="vault-attempts"></span></div>
        <div class="vault-actions">
          <button type="button" class="vault-stop"><kbd>Space</kbd> Stop dial</button>
          <button type="button" class="vault-leave"><kbd>Q</kbd> Leave</button>
        </div>
      </div>
    </div>`
  document.getElementById('hud').append(root)
  const find = selector => root.querySelector(selector)
  paintDial(find('canvas'))
  return {
    root, dial: find('.vault-dial'), stop: find('.vault-stop'), leave: find('.vault-leave'),
    needle: find('.vault-needle'), arc: find('.vault-window'), number: find('.vault-center b'),
    state: find('.vault-state'), feedback: find('.vault-feedback'), attempts: find('.vault-attempts')
  }
}

export function createHeist(g, scene) {
  const ui = controls()
  const marker = worldMarker(scene)
  const contact = dropContact(scene)
  let phase = 'idle', round = 0, misses = 0
  let angle = 0, goal = 0, freeze = 0, feedback = ''
  const available = () => phase === 'idle' && !g.story && !g.race && !g.onTrain && !g.onBoat
  const direction = () => round === 1 ? -1 : 1
  const margin = () => [.58, .47, .38][round] * (g.blackout ? 1.36 : 1)
  const inWindow = () => Math.abs(Math.atan2(Math.sin(angle - goal), Math.cos(angle - goal))) <= margin()

  function offer() {
    if (!available() || dist(g.pos, tower) > 8) return null
    return 'Crack the Kazi safe  ·  ' + amount
  }

  function display() {
    const width = margin() * 720 / tau
    const ready = !freeze && inWindow()
    ui.needle.setAttribute('transform', 'rotate(' + angle * 360 / tau + ' 450 450)')
    ui.arc.setAttribute('stroke-dasharray', width + ' ' + (360 - width))
    ui.arc.setAttribute('transform', 'rotate(' + (goal * 360 / tau - 90 - width / 2) + ' 450 450)')
    ui.root.classList.toggle('ready', ready)
    ui.root.classList.toggle('missed', freeze > 0 && feedback === 'Miss')
    const status = freeze > 0 ? feedback : ready ? 'Stop' : 'Wait'
    if (ui.state.textContent !== status) ui.state.textContent = status
    const tip = freeze > 0 ? feedback === 'Miss' ? 'Try again' : 'Lock set' :
      g.blackout ? 'Blackout  ·  Wider arc' : direction() > 0 ? 'Clockwise' : 'Counterclockwise'
    if (ui.feedback.textContent !== tip) ui.feedback.textContent = tip
  }

  function newRound() {
    goal = angle + direction() * (2.62 + Math.random() * 1.42)
    ui.number.textContent = String(round + 1).padStart(2, '0')
    ui.attempts.textContent = misses + ' / 3 misses'
    display()
  }

  function interact() {
    if (!offer()) return
    if (g.heat) return g.alert('Lose the police before entering Kazi Tower')
    if (Math.abs(g.speed) > 5) return g.alert('Brake to enter Kazi Tower')
    g.clearKeys()
    g.speed = 0
    g.waypoint = null
    g.pathTime = 0
    phase = 'lock'
    round = misses = angle = freeze = 0
    marker.visible = false
    ui.root.hidden = false
    newRound()
  }

  function reset() {
    phase = 'idle'
    marker.visible = contact.visible = false
    ui.root.hidden = true
    if (g.target === hideout || g.target === tower) g.target = null
    g.pathTime = 0
  }

  function escape() {
    phase = 'escape'
    ui.root.hidden = true
    g.clearKeys()
    g.heat = 2
    g.arrest = g.pursuit = g.pathTime = 0
    g.banner('Safe opened', 'Shake the police  ·  Head to Sadarghat', 2.6)
    g.post('Gulshan • The Kazi vault is empty. Police are looking for a courier.')
  }

  function stop() {
    if (phase !== 'lock' || freeze > 0) return
    if (inWindow()) {
      g.mixer?.effect('ui')
      if (++round === 3) return escape()
      feedback = 'Set'
    } else {
      if (++misses === 3) {
        reset()
        g.heat = 1
        g.pursuit = g.arrest = 0
        g.banner('Alarm tripped', 'The money stayed in the vault. Lose the police.')
        return
      }
      feedback = 'Miss'
    }
    // A brief mechanical pause also prevents repeated button presses scoring.
    freeze = .44
    newRound()
  }

  function input(code, down) {
    if (!down || phase !== 'lock') return
    if (code === 'KeyQ') {
      reset()
      g.alert('Left Kazi Tower')
    } else if (['Space', 'KeyE', 'Enter'].includes(code)) stop()
  }

  for (const button of [ui.dial, ui.stop, ui.leave]) {
    const code = button === ui.leave ? 'KeyQ' : 'Space'
    button.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return
      event.preventDefault()
      input(code, true)
    }
    // Screen-reader activation synthesizes a click without a pointer event.
    button.onclick = event => { if (event.detail === 0) input(code, true) }
  }

  function frame(dt) {
    const distance = dist(g.pos, tower)
    marker.visible = available() && distance < 66
    if (marker.visible) {
      marker.position.set(-88.1, 2.28 + .13 * Math.sin(g.time * 2.8), -57)
      marker.scale.setScalar(1.15 + .027 * distance)
    }
    contact.visible = phase === 'escape' && dist(g.pos, hideout) < 52
    if (contact.visible) {
      contact.rotation.y = Math.atan2(contact.position.x - g.pos.x, contact.position.z - g.pos.z)
      contact.userData.walk(g.time, .055)
    }
    if (phase === 'lock') {
      if (freeze > 0) freeze = Math.max(0, freeze - dt)
      else angle = (angle + direction() * [1.6, 2.02, 2.43][round] * dt) % tau
      display()
    } else if (phase === 'escape' && !g.heat && dist(g.pos, hideout) < 8 && Math.abs(g.speed) < 5) {
      reset()
      g.cash += reward
      g.rep += 450
      g.banner('Stash delivered', amount + '  ·  +450 REP')
      g.post('Sadarghat • A locked bag changes hands at the docks. No questions asked.')
    }
  }

  return {
    offer, interact, frame, input, reset,
    get busy() { return phase === 'lock' },
    get active() { return phase !== 'idle' },
    get target() { return phase === 'escape' ? hideout : phase === 'lock' ? tower : null },
    title: 'কালো টাকা',
    get task() {
      if (phase === 'lock') return 'Crack the safe at Kazi Tower.'
      if (g.heat) return 'Lose the police or call a connection. Take the stash to Sadarghat.'
      return 'Stop at the Sadarghat hideout to deliver the stash.'
    }
  }
}
