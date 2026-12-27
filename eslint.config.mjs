// ESLint (npm run lint) · ปรับตามโครงสร้างจริงของแอป: classic script ไม่มี import ทุกไฟล์ใช้ตัวแปร global ร่วมกัน (ลำดับใน index.html)
// แทน "ห้าม import ข้ามชั้น" ด้วยการจำกัดว่าชั้นไหนแตะของอะไรได้:
//   ชั้นข้อมูล   js/data/*        ห้ามแตะหน้าจอ ที่เก็บข้อมูล และเน็ต
//   ชั้นเก็บข้อมูล STORAGE_LAYER   เท่านั้นที่อ่าน/เขียน localStorage ได้ ไฟล์อื่นต้องเรียกผ่านฟังก์ชันของชั้นนี้
//   ชั้น API     API_LAYER       เท่านั้นที่เรียกเน็ต (fetch) ได้
// ชื่อ global ของแต่ละไฟล์คำนวณจากการ parse ไฟล์อื่นในแอปจริง no-undef จึงจับชื่อที่ไม่มีอยู่ในแอปได้
import fs from 'node:fs';
import * as espree from 'espree';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import classPrefix from './tools/eslint-class-prefix.js';
import bodyClass from './tools/eslint-body-class.js';
const KN = { rules: { 'class-prefix': classPrefix, 'body-class': bodyClass } };
// class ของโมดูลต้องมีคำนำหน้าของตัวเอง (tools/eslint-class-prefix.js) · โมดูลใหม่ที่สร้าง HTML ให้เพิ่มที่นี่
const CLASS_PREFIX = { 'js/plan.js': ['pln', 'lpopen', 'lpdot', 'big', 'hcta', 'bar'], 'js/planmap.js': ['lp'], 'js/netshop.js': ['ns'], 'js/shrine.js': ['shr', 'sho-', 'shn', 'shh', 'she', 'shb'], 'js/shrcut.js': ['shr'], 'js/station.js': ['sta'], 'js/trip.js': ['tko'], 'js/onsen.js': ['ons'], 'js/market.js': ['mkt'], 'js/konbini.js': ['kb'], 'js/chat.js': ['ota'], 'js/chatart.js': ['ota'], 'js/chatlib.js': ['ota'], 'js/update.js': ['upd'] };

const STORAGE_LAYER = ['js/level.js'];
const API_LAYER = ['js/cloud.js'];
const NO_STORAGE = ['localStorage', 'sessionStorage', 'indexedDB'].map(name => ({ name, message: 'เข้าถึงที่เก็บข้อมูลได้เฉพาะไฟล์ชั้นเก็บข้อมูล (' + STORAGE_LAYER.join(' ') + ') ให้เรียกผ่าน readJSON/writeJSON/readStr/writeStr ใน js/level.js' }));
const NO_NET = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map(name => ({ name, message: 'เรียกเน็ตได้เฉพาะชั้น API (' + API_LAYER.join(' ') + ')' }));
const NO_DOM = ['document', 'window', 'navigator', 'location'].map(name => ({ name, message: 'ไฟล์ข้อมูล (js/data) ต้องเป็นข้อมูลล้วน ไม่แตะหน้าจอหรือเบราว์เซอร์' }));
// ตัวล้างชื่อมีตัวเดียวคือ cleanName ใน js/core.js (test: e2e.js "ล้างชื่อด้วย cleanName")
// ของที่สุ่มตามวันที่ (ทุกเครื่องเห็นเหมือนกันทั้งวัน) ห้ามใช้ Math.random
const DAY_SEEDED = ['js/market.js', 'js/konbini.js'];
const NO_RANDOM = f => DAY_SEEDED.includes(f) ? [{ object: 'Math', property: 'random', message: 'ไฟล์นี้สุ่มตามวันที่ ใช้ตัวสุ่มกำหนดเมล็ดจากวันที่แทน Math.random' }] : [];
const NO_NAME_REGEX = f => f === 'js/core.js' ? [] : [{ selector: "Literal[regex.pattern=\"[<>&\\\"']\"]", message: 'ล้างชื่อด้วย cleanName() ใน js/core.js แทนการเขียน regex ใหม่' }];
// ตัวสุ่มกำหนดเมล็ดและแฮชข้อความมีตัวเดียวคือ seedRng strHash ใน js/rand.js
const NO_RAND_IMPL = f => f === 'js/rand.js' ? [] : [
  { selector: 'Literal[value=16807]', message: 'ใช้ seedRng() ใน js/rand.js แทนการเขียนตัวสุ่ม 16807 ใหม่' },
  { selector: "BinaryExpression[operator='>>>'] > BinaryExpression[operator='+'] > BinaryExpression[operator='*'][right.value=31]", message: 'ใช้ strHash() ใน js/rand.js แทนการเขียนแฮช x*31 ใหม่' }];
