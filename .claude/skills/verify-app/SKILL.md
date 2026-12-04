---
name: verify-app
description: ตรวจแอป Kotoneko เหมือนผู้ใช้จริงเปิดใช้ ก่อนบอกว่างานเสร็จ - เปิด dev server, รัน e2e ที่เกี่ยวข้อง, เปิดดูภาพหน้าจอ, อ่าน console error แล้วสรุปเป็นตาราง flow | ผ่าน/ไม่ผ่าน | หลักฐาน ใช้ทุกครั้งที่แก้โค้ดแอปหรือ test และก่อนบอกเจ้าของว่าเสร็จ
---

# verify-app · ตรวจแอปก่อนบอกว่าเสร็จ

ทำทุกขั้นตามลำดับ ห้ามข้าม ห้ามสรุปว่าผ่านจากความจำหรือจากการอ่านโค้ด ต้องมาจากผลที่รันในรอบนี้เท่านั้น

## 1. เปิด dev server (เฉพาะเมื่อจะรัน flows ผ่าน `BASE_URL` ในขั้น 2.3)
- `tests/e2e.js` `tests/flows.js` และ `npm run check` เปิด server ของตัวเองอยู่แล้ว ถ้าจะข้ามขั้น 2.3 ไปใช้ผลของ `npm run check` ในขั้น 5 ไม่ต้องเปิด server นี้ (และไม่ต้องทำขั้น 6)
- รันแบบเบื้องหลัง (Bash `run_in_background: true`) จากรากของ repo:
  `python3 -m http.server 8000`
- รอจนพร้อม: `until curl -sf http://localhost:8000/ >/dev/null; do sleep 0.5; done` (ใส่ timeout 30 วินาที)
- ถ้าพอร์ต 8000 ถูกใช้อยู่ ให้ใช้พอร์ตอื่น แล้วเปลี่ยน `BASE_URL` ในขั้นถัดไปให้ตรงกัน

## 2. รัน test ที่เกี่ยวข้อง
1. ดูว่าแก้อะไรไป: `git diff --name-only origin/main` และ `git status -s`
2. เทียบไฟล์ที่แก้กับ "ไฟล์หลัก" ของแต่ละฟีเจอร์ใน `FEATURE_MAP.md` แล้วจดว่าฟีเจอร์ไหนเกี่ยวข้อง
3. รัน flow หลักผ่าน dev server (ใช้เวลาราว 20 วินาที):
   `BASE_URL=http://localhost:8000/ node tests/flows.js`
   ถ้าจะไปขั้น 5 ทันทีโดยไม่แก้อะไรระหว่างนั้น ข้ามขั้นนี้ได้ แล้วใช้ภาพและ log ของ flows จาก `npm run check` ในขั้น 5 แทน (อยู่ที่ `test-results/flows/` เหมือนกัน) จะได้ไม่รัน flows ซ้ำ · ขั้น 5 ต้องรัน `npm run check` เต็มชุดเสมอ เพราะ hook Stop ยอมรับเฉพาะการรันครบทุกขั้น
4. รันข้อ e2e ของฟีเจอร์ที่เกี่ยวข้อง: บรรทัด **test** ของ FEATURE_MAP เขียนเป็น `e2e.js "<คำ>"` ให้ใช้คำนั้นตรงๆ เช่น
   `node tests/e2e.js "ไวยากรณ์:"` (ชุดนี้เปิด server ของตัวเอง · ถ้าขึ้น `ผ่านทั้งหมด 0 ข้อ` แปลว่าคำไม่ตรงชื่อข้อ ให้แก้ FEATURE_MAP)
   **ทุกครั้งที่รัน `test-results/<ชุด>/` ถูกล้างก่อน** (`tests/artifacts.js` ฟังก์ชัน `recorder`) ภาพของรอบก่อนจะหาย: ใช้คำเดียวที่ครอบทุกข้อที่เกี่ยวข้อง (เช่น `node tests/e2e.js "คอนบินิ:"`) หรือเปิดดูภาพให้ครบก่อนรันคำถัดไป
