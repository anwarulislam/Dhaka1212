const dialog = name => document.getElementById(name)
const trailer = dialog('trailer')
const video = trailer.querySelector('video')
for (const trigger of document.querySelectorAll('[data-open]')) {
  trigger.addEventListener('click', () => {
    const target = dialog(trigger.dataset.open)
    target.showModal()
    if (target === trailer) video.play().catch(() => video.focus())
  })
}
for (const box of document.querySelectorAll('dialog')) {
  box.querySelector('.x').addEventListener('click', () => box.close())
  box.addEventListener('click', event => {
    if (event.target !== box) return
    const r = box.getBoundingClientRect()
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) box.close()
  })
}
trailer.addEventListener('close', () => {
  video.pause()
  video.currentTime = 0
})
const gallery = dialog('lightbox')
const photos = [...document.querySelectorAll('.photos img')]
let active = 0
function showPhoto(i) {
  active = (i + photos.length) % photos.length
  const shot = photos[active]
  const image = document.getElementById('still')
  image.src = shot.src
  image.alt = shot.alt
  document.getElementById('location').textContent = shot.dataset.title + ' · ' + (active + 1) + '/' + photos.length
  if (!gallery.open) gallery.showModal()
}
for (const trigger of document.querySelectorAll('[data-photo]')) {
  trigger.addEventListener('click', () => showPhoto(Number(trigger.dataset.photo)))
}
document.getElementById('prev').addEventListener('click', () => showPhoto(active - 1))
document.getElementById('next').addEventListener('click', () => showPhoto(active + 1))
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showPhoto(active + 1)
  if (event.key === 'ArrowLeft') showPhoto(active - 1)
})
let startX
gallery.addEventListener('touchstart', event => {startX = event.touches[0].clientX}, {passive:true})
gallery.addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - startX
  if (Math.abs(delta) > 55) showPhoto(active - Math.sign(delta))
})
