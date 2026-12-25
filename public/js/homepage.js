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


// The strip bends while it moves, the faster the more, and lies flat at rest. Scrolling
// forward brings its ends towards you; scrolling back curves them away.
const sliceCount = 12;
for (const slide of slides) {
  const image = slide.querySelector('img');
  image.decode().then(() => slide.style.removeProperty('--tiny'), () => {});
  slide.slices = Array.from({ length: sliceCount }, (_, index) => {
    const slice = document.createElement('span');
    slice.className = 'slice';
    slice.setAttribute('aria-hidden', 'true');
    slice.style.setProperty('--slice', index);
    const copy = image.cloneNode();
    copy.removeAttribute('fetchpriority');
    copy.decoding = 'async';
    slice.append(copy);
    slide.append(slice);
    return slice;
  });
}

let bend = 0;
let bendFrame = 0;
let bendTime = 0;
let bendFrom = 0;

function bendSlides() {
  const { width, viewport } = geometry;
  const piece = width / sliceCount;
  // How far towards or away from you the strip reaches at the screen edges.
  const depth = bend * viewport * .2;
  const depthAt = x => depth * Math.min(Math.abs(x) / (viewport / 2), 1.3) ** 2;
  for (const slide of slides) {
    if (bend && slide.previewing) copyPreview(slide);
    slide.toggleAttribute('data-bent', Boolean(bend));
    if (!bend || slide.style.visibility === 'hidden') continue;
    slide.slices.forEach((slice, index) => {
      // Each slice joins the curve at both its edges, so neighbours always meet.
      const left = slide.x - width / 2 + index * piece;
      const near = depthAt(left);
      const far = depthAt(left + piece);
      slice.style.transform = 'translateZ(' + (near + far) / 2 + 'px) rotateY(' + -Math.atan2(far - near, piece) +
        'rad) scaleX(' + Math.hypot(piece, far - near) / piece + ')';
    });
  }
}

function placeSlides() {
  const { width, viewport, step } = geometry;
  slides.forEach((slide, index) => {
    const x = relativePosition(index - position) * step + (slide.drift ?? 0);
    // Cards curving away draw in from further out, so keep a margin past the edges.
    const visible = Math.abs(x) - width / 2 < viewport * .65;
    const visibility = visible ? 'visible' : 'hidden';
    if (slide.style.visibility !== visibility) slide.style.visibility = visibility;
    slide.x = x;
    if (visible) slide.style.transform = 'translateX(calc(-50% + ' + x + 'px))';
  });
  bendSlides();
}

