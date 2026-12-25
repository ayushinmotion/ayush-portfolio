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
  slide.slices = Array.from({ length: sliceCount }, (_, index) => {
    const slice = document.createElement('span');
    slice.className = 'slice';
    slice.setAttribute('aria-hidden', 'true');
    slice.style.setProperty('--slice', index);
    const copy = image.cloneNode();
    copy.removeAttribute('fetchpriority');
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
}

function render() {
  if (!geometry) return;

  placeSlides();
  if (position !== bendFrom && !reduceMotion.matches) bendFrame ||= requestAnimationFrame(followSpeed);
}

// The logo and buttons sit midway between the cards or tiles and the screen edge.
const pageStyle = document.documentElement.style;
let menuRoom = 0;
// How far the work on the view that is showing starts from the top and the bottom of the screen.
const workEdges = { top: 0, below: 0 };
function centreChrome() {
  const grid = document.querySelector('.project-grid');
  // The block on whichever view is showing. Layout positions are read, not on-screen boxes,
  // which move and shrink during the view change. The carousel window is the card plus 1px
  // above and below.
  const block = !home.hidden ? { element: carouselWindow, inset: 1, height: carouselWindow.offsetHeight - 2 }
    : !grid.closest('[hidden]') && grid.block ? { element: grid, ...grid.block }
    : !playView.hidden && wall.block ? { element: wall, ...wall.block }
    : !caseView.hidden && caseWall.block ? { element: caseWall, ...caseWall.block } : null;
  const brand = document.querySelector('.brand');
  const nav = document.querySelector('.site-nav');
  // With no such block, on Me, they sit in the same bands the grid and Play leave (--band).
  let top = nav.offsetHeight + 28;
  let below = top;
  if (block) {
    top = block.inset;
    for (let element = block.element; element; element = element.offsetParent) top += element.offsetTop;
    // The open category menu has its own room, above the buttons.
    below = innerHeight - top - block.height - (block.element === grid ? menuRoom : 0);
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
  // The same gap as the rows on the grid and Play.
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

carousel.setAttribute('data-ready', '');
markActive(0);
new ResizeObserver(measure).observe(carouselWindow);

const views = [...document.querySelectorAll('.view')];
const viewLinks = [...document.querySelectorAll('[data-view-link]')];
const projectsView = document.querySelector('#projects');
const originalTiles = [...document.querySelectorAll('.project-grid .slide')];
// A set of copies, so the rows stay long enough to wrap on wide screens.
const copyTiles = originalTiles.map(tile => {
  const copy = tile.cloneNode(true);
  copy.tabIndex = -1;
  copy.setAttribute('aria-hidden', 'true');
  tile.parentElement.append(copy);
  copy.original = tile;
  return copy;
});
const projectTiles = [...originalTiles, ...copyTiles];
// Copies only show in the endless view of all projects.
for (const copy of copyTiles) {
  copy.filteredOut = reduceMotion.matches;
  copy.toggleAttribute('data-out', copy.filteredOut);
}
let visibleView;

const grid = projectsView.querySelector('.project-grid');
const tileVideos = [...grid.querySelectorAll('video')];
let scrollTarget = 0;
let scrollFrame = 0;
let pan;
let ignoreTileClickUntil = 0;

// Rows of one height running sideways. Every thumbnail is 16:9 (user asked), added to whichever
// row is currently shortest.
// Left-to-right order of the tiles. Returning tiles move to the end while filtering.
let tileOrder = [...projectTiles];

// How many rows fit, how tall they are, and the widest a tile may be. Shared with the Play wall.
function rowSizes(area, gap) {
  const narrow = area.clientWidth <= 520;
  const rows = area.clientHeight + (area === grid ? menuRoom : 0) < 360 ? 1 : narrow ? 3 : 2;
  const widest = area.clientWidth - gap * 2 - 24;
  const height = (area.clientHeight - gap * (rows - 1)) / rows;
  // Never so tall that a 16:9 thumbnail would have to be trimmed.
  return { rows, widest, height: Math.min(height, widest * 9 / 16) };
}

// Every project's row, place and width with nothing filtered out.
function fullRows(rows, widest, height, gap) {
  const places = new Map();
  const full = Array(rows).fill(0);
  for (const tile of originalTiles) {
    // Very wide media is trimmed so a tile never outgrows the screen.
    const width = Math.min(height * tile.dataset.ratio, widest);
    const row = full.indexOf(Math.min(...full));
    places.set(tile, { row, width, left: gap + full[row] });
    full[row] += width + gap;
  }
  return { places, full };
}

function layoutGrid() {
  if (projectsView.hidden) return;
  const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--gutter'));
  const { rows, widest, height } = rowSizes(grid, gap);

  // Every tile keeps its own row whatever is filtered out, so tiles never cross between rows.
  const { places, full } = fullRows(rows, widest, height, gap);
  for (const [tile, { left, width }] of places) {
    // Which side of the screen it sits on when everything is showing.
    tile.homeLeft = left + width / 2 < grid.clientWidth / 2;
  }
  for (const copy of copyTiles) {
    places.set(copy, places.get(copy.original));
    copy.homeLeft = false;
  }

  // The block with every project showing. Filtering doesn't move the logo or buttons.
  const filled = full.filter(Boolean).length;
  const blockHeight = height * filled + gap * (filled - 1);
  grid.block = { inset: (grid.clientHeight - blockHeight) / 2, height: blockHeight, row: height };
  centreChrome();

  // Empty rows close up, so what is left stays centred.
  const shown = tileOrder.filter(tile => !tile.filteredOut);
  const used = [...new Set(shown.map(tile => places.get(tile).row))].sort((a, b) => a - b);
  const top = (grid.clientHeight - height * used.length - gap * (used.length - 1)) / 2;
  const ends = Array(rows).fill(gap);
  for (const tile of shown) {
    const { row, width } = places.get(tile);
    Object.assign(tile.style, {
      width: width + 'px',
      height: height + 'px',
      top: top + used.indexOf(row) * (height + gap) + 'px',
      // `translate`, not `transform`, so a shrinking tile stays on its own spot.
      translate: ends[row] + 'px'
    });
    tile.row = used.indexOf(row);
    tile.span = width + gap;
    ends[row] += width + gap;
  }
  for (const tile of shown) tile.period = ends[places.get(tile).row] - gap;
  // Endless only when every row is long enough to wrap out of sight.
  loopFits = shown.every(tile => tile.period >= grid.clientWidth + tile.span);
  applyLoop();
}

// The endless view. Rows glide at different speeds and ease to a stop.
const rowSpeeds = [.8, 1, .6];
let loopFits = false;
let loopAt = 0;
// Extra room either side of the screen before a row wraps, for when the grid is drawn smaller.
let loopMargin = 0;
let loopTo = 0;
let loopFrame = 0;
let loopTime = 0;
let filtering = false;

function isLooping() {
  return loopFits && !reduceMotion.matches && !searchInput.value.trim() && !filtering;
}

// `transform` carries the scroll, on top of each tile's place in `translate`.
function applyLoop() {
  const looping = isLooping();
  // Writing these on every frame would make the browser lay the page out again each time.
  if (looping !== grid.hasAttribute('data-loop')) {
    grid.toggleAttribute('data-loop', looping);
    if (looping) grid.scrollLeft = 0;
  }
  for (const tile of projectTiles) {
    let shift = 0;
    if (looping && !tile.filteredOut) {
      const base = parseFloat(tile.style.translate) || 0;
      const lead = tile.span + loopMargin;
      const moved = base - loopAt * rowSpeeds[tile.row % rowSpeeds.length] + lead;
      shift = ((moved % tile.period) + tile.period) % tile.period - lead - base;
    }
    tile.shift = shift;
    tile.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
  }
}

// Follows a finger closely, and settles slowly once let go. Shared with the Play wall.
function glideTowards(at, to, held, elapsed) {
  const next = at + (to - at) * (1 - Math.exp(-elapsed / (held ? .06 : .25)));
  return Math.abs(to - next) < .3 ? to : next;
}

function runLoop(now) {
  const elapsed = loopTime ? Math.min((now - loopTime) / 1000, .05) : 1 / 60;
  loopTime = now;
  loopAt = glideTowards(loopAt, loopTo, pan?.moved, elapsed);
  applyLoop();
  if (loopAt === loopTo || projectsView.hidden) {
    loopFrame = 0;
    loopTime = 0;
  } else {
    loopFrame = requestAnimationFrame(runLoop);
  }
}

function moveLoop(to) {
  loopTo = to;
  loopFrame ||= requestAnimationFrame(runLoop);
}

function stopLoop() {
  cancelAnimationFrame(loopFrame);
  loopFrame = 0;
  loopTime = 0;
  loopTo = loopAt;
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
const lightEnough = video => (video.clientWidth || innerWidth) * devicePixelRatio <= video.dataset.smallWidth;
function setPoster(video) {
  if (video.dataset.poster) video.poster ||= video.dataset.poster;
}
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
function keepPace() {
  const wanted = Boolean(navigator.userAgentData) && !document.hidden && !reduceMotion.matches && clipsInView.size + caseInView.size > 0;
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

function loadTileVideos() {
  for (const video of tileVideos) {
    if (video.hasAttribute('src')) continue;
    video.muted = true;
    video.preload = 'metadata';
    video.src = video.dataset.src;
  }
}
if (document.readyState === 'complete') loadTileVideos();
else window.addEventListener('load', loadTileVideos, { once: true });

// Only the videos on screen play. They hold still while the view is changing: a playing video can
// halve the browser's frame rate, which shows in a move that big.
const videosInView = new Set();
function playTileVideos() {
  for (const video of tileVideos) {
    // A tile shrunk away by the search still counts as in view to the browser.
    const shown = videosInView.has(video) && !video.closest('.slide').filteredOut;
    if (shown && !motion && !reduceMotion.matches) video.play().catch(() => {});
    else video.pause();
  }
}
const videoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) videosInView.add(entry.target);
    else videosInView.delete(entry.target);
  }
  playTileVideos();
}, { threshold: .1 });
for (const video of tileVideos) {
  videoObserver.observe(video);
  reviveVideo(video, playTileVideos);
}
reduceMotion.addEventListener('change', playTileVideos);
new ResizeObserver(() => {
  layoutGrid();
  // Laying out puts the tiles where they rest; a view change under way has them elsewhere.
  if (rush) drawRush();
}).observe(grid);

function stopScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}

