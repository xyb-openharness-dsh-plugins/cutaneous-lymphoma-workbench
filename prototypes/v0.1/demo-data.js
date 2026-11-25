/* 原发性皮肤淋巴瘤（Primary Cutaneous Lymphomas / CTCL / MF / SS · 小皮淋宝 CutisPal · NCCN #66 / 罕见病 #20）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（林清岚）：早期蕈样肉芽肿 MF（IA/IB 期）外用激素 + NB-UVB 光疗规律随访；
 * 档案 B（陈致远）：晚期 MF / Sézary 综合征，贝沙罗汀 + 莫格利珠单抗 / 维布妥昔单抗（BV）长期随访。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'skin_burden', title: '皮损负荷与范围' },
    { key: 'blood_flow', title: '外周血与流式计数' },
    { key: 'systemic_metabolic', title: '代谢负荷与嗜酸粒' },
    { key: 'thyroid_symptom', title: '甲功监测与皮肤瘙痒自评' }
  ]

  var METRIC_DEFS = [
    {
      key: 'MSWAT', title: '改良皮肤加权评分（mSWAT）', shortTitle: 'mSWAT 评分',
      category: 'skin_burden', catTitle: '皮损负荷与范围',
      unit: '分', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#2b6e5c', ctcaeTerm: null,
      refNote: '斑片×1 + 斑块×2 + 肿瘤×4，范围 0–400；由皮肤科医生同口径评估连续趋势更有参考价值'
    },
    {
      key: 'BSA_PCT', title: '累及体表面积比例（BSA%）', shortTitle: '皮损 BSA%',
      category: 'skin_burden', catTitle: '皮损负荷与范围',
      unit: '%', decimals: 1, chartMode: 'curve', changeMode: 'abs',
      color: '#438c78', ctcaeTerm: null,
      refNote: '体表面积占比 0–100%；以手掌法约 1% 估算，≥80% 红皮病范围需由皮肤科病历原话确认'
    },
    {
      key: 'CD4_CD8_RATIO', title: '外周血 CD4/CD8 比值', shortTitle: 'CD4/CD8 比值',
      category: 'blood_flow', catTitle: '外周血与流式计数',
      unit: '比值', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#2d7d6b', ctcaeTerm: null,
      refNote: '常规参考 1.0–2.5；外周血流式 CD4/CD8 显著升高常与 CD4+CD7-/CD4+CD26- 群一并供医生对照'
    },
    {
      key: 'SEZARY_ABS', title: '外周血 Sézary 细胞绝对值', shortTitle: 'Sézary 细胞',
      category: 'blood_flow', catTitle: '外周血与流式计数',
      unit: '/μL', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#4f6b82', ctcaeTerm: null,
      refNote: '参考 <250 /μL；流式与人工镜检口径不同，建议同院同法追踪并照录医生 TNMB 外周血原话'
    },
    {
      key: 'LDH', title: '乳酸脱氢酶（LDH）', shortTitle: '乳酸脱氢酶 LDH',
      category: 'systemic_metabolic', catTitle: '代谢负荷与嗜酸粒',
      unit: 'U/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#6d5aa6', ctcaeTerm: null,
      refNote: '参考区间 120–250 U/L；反映细胞更新与系统负荷变化，需结合皮损与淋巴结影像理解'
    },
    {
      key: 'EOS_ABS', title: '嗜酸性粒细胞绝对值', shortTitle: '嗜酸粒绝对值',
      category: 'systemic_metabolic', catTitle: '代谢负荷与嗜酸粒',
      unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#8f5b3c', ctcaeTerm: null,
      refNote: '参考区间 0.02–0.52 ×10⁹/L；外周血嗜酸粒升高在红皮病与剧烈瘙痒期常见，供复诊对照'
    },
    {
      key: 'TSH', title: '促甲状腺激素（TSH · 贝沙罗汀监测）', shortTitle: '促甲状腺激素 TSH',
      category: 'thyroid_symptom', catTitle: '甲功监测与皮肤瘙痒自评',
      unit: 'mIU/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#b36b12', ctcaeTerm: '甲状腺功能减退',
      refNote: '参考区间 0.35–4.94 mIU/L；口服贝沙罗汀易引起中枢性甲减（TSH 偏低伴游离 T4 下降），需同步复查游离 T4 与甘油三酯'
    },
    {
      key: 'CTCL_PRURITUS_SKIN', title: '瘙痒与脱屑皮肤困扰自评', shortTitle: '瘙痒皮肤自评',
      category: 'thyroid_symptom', catTitle: '甲功监测与皮肤瘙痒自评',
      unit: '级', decimals: 0, chartMode: 'discrete_node', changeMode: 'abs',
      color: '#c05621', ctcaeTerm: '瘙痒 / 皮肤干燥',
      refNote: '0 无不适 · 1 轻度干痒 · 2 中度瘙痒伴脱屑 · 3 剧烈瘙痒影响睡眠或皲裂 · 4 弥漫红皮寒战/渗液需急诊评估（仅画离散节点）'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-24',
    source: 'ClinicalTrials.gov API v2',
    total: 95,
    recruiting: 49,
    chinaCount: 13,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT06716658',
      nctId: 'NCT06716658',
      title: 'JAK1 抑制剂戈利昔替尼治疗复发/难治惰性 T/NK 细胞淋巴瘤（含 CTCL 与蕈样肉芽肿）的 II 期研究',
      fullTitle: 'JAK1 Inhibitor Golidocitnib for the Treatment of Relapsed/Refractory Indolent T/NK-cell Lymphomas',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Cutaneous T Cell Lymphoma (CTCL)', 'Mycosis Fungoides', 'Primary Cutaneous Acral CD8-Positive T-Cell Lymphoma'],
      interventions: ['JAK1 Inhibitor (Golidocitinib)'],
      countries: ['China'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '评估高选择性口服 JAK1 抑制剂在复发/难治皮肤 T 细胞淋巴瘤及蕈样肉芽肿患者中的安全性与客观皮损缓解潜力。',
      routeSummary: '口服胶囊（每日一次，连续给药）',
      regimenSummary: 'JAK1 抑制剂单药方案；重点核对既往系统治疗线数、骨髓与肝肾功能及感染筛查入排标准。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06716658',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'CTGOV:NCT06485219',
      nctId: 'NCT06485219',
      title: '注射用甲磺酸普依司他（HDAC 抑制剂）治疗复发/难治外周及皮肤 T 细胞淋巴瘤的 IIa 期临床研究',
      fullTitle: 'A Phase IIa Clinical Study of Purinostat Mesylate for Injection in Patients With Peripheral T-Cell Lymphoma and Cutaneous T-Cell Lymphoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Cutaneous T-cell Lymphoma (CTCL)', 'Relapsed or Refractory Peripheral T-cell Lymphoma (PTCL)'],
      interventions: ['11.2 mg/m2 Purinostat Mesylate', '15 mg/m2 Purinostat Mesylate'],
      countries: ['China'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '评估高选择性 I/IIb 型 HDAC 抑制剂普依司他在中国复发/难治 CTCL 患者中的耐受性与皮损缓解持续时间。',
      routeSummary: '静脉输注（按周期固定日给药）',
      regimenSummary: '两个剂量水平组（11.2 / 15 mg/m²）；需核实心电图 QTc、血常规及既往系统用药洗脱期要求。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06485219',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'CTGOV:NCT06436677',
      nctId: 'NCT06436677',
      title: '基于分子分型的皮肤 T 细胞淋巴瘤（CTCL / MF）精准治疗策略中国观察性队列研究',
      fullTitle: 'A Study of Molecular Subtyping-based Therapeutic Strategies for Cutaneous T-cell Lymphoma',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Cutaneous T-Cell Lymphoma/Mycosis Fungoides', 'Cutaneous T Cell Lymphoma'],
      interventions: ['Molecular subtype based treatment'],
      countries: ['China'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '在中国多中心探索皮肤活检分子分型特征与真实世界皮肤定向/系统治疗随访结局的对应关系。',
      routeSummary: '观察性随访（采集皮肤组织/外周血与常规门诊评估）',
      regimenSummary: '不强制改变常规诊疗方案，适合希望参与国内规范随访与分子特征登记的 MF/CTCL 患者了解。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06436677',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'CTGOV:NCT05518851',
      nctId: 'NCT05518851',
      title: '原发性皮肤淋巴瘤真实世界诊疗路径与长期随访结局中国队列研究（ACT-PCL）',
      fullTitle: 'TreAtments and outComes in paTients With prImary CutAneous Lymphoma',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Primary Cutaneous Lymphoma'],
      interventions: [],
      countries: ['China'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '系统收集中国原发性皮肤淋巴瘤（MF/SS/CD30+/CBCL）各分期的真实世界光疗、系统用药与生活质量数据。',
      routeSummary: '观察性队列登记（常规复诊记录，无额外试验性干预）',
      regimenSummary: '覆盖早期皮肤定向光疗到晚期系统随访全谱系患者，具体入组中心以官方登记页为准。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05518851',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'CTGOV:NCT02848274',
      nctId: 'NCT02848274',
      title: '蕈样肉芽肿与 Sézary 综合征国际多中心预后标志物前瞻性研究（PROCLIPI）',
      fullTitle: 'ID Of Prognostic Factors In Mycosis Fungoides/Sezary Syndrome',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Mycosis Fungoides', 'Sézary Syndrome'],
      interventions: [],
      countries: ['China', 'United States', 'United Kingdom', 'Japan', 'Australia'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '国际协作数据库前瞻性追踪 MF/Sézary 患者皮损 mSWAT、外周血流式与长期随访变化规律。',
      routeSummary: '观察性国际登记（常规临床评估与生活质量问卷）',
      regimenSummary: '含中国及欧美日多家皮肤淋巴瘤专科中心，适合了解国际统一 TNMB 与 mSWAT 评估规范。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT02848274',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    },
    {
      recordId: 'CTGOV:NCT05475925',
      nctId: 'NCT05475925',
      title: '抗 CD94 单抗 DR-01 治疗大颗粒淋巴细胞白血病及细胞毒性皮肤淋巴瘤的 I/II 期研究',
      fullTitle: 'A Study of DR-01 in Subjects With Large Granular Lymphocytic Leukemia or Cytotoxic Lymphomas',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE1', 'PHASE2'],
      conditions: ['Primary Cutaneous Gamma-Delta T-Cell Lymphoma', 'Primary Cutaneous CD8+ Aggressive Epidermotropic T-Cell Lymphoma'],
      interventions: ['DR-01'],
      countries: ['Hong Kong', 'Taiwan', 'United States', 'France', 'Germany', 'South Korea'],
      hasChinaSite: true,
      isCtclSpecific: true,
      purposeSummary: '评估靶向 CD94 抗体 DR-01 在罕见细胞毒性原发性皮肤淋巴瘤中的安全性与抗肿瘤活性。',
      routeSummary: '静脉输注（按周期给药）',
      regimenSummary: '港澳台及国际多中心招募；重点核对病理亚型确认（γδ 或 CD8+ 亲表皮型）及既往治疗史。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05475925',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-24'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '林清岚（模拟档案 A）',
      ageYears: 46,
      tag: '早期 MF（IA/IB 期）· 外用激素 + NB-UVB 光疗',
      headline: '躯干及双股部斑片/薄斑块为主，外周血无显著 Sézary 细胞受累；NB-UVB 光疗 32 次后 mSWAT 持续回落，皮肤屏障护理稳定。',
      anchorDate: '2026-04-12',
      anchorLabel: '皮肤活检确诊与 NB-UVB 光疗起点',
      actionPlan: '【病历原话】早期蕈样肉芽肿（临床记录 T2aN0M0B0，IB 期），继续 NB-UVB 窄谱中波紫外线每周 2 次维持，皮损处薄涂糠酸莫米松乳膏并每日厚涂无香神经酰胺润肤剂，每 3 个月复查 mSWAT、血常规、LDH 及浅表淋巴结超声。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-04-12',
        biopsySite: '左股内侧及腰腹部红斑斑块皮肤钻取活检（2 处）',
        histologyText: '表皮轻度角化过度，见亲表皮性小至中等异型淋巴细胞浸润及灶状 Pautrier 微脓肿，真皮浅层带状淋巴细胞浸润。',
        subtypeText: '蕈样肉芽肿（Mycosis Fungoides · 斑片/薄斑块期）',
        subtypeLabel: '早期蕈样肉芽肿 MF · CD4+CD7- · TCR 单克隆',
        ihcPanelText: 'CD3+、CD4+、CD8 散在+、CD7 部分缺失、CD20-、CD30 散在弱+（<5%）、Ki-67 约 10%',
        tcrClonalityStatus: 'monoclonal',
        cd30ExpressionPct: 3,
        flowBloodText: '外周血流式：CD4/CD8 比值 1.6，CD4+CD7- 占淋巴细胞 4.2%，Sézary 细胞绝对值 45 /μL（病历记录 B0）',
        tnmbDocumentedText: '【病历原话照录】皮肤科门诊评估 T2a（斑片/薄斑块约 14% BSA）、N0（浅表淋巴结未见异常肿大）、M0、B0（临床记录 IB 期）；工作台仅照录不推算。',
        pathologyOrg: '北京协和医院皮肤科病理室（模拟）',
        reportRef: 'REP-A-PATH'
      },
      skinBloodAssessments: [
        {
          id: 'sba-a1', assessedOn: '2026-04-12', timepointLabel: 'baseline',
          mswatScore: 18.5, bsaPct: 14.0,
          lesionMorphText: '腰腹、臀部及双股内侧多发淡红至暗红色斑片（10% BSA）及轻度浸润薄斑块（4% BSA），伴轻度细糠状脱屑',
          cd4Cd8Ratio: 1.6, sezaryAbsUl: 45,
          nodeImagingText: '颈部、腋窝、腹股沟浅表淋巴结超声未见结构异常增大淋巴结',
          doctorNoteVerbatim: '早期 MF 伴轻度干痒，建议外用中强效激素联合 NB-UVB 光疗，加强润肤保护屏障。',
          scanOrg: '皮肤科门诊', note: '光疗前基线评估'
        },
        {
          id: 'sba-a2', assessedOn: '2026-07-18', timepointLabel: 'uvb_3m',
          mswatScore: 10.5, bsaPct: 8.5,
          lesionMorphText: '腰腹薄斑块基本变平转淡褐色色素沉着，双股斑片范围缩小',
          cd4Cd8Ratio: 1.5, sezaryAbsUl: 38,
          nodeImagingText: '浅表淋巴结超声无新发肿大',
          doctorNoteVerbatim: 'NB-UVB 24 次耐受良好，皮损浸润明显减轻，继续巩固后逐步减频至每周 2 次。',
          scanOrg: '皮肤科门诊', note: '光疗 3 个月随访'
        },
        {
          id: 'sba-a3', assessedOn: '2026-11-10', timepointLabel: 'uvb_6m',
          mswatScore: 5.5, bsaPct: 4.5,
          lesionMorphText: '仅右髋部残留少量淡红斑片，余处平滑，无破溃渗液',
          cd4Cd8Ratio: 1.4, sezaryAbsUl: 32,
          nodeImagingText: '浅表淋巴结超声未见异常',
          doctorNoteVerbatim: '维持 NB-UVB 减频巩固与日常润肤，3 个月后复查 mSWAT 与血常规。',
          scanOrg: '皮肤科门诊', note: '近期稳定随访'
        }
      ],
      treatments: [
        {
          id: 'tr-a1', courseKind: 'topical', title: '外用激素 + 屏障润肤',
          regimenText: '糠酸莫米松乳膏皮损处薄涂 qd（间断 2 周休 1 周）+ 神经酰胺润肤霜每日 3 次',
          startDate: '2026-04-15', endDate: null, sessionCount: null, cycleCount: null,
          cumulativeNote: '避开腹股沟薄嫩皮肤褶皱；光疗前 2 小时保持皮肤清洁',
          statusText: '维持随访中', org: '皮肤科门诊', note: '基础皮肤定向护理'
        },
        {
          id: 'tr-a2', courseKind: 'nb_uvb', title: 'NB-UVB 窄谱光疗',
          regimenText: 'NB-UVB 311nm 全身光疗，初始每周 3 次按 10% 递增，现减频至每周 2 次巩固',
          startDate: '2026-04-22', endDate: null, sessionCount: 36, cycleCount: null,
          cumulativeNote: '单次维持剂量 0.85 J/cm²，累计 36 次；全程佩戴护目镜与关键部位遮挡',
          statusText: '进行中', org: '皮肤科光疗中心', note: '未见水疱或明显灼伤'
        }
      ],
      labs: [
        { id: 'la-1', metricKey: 'MSWAT', date: '2026-04-12', carePhase: '皮肤定向基线', value: 18.5, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '协和皮肤科（模拟）', reportId: 'REP-A-MSWAT' },
        { id: 'la-2', metricKey: 'MSWAT', date: '2026-06-05', carePhase: 'NB-UVB光疗期', value: 14.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '协和皮肤科（模拟）' },
        { id: 'la-3', metricKey: 'MSWAT', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 10.5, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '协和皮肤科（模拟）' },
        { id: 'la-4', metricKey: 'MSWAT', date: '2026-09-20', carePhase: 'NB-UVB光疗期', value: 7.5, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '协和皮肤科（模拟）' },
        { id: 'la-5', metricKey: 'MSWAT', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 5.5, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '协和皮肤科（模拟）' },

        { id: 'la-6', metricKey: 'BSA_PCT', date: '2026-04-12', carePhase: '皮肤定向基线', value: 14.0, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '协和皮肤科（模拟）' },
        { id: 'la-7', metricKey: 'BSA_PCT', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 8.5, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '协和皮肤科（模拟）' },
        { id: 'la-8', metricKey: 'BSA_PCT', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 4.5, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '协和皮肤科（模拟）' },

        { id: 'la-9', metricKey: 'CD4_CD8_RATIO', date: '2026-04-12', carePhase: '皮肤定向基线', value: 1.6, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '协和检验科（模拟）' },
        { id: 'la-10', metricKey: 'CD4_CD8_RATIO', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 1.5, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '协和检验科（模拟）' },
        { id: 'la-11', metricKey: 'CD4_CD8_RATIO', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 1.4, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '协和检验科（模拟）' },

        { id: 'la-12', metricKey: 'SEZARY_ABS', date: '2026-04-12', carePhase: '皮肤定向基线', value: 45, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '协和检验科（模拟）' },
        { id: 'la-13', metricKey: 'SEZARY_ABS', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 38, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '协和检验科（模拟）' },
        { id: 'la-14', metricKey: 'SEZARY_ABS', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 32, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '协和检验科（模拟）' },

        { id: 'la-15', metricKey: 'LDH', date: '2026-04-12', carePhase: '皮肤定向基线', value: 192, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '协和检验科（模拟）' },
        { id: 'la-16', metricKey: 'LDH', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 184, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '协和检验科（模拟）' },
        { id: 'la-17', metricKey: 'LDH', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 178, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '协和检验科（模拟）' },

        { id: 'la-18', metricKey: 'EOS_ABS', date: '2026-04-12', carePhase: '皮肤定向基线', value: 0.24, unit: '×10⁹/L', refLow: 0.02, refHigh: 0.52, method: '血常规五分类', org: '协和检验科（模拟）' },
        { id: 'la-19', metricKey: 'EOS_ABS', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 0.18, unit: '×10⁹/L', refLow: 0.02, refHigh: 0.52, method: '血常规五分类', org: '协和检验科（模拟）' },

        { id: 'la-20', metricKey: 'TSH', date: '2026-04-12', carePhase: '皮肤定向基线', value: 2.15, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '协和检验科（模拟）' },
        { id: 'la-21', metricKey: 'TSH', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 2.08, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '协和检验科（模拟）' },

        { id: 'la-22', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-04-12', carePhase: '皮肤定向基线', value: 2, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '晚间腰腹轻中度干痒伴细脱屑' },
        { id: 'la-23', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-07-18', carePhase: 'NB-UVB光疗期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '坚持厚涂润肤后瘙痒显著缓解' },
        { id: 'la-24', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-11-10', carePhase: 'NB-UVB光疗期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '秋冬换季稍干，无破溃' }
      ],
      skinBarrierLogs: [
        { id: 'sb-a1', loggedOn: '2026-11-15', pruritusLevel: 1, lesionSiteText: '右髋部少量淡红斑片', emollientFreqText: '沐浴后 3 分钟内厚涂无香神经酰胺霜，每日 3 次', fissureOozeFlag: 0, sleepDisturbFlag: 0, topicalApplyNote: '糠酸莫米松停用休药周，仅用纯润肤剂', note: '穿纯棉宽松内衣，水温控制 37℃ 左右' }
      ],
      phototherapyLogs: [
        { id: 'ph-a1', loggedOn: '2026-11-12', modalityText: 'NB-UVB 311nm 全身舱', sessionNumber: 36, doseText: '单次 0.85 J/cm²，累计 36 次', erythemaBurnFlag: 0, eyeShieldNote: '已佩戴防紫外护目镜并做好关键部位遮挡', org: '协和皮肤科光疗中心（模拟）', note: '照光后 4 小时无红斑灼痛' }
      ],
      systemicSafetyLogs: [
        { id: 'ss-a1', assessedOn: '2026-11-10', regimenDrugText: '未用系统药物（皮肤定向光疗期）', tshVal: 2.08, triglycerideVal: 1.32, neuropathyFlag: 0, drugRashText: '无系统用药皮疹', coMedNote: '基线甲功与血脂正常留档', org: '协和检验科（模拟）', note: '定期基线随访' }
      ],
      infectionErythrodermaLogs: [
        { id: 'ie-a1', loggedOn: '2026-11-15', tempMaxC: 36.5, chillsShiverFlag: 0, pusCrustFlag: 0, swabCultureText: '无渗液破溃，未做拭子培养', edemaFluidNote: '无水肿，体温调节正常', emergencyFlag: 0, note: '日常皮肤完整' }
      ],
      meds: [
        { id: 'med-a1', name: '糠酸莫米松乳膏（外用）', schedule: '皮损局部薄涂 qd，连用 2 周停 1 周', since: '2026-04-15', note: '避开面部与腹股沟褶皱' },
        { id: 'med-a2', name: '无香神经酰胺保湿修复霜', schedule: '全身厚涂 tid，尤其沐浴与光疗后', since: '2026-04-15', note: '基础皮肤屏障维护' }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: 'NB-UVB 已累计 36 次、mSWAT 降至 5.5，后续是否可以减频至每周 1 次维持或暂停观察？', sourceRef: 'NB-UVB 光疗与 mSWAT 趋势', selectedForExport: true, addedOn: '2026-11-18', answered: false },
        { id: 'vp-a2', itemKind: 'question', content: '秋冬干燥季节偶有轻度干痒，外用激素休药期间能否配合非激素外用钙调磷酸酶抑制剂？', sourceRef: '皮肤屏障日志', selectedForExport: true, addedOn: '2026-11-20', answered: false },
        { id: 'vp-a3', itemKind: 'checklist', content: '携带近 3 次 mSWAT 门诊记录、光疗剂量本与最新血常规/LDH 原件', sourceRef: '复诊前清单', selectedForExport: true, addedOn: '2026-11-21', answered: false }
      ],
      feelings: [
        { id: 'feel-a1', kind: 'appearance_stress', notedOn: '2026-11-14', topic: '私密：往返光疗与皮肤外观顾虑', body: '虽然医生说早期 MF 进展很慢，但每周两次请假去医院照光还是怕同事问起；夏天不敢穿短裤，总担心别人盯着腿上的斑片看。这段私密感受只留给自己，不导出也不发给 AI。', author: '本人', private: true }
      ],
      reports: [
        { id: 'REP-A-PATH', title: '皮肤钻取活检病理、IHC 与 TCR 基因重排报告', kind: '皮肤活检与IHC', reportedOn: '2026-04-12', sourceState: '原件已登记', keyFinding: '亲表皮性异型淋巴细胞浸润伴 Pautrier 微脓肿；CD3+、CD4+、CD7 部分缺失；TCR-γ 单克隆重排阳性；病历记录早期 MF（T2aN0M0B0）。', fullText: '肉眼所见：左股内侧及腰腹部皮肤组织各 1 块。\n镜下所见：表皮亲表皮性淋巴细胞浸润，可见 Pautrier 微脓肿。\n免疫组化：CD3+，CD4+，CD8 散在+，CD7 缺失，CD30<5%。\n分子病理：TCR 基因单克隆重排阳性。' },
        { id: 'REP-A-MSWAT', title: 'NB-UVB 光疗 6 个月皮损 mSWAT 与外周血流式随访单', kind: '皮损mSWAT评估', reportedOn: '2026-11-10', sourceState: '原件已登记', keyFinding: 'mSWAT 5.5 分（基线 18.5），BSA 4.5%（基线 14.0%），CD4/CD8 1.4，Sézary 细胞 32 /μL，LDH 178 U/L。', fullText: '皮肤科随访：腰腹斑块已消退，仅右髋残留淡红斑片，继续减频光疗与厚涂润肤。' }
      ],
      docs: [
        { id: 'doc-a1', name: '2026-04-12_皮肤活检病理与TCR重排.pdf', docType: '病理报告', docDate: '2026-04-12', state: '已核对' },
        { id: 'doc-a2', name: '2026-11-10_NB-UVB光疗剂量记录表.pdf', docType: '光疗记录', docDate: '2026-11-10', state: '已登记' }
      ],
      hospitals: [
        { id: 'h-a1', name: '北京协和医院（模拟）', dept: '皮肤科（皮肤淋巴瘤专病门诊）', contact: '东单院区 · 光疗中心', ver: 1 }
      ],
      savedTrials: ['NCT06436677', 'NCT05518851']
    },
    {
      id: 'profile-b',
      name: '陈致远（模拟档案 B）',
      ageYears: 58,
      tag: '晚期 MF / Sézary 综合征 · 贝沙罗汀 + 莫格利珠单抗随访',
      headline: '曾伴弥漫红皮病与外周血 Sézary 细胞显著升高（B2）；联合贝沙罗汀与莫格利珠单抗系统治疗后，mSWAT、CD4/CD8 与 Sézary 细胞持续回落，同步监测 TSH/甘油三酯与皮肤感染预警。',
      anchorDate: '2026-02-10',
      anchorLabel: '贝沙罗汀与莫格利珠单抗系统治疗起点',
      actionPlan: '【病历原话】晚期 MF 伴外周血受累（病历记录 T4N1M0B2，Sézary 综合征谱系），继续莫格利珠单抗每 2 周维持输注联合口服贝沙罗汀 225 mg qd，同步服用左甲状腺素钠与非诺贝特对症维护甲功及血脂；如出现新发皮疹需皮肤科鉴别 MAR 与复发，发热 ≥38.0℃ 或寒战立即就医。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-01-25',
        biopsySite: '背部红皮病皮肤活检 + 外周血多色流式细胞术',
        histologyText: '真皮浅层致密异型小至中等 T 淋巴细胞浸润，可见脑回状核与显著亲表皮现象；外周血涂片及流式检出与皮肤同源 TCR 单克隆 T 细胞群。',
        subtypeText: 'Sézary 综合征 / 红皮病型蕈样肉芽肿（CTCL 晚期）',
        subtypeLabel: 'Sézary 综合征 · CCR4+ · 外周血 B2 原话',
        ihcPanelText: 'CD3+、CD4+、CD7 显著缺失、CD26 缺失、CCR4 强阳性、CD30 灶状+（约 15%）',
        tcrClonalityStatus: 'monoclonal',
        cd30ExpressionPct: 15,
        flowBloodText: '基线外周血流式：CD4/CD8 比值 18.4，CD4+CD26- 占淋巴细胞 68%，Sézary 细胞绝对值 2150 /μL（同源 TCR 克隆）',
        tnmbDocumentedText: '【病历原话照录】皮肤血液多学科会诊记录 T4（弥漫红皮病 >80% BSA）、N1、M0、B2（Sézary 细胞 >1000 /μL）；工作台仅原话照录不推算。',
        pathologyOrg: '中国医学科学院皮肤病医院（模拟）',
        reportRef: 'REP-B-PATH'
      },
      skinBloodAssessments: [
        {
          id: 'sba-b1', assessedOn: '2026-02-08', timepointLabel: 'baseline',
          mswatScore: 108.0, bsaPct: 86.0,
          lesionMorphText: '全身弥漫性红皮病伴片状脱屑、掌跖角化皲裂及剧烈夜间瘙痒',
          cd4Cd8Ratio: 18.4, sezaryAbsUl: 2150,
          nodeImagingText: '双侧腋窝及腹股沟多发肿大淋巴结（短径 1.6 cm），内脏 CT 未见受累',
          doctorNoteVerbatim: '符合红皮病伴外周血显著受累，启动贝沙罗汀联合莫格利珠单抗系统治疗，同时严密监测 TSH、甘油三酯及皮肤金葡菌感染风险。',
          scanOrg: '皮肤血液 MDT 门诊', note: '系统治疗前基线'
        },
        {
          id: 'sba-b2', assessedOn: '2026-06-15', timepointLabel: 'systemic_3m',
          mswatScore: 52.0, bsaPct: 44.0,
          lesionMorphText: '躯干红皮明显减退，掌跖皲裂愈合，脱屑减少大半',
          cd4Cd8Ratio: 6.2, sezaryAbsUl: 580,
          nodeImagingText: '浅表淋巴结较前缩小（短径 1.0 cm）',
          doctorNoteVerbatim: '外周血 Sézary 细胞与皮损 mSWAT 均显著下降；贝沙罗汀相关 TSH 降低已加用左甲状腺素并调稳。',
          scanOrg: '皮肤血液 MDT 门诊', note: '系统治疗 4 个月评估'
        },
        {
          id: 'sba-b3', assessedOn: '2026-11-16', timepointLabel: 'followup',
          mswatScore: 22.0, bsaPct: 19.0,
          lesionMorphText: '仅四肢伸侧与背部残留淡红斑，无弥漫红皮与寒战，偶有轻度干痒',
          cd4Cd8Ratio: 2.8, sezaryAbsUl: 165,
          nodeImagingText: '浅表淋巴结超声稳定未见增大',
          doctorNoteVerbatim: '外周血与皮损持续深度控制，继续当前维持方案并按期监测甲功、血脂及莫格利珠单抗相关皮疹（MAR）。',
          scanOrg: '皮肤血液 MDT 门诊', note: '近期稳定维持随访'
        }
      ],
      treatments: [
        {
          id: 'tr-b1', courseKind: 'bexarotene', title: '贝沙罗汀口服',
          regimenText: '贝沙罗汀胶囊 225 mg qd 餐后口服（起始 150 mg 渐增），联合左甲状腺素钠 + 非诺贝特护航',
          startDate: '2026-02-10', endDate: null, sessionCount: null, cycleCount: 9,
          cumulativeNote: '每 4 周监测空腹甘油三酯、游离 T4 与 TSH；避免高脂饮食',
          statusText: '维持随访中', org: '皮肤血液 MDT 门诊', note: '中枢性甲减已用左甲状腺素替代稳定'
        },
        {
          id: 'tr-b2', courseKind: 'mogamulizumab', title: '莫格利珠单抗（抗 CCR4）',
          regimenText: '莫格利珠单抗 1 mg/kg 静脉输注：第 1 周期 D1/D8/D15/D22，随后每 2 周 1 次维持',
          startDate: '2026-02-18', endDate: null, sessionCount: null, cycleCount: 10,
          cumulativeNote: '第 6 个月背部出现轻度湿疹样药疹（活检倾向 MAR），外用激素后好转未停药',
          statusText: '进行中', org: '血液科日间输注中心', note: '外周血 Sézary 细胞清除显著'
        },
        {
          id: 'tr-b3', courseKind: 'tsebt', title: '低剂量局部电子束辅助',
          regimenText: '掌跖顽固角化斑块局部电子束 8 Gy / 2 次辅助减负',
          startDate: '2026-05-06', endDate: '2026-05-13', sessionCount: 2, cycleCount: null,
          cumulativeNote: '仅针对双足底痛性角化区，未行全皮肤高剂量照射',
          statusText: '已完成', org: '放疗科', note: '足底皲裂疼痛明显改善'
        }
      ],
      labs: [
        { id: 'lb-1', metricKey: 'MSWAT', date: '2026-02-08', carePhase: '系统维持期', value: 108.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '皮研所（模拟）', reportId: 'REP-B-FLOW' },
        { id: 'lb-2', metricKey: 'MSWAT', date: '2026-04-10', carePhase: '系统维持期', value: 76.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '皮研所（模拟）' },
        { id: 'lb-3', metricKey: 'MSWAT', date: '2026-06-15', carePhase: '系统维持期', value: 52.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '皮研所（模拟）' },
        { id: 'lb-4', metricKey: 'MSWAT', date: '2026-08-22', carePhase: '系统维持期', value: 34.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '皮研所（模拟）' },
        { id: 'lb-5', metricKey: 'MSWAT', date: '2026-11-16', carePhase: '系统维持期', value: 22.0, unit: '分', refLow: 0, refHigh: 400, method: '皮肤科mSWAT评估', org: '皮研所（模拟）' },

        { id: 'lb-6', metricKey: 'BSA_PCT', date: '2026-02-08', carePhase: '系统维持期', value: 86.0, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '皮研所（模拟）' },
        { id: 'lb-7', metricKey: 'BSA_PCT', date: '2026-06-15', carePhase: '系统维持期', value: 44.0, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '皮研所（模拟）' },
        { id: 'lb-8', metricKey: 'BSA_PCT', date: '2026-11-16', carePhase: '系统维持期', value: 19.0, unit: '%', refLow: 0, refHigh: 100, method: '体表面积估算', org: '皮研所（模拟）' },

        { id: 'lb-9', metricKey: 'CD4_CD8_RATIO', date: '2026-02-08', carePhase: '系统维持期', value: 18.4, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-10', metricKey: 'CD4_CD8_RATIO', date: '2026-04-10', carePhase: '系统维持期', value: 10.5, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-11', metricKey: 'CD4_CD8_RATIO', date: '2026-06-15', carePhase: '系统维持期', value: 6.2, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-12', metricKey: 'CD4_CD8_RATIO', date: '2026-08-22', carePhase: '系统维持期', value: 3.9, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-13', metricKey: 'CD4_CD8_RATIO', date: '2026-11-16', carePhase: '系统维持期', value: 2.8, unit: '比值', refLow: 1.0, refHigh: 2.5, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },

        { id: 'lb-14', metricKey: 'SEZARY_ABS', date: '2026-02-08', carePhase: '系统维持期', value: 2150, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-15', metricKey: 'SEZARY_ABS', date: '2026-04-10', carePhase: '系统维持期', value: 1120, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-16', metricKey: 'SEZARY_ABS', date: '2026-06-15', carePhase: '系统维持期', value: 580, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-17', metricKey: 'SEZARY_ABS', date: '2026-08-22', carePhase: '系统维持期', value: 290, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },
        { id: 'lb-18', metricKey: 'SEZARY_ABS', date: '2026-11-16', carePhase: '系统维持期', value: 165, unit: '/μL', refLow: 0, refHigh: 250, method: '外周血流式细胞术', org: '皮研所检验科（模拟）' },

        { id: 'lb-19', metricKey: 'LDH', date: '2026-02-08', carePhase: '系统维持期', value: 368, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '皮研所检验科（模拟）' },
        { id: 'lb-20', metricKey: 'LDH', date: '2026-06-15', carePhase: '系统维持期', value: 254, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '皮研所检验科（模拟）' },
        { id: 'lb-21', metricKey: 'LDH', date: '2026-11-16', carePhase: '系统维持期', value: 212, unit: 'U/L', refLow: 120, refHigh: 250, method: '生化速率法', org: '皮研所检验科（模拟）' },

        { id: 'lb-22', metricKey: 'EOS_ABS', date: '2026-02-08', carePhase: '系统维持期', value: 1.42, unit: '×10⁹/L', refLow: 0.02, refHigh: 0.52, method: '血常规五分类', org: '皮研所检验科（模拟）' },
        { id: 'lb-23', metricKey: 'EOS_ABS', date: '2026-06-15', carePhase: '系统维持期', value: 0.74, unit: '×10⁹/L', refLow: 0.02, refHigh: 0.52, method: '血常规五分类', org: '皮研所检验科（模拟）' },
        { id: 'lb-24', metricKey: 'EOS_ABS', date: '2026-11-16', carePhase: '系统维持期', value: 0.36, unit: '×10⁹/L', refLow: 0.02, refHigh: 0.52, method: '血常规五分类', org: '皮研所检验科（模拟）' },

        { id: 'lb-25', metricKey: 'TSH', date: '2026-02-08', carePhase: '系统维持期', value: 2.30, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '皮研所检验科（模拟）' },
        { id: 'lb-26', metricKey: 'TSH', date: '2026-04-10', carePhase: '系统维持期', value: 0.14, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '皮研所检验科（模拟）', note: '贝沙罗汀引起中枢性 TSH 抑制，已加左甲状腺素' },
        { id: 'lb-27', metricKey: 'TSH', date: '2026-06-15', carePhase: '系统维持期', value: 0.42, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '皮研所检验科（模拟）' },
        { id: 'lb-28', metricKey: 'TSH', date: '2026-11-16', carePhase: '系统维持期', value: 0.58, unit: 'mIU/L', refLow: 0.35, refHigh: 4.94, method: '化学发光法', org: '皮研所检验科（模拟）', note: '游离 T4 维持参考中位' },

        { id: 'lb-29', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-02-08', carePhase: '系统维持期', value: 4, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '弥漫红皮伴剧烈瘙痒与畏寒' },
        { id: 'lb-30', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-06-15', carePhase: '系统维持期', value: 2, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '夜间睡眠改善，无畏寒' },
        { id: 'lb-31', metricKey: 'CTCL_PRURITUS_SKIN', date: '2026-11-16', carePhase: '系统维持期', value: 1, unit: '级', refLow: 0, refHigh: 4, method: '自评记录', org: '本人自录', note: '偶发轻微干痒，皮肤完整' }
      ],
      skinBarrierLogs: [
        { id: 'sb-b1', loggedOn: '2026-11-18', pruritusLevel: 1, lesionSiteText: '四肢伸侧少量淡红斑', emollientFreqText: '早中晚各厚涂无香润肤霜 1 次，夜间加穿棉质保湿睡衣', fissureOozeFlag: 0, sleepDisturbFlag: 0, topicalApplyNote: '背部 MAR 好转区停用外用激素', note: '室内湿度保持 50%，避免过热洗澡' }
      ],
      phototherapyLogs: [
        { id: 'ph-b1', loggedOn: '2026-05-13', modalityText: '掌跖局部电子束放疗（8 Gy / 2 次）', sessionNumber: 2, doseText: '总计 8 Gy（2 次完成）', erythemaBurnFlag: 0, eyeShieldNote: '局部铅模遮挡正常皮肤', org: '放疗科（模拟）', note: '足底痛性角化明显软化' }
      ],
      systemicSafetyLogs: [
        { id: 'ss-b1', assessedOn: '2026-11-16', regimenDrugText: '贝沙罗汀 225 mg qd + 莫格利珠单抗 q2w', tshVal: 0.58, triglycerideVal: 2.45, neuropathyFlag: 0, drugRashText: '背部既往轻度莫格利珠相关皮疹（MAR）已消退，无新发药疹', coMedNote: '左甲状腺素钠 75 μg qd 晨起空腹 + 非诺贝特 200 mg qd', org: '皮研所（模拟）', note: '游离 T4 正常，甘油三酯控制在安全窗' }
      ],
      infectionErythrodermaLogs: [
        { id: 'ie-b1', loggedOn: '2026-02-12', tempMaxC: 37.9, chillsShiverFlag: 1, pusCrustFlag: 0, swabCultureText: '皮肤拭子示金黄色葡萄球菌定植（未见蜂窝织炎）', edemaFluidNote: '轻度双踝水肿，注意保暖与蛋白补充', emergencyFlag: 1, note: '基线红皮期曾发畏寒，门诊抗感染与稀漂白浴护理后稳定' },
        { id: 'ie-b2', loggedOn: '2026-11-18', tempMaxC: 36.6, chillsShiverFlag: 0, pusCrustFlag: 0, swabCultureText: '近期皮肤完整无渗液', edemaFluidNote: '无水肿，体温稳定', emergencyFlag: 0, note: '无红皮寒战或感染迹象' }
      ],
      meds: [
        { id: 'med-b1', name: '贝沙罗汀胶囊', schedule: '225 mg 每日一次，随餐口服', since: '2026-02-10', note: '按月复查游离 T4、TSH 与空腹甘油三酯' },
        { id: 'med-b2', name: '莫格利珠单抗注射液', schedule: '1 mg/kg 每 2 周静脉输注维持', since: '2026-02-18', note: '留观输注反应；新发皮疹需医生鉴别 MAR 与复发' },
        { id: 'med-b3', name: '左甲状腺素钠片 + 非诺贝特', schedule: '左甲状腺素 75 μg 晨起空腹；非诺贝特 200 mg 晚饭后', since: '2026-03-05', note: '贝沙罗汀伴随甲功/血脂护航用药' }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: 'Sézary 细胞已降至 165 /μL、mSWAT 降至 22，莫格利珠单抗能否探讨延长输注间隔或继续当前每 2 周维持？', sourceRef: '外周血流式与 mSWAT 趋势', selectedForExport: true, addedOn: '2026-11-19', answered: false },
        { id: 'vp-b2', itemKind: 'question', content: '甘油三酯现为 2.45 mmol/L、TSH 0.58 mIU/L，非诺贝特和左甲状腺素剂量是否维持不变？', sourceRef: '贝沙罗汀系统安全随访', selectedForExport: true, addedOn: '2026-11-20', answered: false },
        { id: 'vp-b3', itemKind: 'question', content: '如果后续需要换线（如 CD30 15% 考虑维布妥昔单抗 BV 或临床试验 JAK1i），现在需要提前留存哪些病理切片？', sourceRef: '病理 CD30 15% 与临床试验收藏', selectedForExport: true, addedOn: '2026-11-21', answered: false }
      ],
      feelings: [
        { id: 'feel-b1', kind: 'itch_sleep', notedOn: '2026-11-17', topic: '私密：红皮期剧痒失眠的后怕与药费焦虑', body: '刚确诊红皮病那阵每天夜里痒得整宿睡不着、脱皮落满床单，人特别崩溃。现在好多了，但每次看到身上冒出小红点还是心惊胆战，怕复发也怕长期用药开销。只留给自己备忘，绝不外泄。', author: '本人', private: true }
      ],
      reports: [
        { id: 'REP-B-PATH', title: '红皮病皮肤活检、CCR4/CD30 IHC 与外周血克隆流式报告', kind: '皮肤活检与IHC', reportedOn: '2026-01-25', sourceState: '原件已登记', keyFinding: 'CD3+CD4+CD7-CD26-、CCR4 强阳性、CD30 约 15%；外周血 Sézary 细胞 2150 /μL，病历记录 T4N1M0B2。', fullText: '皮肤活检示真皮浅层异型脑回状核淋巴细胞浸润，CCR4 强阳性，CD30 灶状约 15%。外周血流式 CD4/CD8 18.4，Sézary 细胞 2150 /μL，TCR 单克隆重排与皮肤同源。' },
        { id: 'REP-B-FLOW', title: '莫格利珠单抗+贝沙罗汀随访流式、甲功血脂与 mSWAT 小结', kind: '甲功血脂与LDH', reportedOn: '2026-11-16', sourceState: '原件已登记', keyFinding: 'mSWAT 22.0、BSA 19.0%、CD4/CD8 2.8、Sézary 165 /μL、LDH 212 U/L、TSH 0.58 mIU/L、TG 2.45 mmol/L。', fullText: '皮肤血液 MDT 随访：外周血与皮肤负荷持续显著改善，甲功游离 T4 达标，无活动性皮肤感染。' }
      ],
      docs: [
        { id: 'doc-b1', name: '2026-01-25_皮肤活检与外周血流式报告.pdf', docType: '病理与流式', docDate: '2026-01-25', state: '已核对' },
        { id: 'doc-b2', name: '2026-11-16_甲功游离T4与甘油三酯检验单.pdf', docType: '生化检验', docDate: '2026-11-16', state: '已登记' }
      ],
      hospitals: [
        { id: 'h-b1', name: '中国医学科学院皮肤病医院（模拟）', dept: '皮肤淋巴瘤与血液 MDT 联合门诊', contact: '南京蒋王庙 · 专科随访团队', ver: 1 }
      ],
      savedTrials: ['NCT06716658', 'NCT06485219', 'NCT02848274']
    }
  ]

  global.DEMO_DATA = {
    TODAY: '2026-11-24',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
