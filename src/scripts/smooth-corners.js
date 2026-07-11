/**
 * Figma-style squircle corners via @lisse/core (https://corne.rs / Lisse).
 * Applied to outer media clip surfaces sitewide. Inner media stays un-rounded
 * + slightly scaled so Chrome AA fringe stays outside the clip.
 */
import { generateClipPath, observeResize } from '@lisse/core'

const RADIUS = 18
const SMOOTHING = 0.8
const CORNERS = { radius: RADIUS, smoothing: SMOOTHING }

const OUTER_SELECTORS = [
  '.project-tile-link',
  '.project-media-section',
  '.project-reel-block',
  '.media-image',
  'simple-player',
  '.media-video:not(.media-preview-video)',
]

const watched = new WeakMap()

function hasClippingAncestor(el) {
  let node = el.parentElement
  while (node) {
    if (
      node.matches &&
      node.matches(
        '.project-tile-link, .project-media-section, .project-reel-block'
      )
    ) {
      return true
    }
    node = node.parentElement
  }
  return false
}

function applySmoothCorners(el) {
  if (!(el instanceof HTMLElement)) return
  if (watched.has(el)) return
  if (hasClippingAncestor(el)) return

  const update = () => {
    const rect = el.getBoundingClientRect()
    const width = Math.round(rect.width)
    const height = Math.round(rect.height)
    if (width < 2 || height < 2) return
    const clip = generateClipPath(width, height, CORNERS)
    el.style.clipPath = clip
    el.style.webkitClipPath = clip
    el.dataset.smoothCorners = 'true'
  }

  update()
  const stop = observeResize(el, update)
  watched.set(el, stop)
}

function scan(root) {
  const scope = root && root.querySelectorAll ? root : document
  OUTER_SELECTORS.forEach((selector) => {
    scope.querySelectorAll(selector).forEach(applySmoothCorners)
  })
  // If root itself matches
  if (root instanceof HTMLElement) {
    OUTER_SELECTORS.forEach((selector) => {
      if (root.matches(selector)) applySmoothCorners(root)
    })
  }
}

function init() {
  scan(document)

  const mo = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return
        scan(node)
      })
    }
  })
  mo.observe(document.body, { childList: true, subtree: true })

  window.__smoothCornersRefresh = () => scan(document)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true })
} else {
  init()
}