function glide() {
  const distance = scrollTarget - grid.scrollLeft;
  if (Math.abs(distance) < 1) {
    grid.scrollLeft = scrollTarget;
    scrollFrame = 0;
    return;
  }
  grid.scrollLeft += Math.sign(distance) * Math.max(1, Math.abs(distance) * .18);
  scrollFrame = requestAnimationFrame(glide);
}

function scrollGridBy(delta) {
  const from = scrollFrame ? scrollTarget : grid.scrollLeft;
  scrollTarget = clamp(from + delta, 0, grid.scrollWidth - grid.clientWidth);
  if (reduceMotion.matches) grid.scrollLeft = scrollTarget;
  else scrollFrame ||= requestAnimationFrame(glide);
}

// A normal mouse wheel moves the grid sideways. Trackpads already scroll it natively.
window.addEventListener('wheel', event => {
  if (projectsView.hidden || event.ctrlKey) return;
  if (!takeOverRush()) {
    event.preventDefault();
    return;
  }
  if (isLooping()) {
    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    moveLoop(loopTo + delta * (event.deltaMode === 1 ? 40 : 1) * 1.6);
    return;
  }
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
    stopScroll();
    return;
  }
  event.preventDefault();
  scrollGridBy(event.deltaY * (event.deltaMode === 1 ? 40 : 1));
}, { passive: false });

