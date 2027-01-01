// node --test tests/geometry.test.mjs   (Node.js 22.15+)
// Instantiate the site’s meshes and instance matrices. No GPU or npm install
// is needed. The canvas stub skips painting, so this does not test the image.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
async function loadModel() {
  const hooks = registerHooks({
    resolve(name, context, next) {
      let path
      if (name === 'three') path = 'vendor/three/build/three.module.min.js'
      else if (name.startsWith('three/addons/')) {
        path = name.replace('three/addons/', 'vendor/three/examples/jsm/')
      } else return next(name, context)
      return { url: new URL(path, root).href, shortCircuit: true }
    },
  })
  const noop = () => {}
  const paint = new Proxy(
    { createRadialGradient: () => ({ addColorStop: noop }) },
    { get: (ctx, key) => ctx[key] ?? noop },
  )
  const previous = { fetch: globalThis.fetch, document: globalThis.document }
  try {
    globalThis.document = {
      createElement(name) {
        assert.equal(name, 'canvas')
        return { getContext: () => paint }
      },
    }
    globalThis.fetch = async (path) => ({
      ok: true,
      json: () => JSON.parse(readFileSync(new URL(path, root), 'utf8')),
    })
    const T = await import('three')
    const { parts } = await import('../model26.js')
    const { items } = await import('../electronics.js')
    return { T, parts, items }
  } finally {
    hooks.deregister()
    globalThis.fetch = previous.fetch
    if (previous.document === undefined) delete globalThis.document
    else globalThis.document = previous.document
  }
}

const { T, parts, items } = await loadModel()
const groups = new Map(parts.map((p) => [p.name, p.g]))
const named = (name) => items.filter((item) => item.name === name)
const size = (box) => box.getSize(new T.Vector3())
const mmPerPixel = 357.7 / 812

// Measure solids in the un-exploded, shared model frame before display scaling.
function envelope(item) {
  const boxes = item.units
    .filter(({ o }) => !o.material.map)
    .map(({ o, matrix }) => {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      return o.geometry.boundingBox.clone().applyMatrix4(matrix)
    })
  const combined = boxes.reduce((all, box) => all.union(box), new T.Box3())
  return { item, boxes, combined }
}
const electronic = items.filter((item) => item.name !== '십자 나사').map(envelope)

test('all groups contain finite geometry and use only generated texture maps', (t) => {
  assert.equal(groups.size, parts.length)
  const checked = new Set()
  let triangles = 0
  for (const { g } of parts) {
    assert.ok(g.children.length, g.name)
    for (const o of g.children) {
      if (o.material.map) assert.ok(o.material.map.isCanvasTexture, g.name)
      const geo = o.geometry
      const vertices = geo.index?.count ?? geo.attributes.position.count
      triangles += (vertices / 3) * (o.isInstancedMesh ? o.count : 1)
      if (checked.has(geo)) continue
      assert.ok(vertices > 0 && vertices % 3 === 0, g.name)
      assert.ok(geo.attributes.position.array.every(Number.isFinite), g.name)
      checked.add(geo)
    }
  }
  t.diagnostic(
    JSON.stringify({
      groups: parts.length,
      items: items.length,
      candidates: named('표면실장 소자').length,
      screws: named('십자 나사').length,
      triangles,
    }),
  )
})

test('picking and isolation use the same part, transform and nearby primitives', () => {
  assert.equal(new Set(items.map((i) => i.number)).size, items.length)
  const stored = new T.Matrix4()
  for (const item of items) {
    assert.ok(item.units.length, item.name)
    for (const { o, i, matrix } of item.units) {
      assert.ok(o.parent === item.group, item.name)
      if (o.material.map) continue
      if (o.isInstancedMesh) {
        assert.ok(o.userData.members[i] === item, item.name)
        o.getMatrixAt(i, stored)
      } else {
        assert.ok(o.userData.fastener === item, item.name)
        stored.copy(o.matrix)
      }
      // InstancedMesh stores float32 while the selection holds float64.
      assert.ok(
        matrix.elements.every((v, j) => Math.abs(v - stored.elements[j]) < 2e-5),
        item.name,
      )
    }
  }
  for (const { item, combined } of electronic) {
    const { x, y } = size(combined)
    assert.ok(
      x > 0 && y > 0 && Math.max(x, y) <= 1.65 * item.span,
      item.name + ' #' + item.number + ' has unrelated or missing geometry',
    )
  }
})

