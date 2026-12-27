// ปุ่ม "มีรุ่นใหม่ แตะเพื่ออัปเดต" บนสุดของหน้าโปรไฟล์ › ซิงก์ข้อมูล (เจ้าของสั่งทำและย้ายจากแถบเมนูล่าง 2026-12-26) · test e2e.js "แถบรุ่นใหม่"
// แอปเปิดจากสำเนาในเครื่องเสมอ (sw.js) รุ่นใหม่ดาวน์โหลดเบื้องหลังตอนเปิดแอปและตอนสลับกลับมา ลงครบแล้ว service worker ตัวใหม่เข้าคุมหน้า (controllerchange) = แตะแล้วโหลดหน้าใหม่ได้เลย แม้ออฟไลน์
let updOn = false;
const updHtml = () => updOn ? `<button type="button" class="updgo" data-testid="update-go" onclick="location.reload()">${icx('download', 20)}มีรุ่นใหม่ แตะเพื่ออัปเดต</button>${nsN() ? '<div class="st updcart">ของในตะกร้าที่ยังไม่ได้สั่งจะหาย</div>' : ''}` : '';
// เปิดหน้าซิงก์ค้างอยู่: แทรกปุ่มโดยไม่วาดหน้าใหม่ อีเมลที่พิมพ์ค้างไว้ไม่หาย
function updShow() { if (tab !== 'me') return; if (meView === 'menu') return mnVer(); if (meView === 'acct' && !document.querySelector('.updgo')) document.querySelector('#app .top').insertAdjacentHTML('afterend', updHtml()) }
function updStart() {
  const sw = navigator.serviceWorker; if (!sw) return; let old = !!sw.controller; // ครั้งแรกที่ติดตั้ง หน้ายังไม่มีตัวคุม = ไม่ใช่รุ่นใหม่
  sw.addEventListener('controllerchange', () => { if (!old) { old = true; return } updOn = true; updShow() });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sw.getRegistration().then(r => r && r.update()).catch(e => console.warn('ตรวจรุ่นใหม่ไม่ได้ จะลองใหม่ครั้งหน้า', e)) });
}
