const carousel = document.querySelector('.carousel');
const home = carousel.closest('#home');
const carouselWindow = carousel.querySelector('.carousel-window');
const slides = [...carouselWindow.querySelectorAll('.slide')];
const status = document.querySelector('#project-status');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const slideCount = slides.length;
const glows = [...carousel.querySelectorAll('.ambient img')];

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

// Distance from the middle in card widths, and size, for cards 0 to 4 places away.
const stack = [[0, 1], [.5, .75], [.875, .55], [1.15, .4], [1.35, .3]];
function stackAt(away) {
  const index = Math.min(Math.floor(away), stack.length - 2);
  const mix = away - index;
  return stack[index].map((value, part) => value + (stack[index + 1][part] - value) * mix);
}

// The background glow is drawn on the graphics card and dithered pixel by pixel. A blurred,
// scaled-up picture has only 8-bit steps across the dark background, which shows as bands.
function createGlow() {
  const canvas = document.createElement('canvas');
  canvas.className = 'glow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'],
    [gl.FRAGMENT_SHADER, `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform vec2 size, half_;
      uniform float ratio;
      uniform vec2 card[3];
      uniform vec3 colour[9];
      float edge(float distance_, float reach) { return .5 - .5 * tanh_((abs(distance_) - reach) / 130.0); }
      float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 at = gl_FragCoord.xy / ratio - size / 2.0;
        vec3 sum = vec3(0.0);
        float cover = 0.0;
        for (int i = 0; i < 3; i++) {
          float x = at.x - card[i].x;
          float alpha = card[i].y * edge(x, half_.x) * edge(at.y, half_.y);
          float u = clamp(x / half_.x * .5 + .5, 0.0, 1.0);
          vec3 tone = mix(colour[i * 3], colour[i * 3 + 1], smoothstep(0.0, .5, u));
          tone = mix(tone, colour[i * 3 + 2], smoothstep(.5, 1.0, u));
          sum = tone * alpha + sum * (1.0 - alpha);
          cover = alpha + cover * (1.0 - alpha);
        }
        vec3 base = vec3(26.0 / 255.0);
        vec3 result = base * (1.0 - cover * .25) + sum * .25;
        float dither = noise(gl_FragCoord.xy) + noise(gl_FragCoord.xy + 17.31) - 1.0;
        gl_FragColor = vec4(result + dither / 255.0, 1.0);
      }`.replace('float edge', 'float tanh_(float v) { float e = exp(clamp(2.0 * v, -20.0, 20.0)); return (e - 1.0) / (e + 1.0); }\n      float edge')]
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const uniform = name => gl.getUniformLocation(program, name);
  const at = { size: uniform('size'), half: uniform('half_'), ratio: uniform('ratio'), card: uniform('card[0]'), colour: uniform('colour[0]') };
  // The same richer, dimmer look the CSS filter gave.
  const tones = glows.map(image => (image.dataset.glow?.split(',') ?? []).flatMap(hex => {
    const rgb = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16) / 255);
    const grey = .213 * rgb[0] + .715 * rgb[1] + .072 * rgb[2];
    return rgb.map(value => Math.min(1, Math.max(0, grey + (value - grey) * 1.7)) * .7);
  }));

  carousel.querySelector('.ambient').after(canvas);
  carousel.setAttribute('data-glow-canvas', '');
  // If the graphics context is lost, fall back to the CSS glow.
  canvas.addEventListener('webglcontextlost', () => {
    carousel.removeAttribute('data-glow-canvas');
    canvas.remove();
  });

  return cardWidth => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const cards = new Float32Array(6);
    const colour = new Float32Array(27);
    let used = 0;
    // Furthest first, so the middle card's colour ends up on top.
    const near = tones.map((tone, index) => ({ tone, offset: relativePosition(index - position) }))
      .filter(entry => Math.abs(entry.offset) < 1.5 && entry.tone.length === 9)
      .sort((a, b) => Math.abs(b.offset) - Math.abs(a.offset))
      .slice(-3);
    for (const { tone, offset } of near) {
      cards.set([clamp(offset, -2, 2) * .66 * cardWidth, clamp(1.5 - Math.abs(offset), 0, 1)], used * 2);
      colour.set(tone, used * 9);
      used += 1;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, width, height);
    gl.uniform2f(at.half, cardWidth * .6, cardWidth * .6 * 9 / 16);
    gl.uniform1f(at.ratio, canvas.width / width);
    gl.uniform2fv(at.card, cards);
    gl.uniform3fv(at.colour, colour);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
const paintGlow = createGlow();

function render() {
  if (!geometry) return;
  const { width, viewport } = geometry;

  slides.forEach((slide, index) => {
    const offset = relativePosition(index - position);
    const away = Math.abs(offset);
    const near = Math.min(away, 1);
    // Each card further back is smaller and tucked under the one in front, out to the screen edges.
    const [spread, scale] = stackAt(away);
    // The background takes its colour from the cards nearest the middle.
    glows[index].style.opacity = clamp(1.5 - away, 0, 1);
    glows[index].style.transform = 'translateX(' + clamp(offset, -2, 2) * 55 + '%)';
    const x = Math.sign(offset) * width * spread;
    const visible = away < 1.9 && Math.abs(x) < (width * scale + viewport) / 2;
    const visibility = visible ? 'visible' : 'hidden';
    if (slide.style.visibility !== visibility) slide.style.visibility = visibility;
    if (!visible) return;

    // Side cards turn inward around their vertical axis and flatten as they reach the middle.
    const turn = -clamp(offset, -1, 1) * 42;
    slide.style.transform = 'translate3d(calc(-50% + ' + x + 'px), 0, 0) perspective(' + width * 2.2 + 'px) rotateY(' + turn + 'deg) scale(' + scale + ')';
    slide.style.zIndex = 1000 - Math.round(away * 100);
    // Cards two places back stay hidden at rest, so none peeks out at the screen edges.
    slide.style.opacity = clamp((1.9 - away) / .6, 0, 1);
    slide.style.setProperty('--away', away);
    slide.style.setProperty('--depth', near);
    slide.dataset.side = offset < 0 ? 'left' : 'right';
  });
  paintGlow?.(width);
}

