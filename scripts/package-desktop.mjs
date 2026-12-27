import {portraitFiles} from './shipped-portraits.mjs'
import {packager} from '@electron/packager'
import {execFileSync} from 'node:child_process'
import {access, cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {basename, join, resolve} from 'node:path'
import {strict as assert} from 'node:assert'

const [platform, arch, check] = process.argv.slice(2)
const mac = platform === 'darwin'
if (!['darwin-arm64', 'darwin-x64', 'win32-x64'].includes(platform + '-' + arch)) {
  throw Error('Expected darwin arm64, darwin x64 or win32 x64')
}
if (mac && process.platform !== 'darwin') throw Error('Packaging and signing a Mac app requires macOS.')
const title = 'DHAKA 1212'
const out = resolve('release')
const {name, version} = JSON.parse(await readFile('package.json'))
const {version: electronVersion} = JSON.parse(await readFile('node_modules/electron/package.json'))
const files = ['index.html', 'art/dhaka.png', 'dhaka/streets.json', 'dhaka/buildings.bin',
  'dhaka/context.json', 'dhaka/NOTICE.txt', 'dhaka/nsu/campus.glb', 'dhaka/nsu/campus-sky.bin',
  'dhaka/du/hall.glb', 'dhaka/du/raju.glb', 'dhaka/du/aparajeyo.glb', 'dhaka/du/doyel.glb', 'dhaka/du/hall-2048.webp', 'dhaka/du/NOTICE.txt',
  'dhaka/nsu/NOTICE.txt', 'dhaka/nsu/Apache-2.0.txt', 'licenses/credits.txt', 'texture/sky.hdr', 'audio/theme.mp3', ...portraitFiles]

// Stage only the game runtime and compiled offline data. The project root
// contains development tools and local recordings that must stay out of builds.
await Promise.all(files.map(file => access(join('dist', file))))
await mkdir(out, {recursive: true})
const stage = await mkdtemp(join(tmpdir(), 'dhaka-package-'))
let folder
try {
  await cp('dist', join(stage, 'dist'), {recursive: true})
  await cp('desktop/main.cjs', join(stage, 'main.cjs'))
  await writeFile(join(stage, 'package.json'), JSON.stringify({name, version, productName: title, main: 'main.cjs'}))
  const packaged = await packager({
    dir: stage, name: title, out, platform, arch, electronVersion,
    appVersion: version, appBundleId: 'city.dhaka1212.game',
    appCategoryType: 'public.app-category.action-games', osxSign: false,
    win32metadata: {CompanyName: title},
    icon: resolve(mac ? 'desktop/Dhaka.icns' : 'desktop/Dhaka.ico'),
    overwrite: true, prune: false, asar: false,
  })
  assert.equal(packaged.length, 1)
  folder = packaged[0]
} finally {
  await rm(stage, {recursive: true, force: true})
}
const app = join(folder, title + '.app')
const exe = mac ? join(app, 'Contents', 'MacOS', title) : join(folder, title + '.exe')
const resources = mac ? join(app, 'Contents', 'Resources') : join(folder, 'resources')
await access(exe)
await Promise.all(files.map(file => access(join(resources, 'app', 'dist', file))))

const run = (cmd, args) => execFileSync(cmd, args, {stdio: 'inherit'})
if (mac) {
  // Ad-hoc local signing. No developer identity or signing keys in CI.
  run('codesign', ['--force', '--deep', '--sign', '-', app])
  run('codesign', ['--verify', '--deep', '--strict', app])
  run('lipo', [exe, '-verify_arch', arch === 'x64' ? 'x86_64' : 'arm64'])
}

if (check === '--smoke') {
  const {_electron} = await import('playwright-core')
  const profile = await mkdtemp(join(tmpdir(), 'dhaka-check-'))
  let game
  try {
    game = await _electron.launch({executablePath: exe, args: ['--user-data-dir=' + profile, '--disable-gpu'], timeout: 60000})
    assert.equal(await game.evaluate(() => process.arch), arch)
    const page = await game.firstWindow()
    await page.waitForSelector('#free', {timeout: 60000})
    assert.equal(await page.title(), title)
    assert.equal(await page.locator('#free').innerText().then(t => t.trim().toLowerCase()), 'explore dhaka')
    const missing = await page.evaluate(async paths => {
      const status = await Promise.all(paths.map(async path => (await fetch('/' + path)).ok))
      return paths.filter((_, i) => !status[i])
    }, files)
    assert.deepEqual(missing, [])
    console.log('Packaged menu and offline resources verified:', platform, arch)
  } finally {
    await game?.close()
    await rm(profile, {recursive: true, force: true, maxRetries: 5})
  }
}

const zip = join(out, 'DHAKA-1212-' + (mac ? 'Mac-' + arch : 'Windows-x64') + '.zip')
await rm(zip, {force: true})
if (mac) {
  run('ditto', ['-c', '-k', '--sequesterRsrc', '--keepParent', folder, zip])
  run('unzip', ['-tq', zip])
} else if (process.platform === 'win32') {
  // Supply paths through the environment so quoting a checkout path with
  // spaces or apostrophes never changes the PowerShell program.
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference = 'Stop'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::CreateFromDirectory($env:BUILD_DIR, $env:ZIP_PATH, 'Optimal', $true)
    $archive = [IO.Compression.ZipFile]::OpenRead($env:ZIP_PATH)
    try {
      if ($archive.Entries.Name -notcontains 'DHAKA 1212.exe') { throw 'Missing game executable' }
    } finally { $archive.Dispose() }
  `], {stdio: 'inherit', env: {...process.env, BUILD_DIR: folder, ZIP_PATH: zip}})
} else {
  execFileSync('zip', ['-qr', zip, basename(folder)], {cwd: out, stdio: 'inherit'})
  run('unzip', ['-tq', zip])
}
console.log(zip)
