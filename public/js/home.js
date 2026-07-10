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

  function aspectClass(aspect) {
    return aspect && /^[a-z0-9-]+$/i.test(aspect) ? ' aspect-' + aspect : ''
  }

  function isVideo(item) {
    return (
      item &&
      (item.type === 'video' ||
        item.video === true ||
        /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(item.src || ''))
    )
  }

  function aspectValue(aspect) {
    var ratios = {
      '21': '2 / 1',
      '169': '16 / 9',
      '43': '4 / 3',
      '34': '3 / 4',
      '11': '1 / 1',
      '31': '3 / 1',
    }
    return ratios[aspect] || aspect || '16 / 9'
  }

  function createMedia(project, item) {
    var link = document.createElement('a')
    link.className = 'media-link'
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
      video.src = mediaSrc(item.src)
      video.autoplay = true
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.preload = 'metadata'
      video.setAttribute('aria-label', item.alt || project.title)
      video.style.aspectRatio = aspectValue(item.aspect)
      link.appendChild(video)
      return link
    }

    var figure = document.createElement('figure')
    figure.className = 'media-image' + aspectClass(item.aspect || '43')
    figure.style.aspectRatio = aspectValue(item.aspect || '43')

    var img = document.createElement('img')
    img.src = mediaSrc(item.src)
    img.alt = item.alt || project.title
    img.loading = 'lazy'

    figure.appendChild(img)
    link.appendChild(figure)
    return link
  }

  function isRenderablePreview(item) {
    return item && (item.card || isVideo(item) || item.src)
  }

  function previewItems(project) {
    var items = []
    var seen = {}

    function add(item) {
      if (!isRenderablePreview(item)) return
      var key = item.src || item.card + ':' + (item.text || '')
      if (seen[key]) return
      seen[key] = true
      items.push(item)
    }

    add(project.coverImage)
    ;(project.images || []).forEach(add)

    return items.slice(0, 2)
  }

  if (list) {
    list.innerHTML = ''
    PROJECTS.forEach(function (project) {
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
    PROJECTS.forEach(function (project) {
      previewItems(project).forEach(function (item, itemIndex) {
        var section = document.createElement('section')
        var media = createMedia(project, item)

        section.className =
          'project project-tile project-tile--' +
          ((strip.children.length % 6) + 1)
        section.id = itemIndex === 0 ? project.slug : project.slug + '-' + itemIndex
        section.setAttribute('data-name', project.title)

        media.className += ' project-tile-link'

        section.appendChild(media)
        strip.appendChild(section)
      })
    })
  }
})()
