# 临床参考数据与试验快照说明（CLINICAL-DATA）

- **项目**：小皮淋宝 CutisPal · 原发性皮肤淋巴瘤工作台（Primary Cutaneous Lymphomas / CTCL / MF / SS）
- **快照日期**：`2026-11-24`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本文档记录的指南索引、临床指标口径与临床试验快照均来自公开渠道，尚未经皮肤科/血液科临床医师审校，所有数据均为「未核实」静态参考，一切以主治医生及官方登记页为准。

---

## 1. 权威医学规范与指南参考索引（公开目录）

| 机构 | 文件名称 | 版本 / 年份 | 原件获取状态 | 本台用途 |
|---|---|---|---|---|
| NCCN | NCCN Clinical Practice Guidelines in Oncology: Primary Cutaneous Lymphomas | 公开目录条目（#66，具体最新版页码待核） | 未取得完整原件（据公开框架整理） | 亚型分类范围、TNMB 分期字段结构、皮肤定向与系统治疗类别清单 |
| ISCL / EORTC | Revisions to the Staging and Classification of Mycosis Fungoides and Sézary Syndrome | 2007 修订版及后续血液受累（B0–B2）更新共识 | 未取得原件（据公开文献摘要整理） | `T / N / M / B` 四维分期原话字段与外周血流式指标（CD4:CD8、Sézary 细胞）命名 |
| WHO / EORTC | WHO-EORTC Classification for Primary Cutaneous Lymphomas | 2018 更新版 / WHO 第 5 版血液淋巴肿瘤分类框架 | 未取得原件（据公开目录整理） | 现行标准亚型命名（MF、Sézary 综合征、pcALCL、LyP、原发性皮肤边缘区/滤泡中心/腿型大 B 细胞淋巴瘤） |
| 国家卫健委 / 罕见病目录 | 《第一批/第二批罕见病目录》皮肤 T 细胞淋巴瘤相关条目（工作台编号 #20） | 公开目录 | 公开可查 | 本病种罕见病属性标注与多学科随访背景说明 |

> 说明：未取得原件的指南仅用于字段结构设计与术语命名对齐，不在工作台内引用具体条文、剂量或推荐等级。

---

## 2. 4 组 8 项核心指标临床数据口径

| 分组 | 字段键 | 显示名称 | 常见单位 | 数据来源 | 边界说明 |
|---|---|---|---|---|---|
| 皮损负荷 | `mswat` | mSWAT | 分（0–400） | 皮肤科门诊评估原话 | 仅原样记录医生评分，不自动换算分期 |
| 皮损负荷 | `bsa_pct` | BSA% | %（0–100） | 皮肤科评估或病历原话 | 区分斑片/斑块/肿瘤备注，不做自动分级 |
| 外周血/流式 | `cd4_cd8_ratio` | CD4:CD8 | 比值 | 外周血流式细胞术报告 | 与采样日期、实验室参考区间一并保存 |
| 外周血/流式 | `sezary_cells` | Sézary 细胞 | 个/μL 或 % | 外周血涂片/流式报告 | 支持填写绝对值或占比并注明单位 |
| 代谢与系统监测 | `ldh` | LDH | U/L | 血清生化检验单 | 记录原始值与化验单参考上限 |
| 代谢与系统监测 | `eosinophils` | 嗜酸粒 | ×10⁹/L 或 % | 血常规检验单 | 辅助回顾红皮病/皮肤炎症波动 |
| 代谢与系统监测 | `tsh` | TSH | mIU/L | 甲状腺功能检验单 | 口服贝沙罗汀期间重点随访项，不做调药建议 |
| 皮肤症状自评 | `pruritus_nrs` | 皮肤瘙痒自评 | 0–10 分 | 患者每日/每次自评 | 主观感受评分，与客观化验分区展示 |

---

## 3. 临床试验快照实测报告（M4 · 2026-11-24）

### 3.1 抓取方法与产出物
- **抓取脚本**：[fetch-ctcl-trials-2026.mjs](file:///Users/qinxiaoqiang/Downloads/cutaneous-lymphoma-workbench/scripts/fetch-ctcl-trials-2026.mjs)
- **数据源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **快照日期**：`2026-11-24`
- **活动状态过滤**：`RECRUITING`、`NOT_YET_RECRUITING`、`ACTIVE_NOT_RECRUITING`、`ENROLLING_BY_INVITATION`
- **排除规则**：排除健康受试者专收、预防性疫苗及与原发性皮肤淋巴瘤核心适应症无关的研究。
- **产出文件**：
  - `research/ctcl/manifest.json`（SHA-256 校验清单与统计元数据）
  - `research/ctcl/trials.jsonl`（95 条标准化 JSONL 记录）
  - `research/ctcl/trials.sqlite`（`trials` 表 95 行 + `source_statuses` 表 4 行，已通过 `node scripts/check-trial-snapshot.mjs .` 校验）
  - `research/ctcl/SUMMARY.md`（统计汇总）
  - `research/trials-snapshot.json`（前端/后端直接读取的离线聚合包）

### 3.2 实测统计数据（共 95 条活动研究）
- **检索式召回**：
  - `Cutaneous T-Cell Lymphoma`：113 条
  - `Mycosis Fungoides`：59 条
  - `Sezary Syndrome`：36 条
  - `Primary Cutaneous Lymphoma`：42 条
  - 合并去重后活动研究 115 条 → 过滤排除 20 条 → **有效入库 95 条**。
- **招募状态**：`RECRUITING` 49 条 / `ACTIVE_NOT_RECRUITING` 24 条 / `NOT_YET_RECRUITING` 22 条。
- **研究类型**：干预性（`INTERVENTIONAL`）69 条 / 观察性（`OBSERVATIONAL`）26 条。
- **临床分期（可跨多期）**：`PHASE2` 40 条 / `NA` 31 条 / `PHASE1` 30 条 / `PHASE3` 3 条 / `EARLY_PHASE1` 2 条。
- **亚型覆盖（关键词粗标）**：MF 58 条 / CTCL 58 条 / Sézary 41 条 / CD30+ LPD·pcALCL 26 条 / CBCL 12 条。
- **中国/港澳台研究中心**：**13 条**（涵盖北京大学第一医院、北京协和医院、北京大学第三医院、北京肿瘤医院、上海瑞金医院、中国医学科学院皮肤病医院、中国医学科学院血液病医院、天津肿瘤医院、四川大学华西医院、中山大学孙逸仙纪念医院及香港/台湾中心等），涉及 BV 联合 BCL-2 抑制剂、JAK1 抑制剂（戈利昔替尼）联合西达本胺、HDAC 抑制剂、CD5/CD7 CAR-T 及分子分型前瞻队列等。

### 3.3 刷新与核实策略
- 本快照为离线静态快照，前端与设置页固定显示 `快照日期：2026-11-24 · 未核实`。
- 如需更新，可再次运行 `node scripts/fetch-ctcl-trials-2026.mjs` 并执行 `node scripts/check-trial-snapshot.mjs .` 校验一致性；拉取成功不等于医学核实，所有入排条件与招募状态仍须以官方登记页及研究医生确认为准。
