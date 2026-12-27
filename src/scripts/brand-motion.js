const brand = document.querySelector('.brand')
const art = brand.querySelector('.brand-art')
const idle = brand.querySelector('.brand-idle')
const canvas = brand.querySelector('.brand-motion')
const wordmark = brand.querySelector('.brand-wordmark')
const [leftLetter, centerLetter, rightLetter] = wordmark.querySelectorAll('[data-letter]')
const drawing = canvas.getContext('2d')
// The glow filter's last step; `k3` is its strength.
const exposure = document.querySelector('#logo-glow').lastElementChild
const fullGlow = Number(exposure.getAttribute('k3'))
const glowTime = 200
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

// After a tap, how long the finished wordmark stays before folding back into the disc.
const touchLinger = 900

// Playback time in milliseconds mapped to frames in the reference.
const settledFrame = 68
const revealEnd = 1230
const revealTiming = [[0, 18], [150, 26], [900, 57], [revealEnd, settledFrame]]
const ringThickness = 17.4783
const discWidth = 204
const capsuleWidth = 508

// Frame, outer width, outer height, and cutout amount in SVG units.
const contour = [
  [0, discWidth, discWidth, 0], [18, discWidth, discWidth, 0], [20, 224, 166, 0],
  [22, 322, 82, 0], [24, 370, 28, 0], [25, 426, 20, 0],
  [26, 444, 86, 1], [28, 444, 152, 1], [30, 444, 184, 1],
  [32, 444, 204, 1], [34, 444, 214, 1], [38, 444, 220, 1],
  [55, 444, 220, 1], [57, 462, 220, 1], [58, 486, 220, 1],
  [60, 502, 220, 1], [64, capsuleWidth, 220, 1],
]

// The opening stretches gradually, then loses most of its motion on the first rebound.
const capsuleFlex = [[0, 0], [24, 0], [30, 15], [32, 11.5], [35, 1.8], [38, -.65], [41, .065], [44, 0]]

// Frame, vertical offset in SVG units, and scale shared by the ring and artwork.
const capsuleBounce = [
  [0, 0, 1], [24, 0, 1], [30, -8, 1.024], [32, -6.1, 1.0184],
  [35, -.95, 1.0028], [38, .42, .99935], [41, -.03, 1.0001], [44, 0, 1],
]

// The reveal opens on seven symbols and drops one at a time until three are left.
const symbolCount = 7
// Symbols leave in this order, so the two ends and the middle remain to become MGM.
const dropOrder = [1, 5, 2, 4]
const dropFrames = [36, 40.5, 45, 49.5]
const dropLength = 4
// Centre-to-centre spacing with three and with seven symbols, in SVG units.
const tightSpacing = 96
const wideSpacing = 140
// Extra capsule width for each symbol beyond three; seven makes it 1200 wide.
const widthPerSymbol = 189
// How long each scrambled arrangement holds, and when the symbols lock in.
const scrambleStep = 3
const lockFrame = 53.5

// Frame, spread towards the centre, and scale for the outer and middle survivors.
const gather = [[0, 1], [55, 1], [56, .79], [57, .3], [58, .3]]
const outerExit = [[0, 1, 1], [57, 1, 1], [58, .8, 0]]
const middleExit = [[0, 1, 1], [55, 1, 1], [56, .74, 1], [57, .4, 0]]

// Matching cubic paths for the upper-right quarter of each reference silhouette.
// Reflecting them keeps the tips rounded and both axes symmetric during the morph.
const hourglassEdge = [
  [0, -41.6],
  [9.8, -41.6], [19.8, -41.6], [29.6, -41.6],
  [35.7, -41.6], [36.1, -38.2], [32.6, -34.5],
  [26.5, -27.8], [17.3, -18], [10.9, -10.4],
  [7.7, -6.8], [6, -4], [6, 0],
]
const diamondEdge = [
  [0, -39.6],
  [2.55, -39.6], [4.99, -38.6], [6.8, -36.8],
  [7.93, -35.67], [9.07, -34.53], [10.2, -33.4],
  [19.07, -24.53], [27.93, -15.67], [36.8, -6.8],
  [38.6, -4.99], [39.6, -2.55], [39.6, 0],
]

// Frame, opacity, outward offset of the Ms, and scale of the G.
const lettering = [
  [0, 0, 0, 1], [57, 0, 14, 1.135], [58, 1, 14, 1.135],
  [59, 1, 10, 1.10], [60, 1, 7, 1.075], [61, 1, 5, 1.05],
  [62, 1, 4, 1.025], [64, 1, 2, 1.025], [66, 1, 1, 1],
  [settledFrame, 1, 0, 1],
]

const clamp = value => Math.min(1, Math.max(0, value))
const mix = (from, to, fraction) => from + (to - from) * fraction
const smooth = fraction => fraction * fraction * (3 - 2 * fraction)
const easeOut = fraction => 1 - (1 - fraction) ** 3

function sample(keys, frame, ease) {
  const index = keys.findIndex(key => key[0] > frame)
  if (index < 0) return keys.at(-1).slice(1)
  const [start, ...from] = keys[index - 1]
  const [end, ...to] = keys[index]
  const progress = (frame - start) / (end - start)
  const fraction = ease ? ease(progress) : progress
  return from.map((value, property) => mix(value, to[property], fraction))
}

// Repeatable noise, so a frame looks the same however often it is painted.
function noise(step, salt) {
  const value = Math.sin(step * 127.1 + salt * 311.7 + scrambleSeed) * 43758.5453
  return value - Math.floor(value)
}

function symbolsAt(frame) {
  const presence = Array.from({ length: symbolCount }, (_, index) => {
    const order = dropOrder.indexOf(index)
    return order < 0 ? 1 : 1 - smooth(clamp((frame - dropFrames[order]) / dropLength))
  })
  const count = presence.reduce((total, value) => total + value, 0)
  const spacing = mix(tightSpacing, wideSpacing, (count - 3) / (symbolCount - 3))
  const [pull] = sample(gather, frame)

  // One diamond, sometimes two, jumps between the remaining hourglasses.
  const step = Math.floor(frame / scrambleStep)
  const present = presence.flatMap((value, index) => value > .5 ? [index] : [])
  const pick = salt => present[Math.floor(noise(step, salt) * present.length)]
  const diamonds = frame < lockFrame
    ? [pick(1), noise(step, 2) > .55 ? pick(3) : -1]
    : [(symbolCount - 1) / 2]

  let before = 0
  const symbols = presence.map((value, index) => {
    const middle = index === (symbolCount - 1) / 2
    const [exitScale, exitOpacity] = sample(middle ? middleExit : outerExit, frame)
    // Symbols pop in from the middle outwards as the capsule opens.
    const arrival = clamp((frame - 27 - Math.abs(index - (symbolCount - 1) / 2) * .7) / 2)
    const x = spacing * (before + value / 2 - count / 2) * pull
    before += value
    return [
      diamonds.includes(index) ? 1 : 0,
      mix(.62, 1, arrival) * value * exitScale,
      (arrival > 0 ? 1 : 0) * value * exitOpacity,
      x,
    ]
  })
  const spread = (count - 3) * widthPerSymbol * smooth(clamp((frame - 22) / 8))
  return { symbols, spread }
}

function poseAt(frame) {
  const { symbols, spread } = symbolsAt(frame)
  const [width, height, cutout] = sample(contour, frame)
  const [flex] = sample(capsuleFlex, frame, smooth)
  return {
    contour: [width + flex + spread, height - flex * .35, cutout],
    capsule: sample(capsuleBounce, frame, smooth),
    symbols,
    lettering: sample(lettering, frame),
  }
}

let scrambleSeed = 0
const idlePose = poseAt(0)
const staticLogo = poseAt(settledFrame)
const styles = getComputedStyle(brand)
const palette = ['teal', 'white', 'red', 'yellow', 'teal']
  .map(color => styles.getPropertyValue('--brand-' + color).trim())
const stops = [0, .25, 181.731 / 360, 271.731 / 360, 1]
let hover = false
let focus = false
// The opening of the site, on an empty screen: see the end of this file.
const page = document.documentElement
let opening = false
let revealed
// How long the disc winds up there, and calms down again after, in milliseconds.
const windTime = 650
const calmTime = 500
// Turns a second at rest; the CSS animation is one turn in 2s.
const idleTurns = .5
let mode = 'idle'
let pose = idlePose
let playhead = 0
let transition
let rotor
let animation = 0
let lastFrame = 0
let paintedLettering
let paintedArtTransform
let glow = 1

function setGlow(value) {
  glow = value
  exposure.setAttribute('k3', fullGlow * glow)
}

function blend(from, to, fraction) {
  const values = (start, end) => start.map((value, index) => mix(value, end[index], fraction))
  return {
    contour: values(from.contour, to.contour),
    capsule: values(from.capsule, to.capsule),
    // Symbols change size, never opacity, so none of them turns grey between poses.
    symbols: from.symbols.map((symbol, index) => {
      const target = to.symbols[index]
      const [diamond, , , x] = values(symbol, target)
      const size = mix(symbol[2] > 0 ? symbol[1] : 0, target[2] > 0 ? target[1] : 0, fraction)
      return [diamond, size, symbol[2] > 0 || target[2] > 0 ? 1 : 0, x]
    }),
    lettering: values(from.lettering, to.lettering),
  }
}

// On the way out the symbols shrink with the dark opening, so none lands on the gradient.
function tuckIn(symbols, fromContour, contour) {
  const opening = ([width, , cutout]) => Math.max(0, width - 2 * ringThickness) * cutout
  const before = opening(fromContour)
  const size = before > 0 ? clamp(opening(contour) / before) : 0
  return symbols.map(([diamond, scale, opacity, x]) => [diamond, scale * size, opacity > 0 ? 1 : 0, x * size])
}

function traceQuarter(points, xSign, ySign, reverse) {
  const end = points.length - 1
  const direction = reverse ? -1 : 1
  for (let step = 0; step < end; step += 3) {
    const start = reverse ? end - step : step
    const [x1, y1] = points[start + direction]
    const [x2, y2] = points[start + 2 * direction]
    const [x, y] = points[start + 3 * direction]
    drawing.bezierCurveTo(x1 * xSign, y1 * ySign, x2 * xSign, y2 * ySign, x * xSign, y * ySign)
  }
}

function drawSymbol([diamond, scale, opacity, x], fill) {
  if (opacity <= 0 || scale <= 0) return
  const points = hourglassEdge.map(([x, y], index) => [
    mix(x, diamondEdge[index][0], diamond), mix(y, diamondEdge[index][1], diamond),
  ])

  drawing.save()
  drawing.translate(x, 0)
  drawing.scale(scale, scale)
  drawing.globalAlpha = opacity
  drawing.fillStyle = fill
  drawing.beginPath()
  drawing.moveTo(...points[0])
  traceQuarter(points, 1, 1, false)
  traceQuarter(points, 1, -1, true)
  traceQuarter(points, -1, -1, false)
  traceQuarter(points, -1, 1, true)
  drawing.closePath()
  drawing.fill()
  drawing.restore()
}

function spinAngle() {
  return (rotor?.effect.getComputedTiming().progress ?? 0) * -2 * Math.PI
}

