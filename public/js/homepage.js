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
function centreChrome() {
  const grid = document.querySelector('.project-grid');
  // The block on whichever view is showing. Layout positions are read, not on-screen boxes,
  // which move and shrink during the view change. The carousel window is the card plus 1px
  // above and below.
  const block = !home.hidden ? { element: carouselWindow, inset: 1, height: carouselWindow.offsetHeight - 2 }
    : !grid.closest('[hidden]') && grid.block ? { element: grid, ...grid.block } : null;
  if (!block) {
    pageStyle.removeProperty('--logo-drop');
    pageStyle.removeProperty('--nav-centre');
    return;
  }
  const brand = document.querySelector('.brand');
  const nav = document.querySelector('.site-nav');
  let top = block.inset;
  for (let element = block.element; element; element = element.offsetParent) top += element.offsetTop;
  const below = innerHeight - top - block.height;
  pageStyle.setProperty('--logo-drop', (top / 2 - brand.offsetTop - brand.offsetHeight / 2) + 'px');
  pageStyle.setProperty('--nav-centre', Math.max(0, (below - nav.offsetHeight) / 2) + 'px');
}
window.addEventListener('resize', () => {
  centreChrome();
  if (!home.hidden) render();
});

function measure() {
  if (carousel.closest('[hidden]')) return;
  // The strip's placeholder holds the true card size; the cards themselves change size
  // during the match cut, and measuring one then spaces the whole strip wrongly.
  const width = Math.round(parseFloat(getComputedStyle(carouselWindow, '::before').width)) || slides[0].offsetWidth;
  const viewport = carouselWindow.clientWidth;
  const gap = Math.max(6, Math.round(width * .014));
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
  if (!event.isPrimary || event.button !== 0 || !geometry || gesture) return;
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
  // Coming back from the project lands on this card.
  sessionStorage.setItem('mgm-return', slide.dataset.project);
});

carousel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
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
  if (event.ctrlKey || !geometry || gesture?.dragging) return;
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

// Horizontal masonry: rows of one height, each tile as wide as its media needs,
// added to whichever row is currently shortest.
// Left-to-right order of the tiles. Returning tiles move to the end while filtering.
let tileOrder = [...projectTiles];

function layoutGrid() {
  if (projectsView.hidden) return;
  const gap = parseFloat(getComputedStyle(grid).getPropertyValue('--gutter'));
  const narrow = grid.clientWidth <= 520;
  const rows = grid.clientHeight < 360 ? 1 : narrow ? 3 : 2;
  const widest = grid.clientWidth - gap * 2 - 24;
  let height = (grid.clientHeight - gap * (rows - 1)) / rows;
  if (narrow) height = Math.min(height, widest * 9 / 16);

  // Every tile keeps its own row whatever is filtered out, so tiles never cross between rows.
  const places = new Map();
  const full = Array(rows).fill(0);
  for (const tile of originalTiles) {
    // Very wide media is trimmed so a tile never outgrows the screen.
    const width = Math.min(height * tile.dataset.ratio, widest);
    const row = full.indexOf(Math.min(...full));
    // Which side of the screen it sits on when everything is showing.
    tile.homeLeft = gap + full[row] + width / 2 < grid.clientWidth / 2;
    full[row] += width + gap;
    places.set(tile, { row, width });
  }
  for (const copy of copyTiles) {
    places.set(copy, places.get(copy.original));
    copy.homeLeft = false;
  }

  // The block with every project showing. Filtering doesn't move the logo or buttons.
  const filled = full.filter(Boolean).length;
  const blockHeight = height * filled + gap * (filled - 1);
  grid.block = { inset: (grid.clientHeight - blockHeight) / 2, height: blockHeight };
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
  grid.toggleAttribute('data-loop', looping);
  if (looping) grid.scrollLeft = 0;
  for (const tile of projectTiles) {
    let shift = 0;
    if (looping && !tile.filteredOut) {
      const base = parseFloat(tile.style.translate) || 0;
      const moved = base - loopAt * rowSpeeds[tile.row % rowSpeeds.length] + tile.span;
      shift = ((moved % tile.period) + tile.period) % tile.period - tile.span - base;
    }
    tile.shift = shift;
    tile.style.transform = shift ? 'translateX(' + shift + 'px)' : '';
  }
}