// แนวจอ/ขนาดจอ: ค่าที่เก็บไว้จาก matchMedia ช้ากว่าขนาดจอจริงตอนหมุน iPad (e2e.js "หมุนจอ") · test: node tests/hooks.js "lint แนวจอ"
const SCR_Q = '[arguments.0.value=/orientation|width|height|aspect-ratio/]', SCR_MSG = 'ห้ามเก็บแนวจอหรือขนาดจอจาก matchMedia ไว้ใช้ภายหลัง ใช้ scrTall() scrWide() และ scrOn() ใน js/core.js แทน';
const NO_STALE_SCREEN = ['[callee.name="matchMedia"]', '[callee.property.name="matchMedia"]'].flatMap(c => [`VariableDeclarator > CallExpression.init${c}${SCR_Q}`, `AssignmentExpression > CallExpression.right${c}${SCR_Q}`,
  `Program > VariableDeclaration > VariableDeclarator > MemberExpression.init[property.name="matches"] > CallExpression${c}${SCR_Q}`]).map(selector => ({ selector, message: SCR_MSG }));
// ข้อความ error มาจากเซิร์ฟเวอร์หรือไฟล์ที่ผู้ใช้เลือก และ toast() แสดงเป็น HTML · test: node tests/hooks.js "lint toast"
const RAW_MSG = 'MemberExpression[property.name="message"]', TOAST = 'CallExpression[callee.name="toast"]';
const NO_RAW_TOAST = [`${TOAST} > ${RAW_MSG}`, `${TOAST} :matches(BinaryExpression, TemplateLiteral, LogicalExpression, ConditionalExpression) > ${RAW_MSG}`].map(selector => ({ selector, message: 'toast() แสดงเป็น HTML ให้ครอบข้อความ error ด้วย esc()' }));
// "ถามเซิร์ฟเวอร์ไม่ได้" ไม่ใช่ "ไม่มี": catch ของ sb() ต้องดู e.status โยนต่อ บอกผู้ใช้ (toast · CU.err) หรือเรียก keepOld() · test: node tests/hooks.js "lint ถามเซิร์ฟเวอร์"
const SB = 'CallExpression[callee.name="sb"]', ASKED = ['MemberExpression[property.name="status"]', 'ThrowStatement', 'CallExpression[callee.name=/^(toast|keepOld)$/]', 'AssignmentExpression[left.object.name="CU"][left.property.name="err"]'];
const NO_ASSUME_NONE = [`TryStatement:has(${SB}) > CatchClause${ASKED.map(q => `:not(:has(${q}))`).join('')}`, `CallExpression[callee.property.name="catch"][callee.object.callee.name="sb"]`].map(selector => ({ selector, message: 'ถามเซิร์ฟเวอร์ไม่ได้ ไม่เท่ากับ "ไม่มี": ดู e.status (404 = ไม่มี) โยนต่อ บอกผู้ใช้ หรือเรียก keepOld() ถ้าใช้ข้อมูลเดิม' }));
const NO_WINDOW_STORAGE = ['localStorage', 'sessionStorage', 'indexedDB'].map(property => ({ object: 'window', property, message: NO_STORAGE[0].message }));

// ไฟล์ของแอปตามลำดับใน index.html และชื่อระดับบนสุดที่แต่ละไฟล์ประกาศ (const/function = readonly · let/var = writable)
const APP = [...fs.readFileSync('index.html', 'utf8').matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]);
const declared = f => {
  const out = {};
  for (const n of espree.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' }).body) {
    if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') out[n.id.name] = 'readonly';
    if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.type === 'Identifier') out[d.id.name] = n.kind === 'const' ? 'readonly' : 'writable';
  }
  return out;
};
const OWN = Object.fromEntries(APP.map(f => [f, declared(f)]));
const EXPORTED = { PixelCat: 'readonly', TownMap: 'readonly' }; // window.PixelCat (js/pixelcat.js) · window.TownMap (js/town.js)
const othersOf = f => Object.assign({}, EXPORTED, ...APP.filter(g => g !== f).map(g => OWN[g]));
const ALL_APP = Object.assign({}, EXPORTED, ...APP.map(f => OWN[f]));

