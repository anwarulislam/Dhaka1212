import {build} from 'vite'
import {access, cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises'
import {join, resolve} from 'node:path'
import {games} from '../arcade/games.mjs'

const root = resolve('arcade')
const out = join(root, 'build')
const shots = [
  ['tsc-hall', 'TSC auditorium', 'A poetry reading under the vaulted roof of the TSC auditorium'],
  ['shankhari', 'শাঁখারী বাজার · Shankhari Bazar', 'Pedestrians passing the shopfronts along Shankhari Bazar'],
  ['station-bijoy-sarani', 'Bijoy Sarani', 'A metro train above the tree-lined footpath at Bijoy Sarani'],
  ['march', 'মিছিল · Student march', 'Students carrying a banner on the road from TSC to Shahbag'],
  ['airport-arrivals', 'Airport arrivals', 'A taxi outside the arrivals hall at Shahjalal International Airport'],
  ['faces', 'ধানমন্ডি · Dhanmondi', 'Jalil, Oishi and Rowshan on a tree-lined street in Dhanmondi'],
  ['krishnachura', 'কৃষ্ণচূড়া · Bashundhara', 'Flowering krishnachura trees along a shopping street in Bashundhara'],
  ['regulars', 'ঐশী · New Market', 'Rafi taking Oishi to DU Library in a painted cycle rickshaw outside New Market'],
  ['rickshaw-art', 'রিকশা · Dhaka', 'A cycle rickshaw with two painted birds, flowers and a striped canopy'],
  ['nsu', 'North South University', 'A painted alpona in the NSU courtyard below the stairs and skybridge'],
  ['biponi', 'বিপণি বিতান · New Market', 'The market atrium with a red staircase, Jamdani Ghar and Mamar Fuchka'],
  ['jamdani', 'জামদানি ঘর · Shirin apa', 'Shirin apa at her counter between embroidered panjabis and stacks of fabric'],
  ['haji', 'হাজী চা ঘর · Haji Tea House', 'Nila approaching a tea counter with glass jars, an illuminated Bangla menu and a kettle'],
  ['goli', 'গলি কাপ · Hatirjheel', 'Two riders on the starting line under a hand-painted Goli Cup banner'],
  ['boishakhi', 'Jamdani Ghar', 'Rafi trying a red and white Boishakhi panjabi'],
  ['curzon', 'Curzon Hall', 'Nila walking towards the red arches of Curzon Hall'],
  ['tea', 'Campus adda', 'Rafi taking a tea break on the TSC lawn'],
  ['rupa', 'A favour for Rupa', 'Rupa asking for help finding a pattern book for her cousin'],
  ['lecture', 'Curzon Hall interior', 'Nila walking into a two-level lecture theatre'],
  ['kawran', 'Kawran Bazar', 'Babu carrying a basket of tomatoes through the market'],
  ['cng-run', 'Old Dhaka · Goli Cup', 'A green CNG following the race markers towards Babu Bazar'],
  ['gallery', 'Upstairs at New Market', 'Rafi climbing the stairs in a Boishakhi panjabi'],
  ['tong', 'Tea at the finish', 'Rafi walking to meet his rival at a roadside tea stall'],
  ['old', 'Old Dhaka', 'Rafi riding past the shops of Tatibazar'],
  ['iftar', 'Chawk Bazar', 'Babu collecting food beneath the Ramadan lanterns'],
  ['metro', 'Metro Rail', 'View from above the elevated railway in Mirpur'],
  ['tsc', 'TSC', 'Talking with Sakib outside the student centre'],
  ['medical', 'Dhaka Medical', 'The ambulances in the hospital forecourt'],
  ['alia', 'Dhaka Alia', 'The gateway and reading room at the madrasa'],
  ['fair', 'Boishakh at TSC', 'Festival flags above the entrance to TSC'],
  ['river', 'Buriganga', 'Passenger launch crossing the river in the evening light'],
  ['brac', 'BRAC University', 'Walking towards the shaded BRAC University entrance'],
  ['gulshan', 'Gulshan', 'A white sedan on Gulshan Avenue at sunset'],
  ['night', 'Old Dhaka at night', 'A painted cycle rickshaw in the market after dark'],
  ['mirpur', 'Mirpur', 'A bus on Begum Rokeya Sharani beside the elevated railway'],
  ['bridge', 'Hatirjheel', 'Motorcycles crossing Modhubag Bridge at sunset'],
  ['cng', 'Tatibazar', 'A green CNG on the street at night'],
]
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
await rm(out, {recursive:true, force:true})
await mkdir(out)
const slugs = new Set()
for (const game of games) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(game.slug) || slugs.has(game.slug) || game.slug === 'shots') {
    throw new Error('Invalid or duplicate game URL ' + game.slug)
  }
  slugs.add(game.slug)
  const dir = join(out, game.slug)
  if (game.vite) await build({base:'/' + game.slug + '/', build:{outDir:dir}, logLevel:'warn'})
  else await cp(game.directory, dir, {recursive:true})
  await access(join(dir, 'index.html'))
  await access(join(dir, game.cover))
}
for (const file of ['mark.svg','arcade.css','arcade.js','_headers','404.html','gameplay.mp4','explore.mp4','explore.bn.vtt']) {
  await cp(join(root, file), join(out, file))
}
for (const [name] of shots) {
  const path = 'shots/' + name + '.jpg'
  await cp(join(root, path), join(out, path))
}
await cp('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', join(out, 'anton.woff2'))
await cp('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2', join(out, 'dm.woff2'))
const [featured] = games
const values = {
  version: JSON.parse(await readFile('package.json','utf8')).version.split('.').slice(0,2).join('.'),
  slug: featured.slug,
  cover: featured.slug + '/' + escape(featured.cover),
  list: games.map(g => `<a href="/${g.slug}/">
    <img loading="lazy" src="/${g.slug}/${escape(g.cover)}" alt="">
    <span><strong>${escape(g.title)}</strong><small>${escape(g.genre)}</small></span>
    <svg><use href="#play"/></svg></a>`).join(''),
  shots: shots.map(([id, title, alt], i) => `<button data-photo="${i}">
    <img width="1600" height="900" loading="lazy" src="/shots/${id}.jpg" data-title="${title}" alt="${alt}">
    <svg aria-hidden="true"><use href="#expand"/></svg></button>`).join(''),
}
const template = await readFile(join(root,'index.html'),'utf8')
await writeFile(join(out, 'index.html'), template.replace(/{{(\w+)}}/g, (_, key) => values[key]))
console.log('Arcade ready at', out, [...slugs])
