const carousel = document.querySelector('.carousel');
const home = carousel.closest('#home');
const carouselWindow = carousel.querySelector('.carousel-window');
const slides = [...carouselWindow.querySelectorAll('.slide')];
const status = document.querySelector('#project-status');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const slideCount = slides.length;

const wrap = value => ((value % slideCount) + slideCount) % slideCount;
const relativePosition = value => wrap(value + slideCount / 2) - slideCount / 2;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
// Slow, then fast, then slow again.
const easeBoth = at => at < .5 ? 4 * at ** 3 : 1 - (2 - 2 * at) ** 3 / 2;

let geometry;
let position = 0;
let destination = 0;
let activeIndex = -1;
let velocity = 0;
let animation = 0;
let previousFrame = 0;
let gesture;
let ignoreClickUntil = 0;
let wheel;
let wheelTimer;

// A picture that fails, on a weak connection or when the media address turns it away, is asked for again: six
// times over about a minute, and once more whenever the connection is back.
const pictureTries = new WeakMap();
function revivePicture(image) {
  const tried = pictureTries.get(image) ?? 0;
  if (tried > 5 || !image.getAttribute('src')) return;
  pictureTries.set(image, tried + 1);
  setTimeout(() => {
    // The copy for phones may be the trouble, so after a second failure the original is used.
    if (tried) image.removeAttribute('srcset');
    if (image.isConnected) image.src = image.getAttribute('src');
  }, Math.min(1000 * 2 ** tried, 20000) * (.75 + Math.random() / 2));
}
const failedPictures = () => [...document.images].filter(image => image.getAttribute('src') && !image.closest('.slice') && image.complete && !image.naturalWidth);
document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  // Hidden meanwhile, so its tiny copy shows and not a broken picture with its description.
  image.setAttribute('data-failed', '');
  // A bent card's slices hold copies, which follow the picture itself.
  if (!image.closest('.slice')) revivePicture(image);
}, true);
document.addEventListener('load', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  image.removeAttribute('data-failed');
  if (!pictureTries.has(image)) return;
  pictureTries.delete(image);
  image.closest('[style*="--tiny"]')?.style.removeProperty('--tiny');
  for (const copy of image.closest('.slide')?.querySelectorAll('.slice img[data-failed]') ?? []) {
    if (!image.srcset) copy.removeAttribute('srcset');
    copy.src = copy.getAttribute('src');
  }
}, true);
window.addEventListener('online', () => {
  for (const image of failedPictures()) {
    pictureTries.delete(image);
    revivePicture(image);
  }
});
// Those that failed before this ran.
for (const image of failedPictures()) {
  image.setAttribute('data-failed', '');
  revivePicture(image);
}

// The strip bends while it moves, the faster the more, and lies flat at rest. Scrolling
// forward brings its ends towards you; scrolling back curves them away.
const sliceCount = 12;
function addSlices(slide, image) {
  slide.slices = Array.from({ length: sliceCount }, (_, index) => {
    const slice = document.createElement('span');
    slice.className = 'slice';
    slice.setAttribute('aria-hidden', 'true');
    slice.style.setProperty('--slice', index);
    if (image) {
      const copy = image.cloneNode(true);
      copy.removeAttribute('fetchpriority');
      copy.decoding = 'async';
      slice.append(copy);
    }
    slide.append(slice);
    return slice;
  });
}
for (const slide of slides) {
  const image = slide.querySelector('img');
  image.decode().then(() => slide.style.removeProperty('--tiny'), () => {});
  addSlices(slide, image);
}

// On a phone's connection Work's thumbnails held each other up, so only the first is in the page. The others are
// asked for once it is there, or once the page has loaded where Work isn't shown.
let thumbsLoaded;
function loadThumbs() {
  return thumbsLoaded ??= Promise.all(slides.map(async slide => {
    for (const image of slide.querySelectorAll('img[data-src]')) {
      if (image.dataset.srcset) image.srcset = image.dataset.srcset;
      image.src = image.dataset.src;
    }
    try {
      await slide.querySelector('img').decode();
      slide.style.removeProperty('--tiny');
    } catch {}
  }));
}
// Everything has arrived that is needed where the page was opened.
const pageLoaded = new Promise(resolve => {
  const arrived = () => loadThumbs().then(resolve);
  const first = slides[0].querySelector('img');
  if (first.hasAttribute('src') && !location.hash && !first.complete) {
    for (const type of ['load', 'error']) first.addEventListener(type, arrived, { once: true });
    setTimeout(arrived, 5000);
  } else if (first.hasAttribute('src') && !location.hash || document.readyState === 'complete') setTimeout(arrived);
  else window.addEventListener('load', arrived, { once: true });
});

let bend = 0;
let bendFrame = 0;
let bendTime = 0;
let bendFrom = 0;

// The strips on Work and Me share these three: `cards` are placed around the middle by `offsetOf(index)`,
// in cards.
function bendCards(cards, bend, { width, viewport }) {
  // How far towards or away from you the strip reaches at the screen edges.
  const depth = bend * viewport * .2;
  const depthAt = x => depth * Math.min(Math.abs(x) / (viewport / 2), 1.3) ** 2;
  for (const slide of cards) {
    if (bend && slide.previewing) copyPreview(slide);
    slide.toggleAttribute('data-bent', Boolean(bend));
    if (!bend || slide.style.visibility === 'hidden') continue;
    // Cards on Me may have a width of their own.
    const wide = slide.wide ?? width;
    const piece = wide / sliceCount;
    slide.slices.forEach((slice, index) => {
      // Each slice joins the curve at both its edges, so neighbours always meet.
      const left = slide.x - wide / 2 + index * piece;
      const near = depthAt(left);
      const far = depthAt(left + piece);
      slice.style.transform = 'translateZ(' + (near + far) / 2 + 'px) rotateY(' + -Math.atan2(far - near, piece) +
        'rad) scaleX(' + Math.hypot(piece, far - near) / piece + ')';
    });
  }
}

function placeCards(cards, offsetOf, bend, geometry) {
  const { width, viewport, step } = geometry;
  // Further out where the strip is drawn smaller for a while, on the way to Me.
  const reach = viewport * .65 / Math.min(1, rush?.nearZoom ?? 1, rush?.farZoom ?? 1);
  cards.forEach((slide, index) => {
    const x = offsetOf(index) * step + (slide.drift ?? 0);
    // Cards curving away draw in from further out, so keep a margin past the edges.
    const visible = Math.abs(x) - width / 2 < reach;
    const visibility = visible ? 'visible' : 'hidden';
    if (slide.style.visibility !== visibility) slide.style.visibility = visibility;
    slide.x = x;
    if (visible) slide.style.transform = 'translateX(calc(-50% + ' + x + 'px))';
  });
  bendCards(cards, bend, geometry);
}
const slideOffset = index => relativePosition(index - position);
const placeSlides = () => placeCards(slides, slideOffset, bend, geometry);

// Each card trails the scroll by a moment, the further from the middle the longer, so the
// gaps open while moving and close in turn when it stops. Returns true once all are home.
function driftCards(cards, offsetOf, { width }, pace, elapsed) {
  let home_ = true;
  cards.forEach((slide, index) => {
    const offset = offsetOf(index);
    const target = pace * width * .075 * offset;
    // A card that wraps round to the other end starts there rather than crossing over.
    const wrapped = Math.abs(offset - (slide.offset ?? offset)) > cards.length / 2;
    slide.offset = offset;
    slide.drift = wrapped ? target
      : (slide.drift ?? 0) + (target - (slide.drift ?? 0)) * (1 - Math.exp(-elapsed / (.06 + .09 * Math.abs(offset))));
    if (!pace && Math.abs(slide.drift) < .3) slide.drift = 0;
    if (slide.drift) home_ = false;
  });
  return home_;
}

// How far each card trails behind its place, for a strip that takes over in the middle of a move to go on
// from: by how many cards it is from the middle, in card widths.
function trailOf(cards, offsetOf, { width }) {
  const seen = cards.map((slide, index) => ({ offset: offsetOf(index), drift: (slide.drift ?? 0) / width }));
  return offset => seen.reduce((one, other) => Math.abs(other.offset - offset) < Math.abs(one.offset - offset) ? other : one).drift;
}
function followOn(cards, offsetOf, { width }, trail) {
  cards.forEach((slide, index) => {
    slide.offset = offsetOf(index);
    slide.drift = trail(slide.offset) * width;
  });
}

function followSpeed(now) {
  const elapsed = bendTime ? clamp((now - bendTime) / 1000, .001, .05) : 1 / 60;
  bendTime = now;
  const moved = relativePosition(position - bendFrom);
  bendFrom = position;
  // Cards per second; 2.5 or more gives the full curve.
  const target = home.hidden || reduceMotion.matches ? 0 : clamp(moved / elapsed / 2.5, -1, 1);
  bend += (target - bend) * (1 - Math.exp(-elapsed / (Math.abs(target) > Math.abs(bend) ? .09 : .2)));
  const resting = Math.abs(bend) < .004 && Math.abs(moved) < .0005;
  if (resting || home.hidden || reduceMotion.matches) bend = 0;
  let settled = true;
  if (geometry) {
    const still = home.hidden || reduceMotion.matches;
    if (still) for (const slide of slides) slide.drift = 0;
    else settled = driftCards(slides, slideOffset, geometry, Math.abs(moved) < .0005 ? 0 : Math.min(Math.abs(moved) / elapsed / 2.5, 1), elapsed);
    if (!home.hidden) placeSlides();
  }
  if (bend || !settled || Math.abs(moved) >= .0005) bendFrame = requestAnimationFrame(followSpeed);
  else bendFrame = bendTime = 0;
  updatePreview();
}

// Resting the mouse on a card plays its montage (user asked): it fades in over the thumbnail and out
// again in .4s. One at a time, and only while the strip and the views are still. Touch has no hover.
let mouse;
let previewed;
// The card brought to the middle for the mouse, whether it is still on its way, and where the mouse was when
// the strip last came to rest.
let held;
let gliding = false;
let heldFrom;
let previewsWanted = false;
const canHover = matchMedia('(any-hover: hover)');

function updatePreview() {
  // As good as at rest: the last of the glide and of the bend is too slight to wait for.
  const still = Math.abs(position - destination) < .03 && Math.abs(velocity) < .3 && Math.abs(bend) < .15
    && !wheel && !gesture?.dragging && !motion && !home.hidden && !document.hidden;
  // Looked up each time, as cards also move under a mouse that lies still.
  let wanted = mouse && still && !reduceMotion.matches
    ? document.elementFromPoint(mouse.x, mouse.y)?.closest('.slide') ?? undefined : undefined;
  // The hovered card glides to the middle (user asked), by idle(). One from the side slides away from under the mouse, so
  // it is kept until the mouse has clearly moved to another card, or off the strip.
  if (!mouse || !still || reduceMotion.matches) held = undefined;
  else {
    const free = !heldFrom || Math.hypot(mouse.x - heldFrom.x, mouse.y - heldFrom.y) > 40;
    if (held && (gliding || !free || !wanted)) wanted = held;
    else if (wanted && free && wanted !== held) {
      held = wanted;
      gliding = true;
    }
  }
  if (wanted === previewed) return;
  if (previewed) endPreview(previewed);
  previewed = wanted;
  if (wanted) startPreview(wanted);
  keepPace();
}

function startPreview(slide) {
  const { preview } = slide;
  if (!preview) return;
  slide.previewing = true;
  if (preview.error) preview.removeAttribute('src');
  loadPreview(preview);
  for (const slice of slide.slices) {
    if (slice.copy) continue;
    slice.copy = document.createElement('canvas');
    slice.copy.className = 'preview';
    slice.append(slice.copy);
  }
  preview.play().catch(() => {});
  // Otherwise it fades in once it can play.
  if (preview.readyState > 2) showPreview(slide);
}

// At once, except in the first seconds, while warmUp() may still hold up the screen: then the fade
// starts as soon as frames come at full speed again, or it would jump.
async function showPreview(slide) {
  for (let last = 0, smooth = 0; warming && smooth < 3;) {
    const now = await new Promise(requestAnimationFrame);
    smooth = now - last < 25 ? smooth + 1 : 0;
    last = now;
  }
  if (slide === previewed) slide.setAttribute('data-preview', '');
}

// It goes on playing while it fades out, in a view change too.
function endPreview(slide) {
  const { preview } = slide;
  if (!preview) return;
  if (slide.hasAttribute('data-preview')) slide.removeAttribute('data-preview');
  else restPreview(slide);
}

// Out of sight: back to the first scene, ready for the next time.
function restPreview(slide) {
  if (slide === previewed) return;
  slide.previewing = false;
  slide.preview.pause();
  if (slide.preview.currentTime) slide.preview.currentTime = 0;
  keepPace();
}

function loadPreview(preview) {
  if (preview.hasAttribute('src')) return;
  preview.muted = true;
  preview.preload = 'auto';
  preview.src = preview.dataset.src;
}

// The slices of a bent card show the frame the montage is on, so it plays and fades there too.
function copyPreview(slide) {
  const { preview, slices } = slide;
  if (!slices[0].copy || preview.readyState < 2) return;
  const scale = preview.videoWidth / geometry.width;
  slices.forEach((slice, index) => {
    const { copy } = slice;
    const wide = Math.round((geometry.width / sliceCount + (index < sliceCount - 1 ? 2 : 0)) * scale);
    if (copy.width !== wide || copy.height !== preview.videoHeight) Object.assign(copy, { width: wide, height: preview.videoHeight });
    copy.getContext('2d').drawImage(preview, geometry.width / sliceCount * index * scale, 0, copy.width, copy.height, 0, 0, copy.width, copy.height);
  });
}

// The cards in view, and the next one on either side, load theirs before they are hovered, so they
// react at once (user asked). After the page itself, and never on touch screens.
function loadPreviews() {
  if (!previewsWanted || !canHover.matches || reduceMotion.matches || home.hidden) return;
  const near = slides.map((slide, index) => ({ slide, away: Math.abs(relativePosition(index - position)) }))
    .filter(({ slide, away }) => slide.preview && away < 2.5).sort((one, other) => one.away - other.away);
  for (const { slide } of near) loadPreview(slide.preview);
}
function wantPreviews() {
  previewsWanted = true;
  loadPreviews();
}
pageLoaded.then(wantPreviews);

for (const slide of slides) {
  slide.preview = slide.querySelector('video.preview');
  slide.preview?.addEventListener('playing', () => {
    if (slide === previewed) showPreview(slide);
  });
  slide.preview?.addEventListener('transitionend', () => {
    if (!slide.hasAttribute('data-preview')) restPreview(slide);
  });
}
for (const type of ['pointerover', 'pointermove']) {
  carouselWindow.addEventListener(type, event => {
    if (event.pointerType !== 'mouse') return;
    mouse = { x: event.clientX, y: event.clientY };
    updatePreview();
  });
}
carouselWindow.addEventListener('pointerleave', () => {
  mouse = heldFrom = undefined;
  updatePreview();
});
document.addEventListener('visibilitychange', updatePreview);
reduceMotion.addEventListener('change', updatePreview);

function render() {
  if (!geometry) return;

  placeSlides();
  updatePreview();
  if (position !== bendFrom && !reduceMotion.matches) bendFrame ||= requestAnimationFrame(followSpeed);
}