window.addEventListener('keydown', event => {
  if (projectsView.hidden || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  if (!takeOverRush()) return;
  const distance = (event.key === 'ArrowLeft' ? -.6 : .6) * grid.clientWidth;
  if (isLooping()) moveLoop(loopTo + distance);
  else scrollGridBy(distance);
});

// Drag. The endless view handles touch as well as the mouse; otherwise touch scrolls natively.
grid.addEventListener('pointerdown', event => {
  if (!takeOverRush()) return;
  stopScroll();
  const looping = isLooping();
  if (looping) stopLoop();
  if (event.button !== 0 || (!looping && event.pointerType !== 'mouse')) return;
  pan = { id: event.pointerId, x: event.clientX, left: grid.scrollLeft, from: loopAt, looping, moved: false, lastX: event.clientX, lastTime: event.timeStamp, speed: 0 };
});
grid.addEventListener('pointermove', event => {
  if (event.pointerId !== pan?.id) return;
  const distance = event.clientX - pan.x;
  if (!pan.moved) {
    if (Math.abs(distance) < 7) return;
    pan.moved = true;
    grid.setPointerCapture(event.pointerId);
    grid.setAttribute('data-dragging', '');
  }
  if (!pan.looping) {
    grid.scrollLeft = pan.left - distance;
    return;
  }
  const elapsed = Math.max(1, event.timeStamp - pan.lastTime);
  pan.speed = pan.speed * .5 + (pan.lastX - event.clientX) / elapsed * .5;
  pan.lastX = event.clientX;
  pan.lastTime = event.timeStamp;
  moveLoop(pan.from - distance);
});
for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, event => {
    if (event.pointerId !== pan?.id) return;
    if (pan.moved) ignoreTileClickUntil = performance.now() + 125;
    if (pan.moved && pan.looping && event.timeStamp - pan.lastTime < 90) {
      moveLoop(loopTo + clamp(pan.speed, -4, 4) * 350);
    }
    grid.removeAttribute('data-dragging');
    pan = undefined;
  });
}
// A tile reached by keyboard is brought on screen.
grid.addEventListener('focusin', event => {
  const tile = event.target.closest('.slide');
  if (!tile || !isLooping() || !tile.matches(':focus-visible')) return;
  grid.scrollLeft = 0;
  const x = (parseFloat(tile.style.translate) || 0) + tile.shift;
  if (x >= 0 && x + tile.offsetWidth <= grid.clientWidth) return;
  moveLoop(loopTo + (x - (grid.clientWidth - tile.offsetWidth) / 2) / rowSpeeds[tile.row % rowSpeeds.length]);
});
grid.addEventListener('click', event => {
  if (event.detail && performance.now() < ignoreTileClickUntil) event.preventDefault();
});

// On the grid, the Show all projects pill becomes a search bar.
const siteNav = document.querySelector('.site-nav');
const finderLink = siteNav.querySelector('.finder-link');
const finderSearch = siteNav.querySelector('.finder-search');
const searchInput = finderSearch.querySelector('input');
const finderMenu = siteNav.querySelector('.finder-menu');
const categoryButtons = [...finderMenu.querySelectorAll('button')];
const noResults = projectsView.querySelector('.no-results');
let filterTimer;
let rowMoves = [];

// Tiles changing rows while filtering. `top` is set once and the move itself is a transform, so
// the page isn't laid out again on every frame.
function stopRowMoves() {
  for (const move of rowMoves) move.cancel();
  rowMoves = [];
}

const textRuler = document.createElement('canvas').getContext('2d');

// A chosen category sizes the pill to its name; anything else uses the usual search width.
function fitSearch(query) {
  const chosen = categoryButtons.find(button => query && button.dataset.category.toLowerCase() === query);
  if (!chosen) {
    siteNav.style.removeProperty('--finder-width');
    return;
  }
  textRuler.font = getComputedStyle(searchInput).font;
  // Room around the name for the icon, spacing, clear button and border.
  siteNav.style.setProperty('--finder-width', Math.ceil(textRuler.measureText(chosen.dataset.category).width) + 95 + 'px');
}