// On the home view, the logo and buttons sit midway between the card and the screen edge.
const pageStyle = document.documentElement.style;
function centreChrome() {
  if (home.hidden) {
    pageStyle.removeProperty('--logo-drop');
    pageStyle.removeProperty('--nav-centre');
    return;
  }
  const brand = document.querySelector('.brand');
  const nav = document.querySelector('.site-nav');
  // The carousel window is the card plus 1px above and below. Its layout position is read,
  // not its on-screen box, which is smaller while the carousel is growing back in.
  let top = 0;
  for (let element = carouselWindow; element; element = element.offsetParent) top += element.offsetTop;
  const above = top + 1;
  const below = innerHeight - top - carouselWindow.offsetHeight + 1;
  pageStyle.setProperty('--logo-drop', Math.max(0, above / 2 - brand.offsetTop - brand.offsetHeight / 2) + 'px');
  pageStyle.setProperty('--nav-centre', Math.max(0, (below - nav.offsetHeight) / 2) + 'px');
}
window.addEventListener('resize', () => {
  centreChrome();
  if (!home.hidden) render();
});

function measure() {
  if (carousel.closest('[hidden]')) return;
  const card = slides[0];
  const width = card.offsetWidth;
  const viewport = carouselWindow.clientWidth;
  // How far a drag or swipe travels to advance one project.
  geometry = { step: width * .6, width, viewport };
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
  const index = slides.indexOf(slide);
  if (index === activeIndex && !animation && !wheel) return;
  event.preventDefault();
  moveTo(Math.round(position + relativePosition(index - position)));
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
for (const copy of copyTiles) copy.filteredOut = reduceMotion.matches;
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
  siteNav.style.setProperty('--finder-width', Math.ceil(textRuler.measureText(chosen.dataset.category).width) + 76 + 'px');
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

// Home and the grid are never on screen together: one leaves, then the other arrives.
let viewTimer = 0;
let viewMotion = [];

function stopViewMotion() {
  clearTimeout(viewTimer);
  viewTimer = 0;
  for (const animation of viewMotion) animation.cancel();
  viewMotion = [];
}

// Tiles travel as two groups, the left half to and from the left edge and the rest the
// right edge. Each group keeps its spacing, so tiles never cross.
function slideTiles(leaving) {
  const width = grid.clientWidth;
  const tiles = projectTiles.filter(tile => !tile.filteredOut).map(tile => {
    const x = parseFloat(tile.style.translate) || 0;
    const from = x + (tile.shift || 0) - grid.scrollLeft;
    return { tile, x, from, to: from + tile.offsetWidth, left: from + tile.offsetWidth / 2 < width / 2 };
  });
  const leftShift = Math.max(0, ...tiles.filter(entry => entry.left).map(entry => entry.to)) + 20;
  const rightShift = Math.max(0, ...tiles.filter(entry => !entry.left).map(entry => width - entry.from)) + 20;
  return tiles.map(({ tile, x, left }) => {
    const rest = { translate: x + 'px' };
    const away = { translate: (left ? x - leftShift : x + rightShift) + 'px' };
    return leaving
      ? tile.animate([rest, away], { duration: 260, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' })
      : tile.animate([away, rest], { duration: 480, easing: 'cubic-bezier(.25, 1, .35, 1)', fill: 'backwards' });
  });
}

// The carousel shrinks away or grows back as one piece, so its cards stay as they are.
function scaleCarousel(leaving) {
  const frames = [{ scale: '1', opacity: 1 }, { opacity: 1, offset: .7 }, { scale: '0', opacity: 0 }];
  const timing = leaving
    ? { duration: 240, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' }
    : { duration: 420, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' };
  const motions = [carouselWindow.animate(leaving ? frames : [{ scale: '0', opacity: 0 }, { opacity: 1, offset: .3 }, { scale: '1', opacity: 1 }], timing)];
  const glow = carousel.querySelector('.glow-canvas');
  if (glow) motions.push(glow.animate(leaving ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], timing));
  return motions;
}

function changeView() {
  stopViewMotion();
  const selected = requestedView();
  const opening = visibleView === home && selected === projectsView;
  const returning = visibleView === projectsView && selected === home;
  if ((!opening && !returning) || reduceMotion.matches || typeof carouselWindow.animate !== 'function') {
    showView(true);
    return;
  }

  if (opening) {
    // The buttons move down while the carousel leaves, ahead of the tiles.
    document.documentElement.style.removeProperty('--logo-drop');
    document.documentElement.style.removeProperty('--nav-centre');
    viewMotion = scaleCarousel(true);
  } else {
    viewMotion = slideTiles(true);
  }
  viewTimer = setTimeout(() => {
    viewTimer = 0;
    const gone = viewMotion;
    showView(true);
    for (const animation of gone) animation.cancel();
    viewMotion = opening ? slideTiles(false) : scaleCarousel(false);
  }, opening ? 240 : 260);
}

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
