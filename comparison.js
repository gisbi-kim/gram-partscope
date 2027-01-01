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

export function comparison({ article, stage, points, cameraAt, cam, unit }) {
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
  const active = () => article.classList.contains('pic')
  function draw() {
    if (!active()) return
    const view = views[region.value]
    const scale = (stage.clientWidth / (cam.right - cam.left)) * cam.zoom * unit
    const pct = Number(mix.value)
    const { left, top, w, h, boundary, clip, opacity } = layout(
      view,
      scale,
      stage.clientWidth,
      stage.clientHeight,
      pct,
      split,
    )
    Object.assign(photo.style, {
      left: left + 'px',
      top: top + 'px',
      width: w + 'px',
      height: h + 'px',
      opacity,
      clipPath: 'inset(0 0 0 ' + clip + 'px)',
    })
    divider.hidden = !split || pct === 0 || pct === 100
    Object.assign(divider.style, { left: boundary + 'px', top: top + 'px', height: h + 'px' })
    $('#pct').value = pct + '%'
    const point = view.point
    guide.hidden = readout.hidden = !point
    if (point) {
      const [x, y] = point.model
      guide.style.setProperty('--dx', (x - view.x) * scale + 'px')
      guide.style.setProperty('--dy', (y - view.y) * scale + 'px')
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
  region.onchange = position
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
  return { active, draw, start }
}