function filterProjects() {
  const query = searchInput.value.trim().toLowerCase();
  fitSearch(query);
  let changed = false;
  let found = 0;
  const entering = [];
  for (const tile of projectTiles) {
    const out = tile.original ? Boolean(query) || reduceMotion.matches : !tile.dataset.search.includes(query);
    if (tile.filteredOut && !out) entering.push(tile);
    changed ||= Boolean(tile.filteredOut) !== out;
    tile.filteredOut = out;
    if (!out && !tile.original) found += 1;
  }
  for (const button of categoryButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.category.toLowerCase() === query));
  }
  noResults.textContent = found ? '' : 'No projects match that search.';
  // Leaving while a search is still being cleared changes no tile, but still ends it.
  if (!changed && !(filtering && projectsView.hidden)) return;

  playTileVideos();
  stopScroll();
  clearTimeout(filterTimer);
  // Leaving the grid resets everything without animating.
  stopLoop();
  if (projectsView.hidden) {
    filtering = false;
    loopAt = loopTo = 0;
    tileOrder = [...projectTiles];
    grid.removeAttribute('data-filtering');
    for (const tile of projectTiles) tile.toggleAttribute('data-out', tile.filteredOut);
    return;
  }

  // Turn the endless scroll into plain positions, and keep the on-screen order, so
  // tiles that stay never have to pass each other.
  for (const tile of projectTiles) {
    if (tile.shift) tile.style.translate = (parseFloat(tile.style.translate) || 0) + tile.shift + 'px';
    tile.style.transform = '';
    tile.shift = 0;
  }
  loopAt = loopTo = 0;
  tileOrder = [...tileOrder].sort((a, b) => (parseFloat(a.style.translate) || 0) - (parseFloat(b.style.translate) || 0));

  filtering = true;
  // Nothing may overlap on the way: excluded tiles shrink first, then rows move up or
  // down, then tiles slide sideways. Returning ones join their row at the start or end,
  // whichever side of the screen they belong to, so they never cross the others.
  tileOrder = [
    ...entering.filter(tile => tile.homeLeft),
    ...tileOrder.filter(tile => !entering.includes(tile)),
    ...entering.filter(tile => !tile.homeLeft)
  ];
  const read = () => projectTiles.map(tile => {
    const { translate, top, transform } = getComputedStyle(tile);
    // Includes a row change still under way.
    return { x: parseFloat(translate) || 0, y: (parseFloat(top) || 0) + (transform === 'none' ? 0 : new DOMMatrix(transform).m42) };
  });
  const place = (tile, { x, y }) => {
    tile.style.translate = x + 'px';
    tile.style.top = y + 'px';
  };
  const from = read();
  stopRowMoves();
  projectTiles.forEach((tile, index) => {
    tile.style.transition = 'none';
    place(tile, from[index]);
  });
  for (const tile of entering) tile.removeAttribute('data-out');
  layoutGrid();
  const to = read();

  const kept = projectTiles.map((tile, index) => index)
    .filter(index => !projectTiles[index].filteredOut && !entering.includes(projectTiles[index]));
  // A returning tile comes from the edge on its side. In a row with nothing staying,
  // that is simply the half of the screen where it lands.
  const sides = new Map(entering.map(tile => {
    const index = projectTiles.indexOf(tile);
    const rowStays = kept.some(other => Math.abs(to[other].y - to[index].y) < 1);
    const lands = to[index].x + tile.offsetWidth / 2 < grid.clientWidth / 2;
    return [tile, (rowStays ? tile.homeLeft : lands) ? -1 : 1];
  }));
  // Each side's tiles start together, past the screen edge and past every tile that stays.
  const margin = grid.clientWidth * .05;
  const stayLeft = Math.min(grid.scrollLeft, ...kept.map(index => from[index].x));
  const stayRight = Math.max(grid.scrollLeft + grid.clientWidth,
    ...kept.map(index => from[index].x + projectTiles[index].offsetWidth));
  const offsets = { '-1': 0, 1: 0 };
  for (const [tile, side] of sides) {
    const { x } = to[projectTiles.indexOf(tile)];
    const needed = side < 0 ? x + tile.offsetWidth - stayLeft : stayRight - x;
    offsets[side] = Math.max(offsets[side], needed + margin);
  }
  projectTiles.forEach((tile, index) => {
    const side = sides.get(tile);
    if (side) place(tile, { x: to[index].x + side * offsets[side], y: to[index].y });
    else place(tile, from[index]);
  });
  const rowsMove = kept.some(index => Math.abs(to[index].y - from[index].y) > 1);
  grid.style.setProperty('--slide-delay', rowsMove ? '.4s' : '.2s');
  void grid.offsetWidth;

  grid.setAttribute('data-filtering', '');
  projectTiles.forEach((tile, index) => {
    tile.style.transition = '';
    tile.toggleAttribute('data-out', tile.filteredOut);
    if (tile.filteredOut) return;
    place(tile, to[index]);
    const rise = from[index].y - to[index].y;
    if (sides.has(tile) || Math.abs(rise) < .5 || reduceMotion.matches) return;
    rowMoves.push(tile.animate([{ transform: 'translateY(' + rise + 'px)' }, { transform: 'translateY(0px)' }],
      { delay: 200, duration: 200, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'backwards' }));
  });
  if (grid.scrollLeft) grid.scrollTo({ left: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  filterTimer = setTimeout(endFilter, 800);
}

function endFilter() {
  grid.removeAttribute('data-filtering');
  // Park the invisible tiles so they can't stretch the scroll area.
  for (const tile of projectTiles) {
    if (tile.filteredOut) tile.style.translate = '0px';
  }
  filtering = false;
  applyLoop();
  makeRoom();
}

// Leaving part-way through a search: the tiles hold where they are, and leave from there.
function holdFilter() {
  if (!filtering) return [];
  clearTimeout(filterTimer);
  const held = projectTiles.filter(tile => !tile.filteredOut).map(tile => {
    const { translate, top, transform } = getComputedStyle(tile);
    return { tile, translate, top: (parseFloat(top) || 0) + (transform === 'none' ? 0 : new DOMMatrix(transform).m42) + 'px' };
  });
  stopRowMoves();
  for (const { tile, translate, top } of held) Object.assign(tile.style, { transition: 'none', translate, top });
  return held;
}

// With reduced motion the grid scrolls normally, without the copies.
reduceMotion.addEventListener('change', () => {
  filterProjects();
  layoutGrid();
});

function hideSearchBar(hide = true) {
  siteNav.classList.toggle('searching', !hide);
  finderSearch.inert = hide;
  finderLink.tabIndex = hide ? 0 : -1;
  finderLink.toggleAttribute('aria-hidden', !hide);
  if (hide) setMenu(false);
}

function showSearch(on) {
  hideSearchBar(!on);
  if (on) return;
  searchInput.value = '';
  searchInput.blur();
  filterProjects();
}

// The categories sit above the search bar. The thumbnails draw in to make room, so nothing is covered.
let resizing = [];
function setMenu(open) {
  if (open && finderMenu.hidden) {
    finderMenu.hidden = false;
    makeRoom();
  } else if (!open && !finderMenu.hidden) {
    finderMenu.hidden = true;
    makeRoom();
  }
}

function makeRoom() {
  // A search or view change in progress finishes first; it calls this again when done.
  if ((filtering && !projectsView.hidden) || motion) return;
  const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--gutter'));
  const room = finderMenu.hidden ? 0 : finderMenu.offsetHeight + gap;
  if (room === menuRoom) return;
  const shown = projectTiles.filter(tile => !tile.filteredOut);
  const before = shown.map(tile => tile.getBoundingClientRect());
  stopResizing();
  const was = parseFloat(shown[0]?.style.height);
  menuRoom = room;
  projectsView.style.setProperty('--menu-room', room + 'px');
  if (projectsView.hidden) return;
  layoutGrid();
  if (was && isLooping()) {
    // Keep the same projects in view.
    const change = parseFloat(shown[0].style.height) / was;
    loopAt *= change;
    loopTo *= change;
    applyLoop();
  }
  if (reduceMotion.matches) return;
  const after = shown.map(tile => tile.getBoundingClientRect());
  shown.forEach((tile, index) => {
    const from = before[index];
    const to = after[index];
    const moved = from.left + from.width / 2 - to.left - to.width / 2;
    if (!from.width || Math.abs(moved) > innerWidth / 2) return;
    const across = from.width / to.width;
    // Scaling also scales the scroll offset in `transform`, so allow for it.
    settleTile(tile, [
      { translate: moved + (tile.shift || 0) * (1 - across) + 'px ' + (from.top + from.height / 2 - to.top - to.height / 2) + 'px', scale: across + ' ' + from.height / to.height },
      { translate: '0px 0px', scale: '1 1' }
    ]);
  });
}

// The categories wrap onto more rows when the window narrows or a phone turns.
new ResizeObserver(makeRoom).observe(finderMenu);

// Added on top of wherever the thumbnail is, so it can carry on through a view change.
function settleTile(tile, frames) {
  const move = tile.animate(frames, { duration: 250, easing: 'cubic-bezier(.23, 1, .32, 1)', composite: 'add' });
  resizing.push(move);
}

function stopResizing() {
  for (const move of resizing) move.cancel();
  resizing = [];
}

const openMenu = () => setMenu(true);
searchInput.addEventListener('focus', openMenu);
searchInput.addEventListener('click', openMenu);
searchInput.addEventListener('input', () => { openMenu(); filterProjects(); });
finderSearch.addEventListener('submit', event => {
  event.preventDefault();
  setMenu(false);
  searchInput.blur();
});
// Keep focus in the field while a category is pressed.
finderMenu.addEventListener('mousedown', event => event.preventDefault());
finderMenu.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  searchInput.value = button.dataset.category;
  filterProjects();
  setMenu(false);
  searchInput.blur();
});
siteNav.addEventListener('focusout', event => {
  if (!siteNav.contains(event.relatedTarget)) setMenu(false);
});
siteNav.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  setMenu(false);
  searchInput.blur();
});

