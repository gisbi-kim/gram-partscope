import { measurements, renderAudit, figureURL, mmPerUnit } from './audit26.js'
import { comparison } from './comparison.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { items } from './electronics.js'
import { parts } from './model26.js'
const $ = (s) => document.querySelector(s),
  stage = $('#stage'),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000),
  r = new T.WebGLRenderer({ antialias: true, alpha: true })
const data = measurements(parts, items)
stage.append(r.domElement)
r.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  document.body.classList.add('failed')
  $('#fallback').hidden = false
})
r.domElement.addEventListener('webglcontextrestored', () => {
  document.body.classList.remove('failed')
  $('#fallback').hidden = true
  render()
})
r.setPixelRatio(Math.min(devicePixelRatio, 2))
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFSoftShadowMap
const controls = new OrbitControls(cam, r.domElement)
controls.minZoom = 0.25
controls.maxZoom = 140
controls.zoomToCursor = true
scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture
scene.environmentIntensity = 0.35
scene.add(new T.HemisphereLight(0xf4f7ff, 0x949fae, 0.47))
let sun = new T.DirectionalLight(0xfff7ed, 1.72)
sun.position.set(-480, 390, 480)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -510, right: 510, top: 510, bottom: -510, near: 10, far: 1600 })
sun.shadow.normalBias = 0.2
sun.shadow.bias = -0.00008
scene.add(sun)
let rim = new T.DirectionalLight(0xbad7ff, 0.88)
rim.position.set(300, -60, 120)
scene.add(rim)
// Geometry is static in each group. Translations used to explode a view
// should never trigger a complete vertex scan every animation frame.
const boundsAtRest = new Map()
for (const p of parts) {
  scene.add(p.g)
  boundsAtRest.set(p, new T.Box3().setFromObject(p.g, true))
}
let plane = new T.Mesh(new T.PlaneGeometry(1200, 1000), new T.ShadowMaterial({ opacity: 0.21 }))
plane.receiveShadow = true
scene.add(plane)
let sel = null,
  solo = null,
  amount = 0,
  dirty = true,
  range = $('#slider input'),
  side = $('aside'),
  article = $('article')
function render() {
  dirty = true
}
let compare, anim
const compact = matchMedia('(max-width:850px)')
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)')
function setSidebar(hidden) {
  side.classList.toggle('hide', hidden)
  $('#menu').setAttribute('aria-expanded', String(!hidden))
}
function dismissSidebar() {
  if (compact.matches) setSidebar(true)
}
compact.onchange = () => setSidebar(compact.matches)

let navigating = false
function syncHash(hash) {
  if (navigating) return
  const target = hash || location.pathname + location.search
  if ((hash || '') !== location.hash) history.replaceState(null, '', target)
}
controls.addEventListener('change', () => {
  compare?.draw()
  render()
})
function size() {
  const w = stage.clientWidth,
    h = stage.clientHeight
  if (!w || !h) return
  r.setSize(w, h)
  const reserveX = w > 700 ? 144 : 24
  const reserveY = h < 470 ? 120 : compact.matches ? 224 : 204
  const scale = Math.max(0.12, Math.min((w - reserveX) / 595, (h - reserveY) / 400))
  cam.left = -(cam.right = w / scale / 2)
  cam.bottom = -(cam.top = h / scale / 2)
  cam.updateProjectionMatrix()
  compare?.draw()
  render()
}
function orient(v) {
  cam.position.copy(controls.target).add(v.normalize().multiplyScalar(1400))
  controls.update()
  render()
}
function fit() {
  if (macro) {
    if (isolated) component(chosen, true)
    else inspect(activeIndex)
    return
  }
  const bounds = new T.Box3()
  for (const p of parts) if (p.g.visible) bounds.union(boundsAtRest.get(p).clone().translate(p.g.position))
  if (bounds.isEmpty()) {
    render()
    return
  }
  const center = bounds.getCenter(new T.Vector3()),
    v = cam.position.clone().sub(controls.target)
  controls.target.copy(center)
  cam.position.copy(center).add(v)
  cam.zoom = 1 / (1 + 0.62 * amount)
  if (solo || kit >= 0) {
    const projected = new T.Box3()
    const inv = cam.quaternion.clone().invert()
    for (const p of parts)
      if (p.g.visible) {
        const box = boundsAtRest.get(p).clone().translate(p.g.position).translate(center.clone().negate())
        projected.union(box.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(inv)))
      }
    const size = projected.getSize(new T.Vector3())
    cam.zoom = Math.min(65, 515 / size.x, (kit >= 0 ? 300 : 325) / size.y)
  }
  cam.updateProjectionMatrix()
  controls.update()
  render()
}
function home() {
  cam.up.set(0, 1, 0)
  orient(new T.Vector3(0.17, -0.56, 1))
  fit()
}
function axis() {
  let html = ''
  ;['X', 'Y', 'Z'].forEach((t, i) => {
    let v = new T.Vector3().setComponent(i, 1).applyQuaternion(cam.quaternion.clone().invert()),
      x = 43 + v.x * 30,
      y = 43 - v.y * 30,
      c = ['#f37c86', '#79db9d', '#76acf7'][i]
    html +=
      '<path d="M43 43L' +
      x +
      ' ' +
      y +
      '" stroke="' +
      c +
      '" stroke-width="2"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="8" fill="' +
      c +
      '"/><text x="' +
      x +
      '" y="' +
      (y + 3.5) +
      '" text-anchor="middle" font-size="10" font-weight="bold">' +
      t +
      '</text>'
  })
  $('#axis svg').innerHTML = html + '<circle cx="43" cy="43" r="4" fill="#cad4e2"/>'
}
let spinning = false,
  last = 0
