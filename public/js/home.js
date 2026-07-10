/* Enhances SSR homepage strip + builds the project list. */
(function () {
  'use strict'

  if (!window.PROJECTS || !Array.isArray(window.PROJECTS)) return

  var list = document.querySelector('.js-home-project-list')
  var homeStrip = Array.isArray(window.HOME_STRIP) ? window.HOME_STRIP : []

  function projectHref(slug) {
    return '/projects/' + slug + '/'
  }

  function projectBySlug(slug) {
    for (var i = 0; i < PROJECTS.length; i += 1) {
      if (PROJECTS[i].slug === slug) return PROJECTS[i]
    }
    return null
  }

  function observeLazyVideo(video) {
    var link = video.closest('.project-tile-link')

    function hideLcpPoster() {
      if (!link) return
      link.classList.add('is-playing')
    }

    function activate(el) {
      var src = el.getAttribute('data-src')
      if (src && !el.getAttribute('src')) {
        el.src = src
        el.preload = 'metadata'
      }
      var playPromise = el.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(hideLcpPoster).catch(function () {})
      } else {
        hideLcpPoster()
      }
    }

    video.addEventListener('playing', hideLcpPoster)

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
      { rootMargin: '80px 0px', threshold: 0.01 }
    )

    observer.observe(video)
  }

  // Wire lazy-load / autoplay on SSR tiles.
  Array.prototype.forEach.call(
    document.querySelectorAll('.js-home-projects video.media-preview-video'),
    observeLazyVideo
  )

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
})()
