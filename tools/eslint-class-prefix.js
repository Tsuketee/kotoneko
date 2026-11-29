// ESLint กฎ kotoneko/class-prefix: class ใน HTML ที่โมดูลสร้าง (ข้อความใน '…' "…" หรือ `…`) ต้องขึ้นต้นด้วยคำนำหน้าของโมดูล
// หรืออยู่ในรายการ class ส่วนกลาง · ที่มา: corrections-log "ชื่อใหม่ชนกับของเดิมในแอป" (.nspr.big และ 大吉 ในศาลเจ้าโดน .big ปุ่มใหญ่เดิมทับสี 2026-11-24/29)
// ตั้งค่า: ['error', { prefixes: ['ns'] }] ใน eslint.config.mjs · ส่วนที่เป็นนิพจน์ ${…} ไม่ตรวจ · ทดสอบ: node tests/hooks.js
const SHARED = new Set(['st', 'btns', 'sec', 'g', 'on', 'card', 'bd', 'b3', 'shnote', 'shchip', 'shtop', 'shsub', 'shlogb', 'shlog', 'shwal', 'shsv', 'shst', 'shic', 'shcv', 'pfth', 'shrev', 'shpop', 'shbl', 'fdth', 'fdbig', 'cov', 'shov', 'kb-i', 'hl-i']);
const WITH = { big: 'shic' }; // ใช้ได้เฉพาะคู่กับ class นี้ (shic big = ไอคอนใหญ่ในร้าน)
module.exports = {
  meta: { type: 'problem', schema: [{ type: 'object', properties: { prefixes: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }] },
  create(ctx) {
    const pre = (ctx.options[0] || {}).prefixes || [];
    const check = (node, text) => {
      for (const m of text.matchAll(/class="([^"$]*)/g)) {
        const toks = m[1].split(/\s+/).filter(Boolean);
        for (const t of toks) {
          if (pre.some(p => t.startsWith(p)) || SHARED.has(t) || (WITH[t] && toks.includes(WITH[t]))) continue;
          ctx.report({ node, message: `class "${t}" ไม่ขึ้นต้นด้วยคำนำหน้าของโมดูล (${pre.join(' ')}) และไม่อยู่ในรายการส่วนกลางของ tools/eslint-class-prefix.js · ชื่อชนกับ class เดิมของแอปได้ (เช่น .big) ให้ตั้งชื่อใหม่ที่มีคำนำหน้า` });
        }
      }
    };
    return {
      Literal(n) { if (typeof n.value === 'string') check(n, n.value); },
      TemplateElement(n) { check(n, n.value.cooked || ''); },
    };
  },
};