// The logo and buttons sit midway between the cards or tiles and the screen edge.
const pageStyle = document.documentElement.style;
// How far the work on the view that is showing starts from the top and the bottom of the screen.
const workEdges = { top: 0, below: 0 };
function centreChrome() {
  // A move places them itself, and finishMotion() comes back here. Every element inherits these values, so
  // setting them at the swap would hold it up.
  if (rush) return;
  // The block on whichever view is showing. Layout positions are read, not on-screen boxes,
  // which move and shrink during the view change. On Work the card is centred on the screen; its
  // exact height gives the same places as --frame-top in the CSS, so nothing moves on loading.
  const card = home.hidden ? 0 : parseFloat(getComputedStyle(carouselWindow, '::before').height);
  const block = !home.hidden ? { element: home, inset: (home.offsetHeight - card) / 2, height: card }
    : !playView.hidden && wall.block ? { element: wall, ...wall.block }
    : !caseView.hidden && caseWall.block ? { element: caseWall, ...caseWall.block } : null;
  const brand = document.querySelector('.brand');
  const nav = document.querySelector('.site-nav');
  // On Me the logo sits in the same band as on Play and a project (--band), and the buttons midway
  // between the strip, or the words where those reach lower, and the bottom of the screen (user asked).
  let top = nav.offsetHeight + 28;
  let below = top;
  if (block) {
    top = block.inset;
    for (let element = block.element; element; element = element.offsetParent) top += element.offsetTop;
    below = innerHeight - top - block.height;
  } else if (!meView.hidden) {
    const endOf = element => {
      let end = element.offsetHeight;
      for (let part = element; part; part = part.offsetParent) end += part.offsetTop;
      return end;
    };
    // The strip has a pixel of its own below the cards.
    below = innerHeight - Math.max(endOf(meStrip.box) - 1, endOf(meWords));
  }
  Object.assign(workEdges, { top, below });
  pageStyle.setProperty('--logo-drop', (top / 2 - brand.offsetTop - brand.offsetHeight / 2) + 'px');
  pageStyle.setProperty('--nav-centre', Math.max(0, (below - nav.offsetHeight) / 2) + 'px');
}
window.addEventListener('resize', () => {
  centreChrome();
  if (!home.hidden) render();
});

function measure() {
  if (carousel.closest('[hidden]')) return;
  // The strip's placeholder holds the true card size, whatever the cards themselves are doing.
  const width = Math.round(parseFloat(getComputedStyle(carouselWindow, '::before').width)) || slides[0].offsetWidth;
  const viewport = carouselWindow.clientWidth;
  // The same gap as the rows on Play.
  const gap = parseFloat(getComputedStyle(carouselWindow).getPropertyValue('--gutter'));
  // One project along the strip, so a drag moves the cards with the finger.
  geometry = { step: width + gap, width, viewport };
  carouselWindow.style.perspective = viewport * 1.25 + 'px';
  carousel.style.setProperty('--card', width + 'px');
  render();
  centreChrome();
}

function markActive(index, quiet = false) {
  if (index === activeIndex) return;
  const oldSlide = slides[activeIndex];
  const moveFocus = oldSlide === document.activeElement;
  activeIndex = index;

  slides[index].removeAttribute('aria-hidden');
  slides[index].tabIndex = 0;
  if (moveFocus) slides[index].focus({ preventScroll: true });
  slides.forEach((slide, slideIndex) => {
    if (slideIndex === index) return;
    slide.tabIndex = -1;
    slide.setAttribute('aria-hidden', 'true');
  });

  // The strip drifting by itself is not read out.
  if (quiet) return;
  const title = slides[index].getAttribute('aria-label').replace(/^Open /, '');
  status.textContent = title + ', ' + (index + 1) + ' of ' + slideCount;
}

function stopAnimation() {
  if (animation) cancelAnimationFrame(animation);
  animation = 0;
  previousFrame = 0;
}

function clearWheel() {
  clearTimeout(wheelTimer);
  wheel = undefined;
}

function settle() {
  stopAnimation();
  clearWheel();
  position = destination = wrap(destination);
  velocity = 0;
  render();
  markActive(destination);
  loadPreviews();
}

// A critically damped spring keeps its velocity when an input changes direction.
function spring(position, velocity, destination, frequency, dt) {
  const displacement = position - destination;
  const decay = Math.exp(-frequency * dt);
  const slope = velocity + frequency * displacement;
  return [destination + (displacement + slope * dt) * decay, (velocity - frequency * slope * dt) * decay];
}

function tick(now) {
  const dt = previousFrame ? Math.min((now - previousFrame) / 1000, .05) : 1 / 60;
  [position, velocity] = spring(position, velocity, destination, wheel ? 18 : 10, dt);
  previousFrame = now;

  if (Math.abs(position - destination) < .001 && Math.abs(velocity) < .01) {
    if (wheel) {
      stopAnimation();
      position = destination;
      velocity = 0;
      render();
    } else {
      settle();
    }
    return;
  }
  render();
  animation = requestAnimationFrame(tick);
}

function moveTo(index, releaseVelocity = velocity) {
  clearWheel();
  destination = index;
  velocity = releaseVelocity;
  if (reduceMotion.matches) settle();
  else if (!animation) animation = requestAnimationFrame(tick);
}

// The next card this way. The strip may have been caught between two; one as good as in the middle counts as there.
function nextFrom(spot, direction) {
  const nearest = Math.round(spot);
  if (Math.abs(spot - nearest) < .2) return nearest + direction;
  return direction > 0 ? Math.ceil(spot) : Math.floor(spot);
}

function step(direction) {
  const nearest = Math.round(position);
  moveTo(clamp(nextFrom(destination, direction), nearest - 2, nearest + 2));
}

// Left alone, the strip drifts slowly from right to left like a film strip (user asked). It stops while
// the mouse is on a card, which glides to the middle and plays its montage, while a finger is down and while a card has the
// keyboard's focus, and goes on after. Flat, without the bend and trailing of a scroll. Not with
// reduced motion.
const idlePace = () => 24 + innerWidth * .012; // Pixels a second: 41 on a laptop, 28 on a phone.
const idleWait = 600; // After a scroll, a swipe or a view change has come to rest, in milliseconds.
// The logo is still playing on the empty screen: see openSite() in brand-motion.js.
const siteOpening = () => document.documentElement.hasAttribute('data-loading');
let idleFrame = 0;
let idleTime = 0;
let idleRate = 0; // Its speed, in shares of idlePace().
let idleAim = 0;
let idleFrom = 0;

function idle(now) {
  idleFrame = 0;
  if (home.hidden || reduceMotion.matches) {
    idleTime = idleRate = 0;
    return;
  }
  idleFrame = requestAnimationFrame(idle);
  const elapsed = idleTime ? clamp((now - idleTime) / 1000, 0, .05) : 0;
  idleTime = now;
  if (animation || Math.abs(bend) > .02 || wheel || gesture?.dragging || motion) {
    idleRate = 0;
    // A card that stops under a still mouse stays where it is.
    heldFrom = mouse;
    // The last of the spring and the bend is too slight to see, so the wait runs through it.
    if (wheel || gesture?.dragging || motion || Math.abs(position - destination) > .03 || Math.abs(bend) > .1) idleFrom = now + idleWait;
    return;
  }
  if (!geometry) return;
  const pace = idlePace() / geometry.step;
  if (held) {
    if (!gliding) return;
    const away = relativePosition(slides.indexOf(held) - position);
    if (Math.abs(away) < .0008 && Math.abs(idleRate * pace) < .01) {
      gliding = false;
      idleRate = idleAim = 0;
      heldFrom = mouse;
      moveIdly(away);
      return;
    }
    // A spring towards a point that itself eases over to the card, so it sets off as softly as it lands,
    // from whatever speed the strip has.
    idleAim += (away - idleAim) * (1 - Math.exp(-elapsed / .1));
    const [moved, speed] = spring(0, idleRate * pace, idleAim, 8.5, elapsed);
    idleAim -= moved;
    idleRate = speed / pace;
    moveIdly(moved);
    return;
  }
  gliding = false;
  idleAim = 0;
  // It is already moving as the page fades in (user asked).
  const { loading } = document.documentElement.dataset;
  if (loading === 'leaving') idleRate = 1;
  const wanted = loading !== '' && now >= idleFrom
    && !previewed && !gesture && !carousel.querySelector('.slide:focus-visible');
  // Eases in, and out somewhat quicker, as does what is left of a glide.
  idleRate += ((wanted ? 1 : 0) - idleRate) * (1 - Math.exp(-elapsed / (wanted && Math.abs(idleRate) <= 1 ? .5 : .12)));
  if (!wanted && Math.abs(idleRate) < .02) idleRate = 0;
  if (idleRate) moveIdly(idleRate * pace * elapsed);
}
function moveIdly(by) {
  position = destination = bendFrom = wrap(position + by);
  velocity = 0;
  render();
  const middle = wrap(Math.round(position));
  if (middle === activeIndex) return;
  markActive(middle, true);
  loadPreviews();
}
function startIdle() {
  idleFrame ||= requestAnimationFrame(idle);
}
reduceMotion.addEventListener('change', startIdle);
// Reached with the keyboard, the card comes to the middle.
carousel.addEventListener('focusin', event => {
  if (!motion && !wheel && !animation && position % 1 && event.target.matches('.slide:focus-visible')) moveTo(Math.round(position));
});

function dragStart(event) {
  if (!event.isPrimary || event.button !== 0 || !geometry || gesture || (rush && rush.onFar === rush.rate < 0)) return;
  gesture = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    lastX: event.clientX, lastTime: event.timeStamp, velocity: 0, dragging: false
  };
}

function dragMove(event) {
  if (event.pointerId !== gesture?.id) return;
  const distance = event.clientX - gesture.x;

  if (!gesture.dragging) {
    if (Math.abs(distance) < 7) return;
    if (Math.abs(event.clientY - gesture.y) > Math.abs(distance)) {
      gesture = undefined;
      return;
    }
    if (!takeOverRush()) return;
    clearWheel();
    stopAnimation();
    gesture.dragging = true;
    gesture.start = position;
    carouselWindow.setPointerCapture(event.pointerId);
    carousel.setAttribute('data-dragging', '');
  }

  const elapsed = Math.max(1, event.timeStamp - gesture.lastTime);
  const sample = (gesture.lastX - event.clientX) / geometry.step * 1000 / elapsed;
  gesture.velocity = gesture.velocity * .55 + sample * .45;
  gesture.lastX = event.clientX;
  gesture.lastTime = event.timeStamp;
  gesture.distance = -distance / geometry.step;
  if (!reduceMotion.matches) {
    position = gesture.start + gesture.distance;
    render();
  }
}

function dragEnd(event) {
  if (event.pointerId !== gesture?.id) return;
  const released = gesture;
  gesture = undefined;
  if (!released.dragging) return;

  carousel.removeAttribute('data-dragging');
  ignoreClickUntil = performance.now() + 125;
  const canceled = event.type !== 'pointerup';
  const fresh = event.timeStamp - released.lastTime < 90;
  const momentum = !canceled && fresh ? clamp(released.velocity, -3, 3) : 0;
  const traveled = released.start + released.distance;
  const projected = traveled + momentum * .17;
  moveTo(Math.round(canceled ? position : projected), momentum);
}

carouselWindow.addEventListener('pointerdown', dragStart);
carouselWindow.addEventListener('pointermove', dragMove);
carouselWindow.addEventListener('pointerup', dragEnd);
carouselWindow.addEventListener('pointercancel', dragEnd);
carouselWindow.addEventListener('lostpointercapture', event => {
  // Touch initially captures on the card. Transferring capture to the window
  // can fire a bubbling event from the card while the swipe is still active.
  if (event.target === carouselWindow) dragEnd(event);
});
carouselWindow.addEventListener('pointerleave', event => {
  if (!gesture?.dragging) dragEnd(event);
});

carouselWindow.addEventListener('click', event => {
  const slide = event.target.closest('.slide');
  if (!slide && !held) return;
  if (event.detail && performance.now() < ignoreClickUntil) {
    event.preventDefault();
    return;
  }
  // It opens the card that plays, also where that has glided away from under the mouse.
  if (event.detail && held && slide !== held) {
    event.preventDefault();
    event.stopPropagation();
    const { ctrlKey, metaKey, shiftKey } = event;
    held.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey }));
    return;
  }
  // A tap while the strip is still flying only brings that card to the middle.
  if (Math.abs(velocity) > 1) {
    event.preventDefault();
    moveTo(Math.round(position + relativePosition(slides.indexOf(slide) - position)));
    return;
  }
});

carousel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  if (!takeOverRush()) return;
  step(event.key === 'ArrowLeft' ? -1 : 1);
});

function finishWheel() {
  const distance = wheel.target - wheel.start;
  let index = Math.round(wheel.target);
  // A wheel detent can advance a project without requiring a full trackpad swipe.
  if (Math.abs(distance) >= .18) {
    const next = nextFrom(wheel.start, Math.sign(distance));
    index = distance > 0 ? Math.max(index, next) : Math.min(index, next);
  }
  moveTo(index);
}

home.addEventListener('wheel', event => {
  if (rush) event.preventDefault();
  if (event.ctrlKey || !geometry || gesture?.dragging || !takeOverRush()) return;
  const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? geometry.step : 1;
  const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  const delta = horizontal ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();

  wheel ??= { start: animation ? Math.round(position) : position, target: position };
  const distance = delta * unit / Math.min(geometry.step, 400);
  wheel.target += clamp(distance, -1, 1);

  if (!reduceMotion.matches) {
    destination = wheel.target;
    if (!animation) animation = requestAnimationFrame(tick);
  }
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(finishWheel, 145);
}, { passive: false });

reduceMotion.addEventListener('change', () => {
  if (!reduceMotion.matches) return;
  if (wheel) finishWheel();
  else if (animation) settle();
});

markActive(0);
new ResizeObserver(measure).observe(carouselWindow);

const views = [...document.querySelectorAll('.view')];
const viewLinks = [...document.querySelectorAll('[data-view-link]')];
let visibleView;