// Phone keyboards cover the bottom of the page without resizing it, so move the bar above them.
const visible = window.visualViewport;
function liftAboveKeyboard() {
  const covered = document.activeElement === searchInput ? innerHeight - visible.height - visible.offsetTop : 0;
  siteNav.style.setProperty('--keyboard', Math.max(0, covered) + 'px');
}
if (visible) {
  visible.addEventListener('resize', liftAboveKeyboard);
  visible.addEventListener('scroll', liftAboveKeyboard);
  searchInput.addEventListener('blur', () => siteNav.style.removeProperty('--keyboard'));
}


// The Play wall: laid out and scrolled like the project grid, with its row sizes, speeds
// and easing. There are enough clips for the rows to wrap without copies.
const playView = document.querySelector('#play');
const wall = playView.querySelector('.wall');
const clips = [...wall.querySelectorAll('.clip')];
const wallVideos = clips.map(clip => clip.querySelector('video'));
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
  // Endless only when every row is long enough to wrap out of sight.
  wallFits = clips.every(clip => clip.period >= wall.clientWidth + clip.span);
  applyWall();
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
      const moved = clip.base - wallAt * rowSpeeds[clip.row % rowSpeeds.length] + lead;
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

new ResizeObserver(layoutWall).observe(wall);
reduceMotion.addEventListener('change', () => { stopWall(); layoutWall(); playWallVideos(); });

