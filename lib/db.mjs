/**
 * 小皮淋宝 CutisPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与 A/B 演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'ctcl_pathology', 'skin_blood_assessments', 'treatment_courses',
  'skin_barrier_logs', 'phototherapy_tsebt_logs', 'systemic_safety_logs',
  'infection_erythroderma_logs', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#2b6e5c', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insPath = db.prepare(`INSERT INTO ctcl_pathology
      (profile_key, specimen_date, biopsy_site, histology_text, subtype_text,
       ihc_panel_text, tcr_clonality_status, cd30_expression_pct, flow_blood_text,
       tnmb_documented_text, pathology_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insAssess = db.prepare(`INSERT INTO skin_blood_assessments
      (profile_key, assessed_on, timepoint_label, mswat_score, bsa_pct, lesion_morph_text,
       cd4_cd8_ratio, sezary_abs_ul, node_imaging_text, doctor_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insTreat = db.prepare(`INSERT INTO treatment_courses
      (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count,
       cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insSkin = db.prepare(`INSERT INTO skin_barrier_logs
      (profile_key, logged_on, pruritus_level, lesion_site_text, emollient_freq_text,
       fissure_ooze_flag, sleep_disturb_flag, topical_apply_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insPhoto = db.prepare(`INSERT INTO phototherapy_tsebt_logs
      (profile_key, logged_on, modality_text, session_number, dose_text, erythema_burn_flag,
       eye_shield_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insSys = db.prepare(`INSERT INTO systemic_safety_logs
      (profile_key, assessed_on, regimen_drug_text, tsh_val, triglyceride_val, neuropathy_flag,
       drug_rash_text, co_med_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insInf = db.prepare(`INSERT INTO infection_erythroderma_logs
      (profile_key, logged_on, temp_max_c, chills_shiver_flag, pus_crust_flag,
       swab_culture_text, edema_fluid_note, emergency_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    for (const p of seed.profiles || []) {
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(['MSWAT', 'BSA_PCT', 'CD4_CD8_RATIO', 'SEZARY_ABS']), seed.TODAY, p.isDemo ? 1 : 0,
      )
      if (p.pathology && p.pathology.histologyText) {
        const pt = p.pathology
        insPath.run(
          p.id, pt.specimenDate ?? null, pt.biopsySite || '', pt.histologyText,
          pt.subtypeText ?? null, pt.ihcPanelText ?? null, pt.tcrClonalityStatus ?? null,
          pt.cd30ExpressionPct ?? null, pt.flowBloodText ?? null, pt.tnmbDocumentedText ?? null,
          pt.pathologyOrg ?? null, pt.reportRef ?? null, seed.TODAY,
        )
        if (pt.subtypeLabel) insFact.run(p.id, 'ctcl_subtype_label', pt.subtypeLabel, seed.TODAY)
      }
      for (const sa of p.skinBloodAssessments || []) {
        insAssess.run(
          p.id, sa.assessedOn, sa.timepointLabel || 'followup', sa.mswatScore ?? null,
          sa.bsaPct ?? null, sa.lesionMorphText ?? null, sa.cd4Cd8Ratio ?? null,
          sa.sezaryAbsUl ?? null, sa.nodeImagingText ?? null, sa.doctorNoteVerbatim ?? null,
          sa.scanOrg ?? null, sa.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insTreat.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.sessionCount ?? null, t.cycleCount ?? null, t.cumulativeNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const sb of p.skinBarrierLogs || []) {
        insSkin.run(
          p.id, sb.loggedOn, sb.pruritusLevel ?? null, sb.lesionSiteText ?? null,
          sb.emollientFreqText ?? null, sb.fissureOozeFlag ? 1 : 0, sb.sleepDisturbFlag ? 1 : 0,
          sb.topicalApplyNote ?? null, sb.note ?? null, sb.private ? 1 : 0,
        )
      }
      for (const ph of p.phototherapyLogs || []) {
        insPhoto.run(
          p.id, ph.loggedOn, ph.modalityText ?? null, ph.sessionNumber ?? null,
          ph.doseText ?? null, ph.erythemaBurnFlag ? 1 : 0, ph.eyeShieldNote ?? null,
          ph.org ?? null, ph.note ?? null, ph.private ? 1 : 0,
        )
      }
      for (const ss of p.systemicSafetyLogs || []) {
        insSys.run(
          p.id, ss.assessedOn, ss.regimenDrugText ?? null, ss.tshVal ?? null,
          ss.triglycerideVal ?? null, ss.neuropathyFlag ? 1 : 0, ss.drugRashText ?? null,
          ss.coMedNote ?? null, ss.org ?? null, ss.note ?? null, ss.private ? 1 : 0,
        )
      }
      for (const ie of p.infectionErythrodermaLogs || []) {
        insInf.run(
          p.id, ie.loggedOn, ie.tempMaxC ?? null, ie.chillsShiverFlag ? 1 : 0,
          ie.pusCrustFlag ? 1 : 0, ie.swabCultureText ?? null, ie.edemaFluidNote ?? null,
          ie.emergencyFlag ? 1 : 0, ie.note ?? null, ie.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.itemKind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport ? 1 : 0, v.addedOn ?? null, v.answered ? seed.TODAY : null,
          v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(
          p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? null,
          f.private === false ? 0 : 1,
        )
      }
      for (const r of p.reports || []) {
        insReport.run(
          p.id, r.id ?? null, r.title, r.kind ?? null, r.reportedOn ?? null,
          r.sourceState ?? null, r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY,
        )
        if (r.fullText) insFact.run(p.id, 'report_full:' + (r.id || r.title), r.fullText, r.reportedOn ?? seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? null, null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, h.ver || 1, seed.TODAY)
      }
      for (const nct of p.savedTrials || []) {
        insTrial.run(
          p.id, nct, 'ctgov:' + nct, seed.TRIAL_SNAPSHOT_META?.snapshotDate || '2026-11-24',
          '字段都对得上', 2, 2, 1, '[]', '登记状态，未核实', seed.TODAY,
        )
      }
    }
    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  const seed = loadDemoSeed()
  const seedByKey = Object.fromEntries((seed.METRIC_DEFS || []).map((m) => [m.key, m]))
  const rows = db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all()
  return rows.map((r) => {
    const base = seedByKey[r.key] || {}
    return {
      key: r.key,
      title: r.title,
      shortTitle: base.shortTitle || r.title,
      category: r.category,
      catTitle: base.catTitle || r.category,
      unit: r.unit,
      decimals: r.decimals,
      chartMode: r.chart_mode,
      changeMode: r.change_mode,
      color: r.color,
      ctcaeTerm: r.ctcae_term,
      refNote: base.refNote || r.note || '',
      note: r.note || '',
    }
  })
}

export function readSubject(db, pr) {
  const key = pr.profile_key
  const facts = {}
  for (const f of db.prepare('SELECT * FROM profile_facts WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key)) {
    facts[f.fact_key] = f.fact_value
  }

  const pRow = db.prepare('SELECT * FROM ctcl_pathology WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid DESC LIMIT 1').get(key)
  const pathology = pRow ? {
    specimenDate: pRow.specimen_date ?? null,
    biopsySite: pRow.biopsy_site,
    histologyText: pRow.histology_text,
    subtypeText: pRow.subtype_text ?? null,
    subtypeLabel: facts.ctcl_subtype_label || pRow.subtype_text || '皮肤淋巴瘤亚型待补',
    ihcPanelText: pRow.ihc_panel_text ?? null,
    tcrClonalityStatus: pRow.tcr_clonality_status ?? null,
    cd30ExpressionPct: pRow.cd30_expression_pct ?? null,
    flowBloodText: pRow.flow_blood_text ?? null,
    tnmbDocumentedText: pRow.tnmb_documented_text ?? null,
    pathologyOrg: pRow.pathology_org ?? null,
    reportRef: pRow.report_ref ?? null,
  } : {}

  const skinBloodAssessments = db.prepare('SELECT * FROM skin_blood_assessments WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((sa) => ({
    id: `sba-${sa.id}`,
    assessedOn: sa.assessed_on,
    timepointLabel: sa.timepoint_label,
    mswatScore: sa.mswat_score ?? null,
    bsaPct: sa.bsa_pct ?? null,
    lesionMorphText: sa.lesion_morph_text ?? '',
    cd4Cd8Ratio: sa.cd4_cd8_ratio ?? null,
    sezaryAbsUl: sa.sezary_abs_ul ?? null,
    nodeImagingText: sa.node_imaging_text ?? '',
    doctorNoteVerbatim: sa.doctor_note_verbatim ?? '',
    scanOrg: sa.scan_org ?? '',
    note: sa.note ?? '',
  }))

  const treatments = db.prepare('SELECT * FROM treatment_courses WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((t) => ({
    id: `tr-${t.id}`,
    courseKind: t.course_kind,
    title: t.title,
    regimenText: t.regimen_text ?? '',
    startDate: t.start_date,
    endDate: t.end_date ?? null,
    sessionCount: t.session_count ?? null,
    cycleCount: t.cycle_count ?? null,
    cumulativeNote: t.cumulative_note ?? null,
    statusText: t.status_text ?? '',
    org: t.org ?? '',
    note: t.note ?? '',
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((l) => ({
    id: `lab-${l.id}`,
    metricKey: l.metric_key,
    date: l.measured_on ?? null,
    carePhase: l.care_phase ?? '',
    value: l.value,
    unit: l.unit ?? '',
    refLow: l.ref_low ?? null,
    refHigh: l.ref_high ?? null,
    method: l.method ?? '',
    org: l.org ?? '',
    reportId: l.report_id ?? '',
    private: !!l.is_private,
    note: l.note ?? '',
  }))

  const skinBarrierLogs = db.prepare('SELECT * FROM skin_barrier_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((sb) => ({
    id: `sb-${sb.id}`,
    loggedOn: sb.logged_on,
    pruritusLevel: sb.pruritus_level ?? null,
    lesionSiteText: sb.lesion_site_text ?? '',
    emollientFreqText: sb.emollient_freq_text ?? '',
    fissureOozeFlag: sb.fissure_ooze_flag ?? 0,
    sleepDisturbFlag: sb.sleep_disturb_flag ?? 0,
    topicalApplyNote: sb.topical_apply_note ?? '',
    note: sb.note ?? '',
    private: !!sb.is_private,
  }))

  const phototherapyLogs = db.prepare('SELECT * FROM phototherapy_tsebt_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((ph) => ({
    id: `ph-${ph.id}`,
    loggedOn: ph.logged_on,
    modalityText: ph.modality_text ?? '',
    sessionNumber: ph.session_number ?? null,
    doseText: ph.dose_text ?? '',
    erythemaBurnFlag: ph.erythema_burn_flag ?? 0,
    eyeShieldNote: ph.eye_shield_note ?? '',
    org: ph.org ?? '',
    note: ph.note ?? '',
    private: !!ph.is_private,
  }))

  const systemicSafetyLogs = db.prepare('SELECT * FROM systemic_safety_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((ss) => ({
    id: `ss-${ss.id}`,
    assessedOn: ss.assessed_on,
    regimenDrugText: ss.regimen_drug_text ?? '',
    tshVal: ss.tsh_val ?? null,
    triglycerideVal: ss.triglyceride_val ?? null,
    neuropathyFlag: ss.neuropathy_flag ?? 0,
    drugRashText: ss.drug_rash_text ?? '',
    coMedNote: ss.co_med_note ?? '',
    org: ss.org ?? '',
    note: ss.note ?? '',
    private: !!ss.is_private,
  }))

  const infectionErythrodermaLogs = db.prepare('SELECT * FROM infection_erythroderma_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((ie) => ({
    id: `ie-${ie.id}`,
    loggedOn: ie.logged_on,
    tempMaxC: ie.temp_max_c ?? null,
    chillsShiverFlag: ie.chills_shiver_flag ?? 0,
    pusCrustFlag: ie.pus_crust_flag ?? 0,
    swabCultureText: ie.swab_culture_text ?? '',
    edemaFluidNote: ie.edema_fluid_note ?? '',
    emergencyFlag: ie.emergency_flag ?? 0,
    note: ie.note ?? '',
    private: !!ie.is_private,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((m) => ({
    id: `med-${m.id}`,
    name: m.name,
    schedule: m.schedule_text ?? '',
    since: m.since_on ?? null,
    note: m.note ?? '',
    private: !!m.is_private,
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((v) => ({
    id: `vp-${v.id}`,
    itemKind: v.item_kind,
    content: v.content,
    sourceRef: v.source_ref ?? '',
    selectedForExport: !!v.selected_for_export,
    addedOn: v.added_on ?? null,
    answered: v.answered_on != null,
    private: !!v.is_private,
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((f) => ({
    id: `feel-${f.id}`,
    kind: f.kind,
    notedOn: f.noted_on,
    topic: f.topic ?? '',
    body: f.body,
    author: f.author ?? '',
    private: !!f.is_private,
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((r) => ({
    id: r.report_key || `rep-${r.id}`,
    title: r.title,
    kind: r.kind ?? '',
    reportedOn: r.reported_on ?? null,
    sourceState: r.source_state ?? '',
    keyFinding: r.key_finding ?? '',
    fullText: facts['report_full:' + (r.report_key || r.title)] || r.key_finding || '',
    private: !!r.is_private,
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY rowid').all(key).map((d) => ({
    id: `doc-${d.id}`,
    name: d.name,
    docType: d.doc_type ?? '',
    docDate: d.doc_date ?? null,
    state: d.state ?? '',
    private: !!d.is_private,
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? AND superseded_by IS NULL ORDER BY rowid').all(key).map((h) => ({
    id: `h-${h.id}`,
    name: h.name,
    dept: h.dept ?? '',
    contact: h.contact ?? '',
    ver: h.ver || 1,
  }))

  const savedTrials = db.prepare('SELECT nct_id FROM trials_matches WHERE profile_key = ? AND is_saved = 1 ORDER BY rowid').all(key).map((r) => r.nct_id)

  return {
    id: key,
    name: pr.name || '',
    ageYears: pr.age_years ?? null,
    tag: pr.meta || '',
    headline: pr.headline || '',
    anchorDate: pr.anchor_date ?? null,
    anchorLabel: pr.anchor_label ?? null,
    actionPlan: pr.action_plan ?? null,
    isDemo: !!pr.is_demo,
    pathology,
    skinBloodAssessments,
    treatments,
    labs,
    skinBarrierLogs,
    phototherapyLogs,
    systemicSafetyLogs,
    infectionErythrodermaLogs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
}

export function readBootstrap(db) {
  const seed = loadDemoSeed()
  const rows = db.prepare('SELECT * FROM subjects ORDER BY rowid').all()
  const today = new Date()
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  return {
    TODAY: todayText,
    METRIC_GROUPS: seed.METRIC_GROUPS,
    METRIC_DEFS: readMetricDefs(db),
    TRIAL_SNAPSHOT_META: seed.TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: seed.TRIAL_SAMPLES,
    profiles: rows.map((pr) => readSubject(db, pr)),
  }
}

export function bootstrapForExit(db, exit = 'full') {
  const full = readBootstrap(db)
  if (exit === 'dashboard' || exit === 'export' || exit === 'ai') {
    return stripPrivateFromBootstrap(full)
  }
  return full
}

export function readDerivedStatus(db, profileKey, today = '2026-11-24') {
  const pr = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!pr) return null
  const subj = readSubject(db, pr)
  const dayGap = (a, b) => (a && b ? Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86400000) : null)
  const publicLabs = filterPublicRecords(subj.labs)
  const latestMswat = publicLabs.filter((l) => l.metricKey === 'MSWAT').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestBsa = publicLabs.filter((l) => l.metricKey === 'BSA_PCT').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  const latestSezary = publicLabs.filter((l) => l.metricKey === 'SEZARY_ABS').sort((a, b) => String(a.date).localeCompare(String(b.date))).pop()
  return {
    profileKey,
    anchorDays: dayGap(subj.anchorDate, today),
    anchorLabel: subj.anchorLabel || null,
    latestMswat: latestMswat?.value ?? null,
    latestBsa: latestBsa?.value ?? null,
    latestSezary: latestSezary?.value ?? null,
    privateCount: countPrivateRecords(subj),
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
    .map((r) => ({
      profileKey: r.profile_key,
      name: r.name,
      ageYears: r.age_years ?? null,
      meta: r.meta ?? null,
      isDemo: !!r.is_demo,
      createdOn: r.created_on ?? null,
    }))
}

export function createSubject(db, { name, meta, ageYears } = {}) {
  const clean = String(name || '').trim()
  if (!clean) throw new Error('请填写档案名（可以是昵称）')
  if (clean.length > 40) throw new Error('档案名太长（≤40 字）')
  const key = 'local-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)
  const today = new Date().toISOString().slice(0, 10)
  db.prepare('INSERT INTO subjects (profile_key, name, age_years, meta, headline, created_on, is_demo) VALUES (?,?,?,?,?,?,0)')
    .run(key, clean, ageYears != null ? Number(ageYears) : null, String(meta || '').trim() || null, '个人随访档案', today)
  return { profileKey: key, name: clean, isDemo: false, records: listSubjects(db) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '')
  const sub = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!sub || sub.is_demo) {
    return { deleted: null, reason: '不存在或演示档案不可删除', records: listSubjects(db) }
  }
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  return { deleted: key, records: listSubjects(db) }
}

export function saveHospital(db, { profileKey, name, dept, contact, ver } = {}) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const n = String(name || '').trim()
  if (!n) throw new Error('医院名称为必填')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,?,?)')
    .run(key, n, String(dept || ''), String(contact || ''), Math.max(1, Number(ver) || 1), today)
  return { ok: true, id: Number(info.lastInsertRowid), records: listSubjects(db) }
}

export function addRecord(db, { kind, profileKey, payload = {}, private: isPrivate } = {}) {
  const cleanKey = String(profileKey || '').trim()
  if (!cleanKey) throw new Error('缺少 profileKey')
  const sub = db.prepare('SELECT profile_key FROM subjects WHERE profile_key = ?').get(cleanKey)
  if (!sub) throw new Error('档案不存在：' + cleanKey)
  const P = payload || {}
  const priv = isPrivate ? 1 : 0
  const today = new Date().toISOString().slice(0, 10)
  let info

  if (kind === 'lab') {
    if (!P.date || P.value == null) throw new Error('评估/化验日期与数值为必填项')
    let mKey = P.metricKey
    if (!mKey && P.metric) {
      const mdef = db.prepare('SELECT key FROM metric_defs WHERE key = ? OR title = ?').get(String(P.metric), String(P.metric))
      if (!mdef) throw new Error('未知指标：' + P.metric)
      mKey = mdef.key
    }
    if (!mKey) throw new Error('缺少 metricKey 或 metric')
    info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, unit, ref_low, ref_high, method, org, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, mKey, P.date, P.carePhase ?? null, Number(P.value), P.unit ?? null, P.refLow ?? null, P.refHigh ?? null, P.method ?? null, P.org ?? null, priv, P.note ?? null)
  } else if (kind === 'skin_barrier') {
    if (!P.loggedOn) throw new Error('皮肤屏障护理日期为必填项')
    info = db.prepare(`INSERT INTO skin_barrier_logs
      (profile_key, logged_on, pruritus_level, lesion_site_text, emollient_freq_text, fissure_ooze_flag, sleep_disturb_flag, topical_apply_note, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.pruritusLevel ?? null, P.lesionSiteText ?? null, P.emollientFreqText ?? null, P.fissureOozeFlag ? 1 : 0, P.sleepDisturbFlag ? 1 : 0, P.topicalApplyNote ?? null, P.note ?? null, priv)
  } else if (kind === 'phototherapy_tsebt') {
    if (!P.loggedOn) throw new Error('光疗/放疗随访日期为必填项')
    info = db.prepare(`INSERT INTO phototherapy_tsebt_logs
      (profile_key, logged_on, modality_text, session_number, dose_text, erythema_burn_flag, eye_shield_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.modalityText ?? null, P.sessionNumber ?? null, P.doseText ?? null, P.erythemaBurnFlag ? 1 : 0, P.eyeShieldNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'systemic_safety') {
    if (!P.assessedOn) throw new Error('系统用药安全随访日期为必填项')
    info = db.prepare(`INSERT INTO systemic_safety_logs
      (profile_key, assessed_on, regimen_drug_text, tsh_val, triglyceride_val, neuropathy_flag, drug_rash_text, co_med_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.assessedOn, P.regimenDrugText ?? null, P.tshVal ?? null, P.triglycerideVal ?? null, P.neuropathyFlag ? 1 : 0, P.drugRashText ?? null, P.coMedNote ?? null, P.org ?? null, P.note ?? null, priv)
  } else if (kind === 'infection_erythroderma') {
    if (!P.loggedOn) throw new Error('体温与感染预警日期为必填项')
    info = db.prepare(`INSERT INTO infection_erythroderma_logs
      (profile_key, logged_on, temp_max_c, chills_shiver_flag, pus_crust_flag, swab_culture_text, edema_fluid_note, emergency_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(cleanKey, P.loggedOn, P.tempMaxC ?? null, P.chillsShiverFlag ? 1 : 0, P.pusCrustFlag ? 1 : 0, P.swabCultureText ?? null, P.edemaFluidNote ?? null, P.emergencyFlag ? 1 : 0, P.note ?? null, priv)
  } else if (kind === 'skin_blood_assessment') {
    if (!P.assessedOn || !P.timepointLabel) throw new Error('皮损与外周血评估日期及时间点为必填项')
    info = db.prepare(`INSERT INTO skin_blood_assessments
      (profile_key, assessed_on, timepoint_label, mswat_score, bsa_pct, lesion_morph_text, cd4_cd8_ratio, sezary_abs_ul, node_imaging_text, doctor_note_verbatim, scan_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(cleanKey, P.assessedOn, P.timepointLabel, P.mswatScore ?? null, P.bsaPct ?? null, P.lesionMorphText ?? null, P.cd4Cd8Ratio ?? null, P.sezaryAbsUl ?? null, P.nodeImagingText ?? null, P.doctorNoteVerbatim ?? null, P.scanOrg ?? null, P.note ?? null, priv, today)
  } else if (kind === 'meds') {
    if (!P.name) throw new Error('药名为必填项')
    info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null, priv)
  } else if (kind === 'visit_prep' || kind === 'q') {
    if (!P.content && !P.question) throw new Error('问题内容为必填项')
    info = db.prepare('INSERT INTO visit_prep_items (profile_key, item_kind, content, source_ref, selected_for_export, added_on, is_private, ver) VALUES (?,?,?,?,1,?,?,1)')
      .run(cleanKey, P.itemKind || 'question', P.content || P.question, P.sourceRef ?? null, P.addedOn ?? today, priv)
  } else if (kind === 'report') {
    if (!P.title) throw new Error('报告标题为必填项')
    info = db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.title, P.kind ?? '医疗报告', P.reportedOn ?? today, P.sourceState ?? '原件已登记', P.keyFinding ?? null, priv, today)
  } else if (kind === 'feelings' || kind === 'feel' || kind === 'family') {
    if (!P.body) throw new Error('感受内容为必填项')
    const feelPriv = isPrivate === false ? 0 : 1
    info = db.prepare('INSERT INTO feelings_logs (profile_key, kind, noted_on, topic, body, author, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
      .run(cleanKey, P.kind || (kind === 'family' ? 'family' : 'feel'), P.notedOn ?? today, P.topic ?? null, P.body, P.author ?? '本人', feelPriv)
  } else if (kind === 'treatment' || kind === 'treat') {
    if (!P.startDate || !P.title) throw new Error('治疗日期与名称为必填项')
    info = db.prepare('INSERT INTO treatment_courses (profile_key, course_kind, title, regimen_text, start_date, end_date, session_count, cycle_count, cumulative_note, status_text, org, note, is_private, ver, created_on) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)')
      .run(cleanKey, P.courseKind || 'nb_uvb', P.title, P.regimenText ?? null, P.startDate, P.endDate ?? null, P.sessionCount ?? null, P.cycleCount ?? null, P.cumulativeNote ?? null, P.statusText ?? '进行中', P.org ?? null, P.note ?? null, priv, today)
  } else {
    throw new Error('不支持的记录类型：' + kind)
  }
  return { ok: true, id: Number(info.lastInsertRowid), kind }
}

export { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords }
