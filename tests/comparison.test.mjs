import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fromPhoto, fromChassis, figureURL } from '../audit26.js'
import { frame, layout } from '../comparison.js'

test('rotated photo and four independent chassis corners use the same coordinates', () => {
  assert.deepEqual(fromPhoto(467, 214), [214, 165])
  assert.deepEqual(fromPhoto(485, 719), [719, 147])
  for (const [u, v, x, y] of [
    [58, 83, 56, 3],
    [1178, 85, 868, 3],
    [59, 871, 56, 575],
    [1178, 868, 868, 575],
  ]) {
    const [a, b] = fromChassis(u, v)
    assert.ok(Math.hypot(a - x, b - y) < 0.001)
  }
  assert.equal(figureURL(33), 'fig33.jpeg')
  for (const [fig, page] of [
    [34, 2],
    [36, 3],
    [38, 4],
    [39, 4],
    [40, 5],
    [51, 10],
    [53, 11],
  ]) {
    assert.ok(figureURL(fig).endsWith('#page=' + page))
  }
})

test('comparison stays centered at all sizes, including a cropped, magnified corner', () => {
  for (const [width, height, scale] of [
    [390, 790, 0.38],
    [1300, 720, 1.2],
    [820, 390, 0.31],
    [2030, 1100, 3.51],
  ]) {
    for (const view of [frame, { x: 617, y: 223 }, { x: 89, y: 534 }]) {
      const { left, top, w, h, boundary, clip, opacity } = layout(view, scale, width, height, 50, true)
      assert.ok(Math.abs(left + (view.x - 56) * scale - width / 2) < 1e-6)
      assert.ok(Math.abs(top + (view.y - 3) * scale - height / 2) < 1e-6)
      assert.equal(opacity, 1)
      assert.ok(clip > 0 && clip < w && h > 0)
      assert.ok(Math.abs(boundary - left - clip) < 1e-6)
      assert.equal(layout(view, scale, width, height, 0, true).clip, w)
      assert.equal(layout(view, scale, width, height, 100, true).clip, 0)
      assert.equal(layout(view, scale, width, height, 55, false).opacity, 0.55)
    }
  }
})