// The strip on Me (user asked): scrolls, bends, trails and drifts like the one on Work, with cards that open nothing.
const meView = document.querySelector('#me');
const meSheet = meView.querySelector('.about-sheet');
const meWords = meView.querySelector('.about-text');
const meStrip = (() => {
  const region = meView.querySelector('.about-strip');
  const box = region.querySelector('.carousel-window');
  const cards = [...box.querySelectorAll('.slide')];
  for (const card of cards) addSlices(card, card.querySelector('picture'));
  // The first cards to be seen load ahead of time (loadAhead()), the rest when Me is first opened. Nearest the middle
  // first and four at a time: all at once they held one another up on a phone's connection, and the media
  // address turns some away when asked for too many.
  const waiting = new Set();
  let loading = 0;
  function load(some) {
    for (const card of some) if (!card.loaded) waiting.add(card);
    while (waiting.size && loading < 4) {
      const away = card => Math.abs(offsetOf(cards.indexOf(card)));
      const card = [...waiting].reduce((one, other) => away(other) < away(one) ? other : one);
      waiting.delete(card);
      card.loaded = true;
      loading += 1;
      for (const source of card.querySelectorAll('source')) source.srcset = source.dataset.srcset;
      for (const image of card.querySelectorAll('img')) {
        if (image.dataset.srcset) image.srcset = image.dataset.srcset;
        image.src = image.dataset.src;
      }
      card.querySelector('img').decode().then(() => card.style.removeProperty('--tiny'), () => {}).then(() => {
        loading -= 1;
        load([]);
      });
    }
  }
  // Further to the left, as those rush past on the way from Work.
  const loadFirst = () => load(cards.filter((_, index) => near(stops[index]) > -5 && near(stops[index]) < 3));
  // Places along the strip are counted in 16:9 cards. The cards differ in width (user asked), so each has
  // a place of its own to stop at, `stops`, and `round` is the length of the whole loop.
  let stops = cards.map((_, index) => index), round = cards.length;
  const near = value => value - Math.round(value / round) * round;
  const offsetOf = index => near(stops[index] - at);
  // The stop nearest to a place, and the next one along from it either way.
  const stopAt = spot => spot + stops.map(stop => near(stop - spot)).reduce((one, other) => Math.abs(other) < Math.abs(one) ? other : one);
  const stopAfter = (spot, way) => spot + way * Math.min(...stops.map(stop => {
    const ahead = ((way * (stop - spot)) % round + round) % round;
    return ahead < .001 || ahead > round - .001 ? round : ahead;
  }));
  let size, at = 0, to = 0, speed = 0, bend = 0;
  let frame = 0, last = 0, drawn = 0;
  let hold, wheel, wheelTimer;
  // Let go of, the strip wheels on freely for a few seconds, then drifts like the one on Work (user asked): `free`
  // is when nothing leads it to a place, `coasting` while it still has more or less speed than the drift.
  let free = false, coasting = false, idleFrom = 0;
  // The hovered card glides to the middle, as on Work: see updatePreview() and idle().
  let mouse, held, heldFrom, gliding = false, aim = 0;

  function lookUnderMouse() {
    const over = mouse && document.elementFromPoint(mouse.x, mouse.y)?.closest('.slide');
    const card = over && box.contains(over) ? over : undefined;
    const clear = !heldFrom || Math.hypot(mouse.x - heldFrom.x, mouse.y - heldFrom.y) > 40;
    if (!mouse) held = undefined;
    else if (card && card !== held && clear && !(held && gliding)) {
      held = card;
      gliding = true;
      aim = 0;
    }
    if (!held) gliding = false;
    return held ?? card;
  }
  // Moves the strip while nothing else does.
  function roam(now, elapsed) {
    const drift = idlePace() / size.step;
    if (hold) {
      // Caught by a finger or the mouse.
      held = undefined;
      gliding = coasting = false;
      idleFrom = now + idleWait;
      speed *= Math.exp(-elapsed / .05);
    } else {
      const over = coasting ? mouse : lookUnderMouse();
      if (gliding) {
        const away = near(stops[cards.indexOf(held)] - at);
        if (Math.abs(away) < .0008 && Math.abs(speed) < .01) {
          at = to = at + away;
          speed = aim = 0;
          gliding = false;
          heldFrom = mouse;
          return;
        }
        aim += (away - aim) * (1 - Math.exp(-elapsed / .1));
        const [moved, next] = spring(0, speed, aim, 8.5, elapsed);
        aim -= moved;
        at = to = at + moved;
        speed = next;
        return;
      }
      const { loading } = document.documentElement.dataset;
      if (loading === 'leaving') speed = drift;
      const wanted = loading !== '' && !over && now >= idleFrom && !region.matches(':focus-visible') && !region.querySelector(':focus-visible');
      const goal = wanted ? drift : 0;
      // Slows down gently from a fling, a little quicker towards the end so it doesn't crawl.
      const ease = coasting ? .4 + .8 * Math.min(Math.abs(speed), 1) : wanted ? .5 : .12;
      speed += (goal - speed) * (1 - Math.exp(-elapsed / ease));
      if (Math.abs(speed - goal) < drift * .08) {
        if (coasting) heldFrom = mouse;
        coasting = false;
        if (!goal) speed = 0;
      }
    }
    at = to = at + speed * elapsed;
  }

  const place = () => size && placeCards(cards, offsetOf, bend, size);

  // One loop for all of it: the glide, then the bend and the trailing cards coming to rest.
  function run(now) {
    const elapsed = last ? clamp((now - last) / 1000, .001, .05) : 1 / 60;
    last = now;
    frame = 0;
    if (meView.hidden || !size) return halt();
    const led = !hold?.dragging && !(rush && !rush.handed);
    if (led && free) roam(now, elapsed);
    else if (led) {
      [at, speed] = spring(at, speed, to, wheel ? 18 : 10, elapsed);
      if (Math.abs(at - to) < .001 && Math.abs(speed) < .01) {
        at = to;
        speed = 0;
        if (!wheel && !reduceMotion.matches) {
          free = true;
          idleFrom = now + idleWait;
          heldFrom = mouse;
        }
      }
    }
    const moved = at - drawn;
    drawn = at;
    // Drifting, and gliding to a hovered card, it stays flat. A fling flattens as it slows down to the drift.
    const pace = !free ? moved / elapsed / 2.5
      : coasting ? Math.sign(moved) * Math.max(0, Math.abs(moved) / elapsed - idlePace() / size.step) / 2.5 : 0;
    const target = clamp(pace, -1, 1);
    bend += (target - bend) * (1 - Math.exp(-elapsed / (Math.abs(target) > Math.abs(bend) ? .09 : .2)));
    const still = free ? !pace : Math.abs(moved) < .0005;
    if (still && Math.abs(bend) < .004) bend = 0;
    const home = driftCards(cards, offsetOf, size, still ? 0 : Math.min(Math.abs(pace), 1), elapsed);
    if (moved || bend || !home || !free) place();
    if (free || bend || !home || !still || (led && (at !== to || speed))) frame = requestAnimationFrame(run);
    else last = 0;
  }
  const wake = () => { frame ||= requestAnimationFrame(run); };

  function halt() {
    cancelAnimationFrame(frame);
    clearTimeout(wheelTimer);
    frame = last = speed = bend = 0;
    wheel = held = undefined;
    free = coasting = gliding = false;
    for (const card of cards) card.drift = card.offset = undefined;
  }
  // Straight to a place, without scrolling there.
  function jump(spot, bent = 0, trail) {
    halt();
    at = to = drawn = spot;
    bend = bent;
    // Taken over in full motion: not mistaken for standing still at its first frame.
    if (bent) drawn -= Math.sign(bent) * .2;
    if (trail) followOn(cards, offsetOf, size, trail);
    place();
    if (bent || !reduceMotion.matches) wake();
  }
  function go(spot, push = speed) {
    clearTimeout(wheelTimer);
    wheel = undefined;
    if (reduceMotion.matches) return jump(spot);
    to = spot;
    speed = push;
    free = coasting = gliding = false;
    held = undefined;
    wake();
  }
  // The cards stand side by side with the same gap between them all, whatever their widths.
  function layStops() {
    const { width, step } = size;
    let edge = 0;
    const laid = cards.map(card => {
      const { shape } = card.dataset;
      card.wide = shape ? Math.round(width * 9 / 16 * shape) : width;
      if (shape) card.style.setProperty('--card', card.wide + 'px');
      const middle = edge + card.wide / 2;
      edge += card.wide + step - width;
      return middle / step;
    });
    const places = laid.map(place => place - laid[0]);
    // The card in the middle stays there when the sizes change.
    const held = stopAt(to), index = stops.findIndex(stop => Math.abs(near(stop - held)) < .001);
    const turns = Math.round((held - stops[index]) / round);
    round = edge / step;
    stops = places;
    const shift = stops[index] + turns * round - held;
    at += shift;
    to += shift;
    drawn += shift;
  }
  function measure() {
    if (meView.hidden) return;
    // Never in the middle of a move, which it would hold up; finishMotion() does it then.
    if (motion) loadFirst();
    else load(cards);
    const width = Math.round(parseFloat(getComputedStyle(box, '::before').width));
    if (!width) return;
    const viewport = box.clientWidth;
    size = { width, viewport, step: width + parseFloat(getComputedStyle(box).getPropertyValue('--gutter')) };
    box.style.perspective = viewport * 1.25 + 'px';
    box.style.setProperty('--card', width + 'px');
    layStops();
    place();
    centreChrome();
    if (!reduceMotion.matches) wake();
  }

  box.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || !size || hold || (rush && rush.onFar === rush.rate < 0)) return;
    hold = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, time: event.timeStamp, speed: 0 };
  });
  box.addEventListener('pointermove', event => {
    if (event.pointerId !== hold?.id) return;
    const distance = event.clientX - hold.x;
    if (!hold.dragging) {
      if (Math.abs(distance) < 7) return;
      if (Math.abs(event.clientY - hold.y) > Math.abs(distance)) { hold = undefined; return; }
      if (!takeOverRush()) return;
      clearTimeout(wheelTimer);
      wheel = held = undefined;
      free = coasting = gliding = false;
      Object.assign(hold, { dragging: true, from: at });
      box.setPointerCapture(event.pointerId);
      region.setAttribute('data-dragging', '');
    }
    const sample = (hold.lastX - event.clientX) / size.step * 1000 / Math.max(1, event.timeStamp - hold.time);
    hold.speed = hold.speed * .55 + sample * .45;
    hold.lastX = event.clientX;
    hold.time = event.timeStamp;
    hold.spot = hold.from - distance / size.step;
    if (reduceMotion.matches) return;
    at = hold.spot;
    wake();
  });
  const release = event => {
    if (event.pointerId !== hold?.id) return;
    const held = hold;
    hold = undefined;
    if (!held.dragging) return;
    region.removeAttribute('data-dragging');
    if (reduceMotion.matches) return go(stopAt(held.spot));
    // It stays where it is let go of, and a fling keeps its speed.
    speed = event.type === 'pointerup' && event.timeStamp - held.time < 90 ? clamp(held.speed, -7, 7) : 0;
    to = at;
    free = true;
    coasting = Math.abs(speed) > .15;
    idleFrom = coasting ? 0 : performance.now() + idleWait;
    heldFrom = mouse;
    wake();
  };
  for (const type of ['pointerup', 'pointercancel']) box.addEventListener(type, release);
  box.addEventListener('lostpointercapture', event => { if (event.target === box) release(event); });
  box.addEventListener('pointerleave', event => { if (!hold?.dragging) release(event); });
  for (const type of ['pointerenter', 'pointermove']) box.addEventListener(type, event => {
    if (event.pointerType === 'mouse') mouse = { x: event.clientX, y: event.clientY };
  });
  box.addEventListener('pointerleave', () => { mouse = heldFrom = undefined; });

  region.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    if (!takeOverRush()) return;
    const way = event.key === 'ArrowLeft' ? -1 : 1;
    // Never more than two cards ahead of what shows.
    const furthest = stopAfter(stopAfter(stopAt(at), way), way);
    // Drifted well past a card, the way back is to that one.
    const from = Math.abs(stopAt(to) - to) < .2 ? stopAt(to) : to;
    go(way * Math.min(way * stopAfter(from, way), way * furthest));
  });

  meView.addEventListener('wheel', event => {
    if (rush) event.preventDefault();
    if (event.ctrlKey || !size || hold?.dragging || !takeOverRush()) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? size.step : 1;
    free = coasting = gliding = false;
    held = undefined;
    wheel ??= { start: stopAt(at), from: at, target: at };
    wheel.target += clamp(delta * unit / Math.min(size.step, 400), -1, 1);
    if (!reduceMotion.matches) {
      to = wheel.target;
      wake();
    }
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      const { start, from, target } = wheel;
      const nearest = stopAt(target);
      const way = Math.sign(target - from);
      // One notch of a wheel is enough for the next card.
      go(Math.abs(nearest - start) < .001 && Math.abs(target - from) >= .18 && way * (target - start) > 0 ? stopAfter(start, way) : nearest);
    }, 145);
  }, { passive: false });

  // The words too, as the strip moves when their height changes.
  const sizes = new ResizeObserver(measure);
  sizes.observe(region);
  sizes.observe(meWords);
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) jump(stopAt(to)); else if (!meView.hidden) wake(); });

  return {
    box, measure, jump, go, halt,
    get at() { return at; },
    get size() { return size; },
    get bend() { return bend; },
    stopAt,
    loadAll: () => load(cards),
    loadFirst,
    trail: () => trailOf(cards, offsetOf, size),
    // Has the pictures that a move passes over ready to draw, so none of them holds it up.
    prepare(from, until) {
      const passed = cards.filter((_, index) => near(stops[index] - (from + until) / 2) ** 2 < ((until - from) / 2 + 1.5) ** 2);
      load(passed);
      for (const card of passed) card.querySelector('img').decode().catch(() => {});
    },
    // Carried along by a view change.
    carry(spot) { at = to = spot; speed = 0; free = coasting = gliding = false; place(); wake(); },
  };
})();

// How many rows fit on the Play wall, how tall they are, and the widest a clip may be.
function rowSizes(area, gap) {
  const narrow = area.clientWidth <= 520;
  const rows = area.clientHeight < 360 ? 1 : narrow ? 3 : 2;
  const widest = area.clientWidth - gap * 2 - 24;
  const height = (area.clientHeight - gap * (rows - 1)) / rows;
  // Never so tall that a 16:9 clip would have to be trimmed.
  return { rows, widest, height: Math.min(height, widest * 9 / 16) };
}

// Play's rows glide at different speeds and ease to a stop.
const rowSpeeds = [.8, 1, .6];

// Follows a finger closely, and settles slowly once let go.
function glideTowards(at, to, held, elapsed) {
  const next = at + (to - at) * (1 - Math.exp(-elapsed / (held ? .06 : .25)));
  return Math.abs(to - next) < .3 ? to : next;
}

// A video that fails, or loses its connection part-way, stays frozen on one frame for good. Load it
// again: soon at first, then less and less often, and once more when the device is back online.
// `signal` ends it, for videos that are taken off the page.
function reviveVideo(video, resume, signal) {
  video.resume = resume;
  let source;
  let failures = 0;
  let timer = 0;
  const reload = () => { video.load(); resume(); };
  video.addEventListener('playing', () => { failures = 0; });
  // Another video, or none, has taken its place.
  video.addEventListener('emptied', () => clearTimeout(timer));
  video.addEventListener('error', () => {
    // No light copy there, so the full one it is.
    if (video.error?.code === 4 && isLight(video)) {
      delete video.dataset.small;
      delete video.dataset.phone;
      video.src = video.dataset.src;
      resume();
      return;
    }
    if (source !== video.src) failures = 0;
    source = video.src;
    if (failures < 6) timer = setTimeout(reload, 500 * 2 ** failures++);
  });
  window.addEventListener('online', () => {
    if (!video.error) return;
    failures = 0;
    reload();
  }, { signal });
}

// A video's light copy plays only where it has a pixel for every pixel of the screen, so it looks the
// same with far less work (user: no loss of quality). Anywhere larger gets the original.
// On phones, Play's clips have copies of two sizes that are more compressed, only as far as it can't be seen.
const onPhone = matchMedia('(pointer: coarse) and (max-width: 699px), (pointer: coarse) and (max-height: 500px)');
const pixelsWanted = video => (video.clientWidth || innerWidth) * (lens.open && wall.contains(video) ? lensMost : 1) * devicePixelRatio;
function lightCopies({ dataset: { phone, small, smallWidth } }) {
  const copies = onPhone.matches && phone ? phone.split(', ').map(copy => copy.split(' ')).map(([src, width]) => [src, parseInt(width)]) : [];
  if (small) copies.push([small, Number(smallWidth)]);
  return copies;
}
// The lightest file with enough pixels; two in a hundred too few can't be seen.
const bestFile = video => lightCopies(video).find(([, width]) => pixelsWanted(video) <= width * 1.02)?.[0] ?? video.dataset.src;
const isLight = video => video.hasAttribute('src') && video.getAttribute('src') !== video.dataset.src;
// Whether what plays has too few pixels here.
const tooSmall = video => isLight(video) && pixelsWanted(video) > 1.02 * (lightCopies(video).find(([src]) => src === video.getAttribute('src'))?.[1] ?? 0);
function setPoster(video) {
  if (!video.dataset.poster || video.poster) return;
  video.poster = video.dataset.poster;
  const still = new Image();
  still.onload = () => dropTiny(video);
  still.src = video.poster;
}
// A tile's tiny copy goes once the real picture covers it, so it can't show at an edge.
function dropTiny(picture) {
  const holder = picture.closest('[style*="--tiny"]');
  if (holder) setTimeout(() => holder.style.removeProperty('--tiny'), 500);
}
document.addEventListener('load', event => {
  if (event.target.matches?.('.clip img, .case-track img')) dropTiny(event.target);
}, true);
// After turning a phone or enlarging the window: one with enough pixels, from the same moment.
let sharpenTimer;
window.addEventListener('resize', () => {
  clearTimeout(sharpenTimer);
  sharpenTimer = setTimeout(() => {
    for (const video of [...wallVideos, ...caseTiles.map(tile => tile.video)]) {
      if (!video?.clientWidth || !tooSmall(video)) continue;
      const { currentTime } = video;
      video.src = bestFile(video);
      video.currentTime = currentTime;
      video.resume();
    }
  }, 400);
});

