import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Workbench } from '../dsh/workbench.js'
import { parseLocalText, resolveMineruToken } from '../dsh/mineru.js'

test('MinerU 本机抽取（8 项 CTCL 核心指标）、候选队列核对与重复冲突分流', () => {
  const parsed = parseLocalText('2026-11-20\nmSWAT: 8.5 分\nBSA%: 6.0 %\nSézary细胞计数: 140 /μL\nTSH: 0.65 mIU/L')
  assert.equal(parsed.length, 4)
  assert.equal(parsed[0].code, 'MSWAT')
  assert.equal(parsed[3].code, 'TSH')

  const dir = mkdtempSync(join(tmpdir(), 'ctcl-mineru-'))
  const tokenFile = join(dir, 'token')
  const wb = new Workbench({ root: dir, tokenFile })
  try {
    wb.open()
    const saved = wb.saveMineruToken({ token: 'sk-test-mineru-123456' })
    assert.equal(saved.ok, true)
    assert.equal(saved.masked, '****3456')

    const resolved = resolveMineruToken({ tokenFile, env: { MINERU_TOKEN: 'env-fallback' } })
    assert.equal(resolved.source, 'file')

    const imp = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'lab.txt', size: 120 }, { name: 'bad.exe', size: 10 }] })
    assert.equal(imp.accepted.length, 1)
    assert.equal(imp.rejected.length, 1)

    const ext = wb.mineruExtractLocal({ batchRowId: imp.batchRowId, name: 'lab.txt', text: '2026-11-21\nmSWAT: 4.5 分\nLDH: 175 U/L' })
    assert.equal(ext.candidates.length, 2)

    const ver = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: ext.candidates.map((c) => c.candidateId) })
    assert.equal(ver.accepted.length, 2)
    assert.equal(ver.conflicts.length, 0)
  } finally {
    wb.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