function paint(current) {
  const [width, height, cutout] = current.contour
  const inset = Math.min(ringThickness, height / 2)
  const holeWidth = (width - 2 * inset) * cutout
  const holeHeight = (height - 2 * inset) * cutout
  drawing.clearRect(0, 0, canvas.width, canvas.height)
  drawing.save()
  drawing.translate(canvas.width / 2, canvas.height / 2)
  drawing.beginPath()
  drawing.roundRect(-width / 2, -height / 2, width, height, height / 2)
  if (holeHeight > 0 && holeWidth > 0) {
    drawing.roundRect(-holeWidth / 2, -holeHeight / 2, holeWidth, holeHeight, holeHeight / 2)
  }
  drawing.save()
  drawing.clip('evenodd')
  drawing.scale(width / height, 1)
  const gradient = drawing.createConicGradient(spinAngle() - Math.PI / 2, 0, 0)
  stops.forEach((stop, index) => gradient.addColorStop(stop, palette[index]))
  drawing.fillStyle = gradient
  drawing.fillRect(-height / 2, -height / 2, height, height)
  drawing.restore()

  const fill = '#f4f4ff'
  current.symbols.forEach(symbol => drawSymbol(symbol, fill))
  drawing.restore()
  const [offset, scale] = current.capsule
  // Move the art with the contour so both opening and interrupted return share the same anchor.
  const top = -50 + 100 * offset / canvas.height
  const transform = 'translate(-50%, ' + top + '%) scale(' + scale + ')'
  if (paintedArtTransform !== transform) {
    art.style.transform = transform
    paintedArtTransform = transform
  }
  if (paintedLettering !== current.lettering) {
    const [opacity, spread, centerScale] = current.lettering
    wordmark.style.opacity = opacity
    wordmark.style.transform = current.fold === undefined ? '' : 'scale(' + current.fold + ')'
    leftLetter.setAttribute('transform', 'translate(' + -spread + ' 0)')
    centerLetter.setAttribute('transform', 'translate(538.5 539) scale(' + centerScale + ') translate(-538.5 -539)')
    rightLetter.setAttribute('transform', 'translate(' + spread + ' 0)')
    paintedLettering = current.lettering
  }
}

// A quiet sound of a code being cracked while the symbols scramble (user asked): MGM in real Morse, off key at first
// and settling as the symbols drop away, then a chord that opens up as the letters appear. Round like the logo (user asked:
// neither sharp nor too soft): low, warm beeps with rounded edges, and
// clear silence between them so they read as code (user asked).
// Browsers allow no sound before the first click, tap or key on the page; until then it is silent.
const soundVolume = .06
const code = '-- --. --'
const homePitch = 523
// Seconds into the reveal at which it reaches a frame.
const timeOf = frame => sample(revealTiming.map(([time, at]) => [at, time]), frame)[0] / 1000
let speaker
let voice
let quieting

// A tone with a little of its octave for body, silent until its gain is raised.
function makeTone(pitch, ends) {
  const shape = new GainNode(speaker, { gain: 0 })
  shape.connect(voice)
  const tones = [[1, 1], [2, .22]].map(([times, loud]) => {
    const tone = new OscillatorNode(speaker, { frequency: pitch * times })
    tone.connect(new GainNode(speaker, { gain: loud })).connect(shape)
    tone.start()
    tone.stop(ends)
    return tone
  })
  const glide = (to, at, pace) => tones.forEach((tone, index) => tone.frequency.setTargetAtTime(to * (index + 1), at, pace))
  return [shape.gain, glide]
}

function hush() {
  voice?.gain.setTargetAtTime(0, speaker.currentTime, .025)
  voice = undefined
}

