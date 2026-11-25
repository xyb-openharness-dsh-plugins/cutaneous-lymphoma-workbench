# 开发实施计划（DEV-PLAN）

- **项目**：小皮淋宝 CutisPal · 原发性皮肤淋巴瘤工作台（`@xyb-community/cutaneous-lymphoma-workbench`）
- **日期**：`2026-11-24`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本计划按 M0–M6 阶段拆分交付物、文件边界与验收门禁。

---

## 1. 里程碑与分工矩阵

| 里程碑 | 目标与交付物 | 负责角色 | 文件边界 | 验收门禁 |
|---|---|---|---|---|
| **M0–M1 规格与临床研究文档** | 补全 10 份本病种原创文档（`SPEC`、`DEV-REQUIREMENTS`、`DEV-REQUIREMENTS-2026-11-24`、`DIFF-MATRIX`、`PATIENT-FLOW`、`SCENARIOS`、`USER-RESEARCH`、`INTERACTION-DESIGN`、`CLINICAL-DATA`、`DEV-PLAN`），注明 0 患者访谈/0 临床审核，零他病种残留 | `cl-analyst` | `docs/*.md` | `check-conformance.mjs` 文档项全绿；全局 grep 无他病种残留词 |
| **M4 临床试验快照库** | 编写 `scripts/fetch-ctcl-trials-2026.mjs`，从 ClinicalTrials.gov API v2 抓取真实活动研究，产出 `research/ctcl/` 四件套（`manifest.json`, `trials.jsonl`, `trials.sqlite`, `SUMMARY.md`）与 `research/trials-snapshot.json`（实测 **95 条**，含 13 条中国/港澳台站点） | `cl-analyst` | `scripts/fetch-ctcl-trials-2026.mjs`, `research/ctcl/*`, `research/trials-snapshot.json` | `node scripts/check-trial-snapshot.mjs .` 返回 `PASS` |
| **M2 原型基线（v0.2）** | 交付可交互 `prototypes/v0.2/`：9 大一级菜单、26 条叶子路由、4 组 8 项指标与一图秀、治疗历程、皮肤屏障专护、35 号四段临床试验匹配、唯一源 `primer-data.js` | `cl-builder` | `prototypes/v0.2/*` | `probe-disease-primer.mjs`、`probe-page-view.mjs`、`check-css-classes.mjs` |
| **M3 生产装配与后端契约** | 将原型提升至 `public/`，完善 `dsh/index.js`（API + UI 静态路由）、`lib/client.js`（`UI_ENTRY` iframe 挂载 + 原生 AI 面板）、`lib/trial-match.js`（三态匹配纯函数）及 `README.md` 疾病概要同步 | `cl-builder` | `public/*`, `dsh/*`, `lib/*`, `src/*`, `README.md` | `check-ui-parity.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-agent-pane-contract.mjs` |
| **M5 测试与全量门禁** | 编写 `test/*.test.mjs` 覆盖档案 CRUD、8 项指标归一化、三态试验匹配（`<2` 守卫）、私密感受隔离、API 路由与 UI 静态服务 | `cl-builder` / `cl-verifier` | `test/*.test.mjs` | `npm test` + 全部 `scripts/check-*.mjs` 全绿 |
| **M6 打包与桌面端实测** | 构建发布包、执行 `check-install.mjs` 与 `verify-desktop-load.mjs`，记录截图与发布验收 | `cl-verifier` / `coordinator` | `docs/RELEASE.md`, `docs/validation-results.json` | 安装自检与 Desktop 实机三套探针全绿 |

---

## 2. 关键风险与缓解措施

1. **多学科术语混用风险**：MF/Sézary 与普通皮肤湿疹/银屑病在早期极易混淆，且皮肤科（mSWAT/光疗）与血液科（流式 CD4:CD8/Sézary/系统药物）口径不同。
   - **缓解**：所有分期与亚型均采用「医生原话录入 + 确认状态」双字段，工作台绝不代医生做分期换算或诊断提示。
2. **试验匹配误导风险**：95 条活动研究中 26 条为观察性/登记研究，且多数干预性试验为 I/II 期并要求特定靶点（CD30/CCR4）或既往系统治疗线数。
   - **缓解**：严格执行 35 号三态匹配契约，药物靶点单列展示不进分母，可对照项 `< 2` 不输出百分数，固定展示「不是入组资格」与快照日期 `2026-11-24`。
3. **跨仓底本残留风险**：借鉴家族工程教训，所有新建文档与代码均以 `check-derivative-leftovers.mjs` 与跨病种残留词表做硬门禁扫描，确保零命中。
