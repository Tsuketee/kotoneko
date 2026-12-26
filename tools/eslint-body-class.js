// ESLint กฎ kotoneko/body-class: ชื่อ class ที่แอปใส่ให้ <body> หรือ <html> ห้ามใช้ซ้ำกับชิ้นส่วนในหน้าจอ เพราะ CSS อย่าง .x .y จะโดนทั้งหน้า
// ที่มา: corrections-log "ชื่อใหม่ชนกับของเดิมในแอป" (การ์ดอัลบั้มใช้ ota-on ซ้ำกับ body.ota-on เลขบทที่ล็อกจึงเป็นสีของบทที่เปิดแล้ว 2026-12-26)
// ตั้งค่า: ['error', { names }] ใน eslint.config.mjs · names = bodyClasses([โค้ดทุกไฟล์ของแอป, index.html]) · ทดสอบ: node tests/hooks.js
const words = s => s.split(/[\s"'=<>]+/).filter(Boolean);
const isRoot = n => n && n.type === 'MemberExpression' && n.object.name === 'document' && ['body', 'documentElement'].includes(n.property.name);
const onRoot = n => { const c = n.parent && n.parent.type === 'CallExpression' && n.parent.callee; return !!c && c.type === 'MemberExpression' && c.object.type === 'MemberExpression' && c.object.property.name === 'classList' && isRoot(c.object.object) };
function bodyClasses(sources) {
  const out = new Set();
  for (const s of sources) {
    for (const m of s.matchAll(/document\.(?:body|documentElement)\.classList\.(?:add|toggle|replace)\(([^)]*)\)/g)) for (const q of m[1].matchAll(/(['"`])([\w-]+)\1/g)) out.add(q[2]);
    for (const m of s.matchAll(/<(?:body|html)\b[^>]*\bclass="([^"]*)"/g)) words(m[1]).forEach(w => out.add(w));
  }
  return [...out];
}
module.exports = {
  bodyClasses,
  meta: { type: 'problem', schema: [{ type: 'object', properties: { names: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }] },
  create(ctx) {
    const names = new Set((ctx.options[0] || {}).names || []);
    const check = (node, text) => { for (const w of new Set(words(text))) if (names.has(w)) ctx.report({ node, message: `class "${w}" เป็นชื่อที่แอปใส่ให้ body แล้ว ใช้กับชิ้นส่วนในหน้าจอไม่ได้ เพราะ CSS ".${w} …" จะโดนทุกชิ้นในหน้า ให้ตั้งชื่ออื่น` }) };
    return {
      Literal(n) { if (typeof n.value === 'string' && !onRoot(n)) check(n, n.value) },
      TemplateElement(n) { check(n, n.value.cooked || '') },
    };
  },
};
