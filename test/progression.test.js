import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { accessible, blocks, closest, dist, district, obstructed, pt, route } from '../src/routes.js'
import { addStory, script, teas, track } from '../src/story.js'

// Use the actual progression functions with a small in-memory stand-in for
// the browser, scene, HUD and train minigame. No real save file is touched.
function session(t, step = null) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key)
    }
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  const g = {
    pos: new Vector3(-3, 0, 59), type: 'bike', yaw: 0, speed: 0, time: 0,
    story: step !== null, step: step ?? 0, beat: null, target: null, waypoint: null,
    cash: 1250, contacts: 2, rep: 120, persona: 0, posts: [], nextTea: 0,
    heat: 0, pursuit: 0, arrest: 0, timer: 0, race: 0, closed: [],
    alert: t.mock.fn(), banner: t.mock.fn(), photograph: t.mock.fn(),
    mixer: { say: t.mock.fn() },
    startTrain: t.mock.fn(), recover: t.mock.fn(), nearCar: () => undefined
  }
  addStory(g)
  if (g.story) g.beginStep()
  g.progress(0)
  function move(p, dt = 0) {
    g.pos.set(p.x, 0, p.z)
    g.time += dt
    g.progress(dt)
  }
  return { g, move, saved: () => JSON.parse(localStorage.getItem('dhaka-story')) }
}

const distance = path => path.slice(1).reduce((total, p, i) => total + dist(path[i], p), 0)

// Sample each leg, including the interior, so diagonal shortcuts through a
// building and routes crossing a blocked stretch cannot pass unnoticed.
function checkRoute(start, end, closed = []) {
  const path = route(start, end, closed)
  assert.equal(dist(start, path[0]), 0)
  assert.equal(dist(end, path.at(-1)), 0)
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i]
    const n = Math.max(1, Math.ceil(dist(a, b)))
    for (let j = 0; j <= n; j++) {
      const x = a.x + (b.x - a.x) * j / n
      const z = a.z + (b.z - a.z) * j / n
      assert.ok(accessible(x, z), 'Off road at ' + [x, z])
      assert.ok(!obstructed(x, z, closed), 'Closed road at ' + [x, z])
    }
  }
  return distance(path)
}

test('road projection respects the city blocks, bridge width and district boundaries', () => {
  const road = closest(pt(20, -247))
  assert.deepEqual(pt(road.x, road.z), pt(20, -240))
  assert.equal(accessible(-40, 40), false)
  assert.equal(accessible(9, 41, 10), true)
  assert.equal(accessible(9, 219, 10), false)
  assert.equal(accessible(7.7, 219, 10), true)
  for (const [x, z, name] of [
    [-3, 59, 'Old Dhaka'], [-87, -57, 'Gulshan'], [87, -51, 'Mirpur'],
    [20, -247, 'Gazipur'], [0, 261, 'Padma Bridge'], [0, 340, 'Padma Village'],
    [-140, 340, 'Sundarbans'], [139, 340, 'Cox’s Bazar']
  ]) assert.equal(district(pt(x, z)), name)
})

test('same-street trips use the shortest legal route in both directions', () => {
  for (const [a, b] of [[pt(-66, 0), pt(-15, 0)], [pt(80, 9), pt(80, 65)]]) {
    for (const [start, end] of [[a, b], [b, a]]) {
      assert.equal(checkRoute(start, end), dist(start, end))
      assert.equal(checkRoute(start, end, blocks), 320 - dist(start, end))
    }
  }
  assert.equal(checkRoute(pt(-74, 0), pt(-48, 0), blocks), 26)
  assert.equal(checkRoute(pt(80, 59), pt(80, 76), blocks), 17)
  assert.equal(checkRoute(pt(-30, 0), pt(-30, 0), blocks), 0)
})

test('industrial roads and the Padma crossing remain connected during both closures', () => {
  assert.equal(checkRoute(pt(-80, -240), pt(80, -240), blocks), 160)
  assert.equal(checkRoute(pt(0, 155), pt(139, 340), blocks), 324)
  assert.equal(checkRoute(pt(-160, 340), pt(160, 340), blocks), 320)
  checkRoute(pt(0, 16), pt(20, -247), blocks)
  checkRoute(pt(20, -247), pt(139, 340), blocks)
})

test('all mission and race targets can be reached on the street network', () => {
  let p = pt(-3, 59)
  for (const target of [...script, ...track]) {
    checkRoute(p, target)
    checkRoute(p, target, blocks)
    p = target
  }
})