const fans = parts.filter((p) => p.icon === 'fan')
fans.forEach((p, i) => {
  const [x, y] = p.g.userData.pivot
  for (let o of p.g.children) {
    o.geometry.translate(-x, -y, 0)
    o.position.set(x, y, 0)
  }
})
$('#spin').onclick = () => {
  spinning = !spinning
  $('#spin').classList.toggle('on', spinning)
  $('#spin').setAttribute('aria-pressed', String(spinning))
}
function loop(time = 0) {
  requestAnimationFrame(loop)
  if (
    spinning &&
    fans.some((f) => f.g.visible) &&
    !compare.active() &&
    !document.querySelector('dialog[open]')
  ) {
    fans.forEach((p, i) =>
      p.g.children.forEach((o) => (o.rotation.z += (i ? 1 : -1) * Math.min(50, time - last) * 0.00068)),
    )
    dirty = true
  }
  last = time
  if (!dirty) return
  dirty = false
  r.render(scene, cam)
  axis()
  $('#zoom').textContent = Math.round(cam.zoom * 100) + '%'
}
function icon(name) {
  return '<i data-lucide="' + name + '"></i>'
}
const groups = []
for (let cat of [
  '냉각 시스템',
  '회로 및 저장장치',
  '전원 및 오디오',
  '배선 및 연결부',
  '프레임 및 체결부',
]) {
  let d = document.createElement('details'),
    list = parts.filter((p) => p.cat == cat)
  d.open = true
  d.innerHTML = '<summary>' + icon('chevron-down') + cat + '<code>' + list.length + '</code></summary>'
  $('#tree').append(d)
  groups.push(d)
  for (let p of list) {
    const row = document.createElement('div')
    row.className = 'row'
    p.row = row
    row.innerHTML =
      '<button class="choose">' + icon(p.icon) + p.name + '</button><button class="eye"></button>'
    d.append(row)
    row.querySelector('.choose').onclick = () => {
      cancelAnimationFrame(anim)
      if (kit >= 0 && kits[kit][5].includes(p.name)) {
        const was = solo && solo !== p
        if (was) solo = null
        p.hidden = false
        select(p)
        if (was) spacing(+range.value / 100, true)
        dismissSidebar()
        return
      }
      if (macro || kit >= 0 || compare.active()) reset(false)
      const was = solo && solo !== p
      if (was) solo = null
      p.hidden = false
      select(p)
      if (was) home()
      dismissSidebar()
    }
    row.querySelector('.eye').onclick = () => {
      cancelAnimationFrame(anim)
      const hidden = p.g.visible
      if (macro || kit >= 0 || compare.active()) reset(false)
      const was = solo
      solo = null
      p.hidden = hidden
      select(p.hidden && sel === p ? null : sel)
      if (was) home()
    }
  }
}
$('#count').textContent = parts.length
function select(p) {
  sel = p
  plane.visible = kit < 0 && !macro && !solo && amount < 0.15
  for (let q of parts) {
    q.g.visible = solo ? q === solo : !q.hidden
    q.row.classList.toggle('on', q === sel)
    q.row.classList.toggle('off', !q.g.visible)
    const eye = q.row.querySelector('.eye')
    if (eye.dataset.visible !== String(q.g.visible)) {
      eye.dataset.visible = String(q.g.visible)
      eye.title = q.name + (q.g.visible ? ' 숨기기' : ' 표시')
      eye.setAttribute('aria-label', eye.title)
      eye.innerHTML = icon(q.g.visible ? 'eye' : 'eye-off')
    }
    q.row.querySelector('.choose').setAttribute('aria-pressed', String(q === sel))
    q.g.children.forEach((o) => o.material.emissive.setHex(q === p && !solo ? 0x00453f : 0))
  }
  $('#detail').innerHTML = p
    ? '<button class="close" aria-label="선택 닫기">' +
      icon('x') +
      '</button><b>' +
      p.name +
      '</b><p>' +
      p.desc +
      '</p><div><button id="isolate">' +
      (solo ? '전체로 복귀' : '단독 보기') +
      '</button><button id="hide">숨기기</button></div>'
    : ''
  if (p) {
    const figure = p.desc.match(/^Fig\. (\d+)/)
    if (figure)
      $('#detail p').insertAdjacentHTML(
        'beforeend',
        ' <a href="' + figureURL(+figure[1]) + '" target="_blank" rel="noopener">사진 ↗</a>',
      )
    if (p.name === '보조 M.2 SSD' || p.name === 'M.2 SSD' || p.name === 'M.2 확장 슬롯') {
      $('#detail div').insertAdjacentHTML('beforeend', '<button id="ssdCompare">대조</button>')
      $('#ssdCompare').onclick = () => openPhoto('ssd')
    }
    $('#isolate').onclick = () => {
      solo = solo ? null : p
      select(p)
      if (solo && (solo === parts.at(-1) || ['온보드 메모리', '배터리 후면 덮개'].includes(solo.name))) {
        orient(new T.Vector3(0, -0.18, -1))
        fit()
      } else if (solo) home()
      else returnToView()
    }
    $('#hide').onclick = () => {
      let was = solo
      solo = null
      p.hidden = true
      select(null)
      if (was) fit()
    }
    $('.close').onclick = clear
  }
  lucide.createIcons()
  render()
}
function returnToView() {
  if (kit >= 0) spacing(+range.value / 100, true)
  else {
    cam.up.set(0, 1, 0)
    orient(new T.Vector3(0.17, -0.56, 1))
    fit()
  }
}
function clear() {
  let was = solo
  solo = null
  select(null)
  if (was) returnToView()
}
function restore() {
  leaveKit()
  quitMacro()
  solo = null
  parts.forEach((p) => (p.hidden = p.initial))
  select(null)
}
function photo(on) {
  article.classList.toggle('pic', on)
  controls.enabled = true
  controls.enableRotate = !on
  controls.enableZoom = true
  controls.enablePan = true
  for (const [id, active] of Object.entries({
    original: on,
    assembled: !on && !amount && !macro && kit < 0,
    exploded: !on && !!amount && !macro && kit < 0,
    mechanical: !on && kit >= 0,
    macro: !on && macro,
  })) {
    const button = $('#' + id)
    button.classList.toggle('on', active)
    button.setAttribute('aria-pressed', String(active))
  }
}
function updateSlider(v) {
  range.value = Math.round(v * 100)
  $('#slider output').textContent = range.value + '%'
  range.style.background =
    'linear-gradient(to right,#50dfd1 ' + range.value + '%,#414b58 ' + range.value + '%)'
}
function explode(v, change = true) {
  amount = v
  updateSlider(v)
  for (let p of parts) p.g.position.copy(p.d).multiplyScalar(v)
  plane.position.z = -19 - v * 115
  plane.visible = !solo && v < 0.15
  photo(false)
  if (change) orient(new T.Vector3(0.17 + 0.17 * v, -0.56 - 0.46 * v, 1 - 0.18 * v))
  fit()
}
function animate(v) {
  dismissSidebar()
  cancelAnimationFrame(anim)
  restore()
  syncHash(v ? '#exploded' : '')
  if (reduceMotion.matches || amount === v) {
    explode(v)
    return
  }
  let t = performance.now(),
    from = amount
  function step(now) {
    let k = T.MathUtils.clamp((now - t) / 650, 0, 1)
    explode(from + (v - from) * k * k * (3 - 2 * k))
    if (k < 1) anim = requestAnimationFrame(step)
  }
  anim = requestAnimationFrame(step)
}
range.oninput = () => {
  cancelAnimationFrame(anim)
  if (kit >= 0) {
    spacing(+range.value / 100)
    return
  }
  explode(+range.value / 100)
}
$('#assembled').onclick = () => animate(0)
$('#exploded').onclick = () => animate(1)
$('#original').onclick = () => (compare.active() ? reset() : openPhoto())
function openPhoto(target = 'all') {
  reset(false)
  dismissSidebar()
  photo(true)
  plane.visible = false
  compare.start(target)
  syncHash(target === 'ssd' ? '#compare-ssd' : '#compare')
}
$('#audit').onclick = () => {
  $('#report').showModal()
  $('#report').scrollTop = 0
}
$('#dismiss').onclick = () => $('#report').close()
$('#info').onclick = () => $('#about').showModal()
$('#close').onclick = () => $('#about').close()
$('#all').onclick = () => {
  cancelAnimationFrame(anim)
  if (macro || kit >= 0 || compare.active()) {
    reset(false)
    return
  }
  restore()
  explode(amount)
}
$('#menu').onclick = () => setSidebar(!side.classList.contains('hide'))
function reset(clearSearch = true) {
  tip.textContent = ''
  document.querySelector('dialog[open]')?.close()
  if (spinning) $('#spin').click()
  for (const fan of fans) for (const o of fan.g.children) o.rotation.z = 0
  cancelAnimationFrame(anim)
  if (clearSearch) {
    $('#query').value = ''
    $('#query').oninput()
    dismissSidebar()
  }
  restore()
  explode(0)
}
$('#reset').onclick = () => {
  reset()
  syncHash('')
}
$('#back').onclick = () => {
  cam.up.set(0, 1, 0)
  if (macro) {
    orient(new T.Vector3(0, 0, -1))
    return
  }
  orient(new T.Vector3(0, 0, -1))
  fit()
}
$('#fit').onclick = () => {
  if (compare.active()) compare.resetView()
  else fit()
}
$('#topview').onclick = () => {
  cam.up.set(0, 1, 0)
  if (macro) {
    orient(new T.Vector3(0, 0, 1))
    return
  }
  orient(new T.Vector3(0, 0, 1))
  fit()
}
$('#iso').onclick = () => {
  cam.up.set(0, 1, 0)
  if (macro) {
    orient(new T.Vector3(0.75, -1, 1))
    return
  }
  orient(new T.Vector3(0.75, -1, 1))
  fit()
}
for (let id of ['plus', 'minus'])
  $('#' + id).onclick = () => {
    cam.zoom = T.MathUtils.clamp(cam.zoom * (id == 'plus' ? 1.3 : 1 / 1.3), 0.25, 140)
    cam.updateProjectionMatrix()
    render()
  }
