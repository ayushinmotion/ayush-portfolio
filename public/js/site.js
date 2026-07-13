/* Clock, dark mode, and cursor label. No dependencies. */
(function () {
  'use strict'

  /* ── Mobile bottom row: date/time + back to top ── */
  function pad(n) {
    return String(n).padStart(2, '0')
  }

  function initMobileBottomBar() {
    var bar = document.createElement('div')
    var dateTime = document.createElement('span')
    var clock = document.createElement('span')
    var backTop = document.createElement('button')

    bar.className = 'mobile-bottom-bar'
    dateTime.className = 'mobile-date-time'
    clock.className = 'js-live-clock'
    backTop.className = 'chrome-link js-back-to-top'
    backTop.type = 'button'
    backTop.textContent = 'back to top'

    dateTime.appendChild(clock)
    bar.appendChild(dateTime)
    bar.appendChild(backTop)
    document.body.appendChild(bar)

    backTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    })
  }
  /* The shared page footer now carries the live time on every viewport. */

  /* ── Live clock (HH:MM:SS, 24h) + date ── */
  var clocks = Array.prototype.slice.call(
    document.querySelectorAll('#clock, .js-live-clock')
  )
  var dates = Array.prototype.slice.call(document.querySelectorAll('.js-live-date'))

  function formatDate(d) {
    var months = [
      'jan',
      'feb',
      'mar',
      'apr',
      'may',
      'jun',
      'jul',
      'aug',
      'sep',
      'oct',
      'nov',
      'dec',
    ]
    return pad(d.getDate()) + ' ' + months[d.getMonth()] + ' ' + d.getFullYear()
  }

  function tick() {
    var d = new Date()
    var time =
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())

    clocks.forEach(function (clock) {
      clock.textContent = time
    })
    dates.forEach(function (date) {
      date.textContent = formatDate(d)
    })
  }
  if (clocks.length || dates.length) {
    tick()
    setInterval(tick, 1000)
  }

  /* ── Dark mode toggle (class on <html>, stored in localStorage) ── */
  var root = document.documentElement
  var toggles = document.querySelectorAll('.js-theme-toggle')
  function syncToggles() {
    var dark = root.classList.contains('dark')
    toggles.forEach(function (btn) {
      btn.setAttribute(
        'aria-label',
        dark ? 'Switch to light mode' : 'Switch to dark mode'
      )
      btn.setAttribute('title', dark ? 'Light mode' : 'Dark mode')
    })
  }
  toggles.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      var nextDark = !root.classList.contains('dark')
      var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      function commitTheme() {
        root.classList.toggle('dark', nextDark)
        root.style.colorScheme = nextDark ? 'dark' : 'light'
        try {
          localStorage.setItem('theme', nextDark ? 'dark' : 'light')
        } catch (e) {}
        syncToggles()
      }

      if (!document.startViewTransition || prefersReducedMotion) {
        commitTheme()
        return
      }

      var rect = event.currentTarget.getBoundingClientRect()
      var x = rect.left + rect.width / 2
      var y = rect.top + rect.height / 2
      var radius = Math.ceil(
        Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        ) + 96
      )
      var rootStyle = root.style

      rootStyle.setProperty('--theme-wipe-x', x + 'px')
      rootStyle.setProperty('--theme-wipe-y', y + 'px')
      rootStyle.setProperty('--theme-wipe-radius', radius + 'px')
      root.classList.add('theme-wipe-active')

      var transition = document.startViewTransition(commitTheme)
      transition.finished.finally(function () {
        root.classList.remove('theme-wipe-active')
      })
    })
  })

  root.style.colorScheme = root.classList.contains('dark') ? 'dark' : 'light'
  syncToggles()

  /* ── shadcn.io-style copy buttons ── */
  var copyButtons = document.querySelectorAll('.js-copy-button, .js-copy-email')
  function copyWithFallback(value) {
    var input = document.createElement('textarea')
    input.value = value
    input.setAttribute('readonly', '')
    input.style.position = 'fixed'
    input.style.left = '-9999px'
    document.body.appendChild(input)
    input.select()
    try {
      document.execCommand('copy')
    } catch (e) {}
    document.body.removeChild(input)
  }
  copyButtons.forEach(function (btn) {
    var defaultLabel = btn.getAttribute('aria-label') || 'Copy email'
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy-value')
      var resetDelay = parseInt(btn.getAttribute('data-reset-delay') || '1200', 10)
      if (!value) return
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).catch(function () {
          copyWithFallback(value)
        })
      } else {
        copyWithFallback(value)
      }
      btn.classList.add('is-copied')
      btn.setAttribute('data-state', 'copied')
      btn.setAttribute('aria-label', 'Email copied')
      window.setTimeout(function () {
        btn.classList.remove('is-copied')
        btn.removeAttribute('data-state')
        btn.setAttribute('aria-label', defaultLabel)
      }, Number.isFinite(resetDelay) ? resetDelay : 1200)
    })
  })

  /* ── Footer action: © 2026 on single-media project pages, else back to top ── */
  function initFooterAction() {
    var backTops = Array.prototype.slice.call(
      document.querySelectorAll('.js-back-to-top')
    )
    var copyrights = Array.prototype.slice.call(
      document.querySelectorAll('.js-page-copyright')
    )
    if (!backTops.length && !copyrights.length) return

    function projectMediaCount() {
      var body = document.body
      if (!body.classList.contains('project-detail-page')) return null
      var slug = body.getAttribute('data-project-slug')
      var projects = window.PROJECTS
      if (!slug || !Array.isArray(projects)) return null
      var project = null
      for (var i = 0; i < projects.length; i++) {
        if (projects[i] && projects[i].slug === slug) {
          project = projects[i]
          break
        }
      }
      if (!project) return null
      if (project.images && project.images.length) return project.images.length
      return project.coverImage ? 1 : 0
    }

    function shouldShowCopyright() {
      var count = projectMediaCount()
      return count === 1
    }

    function syncFooterAction() {
      var showCopyright = shouldShowCopyright()
      backTops.forEach(function (btn) {
        btn.hidden = showCopyright
      })
      copyrights.forEach(function (el) {
        el.hidden = !showCopyright
      })
    }

    backTops.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      })
    })

    syncFooterAction()
  }

  initFooterAction()

  /* ── Project pager: < ProjectName > scrolls between sections ── */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll('.project[data-name]')
  )
  var label = document.querySelector('.js-pager-label')
  var prev = document.querySelector('.js-pager-prev')
  var next = document.querySelector('.js-pager-next')

  if (sections.length && label && prev && next) {
    var active = 0

    function goTo(i) {
      var index = (i + sections.length) % sections.length
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      sections[index].scrollIntoView({
        behavior: reduce ? 'auto' : 'smooth',
        block: 'start',
      })
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return
          active = sections.indexOf(entry.target)
          label.textContent = sections[active].getAttribute('data-name')
        })
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sections.forEach(function (s) {
      observer.observe(s)
    })

    prev.addEventListener('click', function () {
      goTo(active - 1)
    })
    next.addEventListener('click', function () {
      goTo(active + 1)
    })
    label.addEventListener('click', function () {
      goTo(active)
    })
  }

  /* ── Cursor label ──
     Small tooltip that follows the native cursor over elements with
     data-cursor-label (project media). Desktop pointers only; the
     native arrow stays visible. Reduced motion → no easing, the
     label just sticks to the pointer. */
  function initCursorLabel() {
    // Home screen only — project pages keep the plain cursor.
    if (!document.body.classList.contains('home-page')) return
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!finePointer.matches) return
    if (!document.querySelector('[data-cursor-label]')) return

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    var labelEl = document.createElement('div')
    labelEl.className = 'cursor-label'
    labelEl.setAttribute('aria-hidden', 'true')
    // Mount on <html>, not <body> — body page-fade uses transform and
    // would make position:fixed resolve against body (scroll drift).
    root.appendChild(labelEl)

    // offset so the label sits just right of and below the arrow tip
    var OFFSET_X = 14
    var OFFSET_Y = 18

    var targetX = 0
    var targetY = 0
    var x = 0
    var y = 0
    var raf = null
    var shown = false

    function place() {
      labelEl.style.transform =
        'translate3d(' + (x + OFFSET_X) + 'px,' + (y + OFFSET_Y) + 'px,0)'
    }

    function render() {
      // light lerp — responsive with a hint of ease, no bounce
      x += (targetX - x) * 0.35
      y += (targetY - y) * 0.35
      place()
      if (Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5) {
        raf = requestAnimationFrame(render)
      } else {
        raf = null
      }
    }

    document.addEventListener('mousemove', function (e) {
      targetX = e.clientX
      targetY = e.clientY
      if (!shown) return
      if (reducedMotion.matches) {
        x = targetX
        y = targetY
        place()
        return
      }
      if (!raf) raf = requestAnimationFrame(render)
    })

    document.addEventListener('mouseover', function (e) {
      if (!(e.target instanceof Element)) return
      targetX = e.clientX
      targetY = e.clientY
      var el = e.target.closest('[data-cursor-label]')
      if (el) {
        labelEl.textContent = el.getAttribute('data-cursor-label')
        if (!shown) {
          // appear at the pointer instead of gliding in from elsewhere
          shown = true
          x = targetX
          y = targetY
          place()
          labelEl.classList.add('cursor-label--visible')
        }
      } else if (shown) {
        shown = false
        labelEl.classList.remove('cursor-label--visible')
      }
    })

    root.addEventListener('mouseleave', function () {
      shown = false
      labelEl.classList.remove('cursor-label--visible')
    })
  }
  initCursorLabel()

  /* ── Instant nav feedback + prefetch (kills the blank wait on mobile) ── */
  function isInternalNavLink(anchor) {
    if (!(anchor instanceof HTMLAnchorElement)) return false
    if (anchor.target && anchor.target !== '_self') return false
    if (anchor.hasAttribute('download')) return false
    var href = anchor.getAttribute('href')
    if (!href || href.charAt(0) === '#') return false
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return false
    try {
      var url = new URL(href, window.location.href)
      if (url.origin !== window.location.origin) return false
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return false
      }
      return true
    } catch (err) {
      return false
    }
  }

  var prefetched = {}
  function prefetchHref(href) {
    try {
      var url = new URL(href, window.location.href).href
      if (prefetched[url]) return
      prefetched[url] = true
      var link = document.createElement('link')
      link.rel = 'prefetch'
      link.href = url
      link.as = 'document'
      document.head.appendChild(link)
    } catch (err) {}
  }

  document.addEventListener(
    'pointerdown',
    function (event) {
      if (event.button != null && event.button !== 0) return
      var anchor = event.target && event.target.closest
        ? event.target.closest('a[href]')
        : null
      if (!isInternalNavLink(anchor)) return
      prefetchHref(anchor.href)
    },
    { capture: true, passive: true }
  )

  document.addEventListener(
    'click',
    function (event) {
      if (event.defaultPrevented) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      var anchor = event.target && event.target.closest
        ? event.target.closest('a[href]')
        : null
      if (!isInternalNavLink(anchor)) return
      prefetchHref(anchor.href)
      document.documentElement.classList.add('is-navigating')
    },
    true
  )

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
      document.documentElement.classList.remove('is-navigating')
    }
  })
})()