async function playReveal() {
  if (!speaker) return
  clearTimeout(quieting)
  if (speaker.state !== 'running') await speaker.resume().catch(() => {})
  if (mode !== 'reveal' || speaker.state !== 'running') return
  hush()
  voice = new GainNode(speaker, { gain: soundVolume })
  const muffle = new BiquadFilterNode(speaker, { type: 'lowpass', frequency: 1500, Q: .3 })
  voice.connect(muffle).connect(speaker.destination)
  // Where the reveal's first frame falls on the speaker's clock.
  const began = speaker.currentTime - (playhead + performance.now() - lastFrame) / 1000

  // A dash lasts three dots; there is one dot of silence between signs and three between letters.
  const first = began + timeOf(27)
  const last = began + timeOf(lockFrame)
  const units = [...code].reduce((total, sign) => total + ({ '-': 4, '.': 2, ' ': 2 })[sign], -1)
  const dot = (last - first) / units
  const [swell, glide] = makeTone(homePitch, last + .2)
  let unit = 0
  for (const sign of code) {
    const at = first + unit * dot
    // Heard from here on when it starts part-way.
    if (sign !== ' ' && at >= speaker.currentTime) {
      const astray = 1 - unit / units
      // It changes pitch in the silence before, so each sign holds one note.
      glide(homePitch * 2 ** ((Math.random() - .5) * .8 * astray), at - .008, .0015)
      swell.setTargetAtTime(.8, at, .005)
      swell.setTargetAtTime(0, at + (sign === '-' ? 2.7 : 1) * dot, .005)
    }
    unit += { '-': 4, '.': 2, ' ': 2 }[sign]
  }
  // The answer (user asked for a reveal at the end). Once the code has locked, a low tone rises an octave into the
  // moment the letters appear, and there it opens up into a warm chord: one note for each letter, just apart.
  const landing = began + timeOf(57.5)
  if (last >= speaker.currentTime) {
    muffle.frequency.setTargetAtTime(2600, landing - .03, .05)
    const [swellUp, climb] = makeTone(homePitch / 2, landing + 2)
    climb(homePitch, last + .02, (landing - last) / 3)
    swellUp.setTargetAtTime(.5, last, (landing - last) / 2)
    swellUp.setTargetAtTime(0, landing + .05, .12)
    for (const [index, [times, loud]] of [[.5, .42], [1, .42], [1.25, .3], [1.5, .3]].entries()) {
      // The low note under the chord comes in with the first letter.
      const at = landing + Math.max(0, index - 1) * .05
      const [rise, reach] = makeTone(homePitch * times * .96, landing + 2)
      reach(homePitch * times, at, .025)
      rise.setTargetAtTime(loud, at, .022)
      rise.setTargetAtTime(0, at + .13, .24)
    }
  }
  // Nothing runs on in the background afterwards.
  quieting = setTimeout(() => speaker.suspend(), 3000)
}

// The first click, tap or key lets the page make sound. One that also set the logo off is heard from there on.
function allowSound() {
  if (!window.AudioContext || reducedMotion.matches) return
  speaker ??= new AudioContext()
  speaker.resume().then(() => {
    for (const type of ['pointerup', 'keydown']) removeEventListener(type, allowSound, true)
    if (mode === 'reveal' && !voice) playReveal()
    else if (!voice) quieting = setTimeout(() => speaker.suspend(), 2500)
  }, () => {})
}
for (const type of ['pointerup', 'keydown']) addEventListener(type, allowSound, true)

function stop() {
  cancelAnimationFrame(animation)
  animation = 0
  lastFrame = 0
}

function showIdle() {
  mode = 'idle'
  // The disc's own glow takes over from here and fades out in CSS.
  setGlow(1)
  pose = idlePose
  transition = undefined
  brand.removeAttribute('data-playing')
  art.style.removeProperty('transform')
  wordmark.style.opacity = 0
  wordmark.style.transform = ''
  paintedArtTransform = undefined
  paintedLettering = undefined
  stop()
}

function schedule() {
  if (!animation && !document.hidden) animation = requestAnimationFrame(tick)
}

