// กติกาขอบเขตงานจากข้อความล่าสุดของเจ้าของ ใช้ร่วมกันระหว่าง approval-gate.js (ก่อนแก้ไฟล์) และ stop-check.js (ก่อนจบ turn)
// corrections-log: "ขอบเขตงาน: เสนอก่อนรออนุมัติ" (7 ครั้ง) · "ห้ามแก้ข้อมูลเพื่อให้ validation ผ่านโดยไม่ถาม"
const NO_EDIT = /ยังไม่ต้องแก้(?!ข้อมูล)|ยังไม่ต้องทำ|เสนอ(?:แผน)?ก่อน|ให้ผมอนุมัติก่อน|อนุมัติก่อน(?:แก้|ทำ)|ห้ามแก้(?:ไฟล์|โค้ด)/u;
const DATA_NO = /ยังไม่ต้องแก้ข้อมูล|ห้ามแก้ข้อมูล|ผมจะเลือกเอง/u;
const DATA_OK = /อนุมัต|นำเข้า|แก้ข้อมูล|ใช้ตามนี้/u; // อนุมัต = รวมที่พิมพ์ขาดสระ (session-wrapup B3 2026-12-10)
const isData = f => /(^|\/)js\/data\//.test(String(f || '').replace(/\\/g, '/'));
// ข้อความสุดท้ายที่ถือว่าแนบผล test แล้ว: บรรทัดสรุปของชุด test หรือตารางขั้นของ npm run check
const EVIDENCE = /ผ่านทั้งหมด \d+|ไม่ผ่าน \d+|\|\s*(?:type|lint|e2e|flows)\s*\|/u;
// ไฟล์หน้าจอ: js/ (ไม่นับ js/data/ ซึ่งมีตัวตรวจข้อมูลและคำอนุมัติของตัวเอง) และ css/ · แก้แล้วข้อความสุดท้ายต้องอ้างภาพใน test-results/ (หรือส่งภาพให้เจ้าของ)
const isUi = f => (f.startsWith('js/') && !f.startsWith('js/data/')) || f.startsWith('css/');
const SHOT = /test-results\/[^\s`'")]+\.png\b/u;
// ข้อความสุดท้ายต้องบอกว่าอะไรยังไม่ได้ทดสอบ (Definition of Done · corrections-log 2026-11-29 D2)
const UNTESTED = /ยังไม่ได้ทดสอบ/u;
const noEdit = prompt => NO_EDIT.test(prompt || '');
// asked = คำตอบในหน้าต่างคำถาม (AskUserQuestion) หลังข้อความล่าสุดของเจ้าของ (askAnswers)
const dataAllowed = (prompt, asked = '') => !DATA_NO.test(prompt || '') && (DATA_OK.test(prompt || '') || DATA_OK.test(asked));
// คำตอบในหน้าต่างคำถามของ turn นี้: ย้อนจากท้าย transcript จนถึงข้อความล่าสุดที่เจ้าของพิมพ์
function askAnswers(file) {
  let rows; try { rows = require('fs').readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } }); } catch { return ''; }
  const out = [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i], c = r.message && r.message.content;
    if (r.type === 'user' && !r.isMeta && (typeof c === 'string' || (Array.isArray(c) && !c.some(x => x.type === 'tool_result')))) break;
    if (r.type === 'user' && Array.isArray(c)) c.forEach(x => { const t = typeof x.content === 'string' ? x.content : Array.isArray(x.content) ? x.content.map(y => y.text || '').join(' ') : ''; if (x.type === 'tool_result' && /^Your questions have been answered/.test(t)) out.push(t); });
  }
  return out.join(' ');
}
// ตำแหน่งในคำสั่งเชลล์ที่รันจริง: ข้อความในเครื่องหมายคำพูด comment และเนื้อ heredoc ไม่นับ ยกเว้น $(…) · bash -c '…' · heredoc ที่ส่งเข้า sh
// ใช้แยกคำสั่งจริงออกจากข้อความตัวอย่างในไฟล์ที่กำลังแก้ (2026-12-23 hook Stop ข้อ 9 นับข้อความใน heredoc เป็นการเปิด PR)
function liveAt(cmd) {
  const on = new Array(cmd.length).fill(false), st = [{ t: 'sh', live: true }]; let here = null;
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i], top = st[st.length - 1], sub = c === '$' && cmd[i + 1] === '('; on[i] = top.live;
    if (top.t === "'") { if (c === "'") st.pop(); continue; }
    if (top.t === '#') { if (c !== '\n') continue; st.pop(); }
    if (top.t === '<<') { const end = cmd[i - 1] === '\n' && new RegExp(`^\\s*${top.tag}(?=\\n|$)`).exec(cmd.slice(i)); if (end) { st.pop(); i += end[0].length - 1; } else if (sub && top.sub) { st.push({ t: 'sh', live: true }); i++; } continue; }
    if (c === '\\') { i++; continue; }
    if (sub) { st.push({ t: 'sh', live: true }); i++; continue; }
    if (top.t === '"') { if (c === '"') st.pop(); continue; }
    if (c === "'" || c === '"') st.push({ t: c, live: /\s-c\s+$/.test(cmd.slice(0, i)) });
    else if (c === '#' && /^$|\s/.test(cmd[i - 1] || '')) st.push({ t: '#', live: false });
    else if (c === '(') st.push({ t: 'sh', live: top.live });
    else if (c === ')' && st.length > 1) st.pop();
    else if (c === '\n' && here) { st.push(here); here = null; }
    else if (c === '<' && !here) { const m = /^<<-?\s*(['"]?)(\w+)\1/.exec(cmd.slice(i)); if (m) { here = { t: '<<', tag: m[2], sub: !m[1], live: /(^|[\s;&|(])(ba|z|da)?sh\b[^\n;&|]*$/.test(cmd.slice(0, i)) }; i += m[0].length - 1; } }
  }
  return on;
}
// หาคำสั่งที่รันจริงซึ่งเริ่มตรงกับ re · คืนข้อความตั้งแต่จุดนั้นถึงจบบรรทัด หรือ null
const liveMatch = (cmd, re) => { const on = liveAt(cmd); for (const m of cmd.matchAll(new RegExp(re.source, 'g'))) if (on[m.index]) return cmd.slice(m.index).split('\n')[0]; return null; };
module.exports = { noEdit, dataAllowed, askAnswers, isData, isUi, EVIDENCE, SHOT, UNTESTED, liveMatch, NO_EDIT, DATA_NO, DATA_OK };
