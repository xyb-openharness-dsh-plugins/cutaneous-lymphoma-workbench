import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit, readDerivedStatus } from '../lib/db.mjs'

test('私密记录三出口隔离（dashboard / export / ai 均零泄漏）', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    for (const exit of ['dashboard', 'export', 'ai']) {
      const out = bootstrapForExit(db, exit)
      for (const p of out.profiles) {
        assert.equal(p.feelings.length, 0, `${exit} 出口不得包含私密感受`)
        assert.ok(p.privateCount >= 1)
      }
    }
    const derived = readDerivedStatus(db, 'profile-b', '2026-11-24')
    assert.ok(derived.latestMswat != null)
    assert.ok(derived.latestSezary != null)
    assert.ok(derived.privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
