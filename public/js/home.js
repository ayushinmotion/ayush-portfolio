/* Builds the homepage project list and preview stack from PROJECTS. */
(function () {
  'use strict'

  if (!window.PROJECTS || !Array.isArray(window.PROJECTS)) return

  var list = document.querySelector('.js-home-project-list')
  var strip = document.querySelector('.js-home-projects')

  function projectHref(project) {
    return '/projects/' + project.slug + '/'
  }

  function mediaSrc(src) {
    if (!src) return ''
    if (/^(https?:)?\/\//.test(src) || src.charAt(0) === '/') return src
    var mediaBase = (window.MEDIA_BASE || '').replace(/\/$/, '')
    if (mediaBase) return mediaBase + '/' + src
    return '/' + src
  }

  function isVideo(item) {
    return (
      item &&
      (item.type === 'video' ||
        item.video === true ||
        /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(item.src || ''))
    )
  }

  function parseAspect(aspect) {
    if (!aspect) return { w: 16, h: 9, key: '169' }
    if (typeof aspect === 'number') return { w: aspect, h: 1, key: 'custom' }

    var raw = String(aspect).trim().toLowerCase()
    var presets = {
      '21': [2, 1],
      '169': [16, 9],
      '43': [4, 3],
      '34': [3, 4],
      '11': [1, 1],
      '31': [3, 1],
      '916': [9, 16],
    }
    if (presets[raw]) {
      return { w: presets[raw][0], h: presets[raw][1], key: raw }
    }

    var match = raw.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/)
    if (match) {
      var w = parseFloat(match[1])
      var h = parseFloat(match[2])
      var key = w > h ? '169' : w === h ? '11' : '916'
      if (Math.abs(w / h - 16 / 9) < 0.05) key = '169'
      if (Math.abs(w / h - 9 / 16) < 0.05) key = '916'
      if (Math.abs(w / h - 1) < 0.05) key = '11'
      return { w: w, h: h, key: key }
    }

    return { w: 16, h: 9, key: '169' }
  }

  function layoutForAspect(aspect) {
    var parsed = parseAspect(aspect)
    // Landscape / ultrawide → full-width 16:9 row. Portrait / square → half column.
    if (parsed.w / parsed.h >= 1.2) return 'wide'
    return 'half'
  }

  function aspectClass(aspect) {
    var key = parseAspect(aspect).key
    return key && /^[a-z0-9-]+$/i.test(key) ? ' aspect-' + key : ''
  }

  function aspectValue(aspect) {
    var parsed = parseAspect(aspect)
    return parsed.w + ' / ' + parsed.h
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

  function createMedia(project, item) {
    var link = document.createElement('a')
    link.className = 'media-link project-tile-link'
    link.href = projectHref(project)
    link.setAttribute(
      'data-cursor-label',
      item.label || project.cursorLabel || project.title + ' - Image'
    )
    link.setAttribute('aria-label', 'Open ' + project.title)

    if (item.card) {
      link.className +=
        ' media-card' +
        (item.card === 'display' ? ' media-card--display' : '') +
        aspectClass(item.aspect)

      var span = document.createElement('span')
      span.className = item.card === 'display' ? 'display-type' : 'wordmark'
      span.textContent = item.text || project.title
      link.appendChild(span)
      return link
    }

    if (isVideo(item)) {
      var video = document.createElement('video')
      video.className = 'media-video media-preview-video' + aspectClass(item.aspect || '169')
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.autoplay = true
      video.preload = 'none'
      video.setAttribute('data-src', mediaSrc(item.src))
      if (item.poster) video.poster = mediaSrc(item.poster)
      video.setAttribute('aria-label', item.alt || project.title)
      link.appendChild(video)
      observeLazyVideo(video)
      return link
    }

    var figure = document.createElement('figure')
    figure.className = 'media-image' + aspectClass(item.aspect || '43')

    var img = document.createElement('img')
    img.src = mediaSrc(item.src)
    img.alt = item.alt || project.title
    img.loading = 'lazy'
    img.decoding = 'async'

    figure.appendChild(img)
    link.appendChild(figure)
    return link
  }

  function isRenderablePreview(item) {
    return item && (item.card || isVideo(item) || item.src)
  }

  // Homepage: one preview per project (cover only) to keep first load light.
  // Prefer real media over text cards so every tile shows work.
  function previewItems(project) {
    if (isVideo(project.coverImage) || (project.coverImage && project.coverImage.src)) {
      return [project.coverImage]
    }

    var images = project.images || []
    for (var i = 0; i < images.length; i += 1) {
      if (isVideo(images[i]) || (images[i] && images[i].src && !images[i].card)) {
        return [images[i]]
      }
    }

    if (isRenderablePreview(project.coverImage)) return [project.coverImage]
    return []
  }

  function orderedProjects() {
    // Pair portrait covers in the two-column row; keep landscape covers full-width.
    var homeOrder = [
      'showreel-2025',
      'animated-reels',
      'cred',
      'dropbox',
      'space',
      'logo-animations',
    ]
    var bySlug = {}
    PROJECTS.forEach(function (project) {
      bySlug[project.slug] = project
    })
    var ordered = homeOrder
      .map(function (slug) {
        return bySlug[slug]
      })
      .filter(Boolean)
    PROJECTS.forEach(function (project) {
      if (homeOrder.indexOf(project.slug) === -1) ordered.push(project)
    })
    return ordered
  }

  var projects = orderedProjects()

  if (list) {
    list.innerHTML = ''
    projects.forEach(function (project) {
      var li = document.createElement('li')
      var link = document.createElement('a')
      var year = document.createElement('span')

      link.className = 'project-list-title text-link'
      link.href = projectHref(project)
      link.textContent = project.title

      year.className = 'project-list-year muted'
      year.textContent = project.year || ''

      li.appendChild(link)
      li.appendChild(year)
      list.appendChild(li)
    })
  }

  if (strip) {
    strip.innerHTML = ''
    projects.forEach(function (project) {
      previewItems(project).forEach(function (item, itemIndex) {
        var layout = layoutForAspect(item.aspect || (isVideo(item) ? '169' : '11'))
        var section = document.createElement('section')
        var media = createMedia(project, item)

        section.className =
          'project project-tile project-tile--' +
          layout +
          ' project-tile--' +
          ((strip.children.length % 6) + 1)
        section.id = itemIndex === 0 ? project.slug : project.slug + '-' + itemIndex
        section.setAttribute('data-name', project.title)
        section.setAttribute('data-layout', layout)
        section.style.setProperty('--tile-aspect', aspectValue(item.aspect || '169'))

        section.appendChild(media)
        strip.appendChild(section)
      })
    })
  }
})()
