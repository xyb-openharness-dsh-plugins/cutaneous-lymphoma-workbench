/* 原发性皮肤淋巴瘤（Primary Cutaneous Lymphomas / CTCL / MF / SS · 小皮淋宝 CutisPal · NCCN #66 / 罕见病 #20）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 原发性皮肤淋巴瘤数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期类、评分分级类、线序类、疗效类或入选资格类列名；
 *   B. 皮肤病理、免疫组化（CD3/CD4/CD7/CD8/CD30）、TCR 基因重排与 TNMB 临床记录仅在 ctcl_pathology.tnmb_documented_text 原文照录，严禁系统推算；
 *   C. mSWAT、BSA%、CD4/CD8 比值、Sézary 细胞绝对值、LDH、嗜酸粒与 TSH 仅存客观数值与检验/评估自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 早期 MF · NB-UVB 光疗 / 晚期 MF-Sézary · 系统随访）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 皮肤活检确诊或光疗/系统治疗启治锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「皮肤活检确诊与 NB-UVB 光疗起点」「贝沙罗汀与莫格利珠单抗系统治疗起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- skin_burden / blood_flow / systemic_metabolic / thyroid_symptom
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（检验类百分比） / abs（面积与症状绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 瘙痒 / 皮肤干燥 / 甲状腺功能减退 / 周围感觉神经病变），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 化验与皮损监测时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 皮肤定向基线 / NB-UVB光疗期 / TSEBT放疗期 / 系统维持期 / 长期随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张检验单自带参考下限
  ref_high      REAL,            -- 本张检验单自带参考上限
  method        TEXT,            -- 皮肤科mSWAT评估 / 体表面积估算 / 外周血流式细胞术 / 生化速率法 / 化学发光法 / 自评记录
  org           TEXT,            -- 检验机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、原发性皮肤淋巴瘤专属临床实体（7） ---------- */