5. ก่อนบอกว่าเสร็จ: `git fetch -q origin main` ก่อน (ขั้น version/test-count เทียบกับ `origin/main` ถ้าค้างเก่าจะเทียบผิดฐาน · ดู sha/วันที่ของฐานในบรรทัดผลขั้น version) แล้วรันทั้งชุด: `npm run check` (type → lint → schema → data → determinism → featuremap → version → test-count → unit → hooks → e2e → flows ราว 3–4 นาที · ขั้น version ตรวจเลข VERSION ให้แล้ว)
   - หลังดึง main เข้ามา (`git merge` · `--ff-only`) หรือ merge branch อื่น โค้ดเปลี่ยน ต้องรัน `npm run check` ใหม่ทั้งชุด (hook Stop บล็อก 2026-11-29) · ข้อความสุดท้ายของ turn ที่แก้ `js/` หรือ `css/` ต้องอ้างชื่อภาพใน `test-results/` หรือส่งภาพด้วย SendUserFile และต้องมีหัวข้อ "ยังไม่ได้ทดสอบ" เสมอ (hook Stop ข้อ 5 และ 7)
6. ถ้าแก้แมวพิกเซลหรือฉาก ให้รัน `node tests/pet-grid.js test-results/pet-grid` เพิ่มด้วย

## 3. เปิดดูภาพหน้าจอ
- หลักฐานอยู่ใน `test-results/flows/` และ `test-results/e2e/` (ดูรายชื่อภาพของแต่ละข้อได้ใน `summary.md`)
- ใช้ Read เปิดภาพจริงอย่างน้อย 1 ภาพต่อ flow ที่เกี่ยวข้อง และทุกภาพของข้อที่ไม่ผ่าน (`<ข้อ>-end-p1.png` คือหน้าจอตอนจบข้อ)
- ดูว่าภาพตรงกับที่ flow ควรเป็น: ข้อความไทยไม่ล้น ไม่มีหน้าว่าง ไม่มีส่วนที่ซ้อนทับกัน และปุ่มอยู่ในจอ
- ถ้าภาพผิดแต่ test ผ่าน ให้ถือว่าไม่ผ่าน และบอกว่า test ยังจับจุดนั้นไม่ได้
- ตัวญี่ปุ่นแนวตั้ง (`writing-mode: vertical-rl` เช่นใบเซียมซี) ซ้อนกันในภาพ: ดู `fc-match "serif:lang=ja"` ก่อน ถ้าเป็น WenQuanYi แปลว่าเครื่องยังไม่ได้รัน setup script ส่วนฟอนต์ (Noto Serif CJK JP + `/etc/fonts/local.conf` · เพิ่ม 2026-12-01) ไม่ใช่ปัญหาของแอป · test ที่วัดตำแหน่งตัวอักษรให้เทียบกับขนาดตัวอักษร (`getComputedStyle().fontSize`) และกึ่งกลางกล่อง ไม่ใช้ขอบกล่อง เพราะความกว้างกล่องเปลี่ยนตามระยะบรรทัดของฟอนต์ (ข้อ `e2e.js "ใบเซียมซีมีคำอ่าน"`)
- ภาพจาง (ถ่ายระหว่างแอนิเมชัน) ว่างทั้งภาพ หรือเห็นแค่หน้าโหลด = **ยังไม่มีหลักฐาน** ห้ามนับว่าผ่าน ให้ถ่ายใหม่หลังหน้าจอนิ่ง (`rec.shot` ใน `tests/artifacts.js` ปิดแอนิเมชันให้แล้ว ถ้ายังจางแปลว่าถ่ายเร็วไป) หรือรายงานว่าข้อนั้นยังไม่มีภาพยืนยัน
- ภาพตอนจบข้อไม่เห็นสิ่งที่เปลี่ยน (เช่นปุ่มที่กดแล้วซ่อนกลับ) ให้เพิ่ม `snap(p, 'ชื่อขั้น')` (e2e) หรือ `rec.shot(p, 'ชื่อขั้น')` (flows) ใน test ณ จุดนั้น แล้วเปิดภาพนั้น ไม่ต้องเขียนสคริปต์ถ่ายภาพแยก
- **ภาพกลางอนิเมชัน** (เช่นถุงโชคดีกำลังเปิด): `snap(p, 'ชื่อขั้น', { animations: true })` (e2e) หรือ `rec.shot(p, 'ชื่อขั้น', { animations: true })` (flows) จะถ่ายตามที่เห็นตอนนั้นโดยไม่เร่งอนิเมชันให้จบ ภาพลงใน `test-results/<ชุด>/` และ `summary.md` เหมือนภาพอื่น · ห้ามใช้ `p.screenshot({ path })` เอง เพราะไฟล์ไม่ขึ้นใน summary และไม่ถูกล้างพร้อมชุด · ตัวอย่าง: ข้อ `e2e.js "ถุงโชคดี:"`
- **วัดตำแหน่งของที่กำลังเคลื่อนใน e2e** (เช่นของลอยลงตะกร้า 620 ms): `p.clock.install` ปล่อยเวลาเดินเองตามจริง ต้อง `await p.clock.pauseAt(await p.evaluate(() => Date.now() + 200))` **ก่อนกด** แล้วเดินด้วย `p.clock.runFor(ms)` · ไม่งั้นอนิเมชันจบก่อนวัด ของถูกลบ และ `boundingBox()` รอจนข้อหมดเวลา 30 วิ (เกิด 2026-12-04 ข้อ `e2e.js "คอนบินิ: หยิบแล้วของลอยลงตะกร้า"`) · ตำแหน่งปลายทางที่ขยับได้หลังกด (แถบตะกร้าเพิ่มรายการ) ให้วัดหลังกด
- **อนิเมชันที่ช่วงสั้น (ไม่ถึง 1 วินาที) เช่นช็อตของคัตซีน**: `snap(…, { animations: true })` ใช้เวลาถ่ายนานกว่าช่วงนั้นได้ ภาพจะออกมาเป็นช็อตถัดไป (เคยเกิด 2026-11-29: ภาพ "ช็อต 3" เป็นช็อต 4) · ให้หยุดนาฬิกาของหน้า `await p.clock.pauseAt(<เวลา>)` แล้วเดินทีละช่วง `await p.clock.runFor(ms)` ตรวจ `data-shot` แล้วค่อย snap · ความยาวอนิเมชันก็วัดด้วยเวลาของหน้าแบบนี้ ไม่ใช้ `Date.now()` ของ node · ตัวอย่าง: ข้อ `e2e.js "คัตซีนเซียมซี"`

