/* 36 号 · 疾病概要（原发性皮肤淋巴瘤 Primary Cutaneous Lymphomas / CTCL / MF / SS · 小皮淋宝 CutisPal · NCCN #66 / 罕见病 #20）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '原发性皮肤淋巴瘤（Primary Cutaneous Lymphomas / CTCL / MF / SS · ICD-10: C84.0 / C84.1）',
  brand: '小皮淋宝 CutisPal',
  updated: '2026-11-24',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '原发性皮肤淋巴瘤是一组在初诊时原发于皮肤、无皮肤外器官受累证据的结外非霍奇金淋巴瘤，主要包括皮肤 T 细胞淋巴瘤（CTCL，最常见为蕈样肉芽肿 MF 与 Sézary 综合征）及原发性皮肤 B 细胞淋巴瘤（CBCL），已被纳入我国《第二批罕见病目录》（第 20 号）。',
      points: [
        '常见亚型与病理：蕈样肉芽肿（MF）占 CTCL 多数，早期表现为躯干/非曝光区慢性红斑斑片与斑块，常需多次皮肤活检、免疫组化（CD3/CD4/CD7/CD8/CD30/CCR4）及 TCR 基因重排辅助明确；Sézary 综合征（SS）表现为弥漫红皮病、淋巴结肿大与外周血显著 Sézary 细胞受累。',
        'TNMB 临床记录口径：国际上常使用 TNMB（T 皮肤、N 淋巴结、M 内脏、B 外周血）记录临床负荷；本工作台仅原话照录医生病历中的分型与 TNMB 记录，绝不系统推算分期。',
        '皮肤屏障与生活质量：慢性瘙痒、脱屑、皲裂及红皮病患者的体温调节障碍与继发金葡菌皮肤感染，是贯穿全病程的重要日常照护维度。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Primary Cutaneous Lymphomas (NCCN #66)',
          version: '公开指南条目',
          original: false,
          secondaryUrl: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1489',
          note: '官方入口（需注册访问原件）'
        },
        {
          org: 'EORTC / ISCL',
          doc: 'EORTC Consensus Recommendations for the Treatment of Mycosis Fungoides / Sézary Syndrome',
          version: '2023–2025 共识',
          original: false,
          secondaryUrl: 'https://www.clfoundation.org/patients/about-cutaneous-lymphoma',
          note: '皮肤淋巴瘤基金会与国际共识患者科普入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有数值解读与治疗决策均归主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Primary Cutaneous Lymphomas Guidelines (#66)', '公开条目', { url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1489', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐 MF/SS/CBCL 亚型、皮肤定向光疗/放疗与系统治疗路径及随访重点'],
          ['ISCL / EORTC', 'mSWAT 皮损评估与 TNMB 记录共识', '国际共识', { nolink: true, text: '公开文献口径已核', note: '对齐 mSWAT、BSA%、外周血流式 CD4/CD8 与 Sézary 细胞计数口径' }, '明确 4 组 8 项监测指标与皮肤屏障/感染专护字段，仅照录医生原话'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '瘙痒、皮肤干燥/红斑、甲状腺功能减退、血脂升高与周围神经病变不良反应对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照（95 条）', '2026-11-24', { url: 'https://clinicaltrials.gov/search?cond=Cutaneous%20T-Cell%20Lymphoma', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Primary Cutaneous Lymphomas Guidelines (#66)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1489',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 治疗版图与核心监测维度',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.clfoundation.org/patients/about-cutaneous-lymphoma',
        rationale: '严格按照 NCCN #66 与 Cutaneous Lymphoma Foundation 公开分类，依次呈现皮肤定向治疗（外用/光疗/TSEBT）、系统靶向与免疫调节治疗及皮肤屏障支持，不作个体排序推荐。'
      },
      intro: '原发性皮肤淋巴瘤强调分层与温和持久管理：早期以皮肤定向治疗为主，晚期或红皮病/外周血受累常采用系统药物联合皮肤护理，并注重保护皮肤屏障、减少过度化疗毒性。',
      points: [
        '皮肤定向治疗（Skin-Directed Therapies）：包括外用糖皮质激素、外用氮芥凝胶、窄谱中波紫外线（NB-UVB）、补骨脂素长波紫外线（PUVA）、局部放疗及低剂量全身电子束放疗（TSEBT）。',
        '系统与靶向治疗：常见口服类视黄醇（贝沙罗汀，需同步随访促甲状腺激素 TSH 与甘油三酯）、抗 CCR4 单抗（莫格利珠单抗，需与主诊医生鉴别用药相关皮疹 MAR）、抗 CD30 偶联药物（维布妥昔单抗 BV，关注手足周围神经）、干扰素及组蛋白去乙酰化酶抑制剂（HDACi）。',
        '4 组 8 项核心监测：皮损负荷（MSWAT、BSA_PCT）、外周血流式（CD4_CD8_RATIO、SEZARY_ABS）、代谢负荷（LDH、EOS_ABS）及甲功与皮肤困扰（TSH、CTCL_PRURITUS_SKIN 离散节点）。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体治疗方案与用药调整需要问你的医生。'
      ],
      sources: [
        {
          org: 'Cutaneous Lymphoma Foundation',
          doc: 'About Cutaneous Lymphoma & Treatment Options',
          version: '2025–2026',
          original: false,
          url: 'https://www.clfoundation.org/patients/about-cutaneous-lymphoma',
          secondaryUrl: 'https://www.clfoundation.org/patients/about-cutaneous-lymphoma',
          note: '皮肤定向治疗、系统靶向药物与日常皮肤护理循证科普'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 临床研究趋势与长期随访照护',
      intro: '近年原发性皮肤淋巴瘤临床研究聚焦分子分型指导下的精准治疗、新型 JAK1 抑制剂（如戈利昔替尼）、新一代 HDAC 抑制剂、靶向 KIR3DL2/CCR4/CD30 抗体及细胞免疫疗法，同时重视真实世界生活质量与瘙痒控制。',
      points: [
        '精准分子分型与低毒长程维持：越来越多中国与国际多中心研究探索基于分子亚型的靶向方案（如 JAK1i、HDACi、抗 CCR4/CD30 联合方案），力求在控制皮损与外周血负荷的同时降低骨髓抑制与感染风险。',
        '日常皮肤屏障与安全随访：厚涂无香润肤剂、温水短时沐浴、避免搔抓破溃，以及红皮病患者警惕 ≥38.0℃ 发热、寒战或皮肤化脓渗液并及时就医，是长期稳定随访的重要基础。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Primary Cutaneous Lymphoma / CTCL Studies Snapshot (95 Studies)',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Cutaneous%20T-Cell%20Lymphoma',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