// Chrome draws the whole page at only 30 frames a second while every video on screen is slower than
// that, as most here are, and scrolling stutters. A speck of black at 120 frames a second, 2px in the
// corner, keeps it at full speed (Play went from 29 to 59). Other browsers don't need it.
let pace;
let warming = false;
function keepPace() {
  const wanted = Boolean(navigator.userAgentData) && !document.hidden && !reduceMotion.matches && (clipsInView.size + caseInView.size > 0 || Boolean(previewed) || slides.some(slide => slide.previewing) || rush?.far === playView || rush?.near === playView || Boolean(rush?.playing) || warming);
  if (!wanted) return pace?.pause();
  if (!pace) {
    pace = document.createElement('video');
    Object.assign(pace, { muted: true, loop: true, playsInline: true, disablePictureInPicture: true, tabIndex: -1, src: '/brand/pace.mp4' });
    pace.setAttribute('aria-hidden', 'true');
    pace.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
    document.body.append(pace);
  }
  if (pace.paused) pace.play().catch(() => {});
}

// Videos start loading a few at a time, those on screen before those only near it, so what is being
// looked at never shares the connection with what isn't. The next one starts when one can play, has
// failed, or has taken too long.
const startsAtOnce = matchMedia('(pointer: coarse)').matches ? 2 : 4;
const videosWaiting = new Set();
const videosStarting = new Map();
function queueVideo(video) {
  if (video.hasAttribute('src')) return;
  videosWaiting.add(video);
  startVideos();
}
function startVideos() {
  while (videosWaiting.size && videosStarting.size < startsAtOnce) {
    const waiting = [...videosWaiting];
    const video = waiting.find(one => clipsInView.has(one) || caseInView.has(one)) ?? waiting[0];
    videosWaiting.delete(video);
    videosStarting.set(video, setTimeout(videoStarted, 4000, video));
    if (!video.watched) {
      video.watched = true;
      for (const type of ['canplay', 'error', 'emptied']) video.addEventListener(type, () => videoStarted(video));
      video.addEventListener('loadeddata', () => { if (video.preload !== 'auto') videoStarted(video); });
    }
    video.muted = true;
    video.preload = reduceMotion.matches ? 'metadata' : 'auto';
    video.src = bestFile(video);
    video.resume?.();
  }
}
function videoStarted(video) {
  if (!videosStarting.has(video)) return;
  clearTimeout(videosStarting.get(video));
  videosStarting.delete(video);
  startVideos();
}
// Lets go of a video's file and its decoder, of which phones have few.
function unloadVideo(video) {
  videosWaiting.delete(video);
  if (video.hasAttribute('src')) {
    video.removeAttribute('src');
    video.load();
  }
  videoStarted(video);
}

const siteNav = document.querySelector('.site-nav');

// The Play wall: rows of one height running sideways, each at its own speed, without end.
const playView = document.querySelector('#play');
const wall = playView.querySelector('.wall');
const clips = [...wall.querySelectorAll('.clip')];
// Some are still pictures, which only move along with the rows.
const videoClips = clips.filter(clip => clip.querySelector('video'));
const wallVideos = videoClips.map(clip => clip.querySelector('video'));
const wallPictures = [...wall.querySelectorAll('.clip img')];
let wallFits = false;
// Extra room off both sides, for when the wall is drawn smaller than the screen.
let wallMargin = 0;
let wallAt = 0;
let wallTo = 0;
let wallFrame = 0;
let wallTime = 0;
let wallPan;

function layoutWall() {
  if (playView.hidden) return;
  const gap = parseFloat(getComputedStyle(wall).getPropertyValue('--gutter'));
  const { rows, widest, height } = rowSizes(wall, gap);
  const inset = (wall.clientHeight - height * rows - gap * (rows - 1)) / 2;
  const ends = Array(rows).fill(gap);
  for (const clip of clips) {
    const width = Math.min(height * clip.dataset.ratio, widest);
    clip.row = ends.indexOf(Math.min(...ends));
    clip.span = width + gap;
    clip.base = ends[clip.row];
    Object.assign(clip.style, {
      left: clip.base + 'px',
      top: inset + clip.row * (height + gap) + 'px',
      width: width + 'px',
      height: height + 'px'
    });
    ends[clip.row] += clip.span;
  }
  for (const clip of clips) clip.period = ends[clip.row] - gap;
  wall.block = { inset, height: wall.clientHeight - inset * 2, row: height };
  playView.style.setProperty('--wall-inset', inset + 'px');
  // Endless only when every row is long enough to wrap out of sight.
  wallFits = clips.every(clip => clip.period >= wall.clientWidth + clip.span);
  applyWall();
  if (lens.clock) {
    lens.x = Math.min(lens.x, wall.clientWidth);
    lens.y = withinRows(lens.y);
    lens.yTo = withinRows(lens.yTo);
    drawLens();
  }
  centreChrome();
}

const wallLoops = () => wallFits && !reduceMotion.matches;

function applyWall() {
  const looping = wallLoops();
  const wasLooping = wall.hasAttribute('data-loop');
  if (looping !== wasLooping) wall.toggleAttribute('data-loop', looping);
  if (looping && !wasLooping) wall.scrollLeft = 0;
  for (const clip of clips) {
    let shift = 0;
    if (looping) {
      const lead = clip.span + wallMargin;
      const moved = clip.base - wallAt * rowSpeeds[clip.row % rowSpeeds.length] - lens.side + lead;
      shift = ((moved % clip.period) + clip.period) % clip.period - lead - clip.base;
    }
    clip.shift = shift;
    clip.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
  }
}

function runWall(now) {
  const elapsed = wallTime ? Math.min((now - wallTime) / 1000, .05) : 1 / 60;
  wallTime = now;
  wallAt = glideTowards(wallAt, wallTo, wallPan?.moved, elapsed);
  applyWall();
  if (wallAt === wallTo || playView.hidden) wallFrame = wallTime = 0;
  else wallFrame = requestAnimationFrame(runWall);
}

function moveWall(to) {
  wallTo = to;
  wallFrame ||= requestAnimationFrame(runWall);
}

function stopWall() {
  cancelAnimationFrame(wallFrame);
  wallFrame = wallTime = 0;
  wallTo = wallAt;
}

// A click on the wall enlarges it to twice its size around the pointer, another brings it back
// (user asked). Enlarged, it is dragged any way: up and down as far as the rows reach, and sideways
// without end, all rows together. `x` and `y` are the spot on the wall that stays put, `side` how far
// the rows have been dragged sideways. It keeps to the area the rows fill, off the logo and buttons.
const lensMost = 2;
// A full second, so the change of view and its dial register (user asked).
const lensTime = 1000; // The dial in the sound keeps to it: scripts/make-lens-sounds.mjs.
const sheet = wall.querySelector('.wall-sheet');
const wallEdges = playView.querySelector('.wall-edges');
// How far red and blue each part from green at most, in px: less on small screens. An eighth more while
// enlarged (user asked), in drawLens().
const fringeMost = () => Math.min(innerWidth, innerHeight, 900) * .0075;
const fringes = document.querySelectorAll('.glow-defs [data-shift]');
// `rest` is where the clock stops when open: at its end, or wherever a pinch left it.
const lens = { open: false, clock: 0, rest: lensTime, rate: 0, x: 0, y: 0, yTo: 0, side: 0, sideTo: 0, frame: 0, time: 0 };
const lensShare = () => easeBoth(lens.clock / lensTime);
const lensZoom = () => lensMost ** lensShare();
const lensRestZoom = () => lensMost ** easeBoth(lens.rest / lensTime);
// The top and bottom of the rows stay where they are at rest, so the space around them does too.
const withinRows = (y, past = 0) => clamp(y, wall.block.inset - past, wall.clientHeight - wall.block.inset + past);
// Dragged, they go on past that by the depth of the soft edge, so their ends can be seen whole (user asked).
const lensPast = () => Math.min(innerWidth, innerHeight) * .2;

function drawLens() {
  const zoom = lensZoom();
  wall.toggleAttribute('data-zoomed', lens.clock > 0);
  wall.toggleAttribute('data-zoom-open', lens.open);
  sheet.style.transform = lens.clock ? 'translate(' + lens.x * (1 - zoom) + 'px, ' + lens.y * (1 - zoom) + 'px) scale(' + zoom + ')' : '';
  // The blur itself grows with the zoom. Fading it in with opacity would make the browser skip it on the way.
  wallEdges.style.setProperty('--zoomed', lensShare());
  for (const fringe of fringes) fringe.setAttribute('dx', fringe.dataset.shift * fringeMost() * 1.125 * lensShare());
  wall.style.setProperty('--zoomed', lensShare());
  wallEdges.style.visibility = lens.clock ? 'visible' : '';
  stirAir();
}

function runLens(now) {
  const elapsed = lens.time ? Math.min((now - lens.time) / 1000, .05) : 1 / 60;
  lens.time = now;
  // Clicked again part-way, it eases over to going the other way.
  const way = lens.open ? 1 : -1;
  lens.rate += clamp(way - lens.rate, -11 * elapsed, 11 * elapsed);
  lens.clock = clamp(lens.clock + elapsed * 1000 * lens.rate, 0, lens.open ? lens.rest : lensTime);
  const { side, y } = lens;
  if (lens.side !== lens.sideTo) {
    lens.side = glideTowards(lens.side, lens.sideTo, wallPan?.moved, elapsed);
    applyWall();
  }
  lens.y = glideTowards(lens.y, lens.yTo, wallPan?.moved, elapsed);
  drawLens();
  rushAir((side - lens.side) * lensZoom() / elapsed, (y - lens.y) * (lensZoom() - 1) / elapsed);
  const landed = lens.clock === (lens.open ? lens.rest : 0);
  if (landed) sharpenClips();
  if (landed && lens.side === lens.sideTo && lens.y === lens.yTo) {
    lens.frame = lens.time = 0;
    rushAir(0, 0);
  }
  else lens.frame = requestAnimationFrame(runLens);
}

function moveLens(side, y) {
  lens.sideTo = side;
  lens.yTo = withinRows(y, lensPast());
  lens.frame ||= requestAnimationFrame(runLens);
}

// Enlarges or brings back, around this spot of the wall's box.
function toggleLens(x = wall.clientWidth / 2, y = wall.clientHeight / 2) {
  const zoom = lensZoom();
  dropPinch();
  lens.open = !lens.open;
  if (lens.open) lens.rest = lensTime;
  if (!wallLoops()) {
    // Reduced motion: at once, and the wall scrolls both ways by itself.
    const grown = lens.open ? lensMost : 1 / lensMost;
    const left = (wall.scrollLeft + x) * grown - x;
    const past = lensPast();
    const top = lens.open ? (wall.scrollTop + y) * grown - y + past : (wall.scrollTop + y - past) * grown - y;
    lens.x = 0;
    // Room above the rows; the stylesheet adds as much below them.
    lens.y = lens.yTo = lens.open ? -past : 0;
    lens.clock = lens.open ? lensTime : 0;
    drawLens();
    wall.scrollTo(left, top);
    return;
  }
  // The spot can move sideways without a jump, as the rows make up for it.
  lens.side += (x - lens.x) * (1 - zoom) / zoom;
  lens.x = x;
  if (!lens.clock) lens.y = withinRows(y);
  if (!lens.frame) lens.rate = lens.open ? 1 : -1;
  applyWall();
  moveLens(lens.side, lens.y);
  drawLens();
}

// A soft sound as the binoculars come up, a dial turning with the zoom, and a quieter one as they go
// down (user asked): only on a click, a tap or a key, which is also when browsers allow it. Made by scripts/make-lens-sounds.mjs.
const lensVolume = .45;
const lensSounds = {};
let lensAudio, lensPlaying;
function loadLensSounds() {
  if (lensSounds.in || !window.OfflineAudioContext) return;
  makeNoise();
  const decoder = new OfflineAudioContext(2, 1, 44100);
  for (const name of ['in', 'out']) {
    lensSounds[name] = fetch('/brand/lens-' + name + '.mp3').then(answer => answer.arrayBuffer())
      .then(data => decoder.decodeAudioData(data)).catch(() => {});
  }
}
// Called during the click itself, or phones keep it silent.
function wakeLensAudio() {
  if (!window.AudioContext) return;
  clearTimeout(lensQuiet);
  lensAudio ??= new AudioContext();
  if (lensAudio.state !== 'running') lensAudio.resume().catch(() => {});
  stirAir();
}

