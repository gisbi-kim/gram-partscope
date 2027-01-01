// Keep the full 3D scene and the FCC image under a single orthographic
// transform. Avoid fitting to the current bounding box or a moving fan.
export const frame = { x: 462, y: 289, width: 812, height: 572 }
export function layout(view, scale, width, height, percent, split) {
  const w = frame.width * scale,
    h = frame.height * scale
  const left = width / 2 + (frame.x - view.x) * scale - w / 2
  const top = height / 2 + (frame.y - view.y) * scale - h / 2
  const start = Math.max(0, left),
    end = Math.min(width, left + w)
  const boundary = start + (end - start) * (1 - percent / 100)
  const cut = percent === 0 ? w : percent === 100 ? 0 : boundary - left
  return { left, top, w, h, boundary, clip: split ? cut : 0, opacity: split ? 1 : percent / 100 }
}

export function comparison({ article, stage, points, cameraAt, cam, controls, unit, onRegionChange }) {
  const $ = (s) => article.querySelector(s)
  const mix = $('#mix'),
    photo = $('#photo'),
    region = $('#region')
  const guide = $('#guide'),
    readout = $('#pointReadout'),
    divider = $('#divider')
  const views = {
    all: { ...frame, zoom: 1 },
    ssd: { x: 617, y: 223, zoom: 1.83 },
    cool: { x: 462, y: 139, zoom: 1.18 },
    pack: { x: 457, y: 405, zoom: 1.23 },
  }
  for (const [i, point] of points.filter((p) => p.fig === 33).entries()) {
    const [x, y] = point.ref
    const key = 'p' + i
    views[key] = { x, y, point, zoom: point.label.includes('팬') ? 3.1 : 5.2 }
    region.querySelector('optgroup').append(new Option(point.label, key))
  }
  let split = false
  let bounds = { start: 0, end: 1 }
  const active = () => article.classList.contains('pic')
  function draw() {
    if (!active()) return
    const view = views[region.value]
    const width = stage.clientWidth,
      height = stage.clientHeight
    if (!width || !height) return
    const live = {
      x: frame.x + controls.target.x / unit,
      y: frame.y - controls.target.y / unit,
    }
    const scale = (width / (cam.right - cam.left)) * cam.zoom * unit
    const pct = Number(mix.value)
    const { left, top, w, h, boundary, clip, opacity } = layout(live, scale, width, height, pct, split)
    bounds = { start: Math.max(0, left), end: Math.min(width, left + w) }
    Object.assign(photo.style, {
      left: left + 'px',
      top: top + 'px',
      width: w + 'px',
      height: h + 'px',
      opacity,
      clipPath: 'inset(0 0 0 ' + clip + 'px)',
    })
    divider.hidden = !split
    divider.setAttribute('aria-valuenow', String(pct))
    divider.setAttribute('aria-valuemin', '0')
    divider.setAttribute('aria-valuemax', '100')
    Object.assign(divider.style, { left: boundary + 'px', top: top + 'px', height: h + 'px' })
    const handle = divider.querySelector('.handle')
    if (handle) {
      const visibleTop = Math.max(0, top)
      const visibleBottom = Math.min(height, top + h)
      const clampedY = Math.max(28, Math.min(h - 28, (visibleTop + visibleBottom) / 2 - top))
      handle.style.top = clampedY + 'px'
    }
    const badgeTop = Math.max(12, Math.min(h - 36, Math.max(0, top) + 136 - top))
    for (const cls of ['.badge-left', '.badge-right']) {
      const badge = divider.querySelector(cls)
      if (badge) badge.style.top = badgeTop + 'px'
    }
    $('#pct').value = pct + '%'
    const point = view.point
    guide.hidden = readout.hidden = !point
    if (point) {
      const [mx, my] = point.model
      const [rx, ry] = point.ref
      guide.style.left = width / 2 + (rx - live.x) * scale + 'px'
      guide.style.top = height / 2 + (ry - live.y) * scale + 'px'
      guide.style.setProperty('--dx', (mx - rx) * scale + 'px')
      guide.style.setProperty('--dy', (my - ry) * scale + 'px')
      readout.innerHTML =
        '<span>○ 사진</span><span>＋ 모델</span>' +
        point.err.toFixed(1) +
        ' px' +
        (point.axis === 'Y' ? ' (Y)' : '')
    }
  }
  function position() {
    const view = views[region.value]
    cameraAt([0, 0, 1], [(view.x - frame.x) * unit, (frame.y - view.y) * unit, 0], view.zoom)
    draw()
  }
  function setSplit(value) {
    split = value
    $('#wipe').setAttribute('aria-pressed', String(split))
    $('#wipe').classList.toggle('on', split)
    mix.setAttribute('aria-label', split ? '실물 사진 너비 비율' : '실물 사진 불투명도')
    draw()
  }
  let dragId = null
  function updateFromClientX(clientX) {
    const rect = stage.getBoundingClientRect()
    const span = Math.max(1, bounds.end - bounds.start)
    const ratio = (clientX - rect.left - bounds.start) / span
    const pct = Math.max(0, Math.min(100, Math.round((1 - ratio) * 100)))
    mix.value = String(pct)
    draw()
  }
  divider.onpointerdown = (e) => {
    if (!split) return
    e.preventDefault()
    e.stopPropagation()
    dragId = e.pointerId
    divider.setPointerCapture(dragId)
    divider.classList.add('dragging')
    updateFromClientX(e.clientX)
  }
  divider.onpointermove = (e) => {
    if (dragId !== e.pointerId) return
    e.stopPropagation()
    updateFromClientX(e.clientX)
  }
  divider.onpointerup = divider.onpointercancel = (e) => {
    if (dragId !== e.pointerId) return
    e.stopPropagation()
    divider.classList.remove('dragging')
    dragId = null
  }
  divider.onkeydown = (e) => {
    if (!split) return
    const step = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      mix.value = String(Math.min(100, Number(mix.value) + step))
      draw()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      mix.value = String(Math.max(0, Number(mix.value) - step))
      draw()
    }
  }
  region.onchange = () => {
    position()
    onRegionChange?.(region.value)
  }
  mix.oninput = draw
  $('#wipe').onclick = () => setSplit(!split)
  $('#photoOnly').onclick = () => {
    mix.value = 100
    draw()
  }
  $('#modelOnly').onclick = () => {
    mix.value = 0
    draw()
  }
  function start(value) {
    region.value =
      typeof value === 'string' && Object.hasOwn(views, value)
        ? value
        : Object.keys(views).find((k) => views[k].point === value) || 'all'
    mix.value = '55'
    setSplit(false)
    position()
  }
  return { active, draw, start, resetView: position }
}