## 4. อ่าน console error
console error ใน log ต่อท้ายด้วย ` @ <URL>` ที่เกิด แยกเป็น 3 กลุ่ม:
1. **JavaScript error ของหน้า ต้องเป็น 0 เสมอ** (มีแม้บรรทัดเดียว = ไม่ผ่าน):
   `grep -n "\[p[0-9]* pageerror\]" test-results/*/*.console.log`
2. **ที่ตั้งใจ ไม่ใช่ปัญหา**: `Failed to load resource` ที่ URL เป็น `https://sb.test/` คือ Supabase จำลองใน `tests/e2e/harness.js` ตอบ 404/403/409 ตามที่ข้อซิงก์/ซื้อ/แพ็กตั้งใจทดสอบ
3. **error อื่นทั้งหมด ต้องอธิบายได้ทุกบรรทัด** ไม่งั้นถือว่าไม่ผ่าน:
   `grep -n "\[p[0-9]* error\]" test-results/*/*.console.log | grep -v " @ https://sb.test/"`
- ข้อที่ไม่ผ่าน: อ่าน `test-results/<ชุด>/<ข้อ>.console.log` ทั้งไฟล์ (บรรทัดบนสุดคือข้อผิดพลาดของ test)
- `warning` ที่เป็น "Service Worker registration blocked by Playwright" เกิดจากการตั้งค่าของ test เอง ไม่ใช่ปัญหาของแอป
- `warning` "Canvas2D: Multiple readback operations using getImageData … willReadFrequently" มาจาก test ที่อ่านพิกเซลของ canvas (ข้อแมวพิกเซล ฉาก ฝึกเขียน) มีบน main อยู่แล้ว ไม่ใช่ปัญหา (ตรวจ 2026-11-29)
- คำเตือนที่ไม่แน่ใจว่าใหม่หรือเดิม ให้เทียบกับ main โดยรันข้อเดียวกันบน worktree: `git worktree add -q <scratchpad>/base origin/main && ln -s $PWD/node_modules <scratchpad>/base/node_modules && (cd <scratchpad>/base && node tests/e2e.js "<คำ>")` แล้ว `grep` log ของ `<scratchpad>/base/test-results/` · เสร็จแล้ว `git worktree remove --force <scratchpad>/base`
- `warning` ที่แอปตั้งใจพิมพ์ด้วย `console.warn` พร้อมบริบทภาษาไทย (เช่น "อ่านราคา n3 ไม่ได้ ถือว่ายังไม่เปิดขาย") ไม่ใช่ปัญหา · ให้ดูเฉพาะคำเตือน**ใหม่**ที่ไม่เคยมี: `grep -h "\[p[0-9]* warning\]" test-results/*/*.console.log | sed 's/ @ .*//' | sort | uniq -c`