// The air outside, for as long as the binoculars are up (user asked): barely there, moving at random from one ear
// to the other, coming and going with the zoom. Dragging adds a light rush of it to the side the work moves
// to, stronger the faster it goes. Low and dark, as a brighter one was too harsh for the user.
const airVolume = .06;
const rushVolume = 1.125; // Next to the air's own. 4.5 was far too strong for the user.
let airNoise, air, lensQuiet;
function makeNoise() {
  // Five seconds whose end runs into its start, so the loop has no seam.
  const rate = 22050;
  const length = rate * 5;
  const seam = rate / 2;
  airNoise = new AudioBuffer({ length, sampleRate: rate });
  const data = airNoise.getChannelData(0);
  let soft = 0;
  const next = () => soft += (Math.random() * 2 - 1 - soft) * .3;
  for (let index = 0; index < length; index += 1) data[index] = next();
  for (let index = 0; index < seam; index += 1) {
    const turn = index / seam * Math.PI / 2;
    data[index] = data[index] * Math.sin(turn) + next() * Math.cos(turn);
  }
  // `next()` went on from the last sample, so the start above follows from the end.
}
function openAir() {
  const make = (type, options) => new type(lensAudio, options);
  const started = [];
  const noise = (offset, speed = 1) => {
    const source = make(AudioBufferSourceNode, { buffer: airNoise, loop: true, playbackRate: speed });
    source.start(0, offset);
    started.push(source);
    return source;
  };
  const [level, gust, rush] = [0, .5, 0].map(gain => make(GainNode, { gain }));
  const [tone, rushTone] = [520, 480].map(frequency => make(BiquadFilterNode, { type: 'bandpass', frequency, Q: .55 }));
  const [side, rushSide] = [0, 0].map(pan => make(StereoPannerNode, { pan }));
  // Two loops of unequal length, so together they never come round to the same sound.
  noise(0).connect(tone);
  noise(1.7, .83).connect(tone);
  tone.connect(gust).connect(side).connect(level).connect(lensAudio.destination);
  noise(2.3).connect(rushTone).connect(rush).connect(rushSide).connect(level);
  // No pattern to it (user asked): every few seconds the air sets off somewhere else, at its own pace, now
  // stronger, now almost still. Mostly it crosses to the other ear. The first goes from right to left.
  const between = (low, high) => low + Math.random() * (high - low);
  let to = 1;
  let timer;
  side.pan.value = .5;
  const wander = () => {
    if (Math.random() < .88 || to > 0 && timer === undefined) to = -to;
    const now = lensAudio.currentTime;
    const pace = between(.7, 1.8);
    side.pan.setTargetAtTime(to * between(.4, .8), now, pace);
    gust.gain.setTargetAtTime(between(.3, .75), now, pace * between(.5, .9));
    tone.frequency.setTargetAtTime(between(360, 700), now, pace);
    timer = setTimeout(wander, between(1.4, 4.5) * 1000);
  };
  wander();
  const stop = () => {
    clearTimeout(timer);
    started.forEach(node => node.stop());
  };
  return { level, rush, rushTone, rushSide, stop };
}
function stirAir() {
  if (!lensAudio || !airNoise) return;
  const share = lensShare();
  if (!air) {
    if (!share && !lens.open) return;
    air = { ...openAir(), share: 0 };
  }
  if (share === air.share) return;
  air.share = share;
  clearTimeout(lensQuiet);
  air.level.gain.setTargetAtTime(share * airVolume, lensAudio.currentTime, .3);
  if (share) return;
  // Down again and faded out: nothing runs on in the background.
  const leaving = air;
  lensQuiet = setTimeout(() => {
    leaving.stop();
    air = undefined;
    lensAudio.suspend();
  }, 2200);
}
function rushAir(across, down) {
  if (!air) return;
  const speed = clamp(Math.hypot(across, down) / 2600, 0, 1);
  if (!speed && !air.speed) return;
  // It swells quickly and dies away slowly, like air does.
  const pace = speed > (air.speed || 0) ? .18 : .35;
  air.speed = speed;
  const now = lensAudio.currentTime;
  air.rush.gain.setTargetAtTime(speed * rushVolume, now, pace);
  air.rushTone.frequency.setTargetAtTime(480 + 160 * speed, now, .15);
  if (speed) air.rushSide.pan.setTargetAtTime(clamp(across / 2600, -.7, .7), now, .12);
}
document.addEventListener('visibilitychange', () => {
  if (!air) return;
  if (document.hidden) lensAudio.suspend();
  else lensAudio.resume().catch(() => {});
});

async function soundLens() {
  if (!window.AudioContext) return;
  loadLensSounds();
  wakeLensAudio();
  const asked = performance.now();
  const opening = lens.open;
  const sound = await lensSounds[opening ? 'in' : 'out'];
  // Too late to belong to the zoom, or already turned round.
  if (!sound || performance.now() - asked > 200 || lens.open !== opening) return;
  const now = lensAudio.currentTime;
  lensPlaying?.gain.setTargetAtTime(0, now, .03);
  const source = lensAudio.createBufferSource();
  source.buffer = sound;
  lensPlaying = lensAudio.createGain();
  // Turned round part-way, it starts from as far along as the zoom is, to end with it.
  const along = (opening ? lens.clock : lensTime - lens.clock) / 1000;
  lensPlaying.gain.setValueAtTime(along > .1 ? 0 : lensVolume, now);
  lensPlaying.gain.linearRampToValueAtTime(lensVolume, now + .02);
  source.connect(lensPlaying).connect(lensAudio.destination);
  source.start(now, along);
}

function resetLens() {
  dropPinch();
  cancelAnimationFrame(lens.frame);
  Object.assign(lens, { open: false, clock: 0, rest: lensTime, frame: 0, time: 0, sideTo: lens.side });
  drawLens();
  rushAir(0, 0);
  sharpenClips();
}

// Two fingers do the same by hand (user asked): the wall grows and moves with them, up to the same 200%,
// and stays at the size they leave it.
const touches = new Map();
let pinch;
function dropPinch() {
  if (pinch) cancelAnimationFrame(pinch.frame);
  pinch = undefined;
}
function readPinch() {
  const [one, other] = pinch.ids.map(id => touches.get(id));
  const box = wall.getBoundingClientRect();
  return {
    x: clamp((one.x + other.x) / 2 - box.left, 0, wall.clientWidth), y: (one.y + other.y) / 2 - box.top,
    apart: Math.max(30, Math.hypot(one.x - other.x, one.y - other.y))
  };
}
function startPinch() {
  stopWall();
  cancelAnimationFrame(lens.frame);
  lens.frame = lens.time = 0;
  wallPan = undefined;
  wall.removeAttribute('data-dragging');
  pinch = { ids: [...touches.keys()].slice(0, 2), frame: 0 };
  const { x, y, apart } = readPinch();
  const zoom = lensZoom();
  // The spot of the rows between the fingers.
  Object.assign(pinch, { zoom, apart, across: (x - lens.x * (1 - zoom)) / zoom + lens.side, down: (y - lens.y * (1 - zoom)) / zoom });
}
function drawPinch() {
  pinch.frame = 0;
  const { x, y, apart } = readPinch();
  const zoom = clamp(pinch.zoom * apart / pinch.apart, 1, lensMost);
  const share = Math.log2(zoom) / Math.log2(lensMost);
  // easeBoth() the other way round.
  lens.clock = lensTime * (share < .5 ? Math.cbrt(share / 4) : 1 - Math.cbrt(2 * (1 - share)) / 2);
  lens.open = zoom > 1;
  // That spot stays between them.
  lens.x = x;
  lens.side = lens.sideTo = pinch.across - x;
  if (zoom > 1) lens.y = lens.yTo = withinRows((y - pinch.down * zoom) / (1 - zoom), lensPast());
  applyWall();
  drawLens();
}
// One finger is lifted: the other one, if still down, goes on dragging.
function endPinch(time) {
  if (pinch.frame) {
    cancelAnimationFrame(pinch.frame);
    drawPinch();
  }
  const left = pinch.ids.find(id => touches.has(id));
  dropPinch();
  // Close to either end it goes all the way.
  const zoom = lensZoom();
  lens.open = zoom > 1.12;
  lens.rest = lens.open && zoom < 1.85 ? lens.clock : lensTime;
  lens.rate = lens.open ? 1 : -1;
  moveLens(lens.side, lens.y);
  if (left === undefined) return;
  const { x, y } = touches.get(left);
  startPan(left, x, y, time);
  wallPan.moved = true;
}

// Enlarged, a light copy may have too few pixels. A larger one, or the original, loads on top of it and shows once it runs
// in step, so nothing blinks. It goes when the clip leaves the screen or the wall is small again.
function sharpenClips() {
  for (const clip of videoClips) {
    const video = clip.querySelector('video');
    const wanted = clipsInView.has(video) && !reduceMotion.matches
      && (clip.sharp ? lens.clock > 0 : lens.open && !pinch && lens.clock === lens.rest && tooSmall(video));
    if (wanted && !clip.sharp) sharpenClip(clip, video);
    else if (!wanted && clip.sharp) {
      clip.sharp.remove();
      clip.sharp.removeAttribute('src');
      clip.sharp.load();
      clip.sharp = undefined;
    }
  }
}
function sharpenClip(clip, video) {
  const sharp = clip.sharp = document.createElement('video');
  Object.assign(sharp, { className: 'sharp', muted: true, loop: true, playsInline: true, disablePictureInPicture: true, tabIndex: -1, preload: 'auto' });
  sharp.setAttribute('aria-hidden', 'true');
  sharp.addEventListener('loadedmetadata', () => { sharp.currentTime = (video.currentTime + .3) % sharp.duration; }, { once: true });
  sharp.addEventListener('canplay', () => {
    const start = performance.now();
    // Waits there for the light copy to catch up.
    const meet = () => {
      if (clip.sharp !== sharp) return;
      const ahead = sharp.currentTime - video.currentTime;
      if ((ahead > 0 || ahead < -.5) && performance.now() - start < 1000) return requestAnimationFrame(meet);
      sharp.play().then(() => sharp.setAttribute('data-ready', ''), () => {});
    };
    meet();
  }, { once: true });
  sharp.src = bestFile(video);
  clip.append(sharp);
}

new ResizeObserver(layoutWall).observe(wall);
reduceMotion.addEventListener('change', () => { resetLens(); stopWall(); layoutWall(); playWallVideos(); });

// Clips load when they come near, and only those on screen play. Their stills load ahead of time: on a phone those
// the wall opens on and passes on the way in, and the others with their clips.
const showStill = clip => {
  const picture = clip.querySelector('img');
  if (!picture) setPoster(clip.querySelector('video'));
  else if (!picture.hasAttribute('src')) picture.src = picture.dataset.src;
};
function loadStills() {
  const clips = [...wall.querySelectorAll('.clip')];
  for (const clip of onPhone.matches ? clips.slice(0, 14) : clips) showStill(clip);
}
// What Play and Me open with is fetched once the page has been left in peace for a while (user: faster on phones),
// not on a slow or metered connection, and in any case as soon as someone reaches for their button.
pageLoaded.then(async () => {
  await new Promise(resolve => setTimeout(resolve, onPhone.matches ? 4000 : 1500));
  const { saveData, effectiveType = '4g' } = navigator.connection ?? {};
  if (saveData || effectiveType !== '4g') return;
  loadStills();
  meStrip.loadFirst();
});
for (const link of viewLinks) for (const type of ['pointerenter', 'pointerdown', 'focus']) link.addEventListener(type, () => {
  if (link.dataset.viewLink === 'play') loadStills();
  else if (link.dataset.viewLink === 'me') meStrip.loadFirst();
  else loadThumbs();
});

const clipsInView = new Set();
function playWallVideos() {
  keepPace();
  for (const video of wallVideos) {
    if (clipsInView.has(video) && (!motion || rush?.far === playView || rush?.near === playView) && !reduceMotion.matches) {
      // One still waiting for its turn to load plays when that comes.
      if (video.hasAttribute('src')) video.play().catch(() => {});
      // Those only rushing past in a view change aren't loaded for that.
      else if (!motion) queueVideo(video);
    } else video.pause();
  }
  for (const { sharp } of videoClips) if (sharp?.hasAttribute('data-ready')) sharp.play().catch(() => {});
}
// Phones allow a page only so many open videos (40 in Chrome when that came in), fewer than there
// are here. Past this many, the clips loaded longest ago are let go, unless they are close by.
// Far fewer on phones, as each one loaded holds memory and a decoder.
const mostClipsLoaded = matchMedia('(pointer: coarse)').matches ? 16 : 30;
const clipsLoaded = new Set();
const clipsNear = new Set();
function loadClip(clip) {
  const video = clip.querySelector('video');
  clipsLoaded.delete(clip);
  clipsLoaded.add(clip);
  if (video.error) video.load();
  // With reduced motion the still is all that shows.
  else if (!reduceMotion.matches) queueVideo(video);
}
function releaseClips() {
  for (const clip of clipsLoaded) {
    if (clipsLoaded.size <= mostClipsLoaded) return;
    const video = clip.querySelector('video');
    if (clipsNear.has(clip) || clipsInView.has(video)) continue;
    clipsLoaded.delete(clip);
    unloadVideo(video);
  }
}
function releaseAllClips() {
  for (const clip of clipsLoaded) unloadVideo(clip.querySelector('video'));
  clipsLoaded.clear();
  clipsNear.clear();
}
const clipLoader = new IntersectionObserver(entries => {
  if (rush) return;
  for (const { isIntersecting, target } of entries) {
    if (isIntersecting) {
      clipsNear.add(target);
      showStill(target);
      loadClip(target);
    } else {
      clipsNear.delete(target);
      // Passed by before its turn came.
      videosWaiting.delete(target.querySelector('video'));
    }
  }
  if (!playView.hidden) releaseClips();
}, { root: wall, rootMargin: '0px 50%' });
const clipWatcher = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    const video = target.querySelector('video');
    if (isIntersecting) clipsInView.add(video);
    else clipsInView.delete(video);
  }
  sharpenClips();
  playWallVideos();
}, { root: wall, threshold: .1 });
for (const clip of videoClips) {
  clipLoader.observe(clip);
  clipWatcher.observe(clip);
  reviveVideo(clip.querySelector('video'), playWallVideos);
}

// Sideways, whichever way the wheel turns. With reduced motion the wall is an ordinary
// scrolling area, without the glide.
function shiftWall(distance) {
  if (!takeOverRush()) return;
  if (wallLoops() && lens.open) moveLens(lens.sideTo + distance / lensRestZoom(), lens.yTo);
  else if (wallLoops()) moveWall(wallTo + distance);
  else wall.scrollLeft += distance;
}

window.addEventListener('wheel', event => {
  if (playView.hidden || event.ctrlKey) return;
  event.preventDefault();
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  shiftWall(delta * (event.deltaMode === 1 ? 40 : 1) * (wallLoops() ? 1.6 : 1));
}, { passive: false });

window.addEventListener('keydown', event => {
  if (playView.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  // The keyboard's way to enlarge, look up and down, and come back.
  if (!rush && (lens.open ? ['-', 'Escape'] : ['+', '=']).includes(event.key)) {
    toggleLens();
    soundLens();
    return;
  }
  const down = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (down && lens.open) {
    event.preventDefault();
    if (wallLoops()) moveLens(lens.sideTo, lens.yTo + down * .4 * wall.clientHeight);
    else wall.scrollTop += down * .4 * wall.clientHeight;
    return;
  }
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  shiftWall(direction * .6 * wall.clientWidth);
});

function startPan(id, x, y, time) {
  stopWall();
  Object.assign(lens, { sideTo: lens.side, yTo: lens.y });
  wallPan = {
    id, x, y, moved: false,
    from: wallAt, side: lens.side, down: lens.y, left: wall.scrollLeft, top: wall.scrollTop, zoomed: lens.open,
    lastX: x, lastY: y, lastTime: time, speed: 0, speedDown: 0
  };
}
wall.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') {
    // The first finger down: whatever was missed of an earlier one no longer counts.
    if (event.isPrimary) touches.clear();
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // With reduced motion the browser does its own zooming.
    if (touches.size === 2 && !pinch && wallLoops() && takeOverRush()) return startPinch();
  }
  if (event.button !== 0 || !event.isPrimary || !takeOverRush()) return;
  startPan(event.pointerId, event.clientX, event.clientY, event.timeStamp);
});
wall.addEventListener('pointermove', event => {
  if (touches.has(event.pointerId)) touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pinch) {
    if (pinch.ids.includes(event.pointerId)) pinch.frame ||= requestAnimationFrame(drawPinch);
    return;
  }
  if (event.pointerId !== wallPan?.id) return;
  const across = event.clientX - wallPan.x;
  const down = event.clientY - wallPan.y;
  if (!wallPan.moved) {
    if (Math.hypot(across, down) < 7) return;
    wallPan.moved = true;
    wall.setPointerCapture(event.pointerId);
    wall.setAttribute('data-dragging', '');
  }
  if (!wallLoops()) {
    // A finger scrolls it by itself.
    if (event.pointerType === 'mouse') wall.scrollTo(wallPan.left - across, wallPan.top - down);
    return;
  }
  const elapsed = Math.max(1, event.timeStamp - wallPan.lastTime);
  wallPan.speed = wallPan.speed * .5 + (wallPan.lastX - event.clientX) / elapsed * .5;
  wallPan.speedDown = wallPan.speedDown * .5 + (wallPan.lastY - event.clientY) / elapsed * .5;
  wallPan.lastX = event.clientX;
  wallPan.lastY = event.clientY;
  wallPan.lastTime = event.timeStamp;
  // Enlarged, the picture stays under the pointer both ways.
  if (wallPan.zoomed) moveLens(wallPan.side - across / lensRestZoom(), wallPan.down - down / (lensRestZoom() - 1));
  else moveWall(wallPan.from - across);
});
for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, event => {
    touches.delete(event.pointerId);
    if (pinch?.ids.includes(event.pointerId)) {
      endPinch(event.timeStamp);
      if (lens.open) wakeLensAudio();
      return;
    }
    if (event.pointerId !== wallPan?.id) return;
    const pan = wallPan;
    wallPan = undefined;
    wall.removeAttribute('data-dragging');
    if (!pan.moved) {
      if (type === 'pointercancel' || rush || playView.hidden || !wall.contains(event.target)) return;
      const box = wall.getBoundingClientRect();
      toggleLens(event.clientX - box.left, event.clientY - box.top);
      soundLens();
    } else if (wallLoops() && event.timeStamp - pan.lastTime < 90) {
      const on = speed => clamp(speed, -4, 4) * 350;
      if (pan.zoomed) moveLens(lens.sideTo + on(pan.speed) / lensRestZoom(), lens.yTo + on(pan.speedDown) / (lensRestZoom() - 1));
      else moveWall(wallTo + on(pan.speed));
    }
  });
}

