import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { version, displayVersion } from '../lib/version.js'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('VERSION、package.json、lib/version.js 与 PANEL/AGENT_PANE 互补为 1', () => {
  const vFile = readFileSync(join(ROOT, 'VERSION'), 'utf8').trim()
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(vFile, pkg.version)
  assert.equal(version, vFile)
  assert.equal(displayVersion, 'v' + vFile)
  assert.equal(assertPanelConfig(PANEL), true)
  assert.equal(PANEL.businessWidth + AGENT_PANE.default, 1)
})