## 5. สรุป
ตอบเจ้าของด้วยตารางนี้ หนึ่งแถวต่อ flow ที่รัน:

| flow | ผ่าน/ไม่ผ่าน | หลักฐาน |
|---|---|---|
| ชื่อ flow ตาม FEATURE_MAP | ✅ ผ่าน / ❌ ไม่ผ่าน (สาเหตุสั้นๆ) / ⚠️ ไม่ผ่าน · ปัญหาเดิม | ชื่อไฟล์ภาพ · จำนวน console error · บรรทัดผล test |

ใช้ **⚠️ ไม่ผ่าน · ปัญหาเดิม** ได้เฉพาะเมื่อมีหลักฐานว่าไม่ผ่านแบบเดียวกันก่อนงานนี้ และงานนี้ไม่ได้ทำให้แย่ลง: ระบุสิ่งที่เทียบ (เช่น lint ก่อนเริ่มงาน 134 error ตาม `docs/HANDOFF.md` → ตอนนี้ 132 · ผล CI ของ commit ก่อนหน้า · แผนแก้ใน `docs/LINT_PLAN.md`) · ถ้าเทียบไม่ได้ ให้ใช้ ❌ ไม่ผ่าน

แล้วตามด้วย:
- บรรทัดสรุปผลจริงของแต่ละชุด เช่น `ผ่านทั้งหมด 58 ข้อ` หรือ `ไม่ผ่าน 1/7`
- อะไรที่ยังไม่ได้ตรวจ (เช่น iPad Safari จริง, Apple Pencil จริง)
- ข้อที่ไม่ผ่าน: บอกตรงๆ ว่าไม่ผ่าน ห้ามบอกว่าเสร็จ ห้ามแก้ test ให้ผ่านโดยไม่แก้ต้นเหตุ
- หลัง push: ดูผล CI ของ commit นั้น **แยกรอบ push กับรอบ PR** (รันคนละครั้ง ผลต่างกันได้: 2026-11-30 PR #42 รอบ push ผ่านแต่รอบ PR ล้ม) ถ้าล้ม ให้รายงานเจ้าของพร้อม output ทันที ก่อนเจ้าของ merge · ถ้ายังรันไม่เสร็จ ให้บอกว่ายังรออยู่ ห้ามบอกว่าผ่าน
  - ดูผล: `gh api repos/Tsuketee/kotoneko/commits/<sha>/check-runs --jq '.check_runs[] | [.id,.name,.status,.conclusion] | @tsv'` · log ของงานที่ล้ม: `gh api repos/Tsuketee/kotoneko/actions/jobs/<id>/logs | grep -n "✗\|AssertionError\|ไม่ผ่าน"` (เครื่องมือ GitHub MCP ถูกปิดกลาง session 2026-11-30 · `gh pr`/`gh run` ใช้ไม่ได้ ใช้ `gh api` REST เท่านั้น)
- ตอนรายงานว่าเปิด PR แล้ว ต้องบอกสถานะ CI ของ commit ล่าสุดในประโยคเดียวกันเสมอ (✅ ผ่าน · ❌ ไม่ผ่าน + output · ⏳ ยังรัน) ทั้งรอบ push และรอบ PR · ดูด้วย `gh api .../commits/<sha>/check-runs` ตามข้อบน
- **งานที่มีอนิเมชัน** (ท่าแมว คัตซีน ของในฉากที่ขยับ): ก่อนบอกว่าเสร็จ บันทึกจากแอปจริงด้วย `node tools/anim-record.js <spec.js> <โฟลเดอร์>` (spec อยู่ใน scratchpad · ตัวอย่าง spec ในหัวไฟล์) แล้วเผยแพร่ `index.html` เป็น Artifact พร้อม `frames.json` และ `<id>.png` ให้เจ้าของเล่นดู · ภาพนิ่งอย่างเดียวไม่พอ (corrections-log "งานอนิเมชันต้องส่งเป็นหน้าที่เล่นได้จริง" · 2026-11-30 เจ้าของต้องขอ "ขอดูอนิเมชั่นด้วย")
  - ฉากที่เปลี่ยนตามเวลา (ร้านเปิด/ปิด เช้า/มืด) ใน `tools/anim-record.js`: เครื่องมือใช้นาฬิกาจริงของเครื่อง ให้เลื่อนเวลาใน `before` ด้วยค่าคงที่ `{const tg=new Date('2026-12-01T06:20:00').getTime(),D=Date.now.bind(Date),off=tg-D();Date.now=()=>D()+off}` แล้ว `PixelCat._t.setTod('dawn')` และ `render()` · **ห้ามใช้ `PixelCat._t.setNow`** เพราะตรึงเวลา ควัน/ไอน้ำ/เมฆจะไม่ขยับ (ตัวอย่าง: อนิเมชันตลาดเช้า v202 https://claude.ai/artifact/S91bTU49QoupNbJHcvXPfP)
  - งานที่ต้องใช้นิ้ว (กดค้าง ลาก ปล่อย เช่นหยิบย้ายแมว v203): ใน `start` ส่ง `PointerEvent` จริงเข้าผืนผ้าใบ ให้ผ่านโค้ดรับนิ้วของแอปทั้งเส้นทาง · พิกัดฉาก (x, y) → `clientX = r.left + x * r.width / 160` `clientY = r.top + y * r.height / 90` (`r = cv.getBoundingClientRect()`) · `cv.dispatchEvent(new PointerEvent('pointerdown', { clientX, clientY, pointerId: 1, bubbles: true, pointerType: 'touch' }))` แล้ว `pointermove` ทีละเฟรมใน `requestAnimationFrame` และ `pointerup` · ตั้ง `window.__cd = true` เมื่อจบ แล้วใช้ `done: 'window.__cd'` (ตัวอย่าง https://claude.ai/artifact/NTNLhLPi48vwQaEWSU9yZv)
  - spec ของ `tools/anim-record.js`: เครื่องมือหาผืนผ้าใบ (`canvas`) **หลัง**รัน `before` แล้ว (C6 2026-12-01) จึงบันทึกผืนผ้าใบที่ `before` เปิดขึ้นได้ เช่นหน้าต่างแปรงขน `canvas: '.onscat'` · ยังไม่ได้ทดสอบกับ `render()` ใน `before` (เดิมทำให้บันทึกผืนผ้าใบเก่าที่ไม่ขยับ) · ตั้งท่า/เวลาผ่าน `PixelCat._t` แทน · ข้อมูลตั้งต้น (`seed`) ที่มีของสั่งซื้อ (`kbl` คีย์ `buy:`) ทำให้มีกล่องพัสดุโผล่ในห้อง ให้เรียก `PixelCat.parcel(false)` หรือตั้งของผ่าน `PixelCat.toys()` `PixelCat.decor()` แทน (2026-11-30 บันทึกผิด 2 รอบเพราะสองเรื่องนี้) · เปิดดูเฟรมช่วงสำคัญก่อนส่ง
  - อนิเมชันที่เป็น DOM (ไม่ใช่ผืนผ้าใบ) เช่นของลอยลงตะกร้าคอนบินิ v204: `tools/anim-record.js` บันทึกได้เฉพาะ `canvas` ให้ใช้ `node tools/proto-shots.js <spec.js> <โฟลเดอร์>` แทน · spec `variants: { v204: [] }` (ไม่โหลดไฟล์ต้นแบบ ใช้แอปจริง) shots = ภาพตั้งฉากก่อน เช่น `['1-shelf', "kbnShelf('light')"]` แล้ว `{ name, anim: 'โค้ดกด', done: 'นิพจน์จบ', clip: '[data-testid=…]' }` · ได้ `<แบบ>-<ชื่อ>.anim.html` ไฟล์เดียว เผยแพร่เป็น Artifact ได้เลย (ตัวอย่าง https://claude.ai/artifact/JxSQ3kbesbfLYiZ6ZUfA4q)
- มี PR อื่นค้างที่แก้ `VERSION` ใน `sw.js` ด้วย: บอกเจ้าของในประโยคเดียวกันว่า "merge อันไหนก่อน และหลัง merge แล้วอีกอันต้องตามให้ทัน main (ชนที่บรรทัด VERSION) ดิฉันจะแก้ให้" · พอเจ้าของ merge แล้ว ดึง main เข้า PR ที่เหลือทันที ไม่รอให้เจ้าของเจอ "Unable to merge" เอง (corrections-log 2026-11-29)

## 6. ปิด dev server
หยุด server ที่เปิดในขั้นที่ 1: `pkill -f "http.server 8000"` (เปลี่ยนเลขพอร์ตถ้าใช้พอร์ตอื่น)
- งานเบื้องหลังของ server ที่ถูกหยุดด้วยวิธีนี้จะรายงานว่า "failed" exit 144 (ถูกหยุดด้วยสัญญาณ) เป็นเรื่องปกติ ไม่ใช่ปัญหาของแอป