if (!document.fullscreenEnabled) $('#full').hidden = true
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    $('#full').title = '이 브라우저에서는 전체 화면을 사용할 수 없습니다'
  }
}
const aliases = {
  프로세서: 'cpu ultra x7 358h',
  '온보드 메모리': 'ram dram lpddr5x 램',
  '무선 모듈': 'wi-fi wifi wlan be211 블루투스',
  메인보드: 'motherboard pcb 메인 기판',
  'I/O 보드': '보조 기판 io',
  '배터리 팩': 'battery 77wh',
  '하판 덮개': 'cover bottom',
  '입출력 포트': 'usb hdmi 썬더볼트 thunderbolt',
}
const normalize = (s) => s.toLowerCase().replace(/[.\s\/\-]/g, '')
$('#query').oninput = () => {
  const q = normalize($('#query').value)
  let total = 0
  for (const p of parts) {
    const match = normalize(
      [
        p.name,
        p.cat,
        p.desc,
        aliases[p.name] || '',
        p.name.includes('팬') ? 'fan' : '',
        p.name.includes('스피커') ? 'speaker' : '',
      ].join(' '),
    ).includes(q)
    p.row.classList.toggle('hide', !match)
    if (match) total++
  }
  for (const d of groups) {
    const count = d.querySelectorAll('.row:not(.hide)').length
    d.open = true
    d.hidden = !count
    d.querySelector('code').textContent = count
  }
  $('#count').textContent = q ? total + ' / ' + parts.length : total
  $('#empty').hidden = !!total
  $('#tree').scrollTop = 0
}
$('#empty button').onclick = () => {
  $('#query').value = ''
  $('#query').oninput()
  $('#query').focus()
}
let down,
  ray = new T.Raycaster(),
  tip = $('#tip')