test('two inputs in the same frame at the tea stall cannot skip the Mirpur phone', t => {
  const { g, move, saved } = session(t, 0)
  move(g.beat)
  g.interact()
  g.interact()
  assert.equal(g.step, 1)
  assert.equal(saved().step, 1)
  assert.equal(g.target, g.beat)
  assert.equal(district(g.target), 'Mirpur')
  assert.ok(!obstructed(g.target.x, g.target.z, blocks))
})

test('checkpoints save the nearest lane, rewards, character and facing direction', t => {
  const { g, saved } = session(t, 0)
  assert.equal(saved().step, 0)
  assert.equal(saved().x, 0)
  assert.equal(saved().z, 59)
  g.yaw = 1.23
  g.persona = 2
  g.speed = 12
  g.pos.set(-7, 0, 16)
  assert.equal(g.prompt()[0], 'Space')
  g.interact()
  assert.equal(g.step, 0)
  g.speed = 0
  g.interact()
  const state = saved()
  assert.equal(state.step, 1)
  assert.deepEqual([state.x, state.z, state.yaw], [0, 16, 1.23])
  assert.deepEqual([state.persona, state.type], [2, 'bike'])
  assert.deepEqual([state.cash, state.rep, state.contacts], [1500, 170, 2])
})

test('a timed mission failure resets the same objective without losing saved progress', t => {
  const step = script.findIndex(b => b.limit && !b.wanted)
  const { g, move, saved } = session(t, step)
  const start = saved()
  g.heat = 3
  g.arrest = 2.3
  g.yaw = Math.PI
  g.speed = 20
  move(pt(10, 0), g.timer + 1)
  assert.equal(g.step, step)
  assert.equal(g.beat, script[step])
  assert.equal(g.timer, script[step].limit)
  assert.deepEqual([g.pos.x, g.pos.z, g.yaw, g.camYaw], [start.x, start.z, start.yaw, start.yaw])
  assert.deepEqual([g.speed, g.arrest, g.heat], [0, 0, 0])
  assert.equal(saved().cash, start.cash - 150)
  assert.equal(saved().step, step)
  g.cash = 12
  // Whoever sat on a bench is not still in it afterwards.
  g.seat = {bench: true}
  g.outings = {...g.outings, stand() { g.seat = null }}
  g.fail('Busted')
  assert.equal(saved().cash, 0)
  assert.equal(g.seat, null)
})

test('the wedding photo requires Nila, on foot, looking toward the tower', t => {
  const step = script.findIndex(b => b.photo)
  const { g, move } = session(t, step)
  move(g.beat)
  assert.equal(String(g.prompt()[0]), '2')
  g.interact()
  g.persona = 1
  assert.equal(g.prompt()[0], 'F')
  g.interact()
  g.type = 'foot'
  assert.match(g.prompt()[1], /face/i)
  g.interact()
  assert.equal(g.photograph.mock.callCount(), 0)
  assert.equal(g.step, step)
  g.yaw = Math.PI / 2
  g.interact()
  assert.equal(g.photograph.mock.callCount(), 1)
  assert.equal(g.step, step + 1)
})

test('a contact clears an active pursuit and cannot be spent twice', t => {
  const { g, move } = session(t, script.findIndex(b => b.clear))
  move(g.beat)
  assert.equal(g.prompt()[0], 'B')
  const step = g.step
  g.interact()
  assert.equal(g.step, step)
  g.arrest = 1.5
  g.pursuit = 8
  g.call()
  assert.deepEqual([g.heat, g.arrest, g.pursuit, g.contacts], [0, 0, 0, 1])
  g.call()
  assert.equal(g.contacts, 1)
  assert.equal(g.prompt()[0], 'E')
  g.contacts = 0
  g.heat = 2
  g.call()
  assert.equal(g.heat, 2)
})

test('uninterrupted escapes reduce heat faster for Babu', t => {
  const { g } = session(t)
  g.heat = 3
  g.arrest = .1
  g.progress(13)
  assert.equal(g.heat, 3)
  g.arrest = 0
  g.progress(13)
  assert.equal(g.heat, 2)
  g.persona = 2
  g.progress(13)
  assert.equal(g.heat, 0)
})