function tick(now) {
  animation = 0
  if (mode === 'hold') {
    paint(staticLogo)
    schedule()
    return
  }

  let elapsed = lastFrame ? Math.max(0, now - lastFrame) : 0
  // While the page loads, frames can be late; it carries on from there rather than skipping ahead.
  if (opening) elapsed = Math.min(elapsed, 34)
  lastFrame = now
  if (glow < 1) setGlow(Math.min(1, glow + elapsed / glowTime))

  if (mode === 'reveal') playhead = Math.min(playhead + elapsed, revealEnd)
  const target = mode === 'reveal' ? poseAt(sample(revealTiming, playhead)[0]) : idlePose
  if (transition) {
    transition.elapsed += elapsed
    const { rise } = transition
    // On opening the site it folds back in step with its rise to the top, as one movement (user asked).
    const progress = rise ? rise() : Math.min(transition.elapsed / transition.duration, 1)
    const fraction = rise ? progress : mode === 'return' ? easeOut(progress) : smooth(progress)
    pose = blend(transition.from, target, fraction)
    if (mode === 'return') {
      pose.symbols = tuckIn(transition.from.symbols, transition.from.contour, pose.contour)
    }
    if (rise) {
      // Slow enough to see, so the letters shrink inside the closing ring and never lie over it.
      const [width, , cutout] = pose.contour
      pose.fold = clamp((width - 2 * ringThickness) * cutout / (transition.from.contour[0] - 2 * ringThickness))
      pose.lettering = [smooth(clamp(pose.fold / .3)), 0, 1]
    }
    if (fraction === 1) transition = undefined
  } else {
    pose = target
  }

  if (mode === 'return' && !transition) {
    showIdle()
    return
  }

  paint(pose)
  if (mode === 'reveal' && playhead === revealEnd) {
    mode = 'hold'
    lastFrame = 0
    revealed?.()
  }
  schedule()
}

function update() {
  const reveal = hover || focus || opening
  if (reducedMotion.matches) {
    stop()
    if (reveal) {
      mode = 'hold'
      pose = staticLogo
      rotor = undefined
      paint(pose)
      brand.setAttribute('data-playing', '')
    } else {
      showIdle()
    }
    return
  }

  const next = reveal ? 'reveal' : 'return'
  if (reveal && mode === 'hold') {
    rotor = idle.getAnimations()[0]
    schedule()
    return
  }
  if (mode === next || (!reveal && mode === 'idle')) return
  const fromIdle = mode === 'idle'
  if (reveal) {
    playhead = 0
    // A new scramble on every reveal.
    scrambleSeed = Math.random() * 1000
  }
  mode = next
  rotor = idle.getAnimations()[0]
  transition = fromIdle ? undefined : { from: pose, elapsed: 0, duration: reveal ? 150 : 200 }
  lastFrame = performance.now()
  // Fade the glow in from however much the disc already has.
  if (fromIdle) setGlow(Number(getComputedStyle(idle, '::after').opacity))
  paint(pose)
  brand.setAttribute('data-playing', '')
  if (reveal) playReveal()
  else hush()
  schedule()
}

if (typeof drawing?.createConicGradient === 'function' && typeof drawing.roundRect === 'function') {
  brand.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return
    hover = true
    update()
  })
  brand.addEventListener('pointerleave', event => {
    // A lifted finger also "leaves"; touch is let go below, after the animation has played.
    if (event.pointerType === 'touch') return
    hover = false
    update()
  })
  // Touch has no hover: a tap plays the whole reveal, and holding a finger down keeps it open.
  let touchedAt = 0
  let letGo
  const release = event => {
    if (event.pointerType !== 'touch') return
    clearTimeout(letGo)
    letGo = setTimeout(() => {
      hover = false
      update()
    }, Math.max(0, touchedAt + revealEnd + touchLinger - performance.now()))
  }
  brand.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return
    clearTimeout(letGo)
    touchedAt = performance.now()
    hover = true
    update()
  })
  brand.addEventListener('pointerup', release)
  brand.addEventListener('pointercancel', release)
  // A long press holds the animation instead of opening the link menu.
  brand.addEventListener('contextmenu', event => {
    if (event.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches) event.preventDefault()
  })
  brand.addEventListener('focus', () => {
    focus = brand.matches(':focus-visible')
    update()
  })
  brand.addEventListener('blur', () => {
    focus = false
    update()
  })
  reducedMotion.addEventListener('change', update)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop()
      hush()
    }
    else if (mode !== 'idle' && !reducedMotion.matches) schedule()
  })
  openSite().catch(() => page.removeAttribute('data-loading'))
} else page.removeAttribute('data-loading')