// A project: its text and media in its own order, on a page that scrolls down (user asked). The page
// lays itself out in CSS and scrolls natively.
const caseView = document.querySelector('#project');
const caseWall = caseView.querySelector('.case-wall');
const caseTrack = caseWall.querySelector('.case-track');
// A video without a still covers it with its first frame.
caseTrack.addEventListener('loadeddata', event => {
  if (!event.target.poster) dropTiny(event.target);
}, true);
for (const picture of caseTrack.querySelectorAll('img')) if (picture.complete && picture.naturalWidth) dropTiny(picture);
const caseTemplate = slug => document.querySelector('template[data-project="' + CSS.escape(slug) + '"]');
let caseShown;
let caseTiles = [];
let caseEvents;

function fillCase(slug) {
  emptyCase();
  const template = caseTemplate(slug);
  caseShown = slug;
  caseEvents = new AbortController();
  caseView.querySelector('h1').textContent = template.dataset.title;
  // On a project's own address its tiles are already on the page.
  if (caseTrack.dataset.project !== slug) caseTrack.replaceChildren(template.content.cloneNode(true));
  caseTrack.dataset.project = slug;
  caseTiles = [...caseTrack.children];
  for (const tile of caseTiles) {
    tile.video = tile.querySelector('video');
    if (tile.video) reviveVideo(tile.video, playCaseVideos, caseEvents.signal);
    if (tile.matches('.reel')) setUpReel(tile);
  }
  caseWall.scrollTop = 0;
  watchCase();
}

function emptyCase() {
  if (!caseShown) return;
  caseEvents.abort();
  caseLoader.disconnect();
  caseWatcher.disconnect();
  posterLoader.disconnect();
  for (const set of [caseLoaded, caseNear, caseInView]) set.clear();
  for (const { video } of caseTiles) {
    if (video) unloadVideo(video);
  }
  caseTrack.replaceChildren();
  delete caseTrack.dataset.project;
  caseTiles = [];
  caseShown = undefined;
  caseWall.scrollTop = 0;
}

// The room between the logo and the buttons.
function layoutCase() {
  if (caseView.hidden || !caseTiles.length) return;
  const gap = parseFloat(getComputedStyle(caseWall).getPropertyValue('--gutter'));
  const { widest, height } = rowSizes(caseWall, gap);
  caseWall.block = { inset: 0, height: caseWall.clientHeight, row: height };
  centreChrome();
}

// Clips load as they come near and only those on screen play, as on Play.
const caseLoaded = new Set();
const caseNear = new Set();
const caseInView = new Set();
function playCaseVideos() {
  keepPace();
  for (const tile of caseTiles) {
    const { video } = tile;
    if (!video) continue;
    // On the way out of a project, what was playing goes on until it is out of sight (user asked).
    const inView = rush?.playing ? rush.playing.has(video) : caseInView.has(video) && !motion;
    // A reel does what its own button last said.
    if (inView && (tile.wanted ?? !reduceMotion.matches)) {
      // Its address first: setting it after play() would cancel the playing.
      loadCaseVideo(tile);
      if (!video.hasAttribute('src')) continue;
      video.play().catch(error => {
        // Browsers can refuse to start a film with sound, so it starts again without.
        if (error.name !== 'NotAllowedError' || video.muted) return;
        video.muted = true;
        video.play().catch(() => {});
      });
    } else video.pause();
  }
}
function loadCaseVideo(tile) {
  const { video } = tile;
  caseLoaded.delete(tile);
  caseLoaded.add(tile);
  setPoster(video);
  queueVideo(video);
}
// Stills come a little before their videos.
const posterLoader = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) if (isIntersecting) setPoster(target.video);
}, { root: caseWall, rootMargin: '150% 0px' });
const caseLoader = new IntersectionObserver(entries => {
  if (rush) return;
  for (const { isIntersecting, target } of entries) {
    if (isIntersecting) {
      caseNear.add(target);
      loadCaseVideo(target);
    } else {
      caseNear.delete(target);
      videosWaiting.delete(target.video);
    }
  }
  for (const tile of caseLoaded) {
    if (caseLoaded.size <= mostClipsLoaded) break;
    if (caseNear.has(tile) || caseInView.has(tile.video)) continue;
    caseLoaded.delete(tile);
    unloadVideo(tile.video);
  }
}, { root: caseWall, rootMargin: '50% 0px' });
const caseWatcher = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    if (isIntersecting) caseInView.add(target.video);
    else {
      caseInView.delete(target.video);
      // A reel that has gone off screen comes back silent. During a move the tiles only shift about.
      if (!rush) target.video.muted = true;
    }
  }
  playCaseVideos();
}, { root: caseWall, threshold: .1 });
// A reel's own player. It starts by itself, silent; the sound is only ever turned on by its button.
function setUpReel(tile) {
  const { video } = tile;
  const play = tile.querySelector('.reel-play');
  const seek = tile.querySelector('.reel-seek');
  const time = tile.querySelector('.reel-time');
  const sound = tile.querySelector('.reel-sound');
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  const showTime = () => {
    const share = video.duration ? video.currentTime / video.duration * 100 : 0;
    if (!seek.matches(':active')) seek.value = share;
    seek.style.setProperty('--played', seek.value + '%');
    seek.setAttribute('aria-valuetext', clock(video.currentTime) + ' of ' + clock(video.duration || 0));
    time.textContent = clock(video.currentTime) + ' / ' + clock(video.duration || 0);
  };
  const showState = () => {
    tile.toggleAttribute('data-paused', video.paused);
    play.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
  };
  const showSound = () => {
    if (!sound) return;
    tile.toggleAttribute('data-loud', !video.muted);
    sound.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Turn sound off');
  };
  tile.toggle = () => {
    tile.wanted = video.paused;
    playCaseVideos();
  };
  play.addEventListener('click', tile.toggle);
  // A film without sound has no button for it.
  sound?.addEventListener('click', () => {
    const on = video.muted;
    // One reel is heard at a time.
    for (const other of caseTiles) if (other.video) other.video.muted = true;
    video.muted = !on;
    if (on && video.paused) tile.toggle();
  });
  seek.addEventListener('input', () => {
    if (video.duration) video.currentTime = seek.value / 100 * video.duration;
    seek.style.setProperty('--played', seek.value + '%');
  });
  seek.addEventListener('keydown', event => {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    video.currentTime = clamp(video.currentTime + step, 0, video.duration || 0);
  });
  for (const type of ['timeupdate', 'seeked', 'loadedmetadata']) video.addEventListener(type, showTime);
  for (const type of ['play', 'pause', 'emptied']) video.addEventListener(type, showState);
  video.addEventListener('volumechange', showSound);
  showState();
  showSound();
}

function watchCase() {
  for (const tile of caseTiles) {
    if (!tile.video) continue;
    for (const observer of [posterLoader, caseLoader, caseWatcher]) {
      observer.unobserve(tile);
      observer.observe(tile);
    }
  }
}

new ResizeObserver(() => {
  layoutCase();
  if (rush) drawRush();
}).observe(caseWall);
reduceMotion.addEventListener('change', playCaseVideos);

// The wheel and the keys scroll the page wherever the pointer or focus is. While it is still landing
// they move the place it will land on.
function scrollCase(distance, smooth) {
  if (!rush) caseWall.scrollBy({ top: distance, behavior: smooth && !reduceMotion.matches ? 'smooth' : 'instant' });
  else if (rush.upright && rush.heading === caseView && rush.onFar) rush.caseSpot = clamp(rush.caseSpot + distance, 0, rush.caseEnd);
}
window.addEventListener('wheel', event => {
  if (caseView.hidden || event.ctrlKey) return;
  if (!rush && event.target.closest('.case-wall')) return;
  event.preventDefault();
  scrollCase(event.deltaY * (event.deltaMode === 1 ? 40 : 1));
}, { passive: false });

window.addEventListener('keydown', event => {
  if (caseView.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  const page = caseWall.clientHeight * .85;
  const space = !event.target.closest('a, button, input, summary');
  const distance = { ArrowUp: -120, ArrowDown: 120, PageUp: -page, PageDown: page, Home: -1e6, End: 1e6, ' ': space && (event.shiftKey ? -page : page) }[event.key];
  if (!distance) return;
  event.preventDefault();
  scrollCase(distance, true);
});

// Nothing in a project opens a pop-up (user asked). A click on a film plays or pauses it.
caseWall.addEventListener('click', event => {
  if (event.target.closest('.reel-film') && !event.target.closest('.reel-controls')) event.target.closest('.reel').toggle();
});
// The rest of a long description opens and closes smoothly, fading as it goes (user asked). A second
// click part-way turns it round from where it is. With reduced motion it just opens, as it does without this.
caseWall.addEventListener('click', event => {
  const summary = event.target.closest('.case-more summary');
  if (!summary || reduceMotion.matches) return;
  event.preventDefault();
  const details = summary.parentElement;
  const rest = details.querySelector('.case-rest');
  const opening = !details.open || details.hasAttribute('data-closing');
  const from = details.open ? { height: rest.offsetHeight + 'px', opacity: getComputedStyle(rest).opacity } : { height: '0px', opacity: 0 };
  for (const move of rest.getAnimations()) move.cancel();
  details.open = true;
  details.toggleAttribute('data-closing', !opening);
  const height = opening ? rest.offsetHeight + 'px' : '0px';
  const easing = 'cubic-bezier(.45, 0, .15, 1)';
  const move = rest.animate({ height: [from.height, height] }, { duration: 600, easing, fill: 'forwards' });
  // The words come in once there is room for them, and are gone before it closes.
  rest.animate({ opacity: [from.opacity, opening ? 1 : 0] }, { duration: opening ? 500 : 350, delay: opening ? 100 : 0, easing: 'ease-in-out', fill: 'both' });
  move.onfinish = () => {
    if (!opening) details.open = false;
    details.removeAttribute('data-closing');
    for (const done of rest.getAnimations()) done.cancel();
  };
});
// Phones can stop videos while the page is in the background, and not start them again.
function resumeVideos() {
  keepPace();
  if (document.hidden) return;
  playWallVideos();
  playCaseVideos();
}
document.addEventListener('visibilitychange', resumeVideos);
window.addEventListener('pageshow', resumeVideos);

// A project has its own address, /projects/<name>/. The other views are on the home page's.
const projectAt = ({ pathname }) => pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];
function requestedView() {
  if (caseTemplate(projectAt(location) ?? '')) return caseView;
  return views.find(view => view !== caseView && '#' + view.id === location.hash) ?? home;
}