function runLoop(now) {
  const elapsed = loopTime ? Math.min((now - loopTime) / 1000, .05) : 1 / 60;
  loopTime = now;
  // Follows a finger closely, and settles slowly once let go.
  loopAt += (loopTo - loopAt) * (1 - Math.exp(-elapsed / (pan?.moved ? .06 : .25)));
  if (Math.abs(loopTo - loopAt) < .3) loopAt = loopTo;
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

let layoutFrame = 0;
function queueLayout() {
  layoutFrame ||= requestAnimationFrame(() => { layoutFrame = 0; layoutGrid(); });
}

// Size every tile from its real media, so new shapes need no extra settings.
for (const media of grid.querySelectorAll('img, video')) {
  const tile = media.closest('.slide');
  const read = () => {
    const width = media.naturalWidth || media.videoWidth;
    const height = media.naturalHeight || media.videoHeight;
    if (!width || !height) return;
    tile.dataset.ratio = width / height;
    queueLayout();
  };
  media.addEventListener(media.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', read);
  read();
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

// Only the videos on screen play.
const videosInView = new Set();
function playTileVideos() {
  for (const video of tileVideos) {
    if (videosInView.has(video) && !reduceMotion.matches) video.play().catch(() => {});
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
tileVideos.forEach(video => videoObserver.observe(video));
reduceMotion.addEventListener('change', playTileVideos);
new ResizeObserver(layoutGrid).observe(grid);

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
  if (projectsView.hidden || event.ctrlKey || event.target.closest('dialog')) return;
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
  // The open showreel uses the arrows to seek.
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  const distance = (event.key === 'ArrowLeft' ? -.6 : .6) * grid.clientWidth;
  if (isLooping()) moveLoop(loopTo + distance);
  else scrollGridBy(distance);
});

// Drag. The endless view handles touch as well as the mouse; otherwise touch scrolls natively.
grid.addEventListener('pointerdown', event => {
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
  if (!changed) return;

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
    const { translate, top } = getComputedStyle(tile);
    return { x: parseFloat(translate) || 0, y: parseFloat(top) || 0 };
  });
  const place = (tile, { x, y }) => {
    tile.style.translate = x + 'px';
    tile.style.top = y + 'px';
  };
  const from = read();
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
    if (!tile.filteredOut) place(tile, to[index]);
  });
  if (grid.scrollLeft) grid.scrollTo({ left: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  filterTimer = setTimeout(() => {
    grid.removeAttribute('data-filtering');
    // Park the invisible tiles so they can't stretch the scroll area.
    for (const tile of projectTiles) {
      if (tile.filteredOut) tile.style.translate = '0px';
    }
    filtering = false;
    applyLoop();
  }, 800);
}

// With reduced motion the grid scrolls normally, without the copies.
reduceMotion.addEventListener('change', () => {
  filterProjects();
  layoutGrid();
});

function showSearch(on) {
  siteNav.classList.toggle('searching', on);
  finderSearch.inert = !on;
  finderLink.tabIndex = on ? -1 : 0;
  finderLink.toggleAttribute('aria-hidden', on);
  if (on) return;
  finderMenu.hidden = true;
  searchInput.value = '';
  searchInput.blur();
  filterProjects();
}

const openMenu = () => { finderMenu.hidden = false; };
searchInput.addEventListener('focus', openMenu);
searchInput.addEventListener('click', openMenu);
searchInput.addEventListener('input', () => { openMenu(); filterProjects(); });
finderSearch.addEventListener('submit', event => {
  event.preventDefault();
  finderMenu.hidden = true;
  searchInput.blur();
});
// Keep focus in the field while a category is pressed.
finderMenu.addEventListener('mousedown', event => event.preventDefault());
finderMenu.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  searchInput.value = button.dataset.category;
  filterProjects();
  finderMenu.hidden = true;
  searchInput.blur();
});
siteNav.addEventListener('focusout', event => {
  if (!siteNav.contains(event.relatedTarget)) finderMenu.hidden = true;
});
siteNav.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  finderMenu.hidden = true;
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


function requestedView() {
  return views.find(view => '#' + view.id === location.hash) ?? home;
}

