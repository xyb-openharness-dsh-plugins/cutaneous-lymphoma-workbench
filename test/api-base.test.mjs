import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('apiBase 契约：双形态路径拼接与非法前缀拦截', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/api/cutaneous-lymphoma/'), '/api/cutaneous-lymphoma')
  assert.equal(validateApiBase('/api/cutaneous-lymphoma').ok, true)
  assert.equal(validateApiBase('/api/cutaneous-lymphoma/api').ok, false)
  assert.equal(validateApiBase('https://example.com').ok, false)
  assert.equal(buildApiUrl('/api/cutaneous-lymphoma', '/api/bootstrap'), '/api/cutaneous-lymphoma/api/bootstrap')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/cutaneous-lymphoma'), 'hosted')
  assert.equal(guardStartupApiBase('/api/cutaneous-lymphoma').ok, true)
  assert.equal(guardStartupApiBase('/api').ok, false)
})