export default tseslint.config(
  { ignores: ['node_modules/**', 'test-results/**', 'docs/**', 'icons/**', 'fonts/**', 'img/**'] },
  // ปิดกฎในโค้ดไม่ได้: comment แบบ eslint-disable / eslint <กฎ>: off / global ไม่มีผล ต้องแก้ที่ต้นเหตุ หรือแก้ไฟล์นี้ให้เห็นใน diff
  { linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' } },

  ...Object.entries(CLASS_PREFIX).map(([f, prefixes]) => ({ files: [f], plugins: { kotoneko: KN }, rules: { 'kotoneko/class-prefix': ['error', { prefixes }] } })),
  { files: ['js/**/*.js'], plugins: { kotoneko: KN }, rules: { 'kotoneko/body-class': ['error', { names: bodyClass.bodyClasses([...APP, 'index.html'].map(f => fs.readFileSync(f, 'utf8'))) }] } },
  // ---------- แอป (ship ให้ผู้ใช้) ----------
  ...APP.map(f => ({
    files: [f],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser, ...othersOf(f) } },
    rules: {
      ...js.configs.recommended.rules,
      // ฟังก์ชันระดับบนสุดถูกเรียกจากไฟล์อื่นและจาก onclick ใน HTML ที่ ESLint มองไม่เห็น จึงตรวจตัวแปรที่ไม่ได้ใช้เฉพาะในฟังก์ชัน
      'no-unused-vars': ['error', { vars: 'local' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-globals': ['error', ...(f.startsWith('js/data/') ? [...NO_DOM, ...NO_STORAGE, ...NO_NET] : [
        ...(STORAGE_LAYER.includes(f) ? [] : NO_STORAGE),
        ...(API_LAYER.includes(f) ? [] : NO_NET)])],
      'no-restricted-properties': ['error', ...(STORAGE_LAYER.includes(f) ? [] : NO_WINDOW_STORAGE), ...NO_RANDOM(f)],
      'no-restricted-syntax': ['error', ...NO_NAME_REGEX(f), ...NO_RAND_IMPL(f), ...NO_STALE_SCREEN, ...NO_RAW_TOAST, ...NO_ASSUME_NONE],
    },
  })),
  // ไฟล์ใน js/ ที่ยังไม่อยู่ใน index.html (เช่นไฟล์ใหม่) ใช้กฎเดียวกับแอป เห็นชื่อ global ของทุกไฟล์ และห้ามแตะที่เก็บข้อมูล/เน็ตเหมือนไฟล์ทั่วไป
  {
    files: ['js/**/*.js'],
    ignores: APP,
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser, ...ALL_APP } },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['error', { vars: 'local' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-globals': ['error', ...NO_STORAGE, ...NO_NET],
      'no-restricted-properties': ['error', ...NO_WINDOW_STORAGE],
      'no-restricted-syntax': ['error', ...NO_NAME_REGEX(''), ...NO_RAND_IMPL(''), ...NO_RAW_TOAST, ...NO_ASSUME_NONE],
    },
  },
  {
    files: ['sw.js'],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: globals.serviceworker },
    rules: { ...js.configs.recommended.rules, 'no-console': ['error', { allow: ['warn', 'error'] }] },
  },

  // ---------- Edge Function ชำระเงิน (TypeScript · ship บน Supabase) ----------
  ...tseslint.configs.recommended.map(c => ({ ...c, files: ['supabase/functions/**/*.ts'] })),
  {
    files: ['supabase/functions/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },

  // ---------- ชุดทดสอบและเครื่องมือ (Node · ไม่ ship) ----------
  // โค้ดใน page.evaluate() รันในหน้าแอป จึงเห็นชื่อ global ของแอปและเบราว์เซอร์ด้วย
  {
    files: ['tests/**/*.js', 'tools/**/*.js'],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser, ...ALL_APP } },
    rules: { ...js.configs.recommended.rules },
  },
  {
    files: ['tests/**/*.mjs', 'eslint.config.mjs'],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node },
    rules: { ...js.configs.recommended.rules },
  },
);
