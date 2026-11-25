/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（原发性皮肤淋巴瘤 · 小皮淋宝 CutisPal · NCCN #66 / 罕见病 #20）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（ctcl-main）。
 * `API_PREFIX` 必须为包名 slug（cutaneous-lymphoma-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'ctcl-main'
export const PACKAGE_NAME = '@xyb-community/cutaneous-lymphoma-workbench'
export const API_PREFIX = 'cutaneous-lymphoma'
export const HOME_DIR = 'cutaneous-lymphoma'
export const DB_FILE = 'cutaneous_lymphoma_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7866