// Each card trails the scroll by a moment, the further from the middle the longer, so the
// gaps open while moving and close in turn when it stops. Returns true once all are home.
function driftSlides(pace, elapsed) {
  let home_ = true;
  slides.forEach((slide, index) => {
    const offset = relativePosition(index - position);
    const target = pace * geometry.width * .075 * offset;
    // A card that wraps round to the other end starts there rather than crossing over.
    const wrapped = Math.abs(offset - (slide.offset ?? offset)) > slideCount / 2;
    slide.offset = offset;
    slide.drift = wrapped ? target
      : (slide.drift ?? 0) + (target - (slide.drift ?? 0)) * (1 - Math.exp(-elapsed / (.06 + .09 * Math.abs(offset))));
    if (!pace && Math.abs(slide.drift) < .3) slide.drift = 0;
    if (slide.drift) home_ = false;
  });
  return home_;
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
    else settled = driftSlides(Math.abs(moved) < .0005 ? 0 : Math.min(Math.abs(moved) / elapsed / 2.5, 1), elapsed);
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
let previewsWanted = false;
const canHover = matchMedia('(any-hover: hover)');

function updatePreview() {
  // As good as at rest: the last of the glide and of the bend is too slight to wait for.
  const still = Math.abs(position - destination) < .03 && Math.abs(velocity) < .3 && Math.abs(bend) < .15
    && !wheel && !gesture?.dragging && !motion && !home.hidden && !document.hidden;
  // Looked up each time, as cards also move under a mouse that lies still.
  const wanted = mouse && still && !reduceMotion.matches
    ? document.elementFromPoint(mouse.x, mouse.y)?.closest('.slide') ?? undefined : undefined;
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
if (document.readyState === 'complete') setTimeout(wantPreviews);
else window.addEventListener('load', wantPreviews, { once: true });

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
  mouse = undefined;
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
  // The block on whichever view is showing. Layout positions are read, not on-screen boxes,
  // which move and shrink during the view change. On Work the card is centred on the screen; its
  // exact height gives the same places as --frame-top in the CSS, so nothing moves on loading.
  const card = home.hidden ? 0 : parseFloat(getComputedStyle(carouselWindow, '::before').height);
  const block = !home.hidden ? { element: home, inset: (home.offsetHeight - card) / 2, height: card }
    : !playView.hidden && wall.block ? { element: wall, ...wall.block }
    : !caseView.hidden && caseWall.block ? { element: caseWall, ...caseWall.block } : null;
  const brand = document.querySelector('.brand');
  const nav = document.querySelector('.site-nav');
  // With no such block, on Me, they sit in the same band Play leaves (--band).
  let top = nav.offsetHeight + 28;
  let below = top;
  if (block) {
    top = block.inset;
    for (let element = block.element; element; element = element.offsetParent) top += element.offsetTop;
    below = innerHeight - top - block.height;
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

function markActive(index) {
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

function tick(now) {
  // A critically damped spring keeps its velocity when an input changes direction.
  const dt = previousFrame ? Math.min((now - previousFrame) / 1000, .05) : 1 / 60;
  const frequency = wheel ? 18 : 10;
  const displacement = position - destination;
  const decay = Math.exp(-frequency * dt);
  const slope = velocity + frequency * displacement;
  position = destination + (displacement + slope * dt) * decay;
  velocity = (velocity - frequency * slope * dt) * decay;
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

function step(direction) {
  const nearest = Math.round(position);
  moveTo(clamp(Math.round(destination) + direction, nearest - 2, nearest + 2));
}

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
  if (!slide) return;
  if (event.detail && performance.now() < ignoreClickUntil) {
    event.preventDefault();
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
  if (index === wheel.start && Math.abs(distance) >= .18) {
    index += Math.sign(distance);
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

  wheel ??= { start: Math.round(position), target: position };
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
    if (video.error?.code === 4 && video.getAttribute('src') === video.dataset.small) {
      delete video.dataset.small;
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
const lightEnough = video => (video.clientWidth || innerWidth) * (lens.open && wall.contains(video) ? lensMost : 1) * devicePixelRatio <= video.dataset.smallWidth;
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
// After turning a phone or enlarging the window: the original, from the same moment.
let sharpenTimer;
window.addEventListener('resize', () => {
  clearTimeout(sharpenTimer);
  sharpenTimer = setTimeout(() => {
    for (const video of [...wallVideos, ...caseTiles.map(tile => tile.video)]) {
      if (!video?.dataset.small || video.getAttribute('src') !== video.dataset.small || !video.clientWidth || lightEnough(video)) continue;
      const { currentTime } = video;
      video.src = video.dataset.src;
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
  const wanted = Boolean(navigator.userAgentData) && !document.hidden && !reduceMotion.matches && (clipsInView.size + caseInView.size > 0 || Boolean(previewed) || rush?.far === playView || Boolean(rush?.playing) || warming);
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
    video.src = video.dataset.small && lightEnough(video) ? video.dataset.small : video.dataset.src;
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
const lensTime = 800;
const sheet = wall.querySelector('.wall-sheet');
const wallEdges = playView.querySelector('.wall-edges');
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
  wall.style.setProperty('--fade', lensShare());
  wallEdges.style.visibility = lens.clock ? 'visible' : '';
}

function runLens(now) {
  const elapsed = lens.time ? Math.min((now - lens.time) / 1000, .05) : 1 / 60;
  lens.time = now;
  // Clicked again part-way, it eases over to going the other way.
  const way = lens.open ? 1 : -1;
  lens.rate += clamp(way - lens.rate, -11 * elapsed, 11 * elapsed);
  lens.clock = clamp(lens.clock + elapsed * 1000 * lens.rate, 0, lens.open ? lens.rest : lensTime);
  if (lens.side !== lens.sideTo) {
    lens.side = glideTowards(lens.side, lens.sideTo, wallPan?.moved, elapsed);
    applyWall();
  }
  lens.y = glideTowards(lens.y, lens.yTo, wallPan?.moved, elapsed);
  drawLens();
  const landed = lens.clock === (lens.open ? lens.rest : 0);
  if (landed) sharpenClips();
  if (landed && lens.side === lens.sideTo && lens.y === lens.yTo) lens.frame = lens.time = 0;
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

function resetLens() {
  dropPinch();
  cancelAnimationFrame(lens.frame);
  Object.assign(lens, { open: false, clock: 0, rest: lensTime, frame: 0, time: 0, sideTo: lens.side });
  drawLens();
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

// Enlarged, a light copy has too few pixels. The original loads on top of it and shows once it runs
// in step, so nothing blinks. It goes when the clip leaves the screen or the wall is small again.
function sharpenClips() {
  for (const clip of videoClips) {
    const video = clip.querySelector('video');
    const wanted = clipsInView.has(video) && !reduceMotion.matches
      && (clip.sharp ? lens.clock > 0 : lens.open && !pinch && lens.clock === lens.rest && video.dataset.small && video.getAttribute('src') === video.dataset.small && !lightEnough(video));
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
  sharp.src = video.dataset.src;
  clip.append(sharp);
}

new ResizeObserver(layoutWall).observe(wall);
reduceMotion.addEventListener('change', () => { resetLens(); stopWall(); layoutWall(); playWallVideos(); });

// Stills load once the page is done, clips when they come near, and only those on screen play.
function loadStills() {
  for (const video of wallVideos) setPoster(video);
  for (const picture of wallPictures) if (!picture.hasAttribute('src')) picture.src = picture.dataset.src;
}
if (document.readyState === 'complete') loadStills();
else window.addEventListener('load', loadStills, { once: true });

const clipsInView = new Set();
function playWallVideos() {
  keepPace();
  for (const video of wallVideos) {
    if (clipsInView.has(video) && (!motion || rush?.far === playView) && !reduceMotion.matches) {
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
  if (!rush && (lens.open ? ['-', 'Escape'] : ['+', '=']).includes(event.key)) return toggleLens();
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
    if (pinch?.ids.includes(event.pointerId)) return endPinch(event.timeStamp);
    if (event.pointerId !== wallPan?.id) return;
    const pan = wallPan;
    wallPan = undefined;
    wall.removeAttribute('data-dragging');
    if (!pan.moved) {
      if (type === 'pointercancel' || rush || playView.hidden || !wall.contains(event.target)) return;
      const box = wall.getBoundingClientRect();
      toggleLens(event.clientX - box.left, event.clientY - box.top);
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
    const inView = rush?.playing ? rush.onFar && rush.playing.has(video) : caseInView.has(video) && !motion;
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
    layoutWall();
  } else resetLens();
  if (selected === caseView) {
    layoutCase();
    // A phone's limit on open videos goes to the project; Play's clips load again when it is shown.
    if (matchMedia('(pointer: coarse)').matches) releaseAllClips();
  }
  markLinks(selected);
  if (selected.id === 'home') {
    measure();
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

// Home and Play change into one another in one continuous move. The way back undoes it,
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
// Rates are multiples of the idle speed; negative is clockwise. The top speed is 6 turns a second:
// much faster and the colours would seem to stand still, or turn the wrong way.
const discTop = 12;
const discChange = 700;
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

// Home and Play change into one another in one sideways rush. The work on the first view
// gathers speed and grows until it is at its fastest and slightly blurred; there it cuts to the
// next view's, which carries on at the same speed, in the same direction and still growing, and
// glides to a stop. `near` is the view nearer home and `far` the other; `opening` goes from near to
// far, and the way back shrinks instead. Home to Play runs right to left, and back left to right.
// Opening a project is the same move turned upright (user asked): same timing, easing and blur,
// bottom to top, and top to bottom on the way back. Nothing goes past in between and nothing changes
// size (user asked): the one view leaves, and the project comes in right behind it.
// A card opened from the side of the strip glides to the middle first (user asked): `lead` of its
// `glide` passes before the strip starts to rise, and the rest while it is still slow.
const rushTiming = { near: 800, far: 900, lead: 250, glide: 500 };
// At the cut (user asked for more than the 8px it was).
const rushBlur = () => Math.min(16, innerWidth * .024);
const rushBox = view => view === home ? carouselWindow : view === playView ? wall : caseWall;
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
  if (far === playView) loadStills();

  const homeChrome = peekAt(home, () => { measure(); return readChrome(); });
  const [nearChrome, farChrome] = [near, far].map(view => view === home ? homeChrome : peekAt(view, () => {
    if (view === playView) layoutWall();
    else layoutCase();
    return readChrome();
  }));
  const resting = opening ? nearChrome : farChrome;
  const cardHeight = geometry.width * 9 / 16;
  const { block } = rushBox(far);
  // The strip grows to the next view's row height, or to all its rows' where that is within reach.
  const nearZoom = near !== home || upright ? 1 : Math.max(block.row, Math.min(block.height, cardHeight * 2)) / cardHeight;
  // The size of what follows the cut is chosen so it goes on growing at the rate the strip was.
  const growth = 2.5 * (nearZoom - 1) / nearZoom / rushTiming.near;
  const farZoom = upright ? 1 : Math.max(.7, 1 / (1 + growth * rushTiming.far / 3));
  // On-screen speed at the cut, the same on both sides of it: five screens a second.
  const speed = innerWidth * 5;
  // Upright, each view goes just far enough to be out of sight at the cut.
  const rise = upright && Math.min(innerHeight, peekAt(near, () => bottomOf(near)) * 1.1);

  const card = upright && opening && near === home ? slides.findIndex(slide => slide.dataset.project === caseShown) : -1;
  const toCard = card < 0 ? 0 : relativePosition(card - position);
  const glide = Math.abs(toCard) > .001 ? { from: position, by: toCard, time: 0 } : undefined;

  // The logo and buttons move with the work's scale on both sides of the cut (user asked). This is the
  // share of their way they cover on the near side: about half, or more where the strip grows so tall
  // that they would otherwise be too close to it.
  const stripEdge = nearChrome.top - cardHeight * (nearZoom - 1) / 2;
  const closest = stripEdge - siteNav.offsetHeight / 2 - 10;
  const travel = (nearChrome.top - farChrome.top) / 2;
  const chromeShare = upright || travel < 1 ? .55 : clamp((nearChrome.top / 2 - closest) / travel, .55, 1);

  rush = {
    side: 0, glide, chromeShare,
    near, far, heading, leaving, nearChrome, farChrome, nearZoom, farZoom,
    // Home's end of the move is a strip at rest; it may have been caught between two cards.
    stripSpot: opening ? position + (glide?.by ?? 0) : Math.round(position),
    wallSpot: wallAt,
    upright, caseSpot,
    // Sideways, rows run at .6 to 1 of the wall's own.
    nearSpeed: upright ? rise * 3000 / rushTiming.near : speed / (near === home ? geometry.step : .9) / nearZoom,
    farSpeed: upright ? innerHeight * 3.75 : speed / .9 / farZoom,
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
  updatePreview();
  // The clips on Play go on playing all through the move, both ways (user asked).
  playWallVideos();
  playCaseVideos();
  if (far === playView) {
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
  if (upright && leaving === near) keepSide(near);
  openEdges(leaving);
  centreChrome();
  drawRush();
  rush.frame = requestAnimationFrame(runRush);
}

// Rows reach a little past both edges of the screen, so the blur doesn't darken them there, and
// further where they are drawn smaller for a while.
const pastEdge = () => innerWidth * (1 / rush.farZoom - 1) / 2 + 2.5 * rush.blur;
function openEdges(view) {
  if (view === home) return;
  rushBox(view).setAttribute('data-rush', '');
  if (view === caseView) caseWall.scrollTop = 0;
  if (view === playView) wallMargin = pastEdge();
}

// How far down the screen a view's work reaches.
function bottomOf(view) {
  if (view !== home) return innerHeight;
  const { top, height } = carouselWindow.getBoundingClientRect();
  return top + (height + geometry.width * 9 / 16) / 2;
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
  } else {
    wallAt = wallTo = rush.wallSpot + distance;
    applyWall();
  }
}

function drawRush() {
  const { near, far, nearChrome, farChrome, caught, onFar, clock, chromeShare } = rush;
  // How far the logo and buttons have gone from their places on the near view to those on the far one.
  let settled;
  if (!onFar) {
    const at = clamp(clock / rushTiming.near, 0, 1);
    const grown = at ** 2.5;
    const zoom = mix(1, rush.nearZoom, grown);
    settled = chromeShare * grown;
    const distance = rush.nearSpeed * rushTiming.near / 1000 * at ** 3 / 3;
    if (!rush.handed && !rush.upright) runAlong(near, distance);
    dress(rushBox(near), zoom, Math.max(0, (at - .6) / .4), rush.upright ? distance * zoom : 0, rush.side);
  } else {
    const left = clamp(1 - (clock - rushTiming.near) / rushTiming.far, 0, 1);
    const zoom = mix(1, rush.farZoom, left ** 3);
    settled = 1 - (1 - chromeShare) * left ** 3;
    const distance = -rush.farSpeed * rushTiming.far / 1000 * left ** 4 / 4;
    if (!rush.handed && !rush.upright) runAlong(far, distance);
    dress(rushBox(far), zoom, Math.max(0, (left - .6) / .4), rush.upright ? (rush.caseSpot + distance) * zoom : 0);
    // A reel's sound goes with it.
    if (rush.playing) for (const video of rush.playing) video.volume = 1 - left;
  }
  // `settled` follows the scale exactly, so they start, move and stop with it, both ways.
  const caughtLeft = (1 - clamp((performance.now() - caught.at) / 250, 0, 1)) ** 3;
  header.style.translate = '0px ' + (mix(nearChrome.logo, farChrome.logo, settled) + caught.logo * caughtLeft) + 'px';
  siteNav.style.translate = '0px ' + (mix(nearChrome.nav, farChrome.nav, settled) + caught.nav * caughtLeft) + 'px';
  // Moving up or down, the work passes in a window between the logo and the buttons, never over
  // them. The window opens and closes with them.
  if (!rush.upright) return;
  const edge = side => Math.max(0, mix(nearChrome[side], farChrome[side], settled) - .5);
  // A project left part way down goes as it stands, without the rest of its page coming in above it.
  const sheet = onFar && rush.caseSpot ? rush.farSpeed * rushTiming.far / 4000 * clamp(1 - (clock - rushTiming.near) / rushTiming.far, 0, 1) ** 4 : 0;
  (onFar ? far : near).style.clipPath = 'inset(' + (edge('top') + sheet) + 'px 0 ' + edge('below') + 'px)';
}

function dress(element, zoom, soft, up = 0, side = 0) {
  const blur = rush.blur * soft ** 2;
  element.style.transform = (up || side ? 'translate(' + -side + 'px, ' + -up + 'px) ' : '') + 'scale(' + zoom + ')';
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
  openEdges(view);
  // The heading view is set by the address, but a move turned round passes back through here.
  showView(true, view);
  if (view === home) jumpTo(Math.round(rush.stripSpot));
  if (rush.upright && view === rush.near) keepSide(view);
  if (view !== home || rush.upright) return;
  // Already moving at full speed, so already bent.
  bend = -1;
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
  const { near, far, stripSpot, wallSpot, caseSpot, frame, handed, onFar, playing } = this;
  cancelAnimationFrame(frame);
  rush = undefined;
  for (const video of playing ?? []) video.volume = 1;
  for (const view of [near, far]) {
    const box = rushBox(view);
    box.style.transform = '';
    box.style.filter = '';
    box.removeAttribute('data-rush');
    view.style.clipPath = '';
  }
  wallMargin = 0;
  // Both views come to rest where they were left, unless someone has moved them on.
  const moved = handed && (onFar ? far : near);
  if (near === home && moved !== home) {
    position = destination = bendFrom = wrap(Math.round(stripSpot));
    velocity = 0;
    render();
    markActive(destination);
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
  const moves = changes && !reduceMotion.matches;
  // From nearest home to furthest. Me has no work to move.
  const order = [home, playView, caseView];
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
  flashStroke(event.target.closest('.nav-pill')?.querySelector('.nav-stroke'));
});

// The first time an effect is drawn, the browser has to build the graphics programs for it, and the
// page stands still meanwhile: the first move to Play lost most of its frames to that. So everything
// the move draws (the click's stroke and glow, the logo's glow, the bent strip and the wall, growing
// and blurred) is drawn once ahead of time, on copies too faint to see, right after the page has loaded.
const warmClip = '/play/web1.mp4';
async function warmUp() {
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
  // Stands aside while a preview fades or the strip moves, and gives way at once when a move starts.
  const busy = () => animation || bendFrame || gesture || wallFrame || lens.frame || wallPan || pinch
    || (previewed?.preview?.readyState > 2 && !previewed.hasAttribute('data-preview')) || slides.some(slide => slide.preview?.getAnimations().length);
  const frames = async (count, draw) => {
    for (let index = 0; index < count && !motion; index += 1) {
      while (busy() && !motion) await new Promise(requestAnimationFrame);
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
    going = await frames(20, at => {
      soften(box, 1 + at, rushBlur() * Math.max(0, (at - .4) / .6) ** 2);
      shift(at);
    });
    strip.remove();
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
    const edges = wallEdges.cloneNode();
    edges.style.visibility = 'visible';
    stage.append(edges);
    for (const name of ['data-loop', 'data-zoomed']) rows.setAttribute(name, '');
    rows.style.setProperty('--wall-inset', '68px');
    await frames(16, at => {
      soften(rows, 1 + at, 0);
      edges.style.setProperty('--zoomed', at);
      rows.style.setProperty('--fade', at);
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
