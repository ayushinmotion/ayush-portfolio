/* Builds the homepage project list and preview strip from PROJECTS + HOME_STRIP. */
(function () {
  'use strict'

  if (!window.PROJECTS || !Array.isArray(window.PROJECTS)) return

  var list = document.querySelector('.js-home-project-list')
  var strip = document.querySelector('.js-home-projects')
  var homeStrip = Array.isArray(window.HOME_STRIP) ? window.HOME_STRIP : []

  function projectHref(slug) {
    return '/projects/' + slug + '/'
  }

  function mediaSrc(src) {
    if (!src) return ''
    if (/^(https?:)?\/\//.test(src) || src.charAt(0) === '/') return src
    var mediaBase = (window.MEDIA_BASE || '').replace(/\/$/, '')
    if (mediaBase) return mediaBase + '/' + src
    return '/' + src
  }

  function projectBySlug(slug) {
    for (var i = 0; i < PROJECTS.length; i += 1) {
      if (PROJECTS[i].slug === slug) return PROJECTS[i]
    }
    return null
  }

  function observeLazyVideo(video) {
    function activate(el) {
      var src = el.getAttribute('data-src')
      if (src && !el.getAttribute('src')) {
        el.src = src
        el.preload = 'metadata'
      }
      el.play().catch(function () {})
    }

    if (!('IntersectionObserver' in window)) {
      activate(video)
      return
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target
          if (entry.isIntersecting) {
            activate(el)
          } else if (el.getAttribute('src')) {
            el.pause()
          }
        })
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    )

    observer.observe(video)
  }

  function createTile(tile, index) {
    var project = projectBySlug(tile.slug) || { title: tile.slug, slug: tile.slug }
    var layout = tile.layout === 'half' ? 'half' : 'wide'
    var section = document.createElement('section')
    var link = document.createElement('a')
    var video = document.createElement('video')

    section.className = 'project project-tile project-tile--' + layout
    section.id = index === 0 || !document.getElementById(tile.slug) ? tile.slug : tile.slug + '-' + index
    section.setAttribute('data-name', project.title)
    section.setAttribute('data-layout', layout)

    link.className = 'media-link project-tile-link'
    link.href = projectHref(tile.slug)
    link.setAttribute('data-cursor-label', tile.label || project.cursorLabel || project.title)
    link.setAttribute('aria-label', 'Open ' + project.title)

    video.className = 'media-video media-preview-video'
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.autoplay = true
    video.preload = 'none'
    video.setAttribute('data-src', mediaSrc(tile.src))
    if (tile.poster) video.poster = mediaSrc(tile.poster)
    video.setAttribute('aria-label', tile.alt || project.title)

    link.appendChild(video)
    section.appendChild(link)
    observeLazyVideo(video)
    return section
  }

  // Sidebar list: unique projects in HOME_STRIP order, then any leftovers.
  if (list) {
    list.innerHTML = ''
    var seen = {}
    var listOrder = []

    homeStrip.forEach(function (tile) {
      if (seen[tile.slug]) return
      seen[tile.slug] = true
      var project = projectBySlug(tile.slug)
      if (project) listOrder.push(project)
    })

    PROJECTS.forEach(function (project) {
      if (!seen[project.slug]) listOrder.push(project)
    })

    listOrder.forEach(function (project) {
      var li = document.createElement('li')
      var link = document.createElement('a')
      var year = document.createElement('span')

      link.className = 'project-list-title text-link'
      link.href = projectHref(project.slug)
      link.textContent = project.title

      year.className = 'project-list-year muted'
      year.textContent = project.year || ''

      li.appendChild(link)
      li.appendChild(year)
      list.appendChild(li)
    })
  }

  // Media grid: explicit 1-col / 2-col / 1-col / 2-col rhythm from HOME_STRIP.
  if (strip) {
    strip.innerHTML = ''
    homeStrip.forEach(function (tile, index) {
      strip.appendChild(createTile(tile, index))
    })
  }
})()