test('CPU and WLAN substrates match their nominal dimensions without counting connectors', () => {
  for (const [name, width, height] of [
    ['프로세서', 50, 25],
    ['무선 모듈', 16, 12],
  ]) {
    const { boxes } = electronic.find(({ item }) => item.group.name === name)
    const substrate = boxes.map(size).sort((a, b) => b.x * b.y - a.x * a.y)[0]
    assert.ok(Math.abs(substrate.x * mmPerPixel - width) < 0.001, name)
    assert.ok(Math.abs(substrate.y * mmPerPixel - height) < 0.001, name)
  }
})

test('port sides, memory placement and fan axes follow the hinge-up reference view', () => {
  const ports = items.filter((item) => item.group.name === '입출력 포트')
  const onSide = (sign) =>
    ports
      .filter((item) => Math.sign(item.x - 462) === sign)
      .map((i) => i.name)
      .sort()
  assert.deepEqual(onSide(-1), ['USB-A 포트', 'USB-A 포트', '오디오 잭'])
  assert.deepEqual(onSide(1), ['HDMI 포트', 'USB-C 포트', 'USB-C 포트'])
  const ram = named('메모리 패키지')
  assert.equal(ram.length, 4)
  assert.ok(ram.every((i) => i.side === -1 && i.group === groups.get('온보드 메모리')))
  for (const [name, x, y] of [
    ['좌측 냉각팬', 214, 165],
    ['우측 냉각팬', 719, 147],
  ]) {
    assert.deepEqual(groups.get(name).userData.pivot, [x - 462, 289 - y])
  }
})

test('each populated SSD has its own contact strip, socket, screw and drilled post', () => {
  const sockets = named('M.2 소켓')
  const posts = named('황동 스탠드오프')
  const contacts = named('SSD 에지 접점')
  const holes = groups.get('메인보드').userData.drills
  assert.equal(sockets.length, 2)
  assert.equal(contacts.length, 2)
  for (const [card, socketGroup] of [
    ['M.2 SSD', '메인보드'],
    ['보조 M.2 SSD', 'M.2 확장 슬롯'],
  ]) {
    const socket = sockets.find((i) => i.group === groups.get(socketGroup))
    const strip = contacts.find((i) => i.group === groups.get(card))
    const screw = named('십자 나사').find((i) => i.group === groups.get(card))
    assert.ok(socket && strip && screw, card)
    assert.ok(
      named('SSD 패키지').some((i) => i.group === strip.group),
      card,
    )
    assert.ok(strip.units.length > 1 && strip.units.every(({ o }) => o.isInstancedMesh), card)
    assert.ok(Math.abs(strip.y - socket.y) < 2 && Math.abs(strip.x - socket.x) < 14, card)
    // Broad image-space guard against a misplaced short-slot post. These
    // distances check the reconstruction only, never a mounting tolerance.
    assert.ok(Math.abs(screw.y - socket.y) < 3 && Math.abs(screw.x - socket.x - 180) < 15, card)
    assert.ok(
      posts.some((p) => p.x === screw.x && p.y === screw.y),
      card,
    )
    assert.ok(
      holes.some(([x, y]) => x === screw.x && y === screw.y),
      card,
    )
  }
})

test('the battery lettering stays with the pack when the narrow rear cover separates', () => {
  const cover = groups.get('배터리 후면 덮개')
  const extents = size(new T.Box3().setFromObject(cover, true))
  assert.ok(extents.x < 0.45 * extents.y)
})

