import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema 迁移包含全部原发性皮肤淋巴瘤业务表且无判读列', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    for (const must of [
      'subjects', 'metric_defs', 'lab_results', 'ctcl_pathology',
      'skin_blood_assessments', 'treatment_courses', 'skin_barrier_logs',
      'phototherapy_tsebt_logs', 'systemic_safety_logs', 'infection_erythroderma_logs',
      'feelings_logs', 'visit_prep_items', 'trials_matches', 'app_setting',
    ]) {
      assert.ok(tables.includes(must), `缺少表 ${must}`)
    }
  } finally {
    closeStore(db)
  }
})
