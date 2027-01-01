// A model unit is one pixel in the rotated Fig. 33 reference plane.
// Only the width is calibrated. Height and concealed geometry are estimates.
export const mmPerUnit = 357.7 / 812
export const photoPDF =
  'https://device.report/m/a818041a0f6cdedcd79fec0d1a3ca5cbf1449afea407b92ba81d3e89a3490a69.pdf'
export const figureURL = (n) =>
  n === 33 ? 'fig33.jpeg' : photoPDF + '#page=' + (1 + Math.floor((n - 32) / 2))

// Original 1266 x 950 photo, rotated counter-clockwise. Use exactly the
// same transform for the rendered overlay, measurements and callouts.
export const fromPhoto = (u, v) => [v, 632 - u]
export function fromChassis(u, v) {
  const w = 1 - 0.0000056639544 * u - 0.00000112540162 * v
  return [
    (0.719777797 * u - 0.000976848606 * v + 14.3103388) / w,
    (-0.00131152019 * u + 0.724932485 * v - 57.0945939) / w,
  ]
}

function section(group, x) {
  // Cable & pipe are merged into local coordinates before the viewer
  // applies group transforms. Ignore screw heads, view and explosion.
  let min = Infinity,
    max = -Infinity
  for (const o of group.children) {
    if (o.userData.fastener) continue
    const {
      index,
      attributes: { position: p },
    } = o.geometry
    const vertex = (i) => (index ? index.getX(i) : i)
    for (let i = 0; i < (index?.count ?? p.count); i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = vertex(i + j),
          b = vertex(i + ((j + 1) % 3))
        const u = p.getX(a) + 462,
          v = p.getX(b) + 462
        if (u === v || x < Math.min(u, v) || x > Math.max(u, v)) continue
        const y = 289 - (p.getY(a) + ((p.getY(b) - p.getY(a)) * (x - u)) / (v - u))
        min = Math.min(min, y)
        max = Math.max(max, y)
      }
    }
  }
  if (!Number.isFinite(min + max)) throw Error('Missing section ' + group.name)
  return (min + max) / 2
}

const rulers = [
  // part name, figure, object px, ruler px, labelled ruler length (mm)
  ['배터리 팩', 34, 1116, 1005, 250],
  ['메인보드', 38, 1045, 1044, 230],
  ['I/O 보드', 36, 1085, 915, 100],
]

export function measurements(parts, items) {
  const group = (name) => parts.find((p) => p.name === name).g
  const lengths = rulers.map(([name, fig, pixels, scale, mm]) => {
    const ref = (pixels * mm) / scale,
      model = group(name).userData.plan * mmPerUnit
    return { name, fig, pixels, scale, mm, ref, model, err: Math.abs(model - ref) }
  })
  const points = []
  function point(label, ref, model, fig = 33, axis = 'XY') {
    const err = Math.hypot(model[0] - ref[0], model[1] - ref[1])
    points.push({ label, ref, model, fig, axis, err })
  }
  for (const [side, u, v] of [
    ['좌측', 467, 214],
    ['우측', 485, 719],
  ]) {
    const [x, y] = group(side + ' 냉각팬').userData.pivot
    point(side + ' 팬 중심', fromPhoto(u, v), [462 + x, 289 - y])
  }
  for (const [name, label, x, u] of [
    ['히트파이프', '히트파이프 왼쪽', 210, 575],
    ['히트파이프', '히트파이프 중앙', 500, 510],
    ['히트파이프', '히트파이프 오른쪽', 715, 577],
    ['I/O 플렉스 케이블', 'I/O 리본', 228, 358],
  ])
    point(label, fromPhoto(u, x), [x, section(group(name), x)], 33, 'Y')

  for (const [name, label, ref] of [
    ['M.2 SSD', '중앙 SSD 고정점', [600, 192]],
    ['보조 M.2 SSD', '보조 SSD 고정점', [824, 258]],
  ]) {
    const { x, y } = items.find((i) => i.group.name === name && i.name === '십자 나사')
    point(label, ref, [x, y])
  }

  // Use two separate references. The blue mounts in the assembled image
  // have noticeable perspective error, especially at the bottom corners.
  for (const [side, blue, base] of [
    [
      '좌측',
      [
        [115, 395],
        [89, 534],
      ],
      [
        [142, 629],
        [105, 820],
      ],
    ],
    [
      '우측',
      [
        [804, 402],
        [837, 544],
      ],
      [
        [1092, 625],
        [1133, 813],
      ],
    ],
  ]) {
    const mounts = items
      .filter((i) => i.group.name === side + ' 스피커' && i.name === '십자 나사')
      .sort((a, b) => a.y - b.y)
    for (const [j, uv] of base.entries()) {
      const { x, y } = mounts[j],
        label = side + ' 스피커 ' + (j ? '하단' : '상단')
      point(label, blue[j], [x, y])
      point(label, fromChassis(...uv), [x, y], 53)
    }
  }
  return { lengths, points }
}

export function renderAudit(parts, data, focusPoint) {
  const $ = (sel) => document.querySelector(sel)
  const fmt = (n) => n.toFixed(1)
  const link = (fig, txt) =>
    '<a target="_blank" rel="noopener" href="' + figureURL(fig) + '">' + txt + ' ↗</a>'
  const { lengths, points } = data
  const peak = (rows) => fmt(Math.max(...rows.map((r) => r.err)))
  $('#lengthMax').textContent = peak(lengths) + ' mm'
  $('#rows').innerHTML = lengths
    .map(
      ({ name, fig, model, ref, err }) =>
        '<tr><td>' +
        link(fig, name + ' · ' + fig) +
        '</td><td>' +
        fmt(ref) +
        '</td><td>' +
        fmt(model) +
        '</td><td>' +
        fmt(err) +
        '</td><td>' +
        fmt((100 * err) / ref) +
        '%</td></tr>',
    )
    .join('')
  $('#rulers').textContent = lengths
    .map(({ name, pixels, scale, mm }) => name + ' ' + pixels + ' px × ' + mm + ' mm / ' + scale + ' px')
    .join(' · ')
  for (const fig of [33, 53]) {
    const list = points.filter((p) => p.fig === fig)
    $('#max' + fig).textContent = peak(list) + ' px'
    const body = $('#measure' + fig)
    body.innerHTML = list
      .map(({ label, ref, model, err, axis }) => {
        const coord = (p) => (axis === 'Y' ? fmt(p[1]) : p.map(fmt).join(', '))
        const name = label + (axis === 'Y' ? ' Y' : '')
        const caption = fig === 33 ? '<button type="button">' + name + ' ›</button>' : link(fig, name)
        return (
          '<tr><td>' +
          caption +
          '</td><td>' +
          coord(ref) +
          '</td><td>' +
          coord(model) +
          '</td><td>' +
          fmt(err) +
          '</td></tr>'
        )
      })
      .join('')
    body.querySelectorAll('button').forEach((el, i) => (el.onclick = () => focusPoint(list[i])))
  }
  const maps = parts.flatMap((p) =>
    p.g.children.filter((o) => o.material.map && !o.material.map.isCanvasTexture),
  )
  $('#materialCheck').textContent = parts.length + '개 그룹 · 외부 이미지 맵 ' + maps.length + '개'
}
