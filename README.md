# 小皮淋宝 CutisPal · 原发性皮肤淋巴瘤工作台

> **定位声明**：面向原发性皮肤淋巴瘤（Primary Cutaneous Lymphomas / CTCL / MF / SS · 小皮淋宝 CutisPal · NCCN #66 / 罕见病 #20 · ICD-10: C84.0 / C84.1）患者与照护者的本机优先病程整理与就诊准备工具。**仅做客观数据整理与复诊准备，绝不作诊断、不推算分期或 TNMB 分级、不推荐处方用药；所有结论与解读归主诊医生。**（当前文档与合成示例均为 `0 患者访谈 · 0 临床审核`。）

---

## 疾病概要

### 1. 定义
原发性皮肤淋巴瘤是一组在初诊时原发于皮肤、无皮肤外器官受累证据的结外非霍奇金淋巴瘤，主要包括皮肤 T 细胞淋巴瘤（CTCL，最常见为蕈样肉芽肿 MF 与 Sézary 综合征）及原发性皮肤 B 细胞淋巴瘤（CBCL），已被纳入我国《第二批罕见病目录》（第 20 号）。本工作台仅客观照录皮肤活检病理、免疫组化（CD3/CD4/CD7/CD8/CD30/CCR4）、TCR 基因重排与 TNMB 病历原话，绝不系统推算。

### 2. 医学资料规范和指南情况
对齐 NCCN #66 原发性皮肤淋巴瘤指南、ISCL/EORTC mSWAT 与 TNMB 客观记录口径及 NCI CTCAE v5.0 客观分级对照（瘙痒、皮肤干燥/红斑、甲状腺功能减退、周围感觉神经病变等），所有数值解读与方案决策均归主诊医生。

### 3. 目前治疗全景概要
覆盖早期皮肤定向治疗（外用糖皮质激素、氮芥凝胶、NB-UVB/PUVA 光疗、局部/低剂量全身电子束放疗 TSEBT）与晚期系统/靶向治疗（口服贝沙罗汀联合甲功/血脂护航、抗 CCR4 莫格利珠单抗、抗 CD30 维布妥昔单抗 BV、干扰素及 HDAC 抑制剂）；已通过 ClinicalTrials.gov API v2 实采去重 **95 条**原发性皮肤淋巴瘤相关活动登记研究（`research/ctcl/`，快照日期 `2026-11-24`，其中招募中 49 条、含中国/港澳台中心 13 条），粗筛严格排除健康人群与预防性疫苗试验（判「硬性条件不满足」`pct: 0`）。

### 4. 发展趋势
面向 4 组 8 项核心指标（`MSWAT`、`BSA_PCT`、`CD4_CD8_RATIO`、`SEZARY_ABS`、`LDH`、`EOS_ABS`、`TSH`、`CTCL_PRURITUS_SKIN`［离散节点］）与皮肤屏障润肤止痒、光疗/TSEBT 剂量随访、贝沙罗汀 TSH/甘油三酯及莫格利珠 MAR/BV 周围神经安全随访、红皮病体温与皮肤继发感染预警的长期管理，结合私密记录三出口隔离（看板摘要 / 复诊导出 / AI 对话草稿）保护患者隐私。

---

## 界面实渲截图墙（v0.1.0 · 1280×860 @2x）

| 1. 档案 A 看板（早期 MF · NB-UVB 光疗） | 2. 4 组 8 项 194px 定高 3D 翻转指标卡 |
| :---: | :---: |
| ![档案 A 看板](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| 3. 多指标一图秀（曲线 + 泳道 + 离散节点） | 4. 治疗历程与新增治疗事件弹窗 |
| ![病情一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![新增治疗事件](docs/shots/v0.1/04-treatment-dialog.png) |
| 5. 皮肤病理、TCR 重排与 TNMB 原话 | 6. 专护：皮肤屏障护理与润肤止痒 |
| ![皮肤病理与TNMB](docs/shots/v0.1/05-ctcl-pathology-tnmb.png) | ![皮肤屏障护理](docs/shots/v0.1/06-care-skin-barrier.png) |
| 7. 临床试验三要素与 35 号 `.tc-score` 方块 | 8. 资料库与皮肤活检/流式报告原文 |
| ![临床试验对账](docs/shots/v0.1/07-trials-match.png) | ![资料报告](docs/shots/v0.1/08-records-docs.png) |
| 9. 私密记录区（三出口代码级隔离） | 10. `? 疾病概要` 整页浮窗（36 号） |
| ![私密隔离区](docs/shots/v0.1/09-visits-private.png) | ![疾病概要浮窗](docs/shots/v0.1/10-disease-primer.png) |

---

## 开发顺序与架构

- **数据层（`schema/` & `lib/db.mjs`）**：25 张规范化 SQLite 表，0 判读列；`lib/privacy.mjs` 的 `filterPublicRecords()` 负责看板摘要 / 复诊导出 / AI 对话草稿三出口私密隔离；支持 A/B 演示档案（`is_demo=1`）与「＋ 新建档案」（`is_demo=0`）并存。
- **前端工作台（`prototypes/v0.1/` → `public/`）**：9 大一级菜单 × 26 条叶子路由、250px 侧边栏、温润鼠尾草绿/森林松青主题（`#2b6e5c` / `#1e5043` / `#f6faf8`）、194px 3D 翻转指标卡、全期独立归一化一图秀、治疗事件 `<dialog id="dialog">` 表单真实 POST 落库。
- **DSH 宿主插件（`dsh/` & `src/client.js` → `lib/client.js`）**：`customFrame: true`（业务区 65% / 原生 AI 面板 35%），直接挂载宿主 `conversation` 元素（不使用 `h(conversation)`），`agent-draft` 草稿只填不自动发送。

## 本地验证与打包

```bash
npm test
npm run check
npm run audit
node scripts/probe-ctcl-m2.mjs
npm pack
```

感谢小x宝社区与 DataElement 社区。
