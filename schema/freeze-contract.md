# Schema 冻结契约（小皮淋宝 CutisPal · 原发性皮肤淋巴瘤工作台）

- 冻结日期：2026-11-24
- 初始迁移文件：`schema/0001_initial.sql`
- `0001_initial.sql` SHA-256：`6d63ce06c7fcd048fc918c473efae5e5098fdbeed2f0fa954098858ff81ddad0`

## 冻结红线
1. 严禁修改已落库的 `0001_initial.sql`；后续变更一律新增 `0002_*.sql` 迁移文件。
2. 全库 0 判读类列、0 分期推算列、0 疗效/入选资格列；TNMB 与亚型仅存病历原话照录字段。
3. 私密字段 `is_private` 在看板摘要、复诊导出、AI 对话上下文三出口通过 `filterPublicRecords()` 强制过滤。