const inspection = document.createElement('div')
inspection.id = 'inspection'
article.append(inspection)
let showInk = true
const inkButton = document.createElement('button')
inkButton.id = 'inkButton'
inkButton.textContent = '인쇄 숨기기'
inkButton.title = '기판 배선과 표면 인쇄 표시 전환'
article.append(inkButton)
inkButton.onclick = () => {
  showInk = !showInk
  inkButton.textContent = showInk ? '인쇄 숨기기' : '인쇄 표시'
  for (let p of parts) for (let o of p.g.children) if (o.material.map?.isCanvasTexture) o.visible = showInk
  if (isolated) for (let o of isolated.children) if (o.material.map?.isCanvasTexture) o.visible = showInk
  render()
}
const registry = items.filter((i) => i.name === '표면실장 소자').length
const storage = ['M.2 SSD', '보조 M.2 SSD', 'SSD 라벨']
const focusParts = [
  '메인보드',
  '온보드 메모리',
  '프로세서',
  '무선 모듈',
  'I/O 보드',
  '입출력 포트',
  'M.2 확장 슬롯',
  '고정 나사',
  ...storage,
]
const closeups = [
  ['전원부', 462, 69, 9, [-0.28, -1, 0.63], 6.6],
  ['메모리', 510, 191, 2, [0.3, -1, -0.52], 4.3],
  ['USB-A', 82, 130, 11, [-1, -0.33, 0.175], 7.3],
  ['USB-C', 842, 117, 10, [1, -0.27, 0.21], 6.1],
  ['M.2', 639, 254, 9, [1, -0.34, 0.29], 10.4],
  ['체결부', 621, 36, 7.5, [0.5, 1, 0.45], 14],
  ['CPU', 513, 123, 10, [0.28, -1, 0.51], 6.6],
  ['기판 전체', 466, 155, 5, [0.03, -0.42, 1], 1.03],
  ['SSD 2개', 615, 220, 9, [0.02, -0.39, 1], 1.8],
]
const backLight = new T.DirectionalLight(0xe8f1ff, 1.58)
backLight.position.set(90, 150, -400)
scene.add(backLight)
const keyLight = new T.DirectionalLight(0xffead6, 0.66)
keyLight.position.set(-200, -450, 95)
scene.add(keyLight)
let macro = false,
  chosen = null,
  isolated = null,
  highlight = null,
  activeIndex = 0
