// Run against the built arcade, e.g. node scripts/check-arcade.mjs http://127.0.0.1:1414/
import {checkPortraits} from './shipped-portraits.mjs'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

await mkdir('tmp', {recursive:true})
const root = new URL(process.argv[2] || 'http://127.0.0.1:1414/')
const game = new URL('/dhaka-1212/', root)
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--mute-audio', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])]
})
try {
  const page = await browser.newPage({viewport: {width: 1366, height: 768}})
  page.setDefaultTimeout(60_000)
  const errors = new Set()
  const files = new Set()
  page.on('pageerror', error => errors.add(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && /shader error|context lost|validate_status/i.test(msg.text())) errors.add(msg.text())
  })
  page.on('response', response => {
    if (response.status() >= 400) errors.add(`${response.status()} ${response.url()}`)
    if (response.ok() && response.url().startsWith(game.href)) {
      files.add(new URL(response.url()).pathname.slice(game.pathname.length))
    }
  })
  page.on('requestfailed', request => {
    const reason = request.failure()?.errorText
    // Chrome cancels speculative loads and media byte ranges as playback changes.
    if (reason !== 'net::ERR_ABORTED') errors.add(`${reason} ${request.url()}`)
  })
  const shot = name => page.screenshot({path: `tmp/arcade-${name}.jpg`, quality: 90})
  try {
    const landing = await page.goto(root.href)
    assert.ok(landing.ok(), `Landing page returned ${landing.status()}`)
    const link = page.locator(`a[href="${game.pathname}"]`).first()
    await link.waitFor()
    await shot('directory')
    page.on('request', request => {
      const url = new URL(request.url())
      // The model decoder creates a local blob URL for its worker. Its
      // pathname is an embedded URL, not an HTTP path on the games site.
      if (url.protocol === 'blob:') return
      if (url.origin !== root.origin || url.pathname.startsWith('/cdn-cgi/')) return
      if (!url.pathname.startsWith(game.pathname)) errors.add(`Outside game path: ${url.pathname}`)
    })
    await link.click()
    await page.waitForURL(game.href)
    assert.deepEqual([...errors], [])
    const play = page.locator('#menu #free')
    await play.waitFor()
    assert.match(await play.textContent(), /Explore Dhaka/i)
    await shot('menu')
    await play.click()
    await page.locator('#hud, #load small').filter({visible: true}).first().waitFor({timeout: 120_000})
    if (await page.isVisible('#load small')) throw Error(await page.innerText('#load'))
    await page.locator('#hud #speed strong').waitFor()
    const canvas = page.locator('#game canvas')
    await canvas.waitFor()
    assert.ok(await canvas.evaluate(el => {
      const gl = el.getContext('webgl2')
      return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0 && gl.drawingBufferHeight > 0
    }), 'Expected a live WebGL2 canvas')
    await page.keyboard.down('w')
    try {
      await page.waitForFunction(() => Number(document.querySelector('#speed strong')?.textContent) >= 8)
    } finally {
      await page.keyboard.up('w')
    }
    await page.keyboard.press('f')
    await page.locator('#speed span').filter({hasText: /On foot/i}).waitFor()
    await shot('on-foot')
    // The hall and campus are streamed independently, only near their own gates.
    async function visit(query, id, resources) {
      await page.keyboard.press('m')
      await page.fill('#placeSearch', query)
      await page.click(`[data-destination="visit-${id}"]`)
      assert.equal(await page.inputValue('#destination'), 'visit-' + id)
      await page.click('#travel')
      await page.locator('#hud:not([hidden])').waitFor()
      await page.waitForFunction(paths => {
        const loaded = performance.getEntriesByType('resource')
        return paths.every(path => loaded.some(entry => entry.name.endsWith('/' + path)))
      }, resources)
      for (const path of resources) assert.ok(files.has(path), `No successful response for ${game.pathname}${path}`)
      await page.waitForTimeout(1200)
      await shot(id)
    }
    await visit('নর্থ সাউথ বিশ্ববিদ্যালয়', 'nsu', ['dhaka/nsu/campus.glb', 'dhaka/nsu/campus-sky.bin'])
    await visit('টিএসসি', 'tsc', ['dhaka/du/hall.glb', 'dhaka/overlay/campus.json'])
    await checkPortraits(page.request,game)
    for (const file of ['art/dhaka.png', 'audio/theme.mp3', 'dhaka/streets.json',
      'dhaka/context.json', 'dhaka/buildings.bin', 'texture/sky.hdr', 'texture/road_diff.jpg']) {
      assert.ok(files.has(file), `No successful response for ${game.pathname}${file}`)
    }
    assert.deepEqual([...errors], [])
    console.log(`Passed ${game.href} — ${files.size} resources, WebGL2, driving, dismount, Bangla search and travel to NSU and TSC`)
  } catch (error) {
    await shot('failure').catch(() => {})
    for (const message of errors) console.error(message)
    throw error
  }
} finally {
  await browser.close()
}
