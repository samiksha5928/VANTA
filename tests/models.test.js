import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { build } from '../src/models.js'
import { items, groups, views, searchModels } from '../src/catalog.js'

test('persistent IDs and category coverage', () => {
  assert.deepEqual(
    items.slice(0, 4).map((row) => row[0]),
    ['Vortex GT', 'Rift R9', 'Sentinel', 'Astra X'],
  )
  assert.equal(new Set(items.map((m) => m[0])).size, items.length)
  assert.deepEqual(
    Object.values(groups)
      .flat()
      .sort((a, b) => a - b),
    items.map((_, i) => i),
  )
  assert.equal(views.length, items.length)
})
test('search, filter and price sort work together', () => {
  assert.deepEqual(searchModels(' DRONE ', 'Tech', 'low'), [6])
  assert.deepEqual(searchModels('echo', 'Space', 'featured'), [])
  const result = searchModels('', 'All', 'low').map((id) => items[id][2])
  assert.deepEqual(
    result,
    result.slice().sort((a, b) => a - b),
  )
  assert.equal(searchModels('', 'All', 'high').length, items.length)
})
for (const [id, [name, , price, color]] of items.entries()) {
  test(name + ' has valid geometry, animation, paint and preview', () => {
    assert.ok(price > 0)
    const { root, update, paint } = build(id, null)
    assert.equal('#' + paint.color.getHexString(), color)
    const frame = (t, a) => {
      update(t, a)
      root.updateMatrixWorld(true)
      const size = new Box3().setFromObject(root).getSize(new Vector3())
      assert.ok(size.toArray().every((n) => Number.isFinite(n) && n > 0))
      const values = []
      root.traverse((m) => {
        if (m.isMesh) {
          assert.ok(m.geometry.attributes.position.count > 0)
          values.push(...m.matrixWorld.elements)
        }
      })
      return values
    }
    assert.notDeepEqual(frame(0, 0), frame(1, 0.8))
    const img = readFileSync(
      new URL('../public/shape' + id + '.webp', import.meta.url),
    )
    assert.equal(img.toString('ascii', 8, 12), 'WEBP')
    assert.ok(img.length > 1000)
  })
}
