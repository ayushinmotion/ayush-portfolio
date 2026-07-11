/* Renders a project detail page from PROJECTS. */
(function () {
  'use strict'

  if (!window.PROJECTS || !Array.isArray(window.PROJECTS)) return

  var body = document.body
  var slug = body.getAttribute('data-project-slug')
  var pathPrefix = body.getAttribute('data-path-prefix') || ''
  var info = document.querySelector('.js-project-info')
  var visuals = document.querySelector('.js-project-visuals')
  var project = findProject(slug)

  function findProject(projectSlug) {
    return PROJECTS.find(function (item) {
      return item.slug === projectSlug
    })
  }

  function projectHref(projectSlug) {
    return '/projects/' + projectSlug + '/'
  }

  function resolveAsset(src) {
    if (!src) return ''
    if (/^(https?:)?\/\//.test(src) || src.charAt(0) === '/') return src
    var mediaBase = (window.MEDIA_BASE || '').replace(/\/$/, '')
    if (mediaBase) return mediaBase + '/' + src
    return pathPrefix + src
  }

  function appendLinkedText(el, text, links) {
    var remaining = text || ''
    var entries = Array.isArray(links)
      ? links
          .filter(function (link) {
            return link && link.text && link.url
          })
          .slice()
          .sort(function (a, b) {
            return b.text.length - a.text.length
          })
      : []

    if (!entries.length) {
      el.textContent = remaining
      return
    }

    while (remaining.length) {
      var nextIndex = -1
      var nextLink = null
      var nextEntryIndex = -1

      entries.forEach(function (link, entryIndex) {
        var index = remaining.indexOf(link.text)
        if (index === -1) return
        if (nextIndex === -1 || index < nextIndex) {
          nextIndex = index
          nextLink = link
          nextEntryIndex = entryIndex
        }
      })

      if (!nextLink || nextIndex === -1) {
        el.appendChild(document.createTextNode(remaining))
        break
      }

      if (nextIndex > 0) {
        el.appendChild(document.createTextNode(remaining.slice(0, nextIndex)))
      }

      var anchor = document.createElement('a')
      anchor.className = 'text-link'
      anchor.href = nextLink.url
      anchor.target = '_blank'
      anchor.rel = 'noopener noreferrer'
      anchor.textContent = nextLink.text
      el.appendChild(anchor)

      remaining = remaining.slice(nextIndex + nextLink.text.length)

      if (nextLink.once && nextEntryIndex !== -1) {
        entries.splice(nextEntryIndex, 1)
      }
    }
  }

  function smoothPlayerCorners(player) {
    var tries = 0
    // Chrome paints a dark AA fringe on rounded <video> layers. Transparent
    // host + clip-path alone is not enough — scale the media so the fringe
    // sits outside the clipped edge.
    // Use background-color (not background shorthand) so poster layers keep
    // their background-image.
    // Reel blocks already clip as one unit — don't round the player top or a
    // hairline gap shows between the title bar and the video.
    var flush = !!(
      player.closest &&
      (player.closest('.project-reel-block') ||
        player.closest('.project-media-section') ||
        player.classList.contains('project-reel-video'))
    )
    var cornerCss = flush
      ? ':host{background-color:transparent!important;overflow:hidden!important;' +
        'border-radius:0!important;clip-path:none!important;-webkit-clip-path:none!important}' +
        '.sp-player{background-color:transparent!important;overflow:hidden;border-radius:0}' +
        '.sp-video,.sp-asset{background-color:transparent!important;' +
        'transform:scale(1.04);transform-origin:center center;backface-visibility:hidden}' +
        '.sp-poster-layer{transform:scale(1.04);transform-origin:center center;' +
        'backface-visibility:hidden}' +
        '.sp-player:fullscreen .sp-video,.sp-player:fullscreen .sp-asset,' +
        '.sp-player:fullscreen .sp-poster-layer,' +
        '.sp-player:-webkit-full-screen .sp-video,.sp-player:-webkit-full-screen .sp-asset,' +
        '.sp-player:-webkit-full-screen .sp-poster-layer{transform:none}' +
        '.sp-player:fullscreen,.sp-player:-webkit-full-screen{background-color:#1e1e1e!important}'
      : ':host{background-color:transparent!important;overflow:hidden!important;' +
        'border-radius:var(--media-radius,14px);' +
        '-webkit-clip-path:inset(0 round var(--media-radius,14px));' +
        'clip-path:inset(0 round var(--media-radius,14px))}' +
        '.sp-player{background-color:transparent!important;overflow:hidden;' +
        'border-radius:inherit}' +
        '.sp-video,.sp-asset{background-color:transparent!important;' +
        'transform:scale(1.04);transform-origin:center center;' +
        'backface-visibility:hidden}' +
        '.sp-poster-layer{transform:scale(1.04);transform-origin:center center;' +
        'backface-visibility:hidden}' +
        '.sp-player:fullscreen .sp-video,.sp-player:fullscreen .sp-asset,' +
        '.sp-player:fullscreen .sp-poster-layer,' +
        '.sp-player:-webkit-full-screen .sp-video,.sp-player:-webkit-full-screen .sp-asset,' +
        '.sp-player:-webkit-full-screen .sp-poster-layer{transform:none}' +
        '.sp-player:fullscreen,.sp-player:-webkit-full-screen{background-color:#1e1e1e!important;' +
        'clip-path:none;-webkit-clip-path:none;border-radius:0}'

    function apply() {
      var root = player.shadowRoot
      if (!root) return false
      var existing = root.querySelector('[data-smooth-corner-style]')
      if (existing) {
        existing.textContent = cornerCss
        return true
      }
      var style = document.createElement('style')
      style.setAttribute('data-smooth-corner-style', '')
      style.textContent = cornerCss
      root.appendChild(style)
      return true
    }

    function tick() {
      if (apply() || tries > 90) return
      tries += 1
      requestAnimationFrame(tick)
    }

    if (window.customElements && customElements.whenDefined) {
      customElements.whenDefined('simple-player').then(tick)
    } else {
      tick()
    }
  }

  // simple-player ignores host `poster` and keeps .sp-asset at opacity:0 until
  // has-visible-frame — so inject a shadow poster layer that shows immediately.
  function applyPlayerPoster(player, posterUrl) {
    if (!posterUrl) return
    var tries = 0
    var safeUrl = String(posterUrl).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    var posterCss =
      '.sp-poster-layer{position:absolute;inset:0;z-index:0;margin:0;padding:0;border:0;' +
      'background-image:url("' +
      safeUrl +
      '");background-size:cover;background-position:center;background-repeat:no-repeat;' +
      'pointer-events:none;opacity:1;transition:opacity 160ms ease}' +
      '.sp-player.has-visible-frame .sp-poster-layer{opacity:0}'

    function apply() {
      var root = player.shadowRoot
      if (!root) return false
      var shell = root.querySelector('[data-sp-player]')
      var video = root.querySelector('video')
      if (!shell) return false

      if (video) video.setAttribute('poster', posterUrl)

      var style = root.querySelector('[data-poster-style]')
      if (!style) {
        style = document.createElement('style')
        style.setAttribute('data-poster-style', '')
        root.appendChild(style)
      }
      style.textContent = posterCss

      var layer = root.querySelector('[data-sp-poster-layer]')
      if (!layer) {
        layer = document.createElement('div')
        layer.className = 'sp-poster-layer'
        layer.setAttribute('data-sp-poster-layer', '')
        layer.setAttribute('aria-hidden', 'true')
        shell.insertBefore(layer, shell.firstChild)
      }
      return true
    }

    function tick() {
      if (apply() || tries > 90) return
      tries += 1
      requestAnimationFrame(tick)
    }

    if (window.customElements && customElements.whenDefined) {
      customElements.whenDefined('simple-player').then(tick)
    } else {
      tick()
    }
  }

  function hidePlayerChrome(player) {
    var tries = 0
    var chromeCss =
      '.sp-progress-cluster,.sp-overlay,.sp-button,.sp-control-tray,.sp-time,.sp-tray-time{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;height:0!important;width:0!important;overflow:hidden!important}'

    function apply() {
      var root = player.shadowRoot
      if (!root) return false

      var existing = root.querySelector('[data-no-chrome-style]')
      if (!existing) {
        var style = document.createElement('style')
        style.setAttribute('data-no-chrome-style', '')
        style.textContent = chromeCss
        root.appendChild(style)
      }

      var cluster = root.querySelector('.sp-progress-cluster')
      if (cluster) {
        cluster.style.display = 'none'
        cluster.setAttribute('hidden', '')
      }
      return !!cluster || tries > 10
    }

    function tick() {
      apply()
      if (tries > 90) return
      tries += 1
      requestAnimationFrame(tick)
    }

    if (window.customElements && customElements.whenDefined) {
      customElements.whenDefined('simple-player').then(tick)
    } else {
      tick()
    }
  }

  // Timeline + controls stay hidden until hover (desktop) / tap (touch).
  function hoverOnlyPlayerChrome(player) {
    var tries = 0
    var hoverCss =
      '.sp-progress-cluster,.sp-overlay,.sp-button,.sp-control-tray,.sp-time,.sp-tray-time{opacity:0!important;transition:opacity 160ms ease}' +
      ':host(:hover) .sp-progress-cluster,:host(:hover) .sp-overlay,:host(:hover) .sp-button,:host(:hover) .sp-control-tray,:host(:hover) .sp-time,:host(:hover) .sp-tray-time,' +
      '.sp-player.is-pointer-active .sp-progress-cluster,.sp-player.is-pointer-active .sp-overlay,.sp-player.is-pointer-active .sp-button,.sp-player.is-pointer-active .sp-control-tray,' +
      '.sp-player.is-controls-visible .sp-progress-cluster,.sp-player.is-controls-visible .sp-overlay,.sp-player.is-controls-visible .sp-button,.sp-player.is-controls-visible .sp-control-tray,' +
      '.sp-player.is-scrubbing .sp-progress-cluster{opacity:1!important}' +
      '.sp-player.is-loading:not(.has-loaded-once) .sp-progress-cluster{opacity:0!important}'

    function apply() {
      var root = player.shadowRoot
      if (!root) return false
      if (root.querySelector('[data-hover-chrome-style]')) return true
      var style = document.createElement('style')
      style.setAttribute('data-hover-chrome-style', '')
      style.textContent = hoverCss
      root.appendChild(style)
      return true
    }

    function tick() {
      if (apply() || tries > 90) return
      tries += 1
      requestAnimationFrame(tick)
    }

    if (window.customElements && customElements.whenDefined) {
      customElements.whenDefined('simple-player').then(tick)
    } else {
      tick()
    }
  }

  function lazyLoadPlayers(root) {
    var players = (root || document).querySelectorAll('simple-player[data-src]')
    if (!players.length) return

    // Attach once when near viewport. Light concurrency only — never pause /
    // re-set disable-autoplay on leave (that races simple-player's IO).
    var maxConcurrent = 3
    var activeCount = 0
    var pending = []

    function activate(player) {
      var src = player.getAttribute('data-src')
      if (!src || player.getAttribute('src')) return false
      player.setAttribute('src', src)
      player.removeAttribute('disable-autoplay')
      if (player.hasAttribute('data-no-chrome')) hidePlayerChrome(player)
      return true
    }

    function watchSettled(player, done) {
      var finished = false
      var tries = 0

      function finish() {
        if (finished) return
        finished = true
        done()
      }

      function bind() {
        var video = player.shadowRoot && player.shadowRoot.querySelector('video')
        if (video) {
          video.addEventListener('loadeddata', finish, { once: true })
          video.addEventListener('canplay', finish, { once: true })
          video.addEventListener('error', finish, { once: true })
          setTimeout(finish, 8000)
          return
        }
        if (tries > 90) {
          finish()
          return
        }
        tries += 1
        requestAnimationFrame(bind)
      }

      bind()
    }

    function pump() {
      while (activeCount < maxConcurrent && pending.length) {
        var player = pending.shift()
        if (!player || player.getAttribute('src')) continue
        if (!activate(player)) continue
        activeCount += 1
        watchSettled(player, function () {
          activeCount = Math.max(0, activeCount - 1)
          pump()
        })
      }
    }

    function requestLoad(player) {
      if (player.getAttribute('src') || player.getAttribute('data-load-queued') === '1') return
      player.setAttribute('data-load-queued', '1')
      pending.push(player)
      pump()
    }

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(players, requestLoad)
      return
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return
          requestLoad(entry.target)
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '320px 0px', threshold: 0.01 }
    )

    Array.prototype.forEach.call(players, function (player) {
      observer.observe(player)
    })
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
      '916': '9 / 16',
      '45': '4 / 5',
    }
    return ratios[aspect] || aspect || '16 / 9'
  }

  function validLinks(links) {
    if (!Array.isArray(links)) return []
    return links.filter(function (link) {
      return link && link.label && link.url && link.url !== '#'
    })
  }

  function appendText(parent, className, text) {
    if (!text) return
    var el = document.createElement('p')
    el.className = className
    el.textContent = text
    parent.appendChild(el)
  }

  function createMeta(label, value, inline) {
    if (!value) return
    var group = document.createElement('div')
    var labelEl = document.createElement('p')
    var valueEl = document.createElement('p')

    group.className = 'project-meta' + (inline ? ' project-meta--inline' : '')
    labelEl.className = 'project-meta-label'
    labelEl.textContent = label
    valueEl.className = 'project-meta-value'
    valueEl.textContent = value

    group.appendChild(labelEl)
    group.appendChild(valueEl)
    return group
  }

  function appendMeta(parent, label, value, inline) {
    var group = createMeta(label, value, inline)
    if (group) parent.appendChild(group)
  }

  function appendProjectFacts(parent) {
    var row = document.createElement('div')
    var role = createMeta('Role', project.role, true)
    var year = createMeta('Year', project.year, true)

    row.className = 'project-facts'
    if (role) row.appendChild(role)
    if (year) row.appendChild(year)
    if (row.children.length) parent.appendChild(row)
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  function visualTitle(item, index) {
    if (!item) return 'section ' + (index + 1)
    if (item.text) return item.text
    if (item.card && item.text) return item.text
    if (item.label) {
      return item.label.replace(project.title + ' - ', '').replace(' Reel', '').replace(' Video', '')
    }
    return isVideo(item) ? 'video' : 'image'
  }

  function projectSections() {
    var items = project && project.images && project.images.length ? project.images : [project && project.coverImage]
    var sections = [{ id: 'overview', title: 'overview' }]

    if (!project) return sections

    for (var index = 0; index < items.length; index += 1) {
      var item = items[index]
      var nextItem = items[index + 1]
      var title = visualTitle(item, index)

      if (!item) continue

      if (item.text && nextItem && isVideo(nextItem)) {
        sections.push({ id: 'section-' + slugify(title || index), title: title })
        index += 1
        continue
      }

      sections.push({ id: 'section-' + slugify(title + '-' + index), title: title })
    }

    return sections
  }

  function renderInfo() {
    if (!info) return
    info.innerHTML = ''

    if (!project) {
      appendText(info, 'project-title', 'Project not found')
      appendText(info, 'project-overview', 'The project you are looking for is not in the project data file.')
      return
    }

  }

  function createVisual(item) {
    if (item.placeholder) {
      var placeholder = document.createElement('div')

      placeholder.className = 'project-placeholder project-visual'
      placeholder.textContent = item.placeholder
      placeholder.style.aspectRatio = aspectValue(item.aspect || '169')
      placeholder.setAttribute('data-layout', item.layout || 'full')
      placeholder.setAttribute(
        'data-cursor-label',
        item.label || project.cursorLabel || project.title + ' - Placeholder'
      )

      return placeholder
    }

    if (item.card) {
      var card = document.createElement('div')
      var span = document.createElement('span')

      card.className =
        'media-card project-visual' +
        (item.card === 'display' ? ' media-card--display' : '') +
        aspectClass(item.aspect)
      card.setAttribute(
        'data-cursor-label',
        item.label || project.cursorLabel || project.title + ' - Detail'
      )
      if (item.layout) card.setAttribute('data-layout', item.layout)

      span.className = item.card === 'display' ? 'display-type' : 'wordmark'
      span.textContent = item.text || project.title
      card.appendChild(span)
      return card
    }

    if (item.text) {
      var textBlock = document.createElement('p')

      textBlock.className = 'project-visual project-text-visual'
      textBlock.setAttribute(
        'data-cursor-label',
        item.label || project.cursorLabel || project.title + ' - Text'
      )
      if (item.layout) textBlock.setAttribute('data-layout', item.layout)
      textBlock.textContent = item.text
      return textBlock
    }

    if (isVideo(item)) {
      var player = document.createElement('simple-player')

      player.className = 'media-video project-visual' + aspectClass(item.aspect || '169')
      player.setAttribute(
        'data-cursor-label',
        item.label || project.cursorLabel || project.title + ' - Video'
      )
      player.setAttribute('data-src', resolveAsset(item.src))
      player.setAttribute('aspect-ratio', aspectValue(item.aspect))
      player.setAttribute('aria-label', item.alt || project.title)
      player.setAttribute('disable-autoplay', '')
      player.style.aspectRatio = aspectValue(item.aspect)

      if (item.poster) {
        var posterUrl = resolveAsset(item.poster)
        player.setAttribute('poster', posterUrl)
        applyPlayerPoster(player, posterUrl)
      }
      if (item.controls) player.setAttribute('controls', '')
      if (item.showTime) player.setAttribute('show-time', '')
      if (item.pauseOnOverlayClick) player.setAttribute('pause-on-overlay-click', '')
      if (item.layout) player.setAttribute('data-layout', item.layout)
      smoothPlayerCorners(player)
      if (!item.controls) {
        player.setAttribute('data-no-chrome', '')
        hidePlayerChrome(player)
      } else if (slug === 'exploration' || item.hoverChrome) {
        hoverOnlyPlayerChrome(player)
      }

      return player
    }

    var figure = document.createElement('figure')
    var img = document.createElement('img')

    figure.className = 'media-image project-visual' + aspectClass(item.aspect || '43')
    figure.style.aspectRatio = aspectValue(item.aspect || '43')
    figure.setAttribute(
      'data-cursor-label',
      item.label || project.cursorLabel || project.title + ' - Image'
    )
    if (item.layout) figure.setAttribute('data-layout', item.layout)

    img.src = resolveAsset(item.src)
    img.alt = item.alt || project.title
    img.loading = 'lazy'

    figure.appendChild(img)
    return figure
  }

  function createReelBlock(titleItem, videoItem) {
    var block = document.createElement('section')
    var title = document.createElement('p')
    var video = createVisual(videoItem)

    block.className = 'project-reel-block project-visual'
    block.setAttribute(
      'data-cursor-label',
      videoItem.label || titleItem.label || project.cursorLabel || project.title + ' - Reel'
    )

    title.className = 'project-reel-title'
    title.textContent = titleItem.text

    video.classList.add('project-reel-video')

    block.appendChild(title)
    block.appendChild(video)
    return block
  }

  function createPageNav() {
    var nav = document.createElement('nav')
    var back = document.createElement('button')
    var home = document.createElement('a')

    nav.className = 'project-page-nav'
    nav.setAttribute('aria-label', 'Page navigation')

    back.className = 'chrome-link project-nav-back'
    back.type = 'button'
    back.textContent = 'back'
    back.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back()
        return
      }
      window.location.href = pathPrefix + 'index.html'
    })

    home.className = 'chrome-link project-nav-home'
    home.href = pathPrefix + 'index.html'
    home.textContent = 'home'

    nav.appendChild(back)
    nav.appendChild(home)
    return nav
  }

  function createChromeNav() {
    var nav = document.createElement('nav')
    var toggle = document.createElement('button')

    nav.className = 'chrome-row-nav'

    toggle.className = 'chrome-link theme-toggle js-theme-toggle'
    toggle.type = 'button'
    toggle.setAttribute('aria-label', 'Switch to dark mode')
    toggle.innerHTML =
      '<svg class="theme-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="nonzero" d="M12,22 C17.5228475,22 22,17.5228475 22,12 C22,6.4771525 17.5228475,2 12,2 C6.4771525,2 2,6.4771525 2,12 C2,17.5228475 6.4771525,22 12,22 Z M12,20.5 L12,3.5 C16.6944204,3.5 20.5,7.30557963 20.5,12 C20.5,16.6944204 16.6944204,20.5 12,20.5 Z"/></svg>'

    nav.appendChild(toggle)
    return nav
  }

  function createProjectHeader() {
    var fragment = document.createDocumentFragment()
    var header = document.createElement('header')
    var titleRow = document.createElement('div')
    var title = document.createElement('h1')
    var meta = document.createElement('p')
    var divider = document.createElement('div')
    var overview = document.createElement('section')
    var links = validLinks(project.links)

    header.className = 'project-article-header'
    header.id = 'overview'
    titleRow.className = 'project-chrome-row'
    title.className = 'project-title'
    title.textContent = project.title
    meta.className = 'project-article-meta'
    meta.textContent =
      (project.year ? project.year : '') +
      (project.role ? (project.year ? ' / ' : '') + project.role : '')

    titleRow.appendChild(title)
    titleRow.appendChild(createChromeNav())
    header.appendChild(titleRow)
    if (project.shortDescription) appendText(header, 'project-short', project.shortDescription)
    header.appendChild(meta)
    fragment.appendChild(header)

    divider.className = 'project-article-rule'
    fragment.appendChild(divider)

    overview.className = 'project-copy-section'

    function appendCopyGroup(labelText, fill) {
      var group = document.createElement('div')
      var groupLabel = document.createElement('p')

      group.className = 'project-overview-group'
      groupLabel.className = 'project-meta-label'
      groupLabel.textContent = labelText
      group.appendChild(groupLabel)
      fill(group)
      overview.appendChild(group)
    }

    if (project.overview) {
      appendCopyGroup('overview', function (group) {
        var copy = document.createElement('p')
        copy.className = 'project-overview'
        appendLinkedText(copy, project.overview, project.overviewLinks)
        group.appendChild(copy)
      })
    }

    if (project.scope) {
      appendCopyGroup('project scope', function (group) {
        var copy = document.createElement('p')
        copy.className = 'project-overview'
        appendLinkedText(copy, project.scope, project.scopeLinks)
        group.appendChild(copy)
      })
    }

    if (Array.isArray(project.credits) && project.credits.length) {
      appendCopyGroup('credits', function (group) {
        project.credits.forEach(function (credit) {
          var line = document.createElement('p')
          var name

          line.className = 'project-credit'
          line.appendChild(document.createTextNode(credit.role + ' — '))

          if (credit.url) {
            name = document.createElement('a')
            name.className = 'text-link'
            name.href = credit.url
            name.target = '_blank'
            name.rel = 'noopener noreferrer'
            name.textContent = credit.name
            line.appendChild(name)
          } else if (Array.isArray(credit.nameLinks) && credit.nameLinks.length) {
            name = document.createElement('span')
            name.className = 'muted'
            appendLinkedText(name, credit.name, credit.nameLinks)
            line.appendChild(name)
          } else {
            name = document.createElement('span')
            name.className = 'muted'
            name.textContent = credit.name
            line.appendChild(name)
          }

          group.appendChild(line)
        })
      })
    }

    if (links.length) {
      var linksList = document.createElement('p')
      linksList.className = 'project-link-list'
      links.forEach(function (link, index) {
        var anchor = document.createElement('a')
        anchor.className = 'text-link'
        anchor.href = link.url
        anchor.textContent = link.label
        linksList.appendChild(anchor)
        if (index < links.length - 1) linksList.appendChild(document.createTextNode(', '))
      })
      overview.appendChild(linksList)
    }

    fragment.appendChild(overview)
    return fragment
  }

  function createProjectTestimonial() {
    var section = document.createElement('section')
    var group = document.createElement('div')
    var quote = document.createElement('blockquote')
    var author = document.createElement('p')

    section.className = 'project-copy-section project-testimonial-section'
    group.className = 'project-overview-group'

    quote.className = 'project-testimonial'
    quote.textContent = project.testimonial.quote
    group.appendChild(quote)

    if (project.testimonial.author) {
      author.className = 'project-testimonial-author'
      author.textContent = '- ' + project.testimonial.author
      group.appendChild(author)
    }

    if (project.testimonial.note) {
      var note = document.createElement('p')
      note.className = 'project-testimonial-note'
      note.textContent = project.testimonial.note
      group.appendChild(note)
    }

    section.appendChild(group)
    return section
  }

  function wrapSection(id, title, child) {
    var section = document.createElement('section')
    var layout = child && child.getAttribute ? child.getAttribute('data-layout') : ''

    section.className =
      'project-media-section' +
      (layout ? ' project-media-section--' + layout : '')
    section.id = id

    section.appendChild(child)
    return section
  }

  function renderVisuals() {
    if (!visuals) return
    visuals.innerHTML = ''
    visuals.removeAttribute('aria-busy')
    if (!project) return

    var items = project.images && project.images.length ? project.images : [project.coverImage]
    var hasReelBlocks = false
    var hasGridBlocks = false
    var sections = projectSections().slice(1)

    var existingNav = document.querySelector('.project-page-nav')
    if (existingNav) existingNav.parentNode.removeChild(existingNav)
    visuals.parentNode.insertBefore(createPageNav(), visuals)

    visuals.appendChild(createProjectHeader())

    for (var index = 0; index < items.length; index += 1) {
      var item = items[index]
      var nextItem = items[index + 1]
      var section = sections.shift()

      if (!item) continue

      if (item.placeholder || item.layout) hasGridBlocks = true

      if (item.text && nextItem && isVideo(nextItem)) {
        visuals.appendChild(wrapSection(section.id, section.title, createReelBlock(item, nextItem)))
        hasReelBlocks = true
        index += 1
        continue
      }

      visuals.appendChild(wrapSection(section.id, section.title, createVisual(item)))
    }

    if (project.testimonial) {
      visuals.appendChild(createProjectTestimonial())
    }

    visuals.classList.toggle('project-visuals--reels', hasReelBlocks)
    visuals.classList.toggle('project-visuals--grid', hasGridBlocks)
    lazyLoadPlayers(visuals)
  }

  function renderProjectNav() {
  }

  if (project) {
    document.title = project.title + ' - Ayush'
    var description = document.querySelector('meta[name="description"]')
    if (description && project.shortDescription) {
      description.setAttribute('content', project.shortDescription)
    }
  }

  renderInfo()
  renderVisuals()
  renderProjectNav()
})()
