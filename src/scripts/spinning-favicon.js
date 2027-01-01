// The disc on the browser's tab turns with the logo's. Browsers don't play an animated icon (Firefox aside), so
// small pictures of it are swapped. Only while the page is in sight, and not on touch screens, which show no tabs.
const disc = document.querySelector('.brand-idle')
const logo = disc.closest('.brand')
const still = matchMedia('(prefers-reduced-motion: reduce)')
const turns = 24
const size = 64
// The logo turns once in 2s, so each picture shows once a turn.
const pace = 2000 / turns

let pictures
let icon
let timer
let shown

function drawPictures() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const drawing = canvas.getContext('2d')
  const style = getComputedStyle(document.documentElement)
  const colour = name => style.getPropertyValue('--brand-' + name).trim()
  return Array.from({ length: turns }, (_, turn) => {
    // The same stops as --brand-gradient, which starts at the top; a canvas starts at the right.
    const gradient = drawing.createConicGradient((turn / turns - .25) * 2 * Math.PI, size / 2, size / 2)
    const stops = [[0, 'teal'], [90, 'white'], [181.731, 'red'], [271.731, 'yellow'], [360, 'teal']]
    for (const [angle, name] of stops) gradient.addColorStop(angle / 360, colour(name))
    drawing.clearRect(0, 0, size, size)
    drawing.fillStyle = gradient
    drawing.beginPath()
    drawing.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI)
    drawing.fill()
    return canvas.toDataURL()
  })
}

function prepare() {
  pictures = drawPictures()
  // One icon to change: with several, the browser may keep showing another.
  const [first, ...others] = document.querySelectorAll('link[rel="icon"]')
  for (const other of others) other.remove()
  first.type = 'image/png'
  first.sizes = size + 'x' + size
  icon = first
}

function follow() {
  clearInterval(timer)
  if (document.hidden || still.matches) return
  const spin = disc.getAnimations()[0]
  if (!spin) return
  if (!icon) prepare()
  timer = setInterval(() => {
    // View changes get all of the browser's time; the disc is too fast to follow then anyway.
    if (logo.hasAttribute('data-spinning')) return
    // The logo turns anticlockwise.
    const turn = Math.round((1 - spin.effect.getComputedTiming().progress) * turns) % turns
    if (turn === shown) return
    shown = turn
    icon.href = pictures[turn]
  }, pace)
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  // After the opening, so that stays smooth.
  const start = () => setTimeout(() => {
    follow()
    document.addEventListener('visibilitychange', follow)
    still.addEventListener('change', follow)
  }, 4000)
  if (document.readyState === 'complete') start()
  else addEventListener('load', start, { once: true })
}