// The site opens with the disc alone in the middle of an empty screen (user asked). It winds up from slow to fast
// through one turn, and at top speed opens into the reveal: the symbols are decrypted and MGM appears. Once the
// page is ready it folds back into the disc while rising to its place, in one movement, and the page fades in. `data-loading` is set in BaseLayout.astro and the moves are in homepage.css. Once per visit to
// the site's address, as the views change in place. Not with reduced motion.
// Resolves at top speed. The disc then calms down to its idle speed inside the capsule.
function windUp() {
  const spin = idle.getAnimations()[0]
  if (!spin) return
  const { duration } = spin.effect.getComputedTiming()
  const start = spin.currentTime ?? 0
  const left = 1 - idleTurns * windTime / 1000
  const top = idleTurns + 3 * left / (windTime / 1000)
  let clock = 0
  let last = 0
  let turns = 0
  spin.pause()
  return new Promise(atTop => {
    const step = now => {
      const elapsed = last ? Math.min(now - last, 34) : 0
      last = now
      clock += elapsed
      if (clock < windTime) turns = idleTurns * clock / 1000 + left * (clock / windTime) ** 3
      else {
        atTop()
        const calm = Math.max(0, 1 - (clock - windTime) / calmTime)
        turns = Math.max(turns, 1) + mix(idleTurns, top, calm ** 2) * elapsed / 1000
        if (!calm) {
          spin.currentTime = start + turns * duration
          spin.play()
          return
        }
      }
      spin.currentTime = start + turns * duration
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
}

async function openSite() {
  if (!page.hasAttribute('data-loading')) return
  clearTimeout(window.showAnyway)
  const settled = new Promise(resolve => { revealed = resolve })
  // The pictures on the first screen, but no longer than this after the letters have appeared.
  const pictures = [...document.querySelectorAll('main img')].filter(image => {
    const { left, right, top, bottom, width } = image.getBoundingClientRect()
    // Work's others are asked for once its first has arrived: loadThumbs() in homepage.js.
    return width && (image.currentSrc || image.closest('.home')) && right > 0 && left < innerWidth && bottom > 0 && top < innerHeight
  })
  const ready = Promise.allSettled([document.fonts.ready, ...pictures.map(async image => {
    if (!image.currentSrc) await new Promise(resolve => image.addEventListener('load', resolve, { once: true }))
    await image.decode()
  })])
  // The first glow ever drawn holds up the screen, so it is drawn before the disc winds up.
  brand.setAttribute('data-spinning', '')
  const asked = performance.now()
  for (let last = 0, even = 0; even < 3 && performance.now() - asked < 1000;) {
    const now = await new Promise(requestAnimationFrame)
    even = last && now - last < 25 ? even + 1 : 0
    last = now
  }
  await windUp()
  opening = true
  update()
  brand.removeAttribute('data-spinning')
  if (document.hidden) stop()
  await settled
  const pause = time => new Promise(resolve => setTimeout(resolve, time))
  await Promise.all([pause(200), Promise.race([ready, pause(2500)])])
  opening = false
  page.setAttribute('data-loading', 'leaving')
  // How much of its way up the disc has gone, read off the screen, so homepage.css alone sets the easing of both.
  const header = document.querySelector('.site-header')
  const below = () => new DOMMatrix(getComputedStyle(header).transform).m42
  const whole = below()
  update()
  if (whole && mode === 'return' && transition) transition.rise = () => clamp(1 - below() / whole)
  await Promise.allSettled([...document.querySelectorAll('.site-header, .site-nav, main')]
    .flatMap(element => element.getAnimations()).map(animation => animation.finished))
  page.removeAttribute('data-loading')
}