function markLinks(view) {
  for (const link of viewLinks) {
    if (link.dataset.viewLink === view.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function showView(moveFocus = false, selected = requestedView()) {
  const requested = location.hash.slice(1);
  const projectIndex = slides.findIndex(slide => slide.dataset.project === requested);
  visibleView = selected;
  for (const view of views) view.hidden = view !== selected;
  centreChrome();
  if (selected === playView) {
    loadStills();
    // These have no clip to come with.
    for (const picture of wallPictures) showStill(picture.closest('.clip'));
    loadLensSounds();
    layoutWall();
  } else resetLens();
  if (selected === caseView) {
    layoutCase();
    // A phone's limit on open videos goes to the project; Play's clips load again when it is shown.
    if (matchMedia('(pointer: coarse)').matches) releaseAllClips();
  }
  if (selected === meView) meStrip.measure();
  markLinks(selected);
  if (selected.id === 'home') {
    // A reload or the back button may open Work at another address than its own.
    if (location.hash || location.pathname !== '/') loadThumbs();
    measure();
    startIdle();
    if (projectIndex >= 0) {
      destination = projectIndex;
      // A jump straight to a project is not scrolling, so it doesn't bend.
      position = bendFrom = wrap(projectIndex);
      settle();
    }
  }
  else if (wheel || animation) {
    destination = Math.round(position);
    settle();
  }
  if (moveFocus) {
    window.scrollTo(0, 0);
    selected.querySelector('h1').focus({ preventScroll: true });
  }
}

// Home, Play and Me change into one another in one continuous move. The way back undoes it,
// and either can be turned round part-way from wherever it has got to.
const header = document.querySelector('.site-header');
const chrome = [header, siteNav];
let motion;

const mix = (from, to, amount) => from + (to - from) * amount;

function jumpTo(index) {
  destination = index;
  position = bendFrom = wrap(index);
  bend = 0;
  for (const slide of slides) {
    slide.drift = 0;
    slide.offset = undefined;
  }
  settle();
}

// Shows a view for a moment, before anything is painted, to read where things will be.
function peekAt(view, read) {
  const hidden = views.map(other => other.hidden);
  for (const other of views) other.hidden = other !== view;
  const found = read();
  views.forEach((other, index) => { other.hidden = hidden[index]; });
  return found;
}

// How far down the logo sits and how far up the buttons do (so below 0), on the view that is showing.
const readChrome = () => {
  const [logo, nav] = chrome.map(element => parseFloat(getComputedStyle(element).translate.split(' ')[1]) || 0);
  return { logo, nav, ...workEdges };
};

// Eases a clock over to running the other way, rather than flipping it in one frame.
function turnRound(from, setRate) {
  const start = performance.now();
  const swing = now => {
    const amount = clamp((now - start) / 180, 0, 1);
    if (setRate(mix(from, -Math.sign(from), amount)) !== false && amount < 1) requestAnimationFrame(swing);
  };
  requestAnimationFrame(swing);
}

function stopViewMotion() {
  const stopped = motion;
  motion = undefined;
  stopped?.stop();
  if (stopped) {
    playCaseVideos();
  }
  for (const element of chrome) {
    element.style.transition = '';
    element.style.translate = '';
  }
}

function finishMotion(view) {
  stopViewMotion();
  if (view !== caseView) emptyCase();
  if (view === meView) meStrip.loadAll();
  // They are already in place, so their own short glide must not start again.
  for (const element of chrome) element.style.transition = 'none';
  markLinks(view);
  centreChrome();
  void siteNav.offsetWidth;
  for (const element of chrome) element.style.transition = '';
  loadPreviews();
  updatePreview();
}

// Every view change turns the logo's disc the other way: it spins up in the new direction, eases
// down to its idle speed as the view lands, and keeps that direction until the next change.
// Rates are multiples of the idle speed; negative is clockwise. The top speed is 7.5 turns a second (user asked for 25% more than 6):
// much faster and the colours would seem to stand still, or turn the wrong way.
const discTop = 15;
const discChange = 560;
const disc = { rate: 1, way: 1, frame: 0 };

// `speed` gives how fast it should turn at this moment, whichever way, or undefined once the view change is over.
function spinDisc(speed) {
  const logo = document.querySelector('.brand');
  const spinning = logo.querySelector('.brand-idle').getAnimations()[0];
  if (!spinning || reduceMotion.matches) return;
  const { duration } = spinning.effect.getComputedTiming();
  // Whole turns ahead (weeks of them), so idling clockwise never runs back to the start.
  if (spinning.currentTime < duration * 5e5) spinning.currentTime += duration * 1e6;
  cancelAnimationFrame(disc.frame);
  disc.way = -disc.way;
  // The logo glows while it spins.
  logo.setAttribute('data-spinning', '');
  // Whatever speed it already has beyond the new curve fades out, so an interruption never jerks.
  let since = performance.now();
  let extra = disc.rate - disc.way * (speed() ?? 1);
  const step = now => {
    const wanted = speed?.();
    if (speed && wanted === undefined) {
      speed = undefined;
      logo.removeAttribute('data-spinning');
      since = now;
      extra = disc.rate - disc.way;
    }
    const left = 1 - clamp((now - since) / 250, 0, 1);
    disc.rate = disc.way * (wanted ?? 1) + extra * left ** 2;
    spinning.playbackRate = disc.rate;
    if (speed || left) disc.frame = requestAnimationFrame(step);
  };
  disc.frame = requestAnimationFrame(step);
}

// Slow to fast to slow, the speed of the cards' own easing.
const discCurve = at => mix(1, discTop, (at < .5 ? 2 * at : 2 - 2 * at) ** 2);

function spinWithView() {
  const move = motion;
  if (move) {
    spinDisc(() => motion === move ? move.spin() : undefined);
    return;
  }
  const start = performance.now();
  spinDisc(() => {
    const at = (performance.now() - start) / discChange;
    return at < 1 ? discCurve(clamp(at, 0, 1)) : undefined;
  });
}

// Work, Play and Me change into one another in one sideways rush. The work gathers speed until it is at
// its fastest and slightly blurred; there the one view's work is swapped for the next's, which
// glides to a stop. `near` is the view nearer home and `far` the other; `opening` goes from near to
// far, right to left, and the way back undoes it, left to right.
// Nothing may jump at the swap (user asked, 2026-12-27): the work's middle and height go from the one
// view's to the other's along a single smooth path, travelled(), which both views are drawn on, and the
// logo and buttons with it. So on the way to Me the strip sinks and shrinks in one movement.
// Opening a project is the same turned upright (user asked), bottom to top, and top to bottom on the way
// back. Nothing changes size (user asked). Both views show then, one right behind the other as on one
// sheet, so the screen is never empty (`data-along`).
// Me's words fade in as the strip lands.
// A card opened from the side of the strip glides to the middle first (user asked): `lead` of its
// `glide` passes before the strip starts to rise, and the rest while it is still slow.
// All 25% faster since 2026-12-27 (user asked): the same way in four fifths of the time.
const rushTiming = { near: 640, far: 720, lead: 200, glide: 400 };
// How much of its way a move has gone at this moment of its clock, from 0 to 1. Sideways it is gentle all through;
// upright, where it is the only movement, slow, fast at the middle and slow.
function travelled(clock, upright) {
  const { near, far } = rushTiming;
  const at = clamp(clock / (near + far), 0, 1);
  if (!upright) return at * at * (3 - 2 * at);
  const share = near / (near + far);
  return at < share ? share * (at / share) ** 3 : 1 - (1 - share) * ((1 - at) / (1 - share)) ** 3;
}
// At the cut. 20% more since 2026-12-27 (user asked; it was 16px at most).
const rushBlur = () => Math.min(19.2, innerWidth * .0288);
// How much of it there is, from 0 to 1, by how near the cut is. It sets in early and gently and gathers
// evenly, so the work never just looks out of focus.
const rushSoftness = near => {
  const at = clamp((near - .4) / .6, 0, 1);
  return at * at * (3 - 2 * at);
};
const rushFringe = document.querySelector('.rush-fringe');
const rushShifts = document.querySelectorAll('.glow-defs [data-rush-shift]');
// Red and blue part by up to about 7px at the cut, less on small screens (user asked for a subtle amount).
function fringeRush(amount, layer = rushFringe) {
  layer.toggleAttribute('data-on', amount > .02);
  for (const shift of rushShifts) shift.setAttribute('dx', shift.dataset.rushShift * fringeMost() * amount);
}
const rushBox = view => view === home ? carouselWindow : view === playView ? wall
  : view === meView ? (rush?.upright ? meSheet : meStrip.box) : caseWall;
let rush;

function startRush(opening, near, far) {
  stopAnimation();
  clearWheel();
  stopWall();
  const upright = far === caseView;
  // Read before the peeks, which hide the views and so lose their place.
  const caseSpot = opening ? 0 : caseWall.scrollTop;
  const seen = readChrome();
  for (const element of chrome) element.style.transition = 'none';
  const heading = opening ? far : near;
  const leaving = opening ? near : far;
  markLinks(heading);
  if (far === playView || heading === playView) loadStills();
  if (near === home) loadThumbs();
  if (far === meView || near === meView) meStrip.halt();

  // Where the work's middle is at rest, and how tall it is.
  const spotOf = view => {
    const { left, top, width, height } = rushBox(view).getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2, left, right: left + width,
      height: view === home ? geometry.width * 9 / 16 : view === playView ? wall.block.height : view === meView ? meStrip.size.width * 9 / 16 : height };
  };
  const homeChrome = peekAt(home, () => { measure(); return { ...readChrome(), spot: spotOf(home) }; });
  const [nearChrome, farChrome] = [near, far].map(view => view === home ? homeChrome : peekAt(view, () => {
    if (view === playView) layoutWall();
    else if (view === meView) meStrip.measure();
    else layoutCase();
    // The words fade in as the strip comes clear of them.
    const words = view === meView && meWords.getBoundingClientRect();
    return { ...readChrome(), spot: spotOf(view), words };
  }));
  const resting = opening ? nearChrome : farChrome;
  // The size of each view's work at the swap, where both are equally tall.
  const swapHeight = mix(nearChrome.spot.height, farChrome.spot.height, travelled(rushTiming.near));
  const nearZoom = upright ? 1 : swapHeight / nearChrome.spot.height;
  const farZoom = upright ? 1 : swapHeight / farChrome.spot.height;
  // On-screen speed at the cut, the same on both sides of it: a little over six screens a second.
  const speed = innerWidth * 4000 / rushTiming.near;

  const card = upright && opening && near === home ? slides.findIndex(slide => slide.dataset.project === caseShown) : -1;
  const toCard = card < 0 ? 0 : relativePosition(card - position);
  const glide = Math.abs(toCard) > .001 ? { from: position, by: toCard, time: 0 } : undefined;

  const stripSpot = opening ? position + (glide?.by ?? 0) : position;
  const meSpot = meStrip.at;
  // How far each side runs: a third of its top speed's worth before the swap, a quarter after it.
  let nearSpeed = speed / (near === home ? geometry.step : .9) / nearZoom;
  let farSpeed = speed / (far === meView ? meStrip.size.step : .9) / farZoom;
  if (near === home && far === meView) {
    // A shade faster or slower, so both strips have a card right in the middle at the swap, on the same spot.
    const middle = Math.round(stripSpot + nearSpeed * rushTiming.near / 3000);
    if (middle > stripSpot) nearSpeed = (middle - stripSpot) * 3000 / rushTiming.near;
    const passing = meSpot - meStrip.stopAt(meSpot - farSpeed * rushTiming.far / 4000);
    if (passing > 0) farSpeed = passing * 4000 / rushTiming.far;
  }
  if (heading === meView && !upright) meStrip.prepare(meSpot - farSpeed * rushTiming.far / 4000, meSpot);

  rush = {
    side: 0, glide,
    near, far, heading, leaving, nearChrome, farChrome, nearZoom, farZoom,
    // Home's end of the move, which may be between two cards, as the strip drifts.
    stripSpot,
    wallSpot: wallAt,
    meSpot,
    upright, caseSpot,
    // Sideways, rows run at .6 to 1 of the wall's own.
    nearSpeed, farSpeed,
    // Where the logo and buttons were caught, if not at rest.
    caught: { logo: seen.logo - resting.logo, nav: seen.nav - resting.nav, at: performance.now() },
    playing: leaving === caseView ? new Set(caseInView) : undefined,
    // In and out of a project it stays as it was (user).
    blur: upright ? rushBlur() / 2 : rushBlur(),
    // The clock runs from the near view, at 0, to the far one. Going back it runs backwards.
    clock: opening ? (glide ? -rushTiming.lead : 0) : rushTiming.near + rushTiming.far,
    rate: opening ? 1 : -1,
    last: performance.now(),
    onFar: !opening,
    frame: 0,
    // The disc follows the work's own speed, which `pace` gives from 0 to 1.
    spin() {
      const pace = this.clock < rushTiming.near ? clamp(this.clock / rushTiming.near, 0, 1) ** 2
        : clamp(1 - (this.clock - rushTiming.near) / rushTiming.far, 0, 1) ** 3;
      return mix(1, discTop, pace * Math.abs(this.rate));
    },
    turn() {
      [rush.heading, rush.leaving] = [rush.leaving, rush.heading];
      markLinks(rush.heading);
      const turning = rush;
      turnRound(rush.rate, rate => rush === turning && void (rush.rate = rate));
    },
    stop: endRush
  };
  motion = rush;
  document.documentElement.setAttribute('data-moving', '');
  updatePreview();
  // The clips on Play go on playing all through the move, both ways (user asked).
  playWallVideos();
  playCaseVideos();
  if (far === playView || (far === meView && heading === playView)) {
    // The clips it will land on load on the way, to play as it lands.
    const landing = videoClips.filter(clip => {
      const x = clip.base + clip.shift;
      return x + clip.span > 0 && x < innerWidth;
    });
    for (const clip of landing) loadClip(clip);
  }
  if (far === caseView) {
    rush.caseEnd = peekAt(caseView, () => {
      for (const tile of caseTiles) if (tile.video && tile.offsetTop < caseSpot + innerHeight && tile.offsetTop + tile.offsetHeight > caseSpot) loadCaseVideo(tile);
      return caseWall.scrollHeight - caseWall.clientHeight;
    });
  }
  if (upright) {
    for (const view of [near, far]) {
      view.setAttribute('data-along', '');
      openEdges(view);
    }
    keepSide(near);
  } else openEdges(leaving);
  // Between Work and Me the strip to come lies ready, unseen, where it will be at the swap, so the swap takes no time.
  if (near === home && far === meView) {
    for (const view of [near, far]) view.setAttribute('data-ready', '');
    if (opening) meStrip.jump(meSpot - farSpeed * rushTiming.far / 4000, 1);
    else {
      jumpTo(Math.round(stripSpot));
      position = bendFrom = stripSpot + nearSpeed * rushTiming.near / 3000;
      bend = -1;
      placeSlides();
    }
  }
  centreChrome();
  drawRush();
  rush.frame = requestAnimationFrame(runRush);
}

// Rows reach a little past both edges of the screen, so the blur doesn't darken them there, and
// further where they are drawn smaller for a while.
const pastEdge = () => innerWidth * Math.max(0, 1 / (rush.far === playView ? rush.farZoom : rush.nearZoom) - 1) / 2 + 2.5 * rush.blur;
function openEdges(view) {
  if (view === home && rush.far !== meView) return;
  rushBox(view).setAttribute('data-rush', '');
  if (view === caseView) caseWall.scrollTop = 0;
  if (view === playView) wallMargin = pastEdge();
}

// Moves the strip without the bend and trailing it has when scrolled.
function placeStrip(spot) {
  position = bendFrom = spot;
  placeSlides();
}

function glideToCard(elapsed) {
  const { glide } = rush;
  glide.time += elapsed;
  const at = clamp(glide.time / rushTiming.glide, 0, 1);
  placeStrip(glide.from + glide.by * easeBoth(at));
  if (at === 1) rush.glide = undefined;
}

// Rows that were scrolled sideways, not looped, stay where they are as they rise.
function keepSide(view) {
  const box = rushBox(view);
  box.style.transform = '';
  if (box.scrollLeft) rush.side = box.scrollLeft;
}

// Puts a view's work this far along from where it was left. Further along is further left on screen.
function runAlong(view, distance) {
  if (view === home) {
    position = rush.stripSpot + distance;
    render();
  } else if (view === meView) meStrip.carry(rush.meSpot + distance);
  else {
    wallAt = wallTo = rush.wallSpot + distance;
    applyWall();
  }
}

function drawRush() {
  const { near, far, nearChrome, farChrome, caught, onFar, clock, upright } = rush;
  // How far the whole move has gone, on one path from the one view to the other.
  const gone = travelled(clock, upright);
  const at = clamp(clock / rushTiming.near, 0, 1);
  const left = clamp(1 - (clock - rushTiming.near) / rushTiming.far, 0, 1);
  const soft = rushSoftness(onFar ? left : at);
  if (upright) {
    // As on one sheet, a screen apart.
    dress(rushBox(near), 1, soft, -rush.side, -innerHeight * gone);
    dress(rushBox(far), 1, soft, 0, innerHeight * (1 - gone) - rush.caseSpot);
    // A reel's sound goes with it.
    if (rush.playing) for (const video of rush.playing) video.volume = gone;
  } else {
    if (!rush.handed) {
      if (onFar) runAlong(far, -rush.farSpeed * rushTiming.far / 1000 * left ** 4 / 4);
      else runAlong(near, rush.nearSpeed * rushTiming.near / 1000 * at ** 3 / 3);
    }
    const [from, to] = [nearChrome.spot, farChrome.spot];
    const own = onFar ? to : from;
    const zoom = mix(from.height, to.height, gone) / own.height;
    const x = mix(from.x, to.x, gone);
    const y = mix(from.y, to.y, gone);
    const box = rushBox(onFar ? far : near);
    dress(box, zoom, soft, x - own.x, y - own.y);
    if (far === meView) {
      // Beside the words, on phones held sideways, the strip is narrower than the screen: its sides close in
      // on the way there.
      const narrow = to.right - to.left < innerWidth - 2;
      if (narrow) {
        const half = (own.right - own.left) / 2;
        const side = edge => half + (edge - x) / zoom;
        box.style.clipPath = 'inset(-100vh ' + (2 * half - side(mix(innerWidth, to.right, gone))) + 'px -100vh ' + side(mix(0, to.left, gone)) + 'px)';
      }
      // Me's words are only there while the strip is clear of them.
      const { words } = farChrome;
      const clear = (y - to.height * zoom / 2 - words.bottom) / (to.y - to.height / 2 - words.bottom);
      if (onFar) meWords.style.opacity = narrow ? clamp((gone - .9) / .09, 0, 1) : clamp((clear - .15) / .75, 0, 1);
    }
  }
  // The logo and buttons are on the same path, so they start, move and stop with the work, both ways.
  const caughtLeft = (1 - clamp((performance.now() - caught.at) / 250, 0, 1)) ** 3;
  header.style.translate = '0px ' + (mix(nearChrome.logo, farChrome.logo, gone) + caught.logo * caughtLeft) + 'px';
  siteNav.style.translate = '0px ' + (mix(nearChrome.nav, farChrome.nav, gone) + caught.nav * caughtLeft) + 'px';
  // Moving up or down, the work passes in a window between the logo and the buttons, never over
  // them. The window opens and closes with them.
  if (!upright) return;
  const edge = side => Math.max(0, mix(nearChrome[side], farChrome[side], gone) - .5);
  // A project left part way down goes as it stands, without the rest of its page coming in above it.
  const sheet = rush.caseSpot ? innerHeight * (1 - gone) : 0;
  near.style.clipPath = 'inset(' + edge('top') + 'px 0 ' + edge('below') + 'px)';
  far.style.clipPath = 'inset(' + (edge('top') + sheet) + 'px 0 ' + edge('below') + 'px)';
}

function dress(element, zoom, soft, x = 0, y = 0) {
  const blur = rush.blur * soft;
  fringeRush(soft);
  element.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + zoom + ')';
  // The blur grows with the element, so allow for its size.
  element.style.filter = blur > .1 ? 'blur(' + blur / zoom + 'px)' : '';
}

function runRush(now) {
  const total = rushTiming.near + rushTiming.far;
  const elapsed = clamp(now - rush.last, 0, 50);
  rush.clock += elapsed * rush.rate;
  rush.last = now;
  if (rush.glide) glideToCard(elapsed);
  if (rush.rate > 0 ? rush.clock >= total : rush.clock <= 0 && !rush.glide) {
    finishMotion(rush.rate > 0 ? rush.far : rush.near);
    return;
  }
  const onFar = rush.clock >= rushTiming.near;
  if (onFar !== rush.onFar) crossCut(onFar);
  drawRush();
  rush.frame = requestAnimationFrame(runRush);
}

function crossCut(onFar) {
  rush.onFar = onFar;
  if (rush.playing) playCaseVideos();
  const view = onFar ? rush.far : rush.near;
  const other = onFar ? rush.near : rush.far;
  if (!rush.upright) openEdges(view);
  // Between Work and Me the strip coming in goes on bent and spread out just as the other one was.
  const strips = !rush.upright && rush.near === home && rush.far === meView;
  const trail = strips && (onFar ? trailOf(slides, slideOffset, geometry) : meStrip.trail());
  const bent = strips ? (onFar ? bend : meStrip.bend) : Math.sign(rush.rate);
  // The heading view is set by the address, but a move turned round passes back through here.
  showView(true, view);
  if (rush.upright) {
    if (view === home) jumpTo(Math.round(rush.stripSpot));
    return;
  }
  rushBox(other).style.clipPath = '';
  if (view === meView) meStrip.jump(rush.meSpot - rush.farSpeed * rushTiming.far / 4000, bent, trail);
  if (view !== home) return;
  jumpTo(Math.round(rush.stripSpot));
  position = bendFrom = rush.stripSpot + rush.nearSpeed * rushTiming.near / 3000;
  bend = bent;
  if (trail) followOn(slides, slideOffset, geometry, trail);
}

// Once past the cut, a wheel or drag takes over from the glide.
function takeOverRush() {
  if (!rush) return true;
  if (rush.upright) return false;
  if (visibleView !== rush.heading || rush.onFar !== rush.rate > 0) return false;
  if (!rush.handed && visibleView === playView) wallTo = rush.wallSpot;
  rush.handed = true;
  return true;
}

function endRush() {
  const { near, far, stripSpot, wallSpot, meSpot, upright, caseSpot, frame, handed, onFar, playing } = this;
  cancelAnimationFrame(frame);
  rush = undefined;
  fringeRush(0);
  document.documentElement.removeAttribute('data-moving');
  for (const video of playing ?? []) video.volume = 1;
  meWords.style.opacity = '';
  for (const view of [near, far]) {
    const box = view === meView && upright ? meSheet : rushBox(view);
    box.style.transform = '';
    box.style.filter = '';
    box.style.clipPath = '';
    box.removeAttribute('data-rush');
    view.style.clipPath = '';
    view.removeAttribute('data-along');
    view.removeAttribute('data-ready');
  }
  wallMargin = 0;
  // Both views come to rest where they were left, unless someone has moved them on.
  const moved = handed && (onFar ? far : near);
  if (near === home && moved !== home) {
    position = destination = bendFrom = wrap(stripSpot);
    velocity = 0;
    render();
    markActive(wrap(Math.round(position)));
  }
  if (far === meView && moved !== meView) {
    if (meView.hidden) meStrip.jump(meSpot);
    else meStrip.go(meSpot, 0);
  }
  if (far === caseView) {
    caseWall.scrollTop = caseSpot;
    watchCase();
  }
  if (near !== playView && far !== playView) return;
  if (moved !== playView) wallAt = wallTo = wallSpot;
  applyWall();
  // Look again at which clips are near, as they were passed over.
  for (const clip of videoClips) {
    clipLoader.unobserve(clip);
    clipLoader.observe(clip);
  }
  playWallVideos();
}

function changeView() {
  const selected = requestedView();
  const project = selected === caseView ? projectAt(location) : undefined;
  const another = project && project !== caseShown;
  document.title = project ? caseTemplate(project).dataset.title + ' - Ayush' : home.dataset.title;
  if (motion && !motion.handed && !another) {
    if (selected === motion.heading) return;
    if (selected === motion.leaving) {
      motion.turn();
      return;
    }
  }
  stopViewMotion();
  // Play comes back to its own size on the way out.
  if (selected !== playView && lens.open) toggleLens();
  // From one project straight to another, by the back button, is a plain switch.
  const changes = selected !== visibleView || another;
  if (another) fillCase(project);
  // Home comes back to the project's own card.
  if (visibleView === caseView && selected === home) {
    const card = slides.findIndex(slide => slide.dataset.project === caseShown);
    if (card >= 0) jumpTo(card);
  }
  // Me always opens on its first card, the clip (user asked).
  if (changes && selected === meView) meStrip.jump(0);
  const moves = changes && !reduceMotion.matches;
  // From nearest home to furthest.
  const order = [home, playView, meView, caseView];
  const from = order.indexOf(visibleView);
  const to = order.indexOf(selected);
  if (moves && from >= 0 && to >= 0 && from !== to) startRush(to > from, order[Math.min(from, to)], order[Math.max(from, to)]);
  else {
    showView(true);
    if (selected !== caseView) emptyCase();
  }
  if (changes) spinWithView();
}

// Links to a view or a project change the page in place. Opened in a new tab, they load as usual.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.origin !== location.origin) return;
  const project = projectAt(link);
  if (project ? !caseTemplate(project) : link.pathname !== '/') return;
  event.preventDefault();
  if (link.pathname + link.hash === location.pathname + location.hash) return;
  history.pushState(null, '', link.href);
  changeView();
});