test('all six chapters pay rewards once and release the player into free roam', t => {
  const { g, move, saved } = session(t, 0)
  const chapters = new Set()
  for (const [i, beat] of script.entries()) {
    assert.equal(g.step, i)
    assert.equal(saved().step, i)
    assert.equal(g.beat, beat)
    assert.equal(g.line.bn, beat.bn)
    assert.equal(g.mixer.say.mock.calls.at(-1).arguments[0], i)
    chapters.add(beat.chapter)
    if (beat.auto) {
      g.persona = 1
      move(beat)
      assert.equal(g.step, i)
      g.persona = beat.role
      g.progress(.1)
    } else {
      if (beat.role !== undefined) g.persona = beat.role
      g.type = beat.foot ? 'foot' : 'bike'
      if (beat.photo) g.yaw = Math.PI / 2
      if (beat.clear) g.call()
      move(beat)
      assert.equal(g.prompt()?.[0], 'E', beat.task)
      g.interact()
      if (beat.train) {
        assert.equal(g.startTrain.mock.callCount(), 1)
        assert.equal(g.step, i)
        g.advance() // the train scene reports a win
      }
    }
    assert.equal(g.step, i + 1)
  }
  assert.deepEqual([...chapters], [1, 2, 3, 4, 5, 6])
  assert.equal(g.story, false)
  assert.equal(g.beat, null)
  assert.equal(g.target, null)
  assert.equal(saved(), null)
  assert.equal(g.heat, 0)
  assert.equal(g.timer, 0)
  assert.equal(g.cash, 1250 + 6 * 1250 + (script.length - 6) * 250)
  assert.equal(g.rep, 120 + 6 * 200 + (script.length - 6) * 50)
  assert.equal(g.contacts, 2)
  assert.equal(g.photograph.mock.callCount(), 1)
  assert.equal(g.posts.length, 6)
  g.save()
  assert.equal(saved(), null)
})

test('tea stalls charge once, share a cooldown and reject insufficient funds', t => {
  const { g, move } = session(t)
  move(teas[0])
  g.interact()
  assert.deepEqual([g.cash, g.contacts], [1235, 3])
  move(teas[1], 11)
  g.interact()
  assert.deepEqual([g.cash, g.contacts], [1235, 3])
  move(teas[1], 1)
  g.interact()
  assert.deepEqual([g.cash, g.contacts], [1220, 4])
  g.cash = 14
  move(teas[0], 13)
  g.interact()
  assert.deepEqual([g.cash, g.contacts], [14, 4])
})

test('free-roam waypoints clear on arrival and never replace a campaign save', t => {
  const { g, move } = session(t)
  const campaign = JSON.stringify({ step: 4, cash: 2000 })
  localStorage.setItem('dhaka-story', campaign)
  g.waypoint = pt(-140, 340)
  g.progress(0)
  assert.equal(g.target, g.waypoint)
  move(g.waypoint)
  assert.equal(g.waypoint, null)
  g.save()
  assert.equal(localStorage.getItem('dhaka-story'), campaign)
})

test('Hatirjheel requires a vehicle and ordered checkpoints, then pays out once', t => {
  const { g, move } = session(t)
  g.type = 'foot'
  move(track[0])
  g.interact()
  assert.equal(g.race, 0)
  g.type = 'bike'
  g.waypoint = pt(0, 340)
  g.interact()
  assert.equal(g.waypoint, null)
  assert.equal(g.race, 1)
  move(track[2], 1)
  assert.equal(g.race, 1)
  for (let i = 1; i < track.length; i++) {
    assert.equal(g.race, i)
    move(track[i], 4)
  }
  assert.equal(g.race, 0)
  assert.equal(g.timer, 0)
  assert.equal(g.cash, 3250)
  assert.equal(g.rep, 470)
  g.progress(1)
  assert.equal(g.cash, 3250)
})

test('an expired sprint recovers the player and grants no race winnings', t => {
  const { g, move } = session(t)
  move(track[0])
  g.interact()
  move(track[1], g.timer + 1)
  assert.equal(g.recover.mock.callCount(), 1)
  assert.deepEqual([g.race, g.timer, g.rep, g.cash], [0, 0, 120, 1100])
})

test('a waypoint at the middle of an active closure leads to its accessible edge',()=>{
  for(const b of blocks){
    const start=pt(-80,-160)
    const out=route(start,b,blocks)
    assert.ok(!obstructed(out.at(-1).x,out.at(-1).z,blocks))
    checkRoute(start,out.at(-1),blocks)
  }
})