test('M.2 SSD screws sit on their PCB tops and motherboard screws sit on standoffs', () => {
  for (const card of ['M.2 SSD', '보조 M.2 SSD']) {
    const screw = named('십자 나사').find((i) => i.group === groups.get(card))
    assert.ok(screw, card)
    const r = screw.span / 2
    const flangeCenterZ = screw.z - r * 0.31
    assert.ok(Math.abs(flangeCenterZ - 10.4) < 0.3, card + ' flange Z=' + flangeCenterZ)
  }
  const mbScrews = named('십자 나사').filter((i) => i.group === groups.get('고정 나사') && i.y < 300)
  assert.equal(mbScrews.length, 6)
  for (const s of mbScrews) {
    const r = s.span / 2
    const flangeBottomZ = s.z - r * 0.31 - r * 0.06
    assert.ok(flangeBottomZ >= 6.07 && flangeBottomZ - 6.07 < 1.2, 'MB screw floats: ' + flangeBottomZ)
  }
})

test('VRM has 7 main inductors and 1 smaller center-gap inductor', () => {
  const inductors = named('전원부 인덕터').sort((a, b) => a.x - b.x)
  assert.equal(inductors.length, 8)
  const main = inductors.filter((i) => i.span >= 15)
  const compact = inductors.filter((i) => i.span < 15)
  assert.equal(main.length, 7)
  assert.equal(compact.length, 1)
  assert.ok(main.filter((i) => i.x < compact[0].x).length === 4)
  assert.ok(main.filter((i) => i.x > compact[0].x).length === 3)
})

function volume(box) {
  const { x, y, z } = size(box)
  return x * y * z
}

function hasLargeOverlap(a, b) {
  if (!a.intersectsBox(b)) return false
  const smaller = Math.min(volume(a), volume(b))
  return volume(a.clone().intersect(b)) > 0.1 * smaller
}

test('same-side electronic primitives have no large unintended bounding-box overlaps', (t) => {
  // Count each pair of selectable items once. Skip screws, printed planes and
  // opposite PCB faces. An AABB overlap is a warning, not a collision proof.
  const overlaps = []
  for (const [i, a] of electronic.entries()) {
    for (let j = i + 1; j < electronic.length; j++) {
      const b = electronic[j]
      if (a.item.side !== b.item.side || !a.combined.intersectsBox(b.combined)) continue
      if (a.boxes.some((x) => b.boxes.some((y) => hasLargeOverlap(x, y)))) {
        overlaps.push([a.item.number, a.item.name, b.item.number, b.item.name])
      }
    }
  }
  t.diagnostic('Same-side item pairs over 10% of smaller primitive AABB volume = ' + overlaps.length)
  assert.deepEqual(overlaps, [])
})

test('photo measurements are finite and invariant to exploding or hiding groups', async (t) => {
  const { measurements } = await import('../audit26.js')
  const data = measurements(parts, items)
  const moved = parts.map((p) => {
    const g = new T.Group()
    g.userData = p.g.userData
    g.children = [...p.g.children]
    g.position.copy(p.d)
    g.visible = false
    return { ...p, g }
  })
  assert.deepEqual(measurements(moved, items), data)
  assert.equal(data.points.filter((row) => row.fig === 33).length, 12)
  assert.equal(data.points.filter((row) => row.fig === 53).length, 4)
  assert.equal(data.lengths.length, 3)
  for (const row of data.points) {
    assert.ok(Number.isFinite(row.err) && row.err < (row.fig === 33 ? 9 : 4), row.label)
    if (row.axis === 'Y') assert.equal(row.ref[0], row.model[0])
  }
  for (const row of data.lengths) {
    assert.ok(row.err < 3 && row.err / row.ref < 0.012, row.name)
    t.diagnostic(row.name + ' photo/model (mm) ' + row.ref.toFixed(1) + ' / ' + row.model.toFixed(1))
  }
})