window.addEventListener('popstate', changeView);
if (requestedView() === caseView) fillCase(projectAt(location));
showView();
document.documentElement.removeAttribute('data-waiting');
// Glide between positions on later view changes, not on first load.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.setAttribute('data-settled', '')));

function flashStroke(stroke) {
  if (typeof stroke?.animate !== 'function') return;

  for (const animation of stroke.getAnimations()) animation.cancel();
  if (!reduceMotion.matches) {
    stroke.animate({ '--nav-stroke-angle': ['90deg', '-270deg'] }, { duration: 1000 });
  }
  stroke.animate([
    { opacity: 0, easing: 'ease-out' },
    { opacity: 1, offset: .04, easing: 'ease-out' },
    { opacity: .9, offset: .32, easing: 'ease-in-out' },
    { opacity: 0 }
  ], { duration: 1000 });
}
document.querySelector('.site-nav').addEventListener('click', event => {
  // Get in touch does so itself, once the address is copied.
  flashStroke(event.target.closest('[data-view-link]')?.querySelector('.nav-stroke'));
});

// Get in touch copies the email address (user asked). The stroke runs round the button and the tick is
// drawn, both in the moving gradient; the tick then stays plain for a moment before the words come back.
const copyMail = document.querySelector('.copy-mail');
const copyButton = copyMail.querySelector('button');
const copyStatus = document.querySelector('#copy-status');
let copiedTimer;

// How wide the button is for each of its words.
const copyWords = [...copyButton.querySelectorAll('.copy-words > span')];
const copyWidths = new ResizeObserver(entries => {
  for (const { target, borderBoxSize } of entries) {
    const width = borderBoxSize[0].inlineSize;
    if (width) copyMail.style.setProperty('--width-' + (copyWords.indexOf(target) + 1), width + 'px');
  }
});
for (const words of copyWords) copyWidths.observe(words);

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Browsers that refuse the newer way. The keyboard's place is kept, but a click shows no focus ring.
    const byKeyboard = copyButton.matches(':focus-visible');
    const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (byKeyboard) copyButton.focus({ preventScroll: true });
    return copied;
  }
}

copyButton.addEventListener('click', async () => {
  const { email } = copyButton.dataset;
  // Never says it is copied when it is not: then the mail app opens instead.
  if (!await copyText(email)) {
    location.href = 'mailto:' + email;
    return;
  }
  copyMail.setAttribute('data-copied', '');
  copyStatus.textContent = 'Email address copied: ' + email;
  flashStroke(copyButton.querySelector('.nav-stroke'));
  flashStroke(copyButton.querySelector('.tick-colour'));
  if (!reduceMotion.matches) {
    copyButton.querySelector('animateTransform').beginElement();
    for (const path of copyButton.querySelectorAll('.copy-tick path')) {
      path.animate({ strokeDashoffset: [1.2, 0] }, { duration: 500, delay: 120, easing: 'cubic-bezier(.45, 0, .15, 1)', fill: 'backwards' });
    }
  }
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copyMail.removeAttribute('data-copied');
    copyStatus.textContent = '';
  }, 2400);
});

// The first time an effect is drawn, the browser has to build the graphics programs for it, and the
// page stands still meanwhile: the first move to Play lost most of its frames to that. So everything
// the move draws (the click's stroke and glow, the logo's glow, the bent strip and the wall, growing
// and blurred) is drawn once ahead of time, on copies too faint to see. On a browser's first visit that takes
// some seconds of late frames, which made the drifting strip stutter, so on Work it is done only while the strip
// stands still: under a held card, or after a scroll.
const warmClip = '/play/web1.mp4';
async function warmUp() {
  // Stands aside while a preview fades or the strip moves, and gives way at once when a move starts.
  const busy = () => siteOpening() || (!home.hidden && idleRate) || gliding || animation || bendFrame || gesture || wallFrame || lens.frame || wallPan || pinch
    || (previewed?.preview?.readyState > 2 && !previewed.hasAttribute('data-preview')) || slides.some(slide => slide.preview?.getAnimations().length);
  while (busy() && !motion) await new Promise(requestAnimationFrame);
  // Opened on Play, only the enlarging is left to warm up for.
  const fromHome = !home.hidden;
  if ((!fromHome && playView.hidden) || motion || reduceMotion.matches || document.hidden) return;
  const stage = document.createElement('div');
  stage.className = 'warm-up';
  stage.inert = true;
  stage.setAttribute('aria-hidden', 'true');
  document.body.append(stage);
  warming = true;
  keepPace();
  const frames = async (count, draw) => {
    for (let index = 0; index < count && !motion; index += 1) {
      if (busy()) {
        stage.hidden = true;
        warming = false;
        keepPace();
        while (busy() && !motion) await new Promise(requestAnimationFrame);
        stage.hidden = false;
        warming = true;
        keepPace();
      }
      draw?.(index / (count - 1));
      await new Promise(requestAnimationFrame);
    }
    return !motion;
  };
  const soften = (element, zoom, blur) => {
    element.style.transform = 'scale(' + zoom + ')';
    element.style.filter = blur > .1 ? 'blur(' + blur + 'px)' : '';
  };

  const nav = siteNav.cloneNode(true);
  nav.querySelector('.copy-mail').remove();
  const top = header.cloneNode(true);
  top.querySelector('.glow-defs').remove();
  if (fromHome) {
    stage.append(nav, top);
    flashStroke(nav.querySelector('.nav-stroke'));
  }
  let going = await frames(4);
  top.querySelector('.brand').setAttribute('data-spinning', '');
  const shift = at => { for (const element of [nav, top]) element.style.translate = '0px ' + 20.3 * at + 'px'; };
  // The buttons are redrawn as the page they stand for changes.
  for (const link of nav.querySelectorAll('.nav-pill')) link.toggleAttribute('aria-current', false);
  nav.querySelector('.nav-pill').setAttribute('aria-current', 'page');

  if (going && fromHome) {
    const strip = carousel.cloneNode(true);
    for (const extra of strip.querySelectorAll('.preview')) extra.remove();
    stage.append(strip);
    const box = strip.querySelector('.carousel-window');
    for (const slide of box.querySelectorAll('.slide')) {
      if (slide.style.visibility === 'hidden') { slide.remove(); continue; }
      slide.setAttribute('data-bent', '');
      slide.querySelectorAll('.slice').forEach((slice, index) => {
        slice.style.transform = 'translateZ(' + -4 * index + 'px) rotateY(' + (index - 6) / 60 + 'rad) scaleX(1.01)';
      });
    }
    const fringe = rushFringe.cloneNode();
    stage.append(fringe);
    going = await frames(20, at => {
      fringeRush(at, fringe);
      soften(box, 1 + at, rushBlur() * Math.max(0, (at - .4) / .6) ** 2);
      shift(at);
    });
    strip.remove();
    fringe.remove();
  }

  if (going) {
    const rows = document.createElement('div');
    rows.className = 'wall';
    // A real clip, the lightest there is, as the browser draws small stand-ins in another way.
    const lightest = videoClips.find(clip => clip.querySelector('video').dataset.src.includes(warmClip)) ?? videoClips[0];
    const still = videoClips.find(clip => clip !== lightest);
    const copies = [lightest, lightest, lightest, still, clips.find(clip => clip.querySelector('img')) ?? still].map((clip, index) => {
      const copy = clip.cloneNode(true);
      copy.style.cssText = 'left:' + index * 19 + '%;top:10%;width:18%;height:60%';
      const video = copy.querySelector('video');
      if (index < 3) {
        Object.assign(video, { muted: true, loop: true, preload: 'auto', src: index < 2 ? video.dataset.src : '/brand/pace.mp4' });
        video.play().catch(() => {});
      }
      rows.append(copy);
      return copy;
    });
    stage.append(rows);
    const [video] = rows.querySelectorAll('video');
    for (let wait = 0; wait < 180 && video.readyState < 3 && !motion; wait += 1) await frames(1);
    await frames(24, at => {
      soften(rows, .7 + .3 * at, rushBlur() * Math.max(0, (.6 - at) / .6) ** 2);
      shift(1 - at);
      for (const copy of copies) copy.style.transform = 'translateX(' + 200.3 * (1 - at) + 'px)';
    });
    await frames(2, () => soften(rows, 1, 0));
    // Enlarging Play, with the blur along its edges and the fade at the top and bottom.
    const edges = wallEdges.cloneNode(true);
    edges.style.visibility = 'visible';
    stage.append(edges);
    for (const name of ['data-loop', 'data-zoomed']) rows.setAttribute(name, '');
    rows.style.setProperty('--wall-inset', '68px');
    await frames(16, at => {
      soften(rows, 1 + at, 0);
      edges.style.setProperty('--zoomed', at);
      rows.style.setProperty('--zoomed', at);
    });
    for (const one of rows.querySelectorAll('video')) {
      one.removeAttribute('src');
      one.load();
    }
  }
  stage.remove();
  warming = false;
  keepPace();
}
if (document.readyState === 'complete') warmUp();
else window.addEventListener('load', () => warmUp(), { once: true });

reduceMotion.addEventListener('change', () => {
  if (!reduceMotion.matches) return;
  const pending = motion;
  stopViewMotion();
  if (pending) showView(true);
});