function showView(moveFocus = false) {
  const requested = location.hash.slice(1);
  const selected = requestedView();
  const projectIndex = slides.findIndex(slide => slide.dataset.project === requested);
  visibleView = selected;
  for (const view of views) view.hidden = view !== selected;
  centreChrome();
  showSearch(selected === projectsView);
  if (selected === projectsView) {
    stopScroll();
    layoutGrid();
  }
  for (const link of viewLinks) {
    if (link.dataset.viewLink === selected.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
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

// Home and the grid switch with a match cut: every card on screen carries straight on to
// become its own thumbnail on the other side, so the eye never loses it.
const cutTiming = { duration: 860 };
const ease = 'cubic-bezier(.65, 0, .35, 1)';
// Rows part before cards travel sideways, and close again after, so none cross over.
// `upright` also carries the logo and buttons, so they stay with the edge of the cards.
const cutClocks = {
  open: { upright: { duration: 580, easing: ease }, sideways: { delay: 200, duration: 660, easing: ease } },
  close: { upright: { delay: 280, duration: 580, easing: ease }, sideways: { duration: 660, easing: ease } }
};
const chrome = [
  [document.querySelector('.site-header'), 'translate'],
  [document.querySelector('.site-nav'), 'bottom']
];
// One match cut move: up and down on one clock, sideways on another.
function travel(element, from, to, opening) {
  const pick = (frame, keys) => Object.fromEntries(keys.map(key => [key, frame[key]]));
  const down = ['top', 'height'];
  const across = Object.keys(from).filter(key => !down.includes(key));
  const { upright, sideways } = cutClocks[opening ? 'open' : 'close'];
  viewMotion.push(
    element.animate([pick(from, down), pick(to, down)], { ...upright, fill: 'backwards' }),
    element.animate([pick(from, across), pick(to, across)], { ...sideways, fill: 'backwards' }));
}
let viewTimer = 0;
let viewMotion = [];
let ghosts = [];

function stopViewMotion() {
  clearTimeout(viewTimer);
  viewTimer = 0;
  for (const animation of viewMotion) animation.cancel();
  viewMotion = [];
  for (const ghost of ghosts) ghost.remove();
  ghosts = [];
  for (const [element] of chrome) element.style.transition = '';
}

const onScreen = box => box.width > 0 && box.right > 0 && box.left < innerWidth;
const centreOf = box => box.left + box.width / 2;
const nearest = (list, x) => list.reduce((best, entry) =>
  !best || Math.abs(centreOf(entry.box) - x) < Math.abs(centreOf(best.box) - x) ? entry : best, null);
const boxes = list => list.map(element => ({ element, box: element.getBoundingClientRect() }));

// A short push along the strip, to show which way it runs.
function nudge() {
  if (home.hidden || reduceMotion.matches || gesture || wheel) return;
  moveTo(Math.round(position), 2.4);
}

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

function cutToGrid() {
  const hero = slides[activeIndex];
  const cards = boxes(slides.filter(slide => slide.style.visibility !== 'hidden')).filter(entry => onScreen(entry.box));
  showView(true);

  // Line the hero's thumbnail up in the middle, so it shrinks almost straight into place.
  const own = originalTiles.find(tile => tile.dataset.project === hero.dataset.project);
  if (own && isLooping()) {
    const base = parseFloat(own.style.translate) || 0;
    loopAt = loopTo = (base - (grid.clientWidth - own.offsetWidth) / 2) / rowSpeeds[own.row % rowSpeeds.length];
    applyLoop();
  }

  const area = grid.getBoundingClientRect();
  const tiles = boxes(projectTiles.filter(tile => !tile.filteredOut));
  const matched = new Set();
  for (const card of cards) {
    const match = nearest(tiles.filter(tile => tile.element.dataset.project === card.element.dataset.project), centreOf(card.box));
    if (!match) continue;
    const tile = match.element;
    matched.add(tile);
    const shift = tile.shift || 0;
    travel(tile,
      { translate: card.box.left - area.left - shift + grid.scrollLeft + 'px', top: card.box.top - area.top + 'px', width: card.box.width + 'px', height: card.box.height + 'px', zIndex: card.element === hero ? 3 : 2 },
      { translate: tile.style.translate, top: tile.style.top, width: tile.style.width, height: tile.style.height, zIndex: card.element === hero ? 3 : 2 }, true);
  }
  // Everything else follows in from its own side, on the same curve.
  for (const { element, box } of tiles) {
    if (matched.has(element) || !onScreen(box)) continue;
    const x = parseFloat(element.style.translate) || 0;
    const away = centreOf(box) < innerWidth / 2 ? -innerWidth : innerWidth;
    viewMotion.push(element.animate([{ translate: x + away + 'px' }, { translate: x + 'px' }], { delay: 360, duration: 500, easing: ease, fill: 'backwards' }));
  }
}

function cutToHome() {
  stopLoop();
  const tiles = boxes(projectTiles.filter(tile => !tile.filteredOut)).filter(entry => onScreen(entry.box));
  showView(true);
  // The strip comes back exactly where it was left, and each thumbnail settles into its place.
  jumpTo(Math.round(position));

  const area = carouselWindow.getBoundingClientRect();
  const matched = new Set();
  for (const { element: card, box } of boxes(slides.filter(slide => slide.style.visibility !== 'hidden'))) {
    const match = nearest(tiles.filter(tile => tile.element.dataset.project === card.dataset.project), centreOf(box));
    if (match) matched.add(match.element);
    const from = match ? match.box
      : { left: box.left + (centreOf(box) < innerWidth / 2 ? -1 : 1) * innerWidth * .6, top: box.top, width: box.width, height: box.height };
    const place = rect => ({ left: rect.left - area.left + 'px', top: rect.top - area.top + 'px', width: rect.width + 'px', height: rect.height + 'px', transform: 'none', zIndex: card === slides[activeIndex] ? 3 : 2 });
    travel(card, place(from), place(box), false);
  }
  // Thumbnails with no card on the home view carry on out to the sides.
  for (const { element, box } of tiles) {
    if (matched.has(element)) continue;
    const media = element.querySelector('img, video');
    const ghost = document.createElement('div');
    Object.assign(ghost.style, { position: 'fixed', zIndex: 1, left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px', borderRadius: '10px', pointerEvents: 'none', background: 'center / cover url("' + (media.poster || media.currentSrc) + '")' });
    document.body.append(ghost);
    ghosts.push(ghost);
    const away = centreOf(box) < innerWidth / 2 ? -innerWidth : innerWidth;
    viewMotion.push(ghost.animate([{ translate: '0px' }, { translate: away + 'px' }], { duration: 460, easing: ease, fill: 'forwards' }));
  }
}

function changeView() {
  stopViewMotion();
  const selected = requestedView();
  const opening = visibleView === home && selected === projectsView;
  const returning = visibleView === projectsView && selected === home;
  if ((!opening && !returning) || reduceMotion.matches || !geometry || typeof carouselWindow.animate !== 'function') {
    showView(true);
    return;
  }
  const read = () => chrome.map(([element, property]) => getComputedStyle(element)[property]);
  const before = read();
  // Their own short glide would fight the cut, so the cut drives them.
  for (const [element] of chrome) element.style.transition = 'none';
  if (opening) {
    // Cut from a strip at rest, even if it was still moving.
    jumpTo(Math.round(position));
    cutToGrid();
  } else {
    cutToHome();
  }
  const after = read();
  const { upright } = cutClocks[opening ? 'open' : 'close'];
  chrome.forEach(([element, property], index) => {
    viewMotion.push(element.animate([{ [property]: before[index] }, { [property]: after[index] }], { ...upright, fill: 'backwards' }));
  });
  viewTimer = setTimeout(stopViewMotion, cutTiming.duration);
}

// Back from a project page: land on the card that was opened, with a nudge.
function landHome() {
  const project = sessionStorage.getItem('mgm-return');
  if (!project || home.hidden) return;
  sessionStorage.removeItem('mgm-return');
  measure();
  jumpTo(Math.max(0, slides.findIndex(slide => slide.dataset.project === project)));
  setTimeout(nudge, 350);
}
window.addEventListener('pageshow', landHome);

window.addEventListener('hashchange', changeView);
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
  const pending = viewTimer;
  stopViewMotion();
  if (pending) showView(true);
});

const play = document.querySelector('#play');
const player = document.querySelector('.player');
if (typeof player?.showModal === 'function') {
  const video = player.querySelector('video');
  play.setAttribute('aria-haspopup', 'dialog');
  play.setAttribute('aria-controls', player.id);
  play.setAttribute('aria-expanded', 'false');
  play.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (viewTimer) {
      stopViewMotion();
      showView(true);
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    player.showModal();
    play.setAttribute('aria-expanded', 'true');
    video.play().catch(() => {});
  });
  player.addEventListener('close', () => {
    video.pause();
    play.setAttribute('aria-expanded', 'false');
    play.focus();
  });
}