inspection.innerHTML = closeups.map(([k]) => '<button>' + k + '</button>').join('')
const cameraAt = (v, point, zoom) => {
  cam.up.set(0, 1, 0)
  if (v[0] || v[1]) cam.up.set(0, 0, Math.sign(v[2]) || 1)
  controls.target.copy(point)
  orient(new T.Vector3(...v))
  cam.zoom = zoom
  cam.updateProjectionMatrix()
  controls.update()
  render()
}
function release() {
  if (isolated) {
    scene.remove(isolated)
    isolated = null
  }
  if (highlight) {
    scene.remove(highlight)
    highlight.material.dispose()
    highlight = null
  }
  chosen = null
}
function quitMacro() {
  if (!showInk) inkButton.click()
  release()
  cam.up.set(0, 1, 0)
  macro = false
  article.classList.remove('macro')
  $('#macro').classList.remove('on')
}
function inspect(n) {
  leaveKit()
  dismissSidebar()
  cancelAnimationFrame(anim)
  release()
  macro = true
  activeIndex = n
  article.classList.add('macro')
  photo(false)
  $('#macro').classList.add('on')
  $('#assembled').classList.remove('on')
  $('#exploded').classList.remove('on')
  solo = null
  amount = 0
  updateSlider(0)
  for (let p of parts) {
    p.g.position.set(0, 0, 0)
    p.hidden = !focusParts.includes(p.name) || (storage.includes(p.name) && n !== 7 && n !== 8)
    if (n === 5) p.hidden = !['메인보드', '고정 나사'].includes(p.name)
    if (n === 8) p.hidden = !['메인보드', 'M.2 확장 슬롯', ...storage].includes(p.name)
    if (n === 2) p.hidden = !['I/O 보드', '입출력 포트'].includes(p.name)
  }
  select(null)
  plane.visible = false
  const [label, x, y, z, v, factor] = closeups[n]
  cameraAt(v, new T.Vector3(x - 462, 289 - y, z).multiplyScalar(0.66), factor)
  ;[...inspection.children].forEach((o, i) => o.classList.toggle('on', i === n))
  inspection.children[n].scrollIntoView({ block: 'nearest', inline: 'nearest' })
  tip.textContent = ''
  $('#zoom').title = registry + '개 소형 부품 후보'
  syncHash(n === 8 ? '#ssd' : '#macro')
}
;[...inspection.children].forEach((el, i) => (el.onclick = () => inspect(i)))
$('#macro').onclick = () => {
  if (macro) $('#reset').click()
  else inspect(0)
}
function component(item, single = false) {
  const fromSolo = !!isolated
  release()
  if (fromSolo) {
    select(null)
    plane.visible = false
    if (!single) item.group.visible = true
  }
  chosen = item
  const root = new T.Group()
  root.position.copy(item.group.position)
  root.scale.copy(item.group.scale)
  let glow = new T.MeshBasicMaterial({
    color: 0x35ffee,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  for (let { o, matrix } of item.units) {
    let child = new T.Mesh(o.geometry, single ? o.material : glow)
    if (o.material.map?.isCanvasTexture) child.visible = showInk
    child.matrixAutoUpdate = false
    child.matrix.copy(matrix)
    child.castShadow = child.receiveShadow = single
    root.add(child)
  }
  if (single) {
    glow.dispose()
    isolated = root
    parts.forEach((p) => (p.g.visible = false))
    plane.visible = false
  } else {
    highlight = root
    highlight.material = glow
  }
  scene.add(root)
  let point = new T.Box3().setFromObject(root, true).getCenter(new T.Vector3())
  tip.textContent = ''
  let title = item.name + ' · ' + String(item.number).padStart(3, '0')
  $('#detail').innerHTML =
    '<button class="close" aria-label="선택 닫기">' +
    icon('x') +
    '</button><b>' +
    title +
    '</b><p>' +
    item.group.name +
    '　/　' +
    (item.side > 0 ? '앞면' : '뒷면') +
    '<br>' +
    item.label +
    '</p><div><button id="take">' +
    (single ? '주변 보기' : '단독 보기') +
    '</button><button id="sideview">측면</button><button id="overhead">위</button></div>'
  let zoom = Math.min(136, (single ? 335 : 196) / item.span)
  if (single)
    cameraAt(item.name === '십자 나사' ? [0.25, -1, 0.29] : [0.48, -1, 0.44 * item.side], point, zoom)
  $('#take').onclick = () => {
    if (single) {
      component(item)
      cameraAt([0.36, -1, 0.6 * item.side], point, Math.min(42, 108 / item.span))
    } else component(item, true)
  }
  $('#sideview').onclick = () => cameraAt([0.08, -1, 0.09 * item.side], point, zoom)
  $('#overhead').onclick = () => cameraAt([0, 0, item.side], point, zoom)
  $('.close').onclick = () => inspect(activeIndex)
  lucide.createIcons()
  render()
}
let lastItem = null
function pick(e) {
  if (isolated) {
    lastItem = chosen
    return parts.find((p) => p.g === chosen.group)
  }
  let b = stage.getBoundingClientRect()
  ray.setFromCamera(
    { x: ((e.clientX - b.left) / b.width) * 2 - 1, y: 1 - ((e.clientY - b.top) / b.height) * 2 },
    cam,
  )
  let hit = ray
      .intersectObjects(
        parts.filter((p) => p.g.visible).map((p) => p.g),
        true,
      )
      .find((hit) => hit.object.visible),
    obj = hit?.object
  lastItem = obj?.userData.members?.[hit.instanceId] || obj?.userData.fastener
  return obj ? parts.find((p) => p.g === obj.parent) : null
}

stage.onpointerdown = (e) => {
  if (compact.matches && !side.classList.contains('hide')) {
    dismissSidebar()
    down = null
    return
  }
  down = e.isPrimary ? e : null
  tip.textContent = ''
}
stage.onpointercancel = () => {
  down = null
  tip.textContent = ''
}
stage.onpointerup = (e) => {
  if (compare.active()) {
    down = null
    return
  }
  if (
    down &&
    down.pointerId === e.pointerId &&
    e.button == 0 &&
    Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 4
  ) {
    down = null
    let p = pick(e)
    if (macro && lastItem) {
      if (!isolated) component(lastItem)
      return
    }
    if (macro) {
      if (chosen) inspect(activeIndex)
      return
    }
    if (p) {
      select(p)
      p.row.parentElement.open = true
      p.row.scrollIntoView({ block: 'nearest' })
    } else clear()
  }
  down = null
}
let hover
stage.onpointermove = (e) => {
  cancelAnimationFrame(hover)
  if (compare.active() || e.buttons || isolated || e.pointerType !== 'mouse') return
  hover = requestAnimationFrame(() => {
    let p = pick(e)
    tip.textContent = (macro && lastItem ? lastItem.name + ' · ' + lastItem.number : p?.name) || ''
    tip.style.left = Math.min(e.offsetX + 15, stage.clientWidth - 155) + 'px'
    tip.style.top = e.offsetY + 14 + 'px'
  })
}
stage.onpointerleave = () => {
  cancelAnimationFrame(hover)
  tip.textContent = ''
}
stage.ondblclick = (e) => {
  if (compare.active()) return
  let p = pick(e)
  if (kit < 0 && !macro && lastItem && lastItem.name === '십자 나사') {
    let part = lastItem
    inspect(5)
    component(part, true)
    return
  }
  if (macro) {
    if (lastItem && !isolated) component(lastItem, true)
    return
  }
  if (p) {
    solo = solo ? null : p
    select(p)
    if (solo && (p === parts.at(-1) || ['온보드 메모리', '배터리 후면 덮개'].includes(p.name)))
      orient(new T.Vector3(0, 0, -1))
    fit()
  }
}
window.onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
  if (e.target === $('#query') && e.key === 'Escape') {
    e.preventDefault()
    if ($('#query').value) {
      $('#query').value = ''
      $('#query').oninput()
    }
    $('#query').blur()
    return
  }
  if (e.key === 'Escape') {
    if (compact.matches && !side.classList.contains('hide')) {
      dismissSidebar()
      return
    }
    if (compare.active() || (macro && !chosen) || (kit >= 0 && !sel)) {
      reset()
      syncHash('')
      return
    }
    if (macro) inspect(activeIndex)
    else clear()
    return
  }
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return
  if (e.key.toLowerCase() === 'f') {
    $('#fit').click()
    return
  }
  if (e.key === '/') {
    e.preventDefault()
    setSidebar(false)
    $('#query').focus()
    return
  }
  const modes = ['#assembled', '#exploded', '#mechanical', '#macro', '#original']
  if (['1', '2', '3', '4', '5'].includes(e.key)) {
    $(modes[Number(e.key) - 1]).click()
    return
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const dir = e.key === 'ArrowRight' ? 1 : -1
    if (kit >= 0) {
      e.preventDefault()
      openKit((kit + dir + kits.length) % kits.length)
    } else if (macro && !isolated) {
      e.preventDefault()
      inspect((activeIndex + dir + closeups.length) % closeups.length)
    }
  }
}
const kits = [
  ['좌측 팬', 214, 165, [0.27, -1, 0.72], 2.74, ['좌측 팬 모터', '좌측 냉각팬', '좌측 팬 하우징']],
  ['우측 팬', 719, 147, [0.27, -1, 0.72], 3.04, ['우측 팬 모터', '우측 냉각팬', '우측 팬 하우징']],
  [
    '냉각부',
    463,
    99,
    [-0.14, -1, 0.71],
    1.32,
    ['프로세서 냉각판', '히트파이프', '좌측 방열핀', '우측 방열핀'],
  ],
  ['배터리', 458, 394, [0.11, -1, 0.83], 1.22, ['배터리 후면 덮개', '배터리 팩', '배터리 하네스']],
  ['좌측 스피커', 106, 448, [-0.68, -1, 0.98], 3.78, ['좌측 스피커', '좌측 스피커 진동판']],
  ['우측 스피커', 819, 446, [0.62, -1, 1], 3.78, ['우측 스피커', '우측 스피커 진동판']],
  [
    '리본',
    322,
    260,
    [-0.18, -1, 1.15],
    1.95,
    ['I/O 플렉스 케이블', '배터리 하네스', '키보드 리본', '터치패드 리본'],
  ],
  [
    '배선',
    462,
    199,
    [0.08, -0.52, 1],
    1.04,
    ['스피커 배선', '화면 케이블', '안테나 및 신호선', '배터리 하네스'],
  ],
  [
    '베이스',
    462,
    289,
    [0.18, -1, 1.05],
    0.93,
    [
      '입출력 포트',
      '본체 프레임',
      '힌지 어셈블리',
      '키보드 백플레이트',
      '터치패드 지지대',
      '터치패드 리본',
      '키보드 리본',
    ],
  ],
  ['하판', 462, 289, [0.12, 1, -1.16], 0.93, ['하판 덮개']],
  ['전체 사선', 462, 289, [-0.3, 1, 0.61], 0.91, parts.filter((p) => !p.initial).map((p) => p.name)],
]
let kit = -1
const tray = $('#kits')
tray.innerHTML = kits.map(([k]) => '<button>' + k + '</button>').join('')
function leaveKit() {
  if (kit < 0) return
  kit = -1
  article.classList.remove('kit', 'lid')
  $('#mechanical').classList.remove('on')
  cam.up.set(0, 1, 0)
  parts.forEach((p) => {
    p.hidden = p.initial
    p.g.position.set(0, 0, 0)
  })
  amount = 0
  updateSlider(0)
}
function spacing(v, rotate = false) {
  let [name, x, y, vector, zoom, keys] = kits[kit]
  updateSlider(v)
  parts.forEach((p) => {
    let j = keys.indexOf(p.name),
      a = j - (keys.length - 1) / 2
    if (kit === 2 && j >= 2) a = -1.1
    if (kit === 10) a = 0
    if (j >= 0)
      p.g.position.set(
        a * (kit < 2 ? 136 : kit === 4 || kit === 5 ? 50 : 8) * v,
        0,
        a * (kit === 8 ? 26 : kit < 2 ? 78 : 52) * v,
      )
  })
  if (rotate && !solo) cameraAt(vector, new T.Vector3(x - 462, 289 - y, 10).multiplyScalar(0.66), zoom)
  fit()
}
function openKit(n) {
  cancelAnimationFrame(anim)
  dismissSidebar()
  quitMacro()
  leaveKit()
  solo = null
  kit = n
  photo(false)
  article.classList.add('kit')
  $('#mechanical').classList.add('on')
  article.classList.toggle('lid', n >= 9)
  $('#assembled').classList.remove('on')
  $('#exploded').classList.remove('on')
  ;[...tray.children].forEach((b, i) => b.classList.toggle('on', i === n))
  for (let p of parts) {
    p.hidden = !kits[n][5].includes(p.name)
    p.g.position.set(0, 0, 0)
  }
  amount = 0
  select(null)
  plane.visible = false
  tip.textContent = ''
  spacing(n < 2 ? 0.84 : 0, true)
  setAngleActive(2)
  showDepth(n)
  tray.children[n].scrollIntoView({ block: 'nearest', inline: 'nearest' })
  syncHash('#parts')
}
;[...tray.children].forEach((b, i) => (b.onclick = () => openKit(i)))
$('#mechanical').onclick = () => (kit < 0 ? openKit(0) : $('#reset').click())

compare = comparison({
  article,
  stage,
  points: data.points,
  cam,
  controls,
  unit: parts[0].g.scale.x,
  cameraAt: (v, point, zoom) => cameraAt(v, new T.Vector3(...point), zoom),
  onRegionChange: (r) => syncHash(r === 'ssd' ? '#compare-ssd' : '#compare'),
})
renderAudit(parts, data, openPhoto)
for (const [fig, name] of [
  [35, '배터리 후면'],
  [39, '메인보드 뒷면'],
  [40, '무선 모듈'],
  [51, '프로세서'],
  [52, '메모리'],
  [53, '본체'],
]) {
  const a = document.createElement('a')
  a.href = figureURL(fig)
  a.target = '_blank'
  a.rel = 'noopener'
  a.textContent = 'Fig. ' + fig + ' · ' + name + ' ↗'
  $('#sources').append(a)
}
$('#total').textContent =
  items.length.toLocaleString() +
  '개 선택 단위 중 소형 소자 후보 ' +
  registry.toLocaleString() +
  '개, 나사 ' +
  items.filter((i) => i.name === '십자 나사').length +
  '개'
setSidebar(compact.matches)
new ResizeObserver(size).observe(stage)
size()
select(null)
explode(0)
const profiles = [
  [214, 165, [-0.45, 0.98, 0.36], 4.1],
  [719, 147, [0.38, 1, 0.36], 4.85],
  [323, 69, [0.24, -1, 0.28], 4.1],
  [451, 472, [0.28, -1, 0.205], 3.6],
  [106, 451, [-1, 0.12, 0.32], 4.56],
  [820, 451, [1, 0.1, 0.32], 4.56],
  [216, 269, [0.14, -1, 0.21], 3.65],
  [455, 279, [0.25, -1, 0.28], 7.3],
  [61, 120, [-1, 0.09, 0.13], 3.65],
  [65, 127, [-1, 0.16, 0.13], 3.65],
  [380, 197, [0.48, -1, 0.69], 1.73],
]
function depth(keys) {
  let lo = Infinity,
    hi = -Infinity
  for (let p of parts)
    if (keys.includes(p.name))
      for (let o of p.g.children) {
        if (!o.geometry) continue
        o.updateMatrix()
        o.geometry.computeBoundingBox()
        if (o.isInstancedMesh) o.computeBoundingBox()
        let b = (o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox).clone().applyMatrix4(o.matrix)
        lo = Math.min(lo, b.min.z)
        hi = Math.max(hi, b.max.z)
      }
  return ((hi - lo) * mmPerUnit).toFixed(1)
}
function showDepth(n) {
  $('#angles span').textContent = '조립 시 모델 높이 ' + depth(kits[n][5]) + ' mm'
}
for (let key of [
  '좌측 팬 하우징',
  '좌측 냉각팬',
  '히트파이프',
  '좌측 방열핀',
  '배터리 팩',
  '좌측 스피커',
  'I/O 플렉스 케이블',
  '하판 덮개',
]) {
  $('#depths').innerHTML += '<tr><td>' + key + '</td><td>모델 ' + depth([key]) + ' mm</td></tr>'
}
function setAngleActive(active) {
  document.querySelectorAll('#angles button').forEach((b, i) => {
    const on = i === active
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
  })
}
function profile(i) {
  if (kit < 0) return
  const n = kit
  solo = null
  select(null)
  setAngleActive(i)
  if (i === 2) {
    spacing(n < 2 ? 0.84 : 0, true)
    return
  }
  spacing(0)
  let [x, y, v, z] = profiles[n]
  if (i === 1) {
    x = kits[n][1]
    y = kits[n][2]
    v = n >= 4 && n <= 5 ? [-1, 0, 0] : [0, -1, 0]
    z = [4, 5, 1.31, 1.29, 3.9, 3.9, 1.86, 0.99, 0.98, 0.98, 0.98][n]
  }
  cameraAt(v, new T.Vector3(x - 462, 289 - y, n === 9 ? 21 : 10).multiplyScalar(0.66), z)
}
document.querySelectorAll('#angles button').forEach((b, i) => (b.onclick = () => profile(i)))
function navigate() {
  navigating = true
  try {
    reset()
    switch (location.hash) {
      case '#profile':
        openKit(10)
        profile(0)
        break
      case '#macro':
        inspect(0)
        break
      case '#parts':
        openKit(0)
        break
      case '#ssd':
        inspect(8)
        break
      case '#compare':
        openPhoto()
        break
      case '#compare-ssd':
        openPhoto('ssd')
        break
      case '#audit':
        $('#audit').click()
        break
      case '#exploded':
        explode(1)
        break
    }
  } finally {
    navigating = false
  }
}
if (location.hash) navigate()
window.addEventListener('hashchange', navigate)
loop()
document.body.classList.remove('loading')
