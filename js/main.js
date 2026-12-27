// จุดเริ่มต้น: โหลดไฟล์อื่นครบแล้วค่อยวาดหน้าจอ (ต้องเป็นไฟล์ท้ายสุดใน index.html)
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
// นิ้วเดียวที่เริ่มลากบนส่วนที่เลื่อนไม่ได้ (หน้าพอดีจอ) = กันไม่ให้ Safari เด้งทั้งหน้า · กล่อง overflow ที่เนื้อหายาวกว่า หน้าที่ยาวกว่าจอ และช่องกรอก/แถบเลื่อนยังลากได้ (test e2e.js "หน้าจอไม่เด้งตามนิ้ว")
const tmScrolls = el => {
  for (; el && el.nodeType === 1; el = el.parentElement) {
    if (el.matches('input,textarea,select')) return true;
    const s = getComputedStyle(el);
    if ((/auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) || (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1)) return true;
  }
  const d = document.scrollingElement;
  return d.scrollHeight > d.clientHeight + 1;
};
let tmLock = false;
document.addEventListener('touchstart', e => { tmLock = e.touches.length === 1 && !tmScrolls(e.target) }, { passive: true });
document.addEventListener('touchmove', e => { if ((e.touches.length > 1 || tmLock) && e.cancelable) e.preventDefault() }, { passive: false });
kbCheck();nsArm();render();
cloudStart();
packStart();
updStart();