/* 1. 皮肤活检病理、免疫组化、TCR 基因重排与 TNMB 原话照录 */
CREATE TABLE IF NOT EXISTS ctcl_pathology (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date             TEXT,            -- 皮肤活检/流式报告日期
  biopsy_site               TEXT NOT NULL,   -- 如 左股部/躯干红斑斑块皮肤钻取活检
  histology_text            TEXT NOT NULL,   -- 组织学描述原话（见亲表皮性异型淋巴细胞浸润及 Pautrier 微脓肿）
  subtype_text              TEXT,            -- 病历原话亚型（如 蕈样肉芽肿 MF / Sézary 综合征 / 原发皮肤 CD30+ 淋巴增殖性疾病 / CBCL）
  ihc_panel_text            TEXT,            -- 免疫组化原话（如 CD3+、CD4+、CD8-、CD7 缺失、CD30 散在+、CCR4+）
  tcr_clonality_status      TEXT,            -- monoclonal / polyclonal / not_tested
  cd30_expression_pct       REAL,            -- CD30 阳性比例（%，未检为 NULL）
  flow_blood_text           TEXT,            -- 外周血流式原话（如 CD4+CD7- 占比、CD4+CD26- 占比、Sézary 细胞计数）
  tnmb_documented_text      TEXT,            -- 病历原话照录 TNMB 皮肤/淋巴结/内脏/外周血描述（工作台绝不推算）
  pathology_org             TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 皮损负荷（mSWAT / BSA%）与外周血/淋巴结随访评估记录 */
CREATE TABLE IF NOT EXISTS skin_blood_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- baseline / uvb_3m / uvb_6m / systemic_3m / systemic_6m / followup
  mswat_score           REAL,            -- mSWAT 加权评分（斑片×1 + 斑块×2 + 肿瘤×4）
  bsa_pct               REAL,            -- 累及体表面积 BSA（%）
  lesion_morph_text     TEXT,            -- 皮损形态原话（如 躯干及双下肢淡红斑片与轻度浸润斑块 / 弥漫红皮伴脱屑）
  cd4_cd8_ratio         REAL,            -- 同期外周血 CD4/CD8 比值
  sezary_abs_ul         REAL,            -- 同期外周血 Sézary 细胞绝对值（/μL）
  node_imaging_text     TEXT,            -- 浅表淋巴结超声或 PET-CT 原话
  doctor_note_verbatim  TEXT,            -- 皮肤科/血液科病历原话照录（不自动判定深度）
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 皮肤定向治疗（外用激素/氮芥/NB-UVB/PUVA/TSEBT）与系统治疗（贝沙罗汀/莫格利珠单抗/BV/干扰素）历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- topical / nb_uvb / puva / tsebt / bexarotene / mogamulizumab / bv_adc / interferon / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 NB-UVB 光疗 / 贝沙罗汀口服 / 莫格利珠单抗 / BV 维布妥昔单抗）
  regimen_text     TEXT,              -- 完整方案原话（如 NB-UVB 每周 3 次递增；贝沙罗汀 300 mg/m² qd 口服）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- 光疗或放疗累计次数（非光疗/放疗则为 NULL）
  cycle_count      INTEGER,           -- 系统治疗周期数（如莫格利珠/BV 周期数）
  cumulative_note  TEXT,              -- 累积剂量或给药要点备注（如 NB-UVB 累计 J/cm²、TSEBT 总量 Gy、BV 周围神经随访）
  status_text      TEXT,              -- 已完成 / 进行中 / 计划中 / 维持随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 皮肤屏障护理、润肤止痒与日常皮损变化日志 */
CREATE TABLE IF NOT EXISTS skin_barrier_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  pruritus_level       INTEGER,         -- 瘙痒与脱屑自评（0–4 离散节点）
  lesion_site_text     TEXT,            -- 重点部位（如 躯干腰腹、大腿内侧、掌跖角化部位）
  emollient_freq_text  TEXT,            -- 润肤剂涂抹频次与产品类型（如 沐浴后 3 分钟内厚涂无香神经酰胺霜 3 次/日）
  fissure_ooze_flag    INTEGER DEFAULT 0, -- 是否出现皲裂、渗液或破溃（0 否 / 1 是）
  sleep_disturb_flag   INTEGER DEFAULT 0, -- 是否因夜间瘙痒影响睡眠（0 否 / 1 是）
  topical_apply_note   TEXT,            -- 外用激素/氮芥避开皮肤褶皱或光疗前清洁备注
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 5. 光疗（NB-UVB / PUVA）与全身电子束放疗（TSEBT）随访日志 */
CREATE TABLE IF NOT EXISTS phototherapy_tsebt_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  modality_text        TEXT,            -- NB-UVB 311nm / PUVA / 局部放疗 / 低剂量 TSEBT
  session_number       INTEGER,         -- 当前累计次序
  dose_text            TEXT,            -- 单次/累计剂量原话（如 0.85 J/cm²，累计 24 次）
  erythema_burn_flag   INTEGER DEFAULT 0, -- 是否出现明显红斑、灼痛或水疱（0 否 / 1 是）
  eye_shield_note      TEXT,            -- 护目镜/防晒与生殖器遮挡防护确认
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. 系统药物安全随访（贝沙罗汀 TSH/甘油三酯、莫格利珠单抗 MAR 皮疹、BV 周围神经） */
CREATE TABLE IF NOT EXISTS systemic_safety_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on          TEXT NOT NULL,
  regimen_drug_text    TEXT,            -- 贝沙罗汀 / 莫格利珠单抗 / 维布妥昔单抗 BV / 干扰素
  tsh_val              REAL,            -- 促甲状腺激素 TSH（mIU/L）
  triglyceride_val     REAL,            -- 甘油三酯 TG（mmol/L）
  neuropathy_flag      INTEGER DEFAULT 0, -- 手足麻木/感觉异常（BV 周围神经随访，0 否 / 1 是）
  drug_rash_text       TEXT,            -- 莫格利珠单抗相关皮疹（MAR）与复发鉴别原话
  co_med_note          TEXT,            -- 左甲状腺素/非诺贝特协同用药备注（原话照录）
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. 红皮病体温调节与皮肤继发感染预警日志 */
CREATE TABLE IF NOT EXISTS infection_erythroderma_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  temp_max_c           REAL,            -- 当日最高体温（℃）
  chills_shiver_flag   INTEGER DEFAULT 0, -- 红皮病畏寒/寒战/体温调节异常（0 否 / 1 是）
  pus_crust_flag       INTEGER DEFAULT 0, -- 皮肤脓疱、蜜黄色结痂或蜂窝织炎迹象（0 否 / 1 是）
  swab_culture_text    TEXT,            -- 皮肤拭子/血培养原话（如 金黄色葡萄球菌定植评估）
  edema_fluid_note     TEXT,            -- 下肢水肿、白蛋白与出入量备注
  emergency_flag       INTEGER DEFAULT 0, -- 是否触发 ≥38.0℃ 发热或寒战/化脓急诊提示（0 否 / 1 是）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / appearance_stress / itch_sleep / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 皮损外貌与社交顾虑 / 夜间瘙痒失眠 / 往返光疗奔波 / 照护沟通
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 mSWAT 变化 / Sézary 细胞计数 / 贝沙罗汀 TSH 与血脂衍生）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 皮肤活检与IHC / TCR重排与流式 / 皮损mSWAT评估 / 甲功血脂与LDH / 光疗与系统随访小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_ctcl_pathology_profile ON ctcl_pathology(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_skin_blood_profile ON skin_blood_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_skin_barrier_profile ON skin_barrier_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_photo_tsebt_profile ON phototherapy_tsebt_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_sys_safety_profile ON systemic_safety_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_inf_erythro_profile ON infection_erythroderma_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