// Stills load once the page is done, clips when they come near, and only those on screen play.
function loadStills() {
  for (const video of wallVideos) video.poster ||= video.dataset.poster;
}
if (document.readyState === 'complete') loadStills();
else window.addEventListener('load', loadStills, { once: true });

const clipsInView = new Set();
function playWallVideos() {
  keepPace();
  for (const video of wallVideos) {
    if (clipsInView.has(video) && !motion && !reduceMotion.matches) {
      // One still waiting for its turn to load plays when that comes.
      if (video.hasAttribute('src')) video.play().catch(() => {});
      else queueVideo(video);
    } else video.pause();
  }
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
  playWallVideos();
}, { root: wall, threshold: .1 });
for (const clip of clips) {
  clipLoader.observe(clip);
  clipWatcher.observe(clip);
  reviveVideo(clip.querySelector('video'), playWallVideos);
}

// Sideways, whichever way the wheel turns. With reduced motion the wall is an ordinary
// scrolling area, without the glide.
function shiftWall(distance) {
  if (!takeOverRush()) return;
  if (wallLoops()) moveWall(wallTo + distance);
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
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  shiftWall(direction * .6 * wall.clientWidth);
});

wall.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || !wallLoops() || !takeOverRush()) return;
  stopWall();
  wallPan = { id: event.pointerId, x: event.clientX, from: wallAt, moved: false, lastX: event.clientX, lastTime: event.timeStamp, speed: 0 };
});
wall.addEventListener('pointermove', event => {
  if (event.pointerId !== wallPan?.id) return;
  const distance = event.clientX - wallPan.x;
  if (!wallPan.moved) {
    if (Math.abs(distance) < 7) return;
    wallPan.moved = true;
    wall.setPointerCapture(event.pointerId);
    wall.setAttribute('data-dragging', '');
  }
  const elapsed = Math.max(1, event.timeStamp - wallPan.lastTime);
  wallPan.speed = wallPan.speed * .5 + (wallPan.lastX - event.clientX) / elapsed * .5;
  wallPan.lastX = event.clientX;
  wallPan.lastTime = event.timeStamp;
  moveWall(wallPan.from - distance);
});
for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, event => {
    if (event.pointerId !== wallPan?.id) return;
    if (wallPan.moved) {
      if (event.timeStamp - wallPan.lastTime < 90) moveWall(wallTo + clamp(wallPan.speed, -4, 4) * 350);
    }
    wall.removeAttribute('data-dragging');
    wallPan = undefined;
  });
}

// A project: its text and media in its own order, on a page that scrolls down (user asked). The page
// lays itself out in CSS and scrolls natively.
const caseView = document.querySelector('#project');
const caseWall = caseView.querySelector('.case-wall');
const caseTrack = caseWall.querySelector('.case-track');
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
    // A reel does what its own button last said.
    if (caseInView.has(video) && !motion && (tile.wanted ?? !reduceMotion.matches)) {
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
      // A reel that has gone off screen comes back silent.
      target.video.muted = true;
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
// Phones can stop videos while the page is in the background, and not start them again.
function resumeVideos() {
  keepPace();
  if (document.hidden) return;
  playTileVideos();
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
  showSearch(selected === projectsView);
  if (selected === projectsView) {
    stopScroll();
    layoutGrid();
  }
  if (selected === playView) {
    loadStills();
    layoutWall();
  }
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

// Home, the grid and Play change into one another in one continuous move each. The way back undoes
// it, and either can be turned round part-way from wherever it has got to.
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
    playTileVideos();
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
  showSearch(view === projectsView);
  centreChrome();
  void siteNav.offsetWidth;
  for (const element of chrome) element.style.transition = '';
  // Turned back before a search had finished moving things.
  if (filtering) {
    layoutGrid();
    endFilter();
  }
  // Give back the category menu's room, if it was left waiting. The logo and buttons glide with it.
  makeRoom();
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

// Home, the grid and Play change into one another in one sideways rush. The work on the first view
// gathers speed and grows until it is at its fastest and slightly blurred; there it cuts to the
// next view's, which carries on at the same speed, in the same direction and still growing, and
// glides to a stop. `near` is the view nearer home and `far` the other; `opening` goes from near to
// far, and the way back shrinks instead. Between the grid and Play nothing changes size: the rows
// are the same height on both, and only travel sideways (user asked).
// Home to Play and the grid to Play run right to left, and back left to right. Home to the grid
// runs left to right both ways (user asked).
// Opening a project is the same move turned upright (user asked): same timing, easing and blur,
// bottom to top, and top to bottom on the way back. Nothing goes past in between and nothing changes
// size (user asked): the one view leaves, and the project comes in right behind it.
// A card opened from the side of the strip glides to the middle first (user asked): `lead` of its
// `glide` passes before the strip starts to rise, and the rest while it is still slow.
const rushTiming = { near: 800, far: 900, lead: 250, glide: 500 };
const rushBox = view => view === home ? carouselWindow : view === projectsView ? grid : view === playView ? wall : caseWall;
let rush;

function startRush(opening, near, far) {
  stopAnimation();
  clearWheel();
  stopWall();
  stopLoop();
  stopScroll();
  const upright = far === caseView;
  // Read before the peeks, which hide the views and so lose their place.
  const caseSpot = opening ? 0 : caseWall.scrollTop;
  const seen = readChrome();
  for (const element of chrome) element.style.transition = 'none';
  const heading = opening ? far : near;
  const leaving = opening ? near : far;
  const between = [near, far];
  markLinks(heading);
  if (between.includes(projectsView)) hideSearchBar(heading !== projectsView);
  if (far === playView) loadStills();
  // Thumbnails wait until the grid is shown to load; have them ready for the cut.
  if (heading === projectsView) for (const image of grid.querySelectorAll('img')) image.loading = 'eager';

  // Before the peeks, which hide the grid and so end any search still moving the thumbnails.
  const held = leaving === projectsView ? holdFilter() : [];
  const homeChrome = peekAt(home, () => { measure(); return readChrome(); });
  const [nearChrome, farChrome] = between.map(view => view === home ? homeChrome : peekAt(view, () => {
    if (view === playView) layoutWall();
    else if (view === leaving) centreChrome();
    else if (view === caseView) layoutCase();
    else layoutGrid();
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

  rush = {
    side: 0, glide,
    near, far, heading, leaving, held, nearChrome, farChrome, nearZoom, farZoom,
    // 1 has the work moving left as the clock runs forwards, and -1 moving right.
    way: near === home && far === projectsView && opening ? -1 : 1,
    // Home's end of the move is a strip at rest; it may have been caught between two cards.
    stripSpot: opening ? position + (glide?.by ?? 0) : Math.round(position),
    gridSpot: loopAt,
    wallSpot: wallAt,
    upright, caseSpot,
    // Sideways, rows run at .6 to 1 of the grid's or wall's own.
    nearSpeed: upright ? rise * 3000 / rushTiming.near : speed / (near === home ? geometry.step : .9) / nearZoom,
    farSpeed: upright ? innerHeight * 3.75 : speed / .9 / farZoom,
    // Where the logo and buttons were caught, if not at rest: the category menu was open, say.
    caught: { logo: seen.logo - resting.logo, nav: seen.nav - resting.nav, at: performance.now() },
    blur: Math.min(8, innerWidth * .012),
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
      if (between.includes(projectsView)) hideSearchBar(rush.heading !== projectsView);
      const turning = rush;
      turnRound(rush.rate, rate => rush === turning && void (rush.rate = rate));
    },
    stop: endRush
  };
  motion = rush;
  playWallVideos();
  playTileVideos();
  playCaseVideos();
  if (between.includes(projectsView)) projectsView.setAttribute('data-rush', '');
  if (far === playView) {
    // The clips it will land on load on the way, to play as it lands.
    const landing = clips.filter(clip => {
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
  else if (leaving === projectsView) fillGridRush();
  openEdges(leaving);
  centreChrome();
  drawRush();
  rush.frame = requestAnimationFrame(runRush);
}

// Rows reach a little past both edges of the screen, so the blur doesn't darken them there, and
// further where they are drawn smaller for a while.
const pastEdge = () => innerWidth * (1 / rush.farZoom - 1) / 2 + 20;
function openEdges(view) {
  if (view === home) return;
  rushBox(view).setAttribute('data-rush', '');
  if (view === caseView) caseWall.scrollTop = 0;
  if (view === playView) wallMargin = pastEdge();
  else if (view === projectsView) loopMargin = pastEdge();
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
  const eased = at < .5 ? 4 * at ** 3 : 1 - (2 - 2 * at) ** 3 / 2;
  placeStrip(glide.from + glide.by * eased);
  if (at === 1) rush.glide = undefined;
}

// Rows that were scrolled sideways, not looped, stay where they are as they rise.
function keepSide(view) {
  const box = rushBox(view);
  box.style.transform = '';
  if (box.scrollLeft) rush.side = box.scrollLeft;
}

// The rows wrap round for as long as the rush needs. When they don't (a search is on, or the screen
// is very wide), stills of every project follow in from behind, just out of sight at the start.
function fillGridRush() {
  const { near, far, way } = rush;
  const margin = pastEdge();
  const shown = projectTiles.filter(tile => !tile.filteredOut);
  if (isLooping() && shown.every(tile => tile.period >= grid.clientWidth + margin * 2 + tile.span)) return;
  const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--gutter'));
  const { rows, widest, height } = rowSizes(grid, gap);
  const { places, full } = fullRows(rows, widest, height, gap);
  const starts = shown.map(tile => (parseFloat(tile.style.translate) || 0) + (tile.shift || 0));
  const ends = shown.map((tile, index) => starts[index] + tile.offsetWidth);
  const scrolled = grid.scrollLeft;
  const reach = margin + (near === projectsView ? rush.nearSpeed * rushTiming.near / 3000 : rush.farSpeed * rushTiming.far / 4000);
  // Behind is on the right, unless this is the grid leaving for home.
  const fromLeft = far === projectsView && way > 0;
  const from = fromLeft ? Math.min(scrolled + gap, ...starts) : Math.max(scrolled + grid.clientWidth, ...ends);
  const until = fromLeft ? scrolled - reach : scrolled + grid.clientWidth + reach;
  const stills = [];
  for (const [tile, { row, width, left }] of places) {
    const media = tile.querySelector('img, video');
    const step = fromLeft ? -full[row] : full[row];
    for (let x = from + left + (fromLeft ? step - gap : 0); fromLeft ? x + width > until : x < until; x += step) {
      const still = document.createElement('div');
      still.className = 'slide';
      still.setAttribute('aria-hidden', 'true');
      Object.assign(still.style, {
        transition: 'none', width: width + 'px', height: height + 'px',
        top: grid.block.inset + row * (height + gap) + 'px', translate: x + 'px'
      });
      const image = new Image();
      image.alt = '';
      image.src = media.poster || media.currentSrc || media.src;
      still.append(image);
      stills.push(still);
    }
  }
  grid.append(...stills);
  rush.followed = { stills, shown, scrolled };
}

function emptyGridRush() {
  for (const still of rush?.followed?.stills ?? []) still.remove();
  if (rush) rush.followed = undefined;
}

// Puts a view's work this far along from where it was left. Further along is further left on screen.
function runAlong(view, distance, zoom) {
  if (view === home) {
    position = rush.stripSpot + distance;
    render();
  } else if (view === playView) {
    wallAt = wallTo = rush.wallSpot + distance;
    applyWall();
  } else if (rush.followed) {
    // All at one speed, so none catches up with another. Opening the edges undoes any scrolling.
    const { stills, shown, scrolled } = rush.followed;
    const along = distance + scrolled;
    for (const tile of stills) tile.style.transform = 'translateX(' + -along + 'px)';
    for (const tile of shown) tile.style.transform = 'translateX(' + ((tile.shift || 0) - along) + 'px)';
    // The "no projects" line sits outside the rows, so it keeps ahead of them on its own.
    noResults.style.transform = 'translateX(' + -distance * zoom + 'px)';
  } else {
    loopAt = loopTo = rush.gridSpot + distance;
    applyLoop();
  }
}

function drawRush() {
  const { near, far, way, nearChrome, farChrome, caught, onFar, clock } = rush;
  // How far the logo and buttons have gone from their places on the near view to those on the far one.
  let settled;
  if (!onFar) {
    const at = clamp(clock / rushTiming.near, 0, 1);
    const grown = at ** 2.5;
    const zoom = mix(1, rush.nearZoom, grown);
    settled = near === home ? grown : 0;
    const distance = way * rush.nearSpeed * rushTiming.near / 1000 * at ** 3 / 3;
    if (!rush.handed && !rush.upright) runAlong(near, distance, zoom);
    dress(rushBox(near), zoom, Math.max(0, (at - .6) / .4), rush.upright ? distance * zoom : 0, rush.side);
  } else {
    const left = clamp(1 - (clock - rushTiming.near) / rushTiming.far, 0, 1);
    const zoom = mix(1, rush.farZoom, left ** 3);
    settled = near === home ? 1 : 1 - left ** 3;
    const distance = -way * rush.farSpeed * rushTiming.far / 1000 * left ** 4 / 4;
    if (!rush.handed && !rush.upright) runAlong(far, distance, zoom);
    dress(rushBox(far), zoom, Math.max(0, (left - .6) / .4), rush.upright ? (rush.caseSpot + distance) * zoom : 0);
  }
  // They stay midway between the work and the screen edge as the strip grows. The grid doesn't grow,
  // so from there they wait for the cut: a search may have left its rows too close to move sooner.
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
  const view = onFar ? rush.far : rush.near;
  emptyGridRush();
  openEdges(view);
  // The heading view is set by the address, but a move turned round passes back through here.
  showView(true, view);
  if (view === projectsView && !rush.upright) fillGridRush();
  if (view === home) jumpTo(Math.round(rush.stripSpot));
  if (rush.upright && view === rush.near) keepSide(view);
  if (view !== home || rush.upright) return;
  // Already moving at full speed, so already bent.
  bend = -rush.way;
}

// Once past the cut, a wheel or drag takes over from the glide.
function takeOverRush() {
  if (!rush) return true;
  if (rush.upright) return false;
  if (visibleView !== rush.heading || rush.onFar !== rush.rate > 0 || rush.followed) return false;
  if (!rush.handed && visibleView === playView) wallTo = rush.wallSpot;
  if (!rush.handed && visibleView === projectsView) loopTo = rush.gridSpot;
  rush.handed = true;
  return true;
}

function endRush() {
  const { near, far, stripSpot, gridSpot, wallSpot, caseSpot, side, held, followed, frame, handed, onFar } = this;
  cancelAnimationFrame(frame);
  emptyGridRush();
  rush = undefined;
  for (const view of [near, far]) {
    const box = rushBox(view);
    box.style.transform = '';
    box.style.filter = '';
    box.removeAttribute('data-rush');
    view.style.clipPath = '';
  }
  projectsView.removeAttribute('data-rush');
  noResults.style.transform = '';
  wallMargin = loopMargin = 0;
  // Both views come to rest where they were left, unless someone has moved them on.
  const moved = handed && (onFar ? far : near);
  if (near === home && moved !== home) {
    position = destination = bendFrom = wrap(Math.round(stripSpot));
    velocity = 0;
    render();
    markActive(destination);
  }
  if (near === projectsView || far === projectsView) {
    if (moved !== projectsView) loopAt = loopTo = gridSpot;
    applyLoop();
    if (followed?.scrolled || side) grid.scrollLeft = followed?.scrolled || side;
    for (const { tile } of held) tile.style.transition = '';
  }
  if (far === caseView) {
    caseWall.scrollTop = caseSpot;
    watchCase();
  }
  if (near !== playView && far !== playView) return;
  if (moved !== playView) wallAt = wallTo = wallSpot;
  applyWall();
  // Look again at which clips are near, as they were passed over.
  for (const clip of clips) {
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
  const order = [home, projectsView, playView, caseView];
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
// Glide between positions on later view changes, not on first load.
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.setAttribute('data-settled', '')));

document.querySelector('.site-nav').addEventListener('click', event => {
  const stroke = event.target.closest('.nav-pill')?.querySelector('.nav-stroke');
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
});

reduceMotion.addEventListener('change', () => {
  if (!reduceMotion.matches) return;
  const pending = motion;
  stopViewMotion();
  if (pending) showView(true);
});
