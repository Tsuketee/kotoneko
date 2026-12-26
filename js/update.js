// แถบ "มีรุ่นใหม่ แตะเพื่ออัปเดต" (เจ้าของสั่ง 2026-12-26 หลังเปิด iPad แล้วยังเห็นรุ่นเก่าทั้งที่เว็บขึ้นรุ่นใหม่แล้ว)
// แอปเปิดจากสำเนาในเครื่องเสมอ (sw.js) รุ่นใหม่ดาวน์โหลดเบื้องหลังตอนเปิดแอปและตอนสลับกลับมา ลงครบแล้ว service worker ตัวใหม่เข้าคุมหน้า (controllerchange) = แตะแล้วโหลดหน้าใหม่ได้เลย แม้ออฟไลน์
// แถบอยู่แถวบนของ #nav ทุกหน้าวัดที่ว่างจากขอบบนของ #nav หรือ --navh จึงหดให้เอง ไม่มีอะไรถูกบัง · test e2e.js "แถบรุ่นใหม่"
let updOn = false;
// หน้าที่โหลดใหม่แล้วงานหาย (ควิซ คัดคันจิ การ์ดคำ บทอ่าน แก้โปรไฟล์ ของในตะกร้า) ไม่ขึ้นแถบ
const updFree = () => tab === 'home' || tab === 'stats' || tab === 'mis' || (tab === 'learn' && view === 'path') || (tab === 'shop' && !nsN()) || (tab === 'me' && meView === 'menu');
const updHtml = () => updOn && M.pet && M.pet.name && updFree() ? `<button type="button" class="updgo" data-testid="update-go" onclick="location.reload()">${icx('download', 20)}มีรุ่นใหม่ แตะเพื่ออัปเดต</button>` : '';
// ใส่หรือเอาแถบออกก่อนหน้าจอวัดที่ว่าง · คืน true เมื่อความสูงของ #nav เปลี่ยน
function updSync() { const n = document.getElementById('nav'), e = n.querySelector('.updgo'), h = updHtml(); if (!!e === !!h) return false; if (e) e.remove(); else n.insertAdjacentHTML('afterbegin', h); return true }
function updStart() {
  const sw = navigator.serviceWorker; if (!sw) return; let old = !!sw.controller; // ครั้งแรกที่ติดตั้ง หน้ายังไม่มีตัวคุม = ไม่ใช่รุ่นใหม่
  sw.addEventListener('controllerchange', () => { if (!old) { old = true; return } updOn = true; if (updSync()) scrRun(); if (tab === 'me' && meView === 'menu') mnVer() });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sw.getRegistration().then(r => r && r.update()).catch(e => console.warn('ตรวจรุ่นใหม่ไม่ได้ จะลองใหม่ครั้งหน้า', e)) });
}
