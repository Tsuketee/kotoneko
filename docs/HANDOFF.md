# ส่งต่องาน · ถึง 2026-12-04 (main = v203 หลัง PR #50 · branch `claude/inspiring-johnson-q9p4rf` = v204 ร้านสะดวกซื้อของจริง + หยิบย้ายแมว 5 ข้อ · ยังไม่มี PR)

อ่านไฟล์นี้ก่อนเริ่ม session ใหม่ แล้วอ่าน `CLAUDE.md` และ `FEATURE_MAP.md`

## เริ่ม session ใหม่ → ตรวจก่อนทำอย่างอื่น
1. `git fetch origin main` · ดู PR ของ branch `claude/konbini-approval-checklist-ub6g5s` (คำตัดสินร้านสะดวกซื้อ + B1) ว่า merge แล้วหรือยัง (`gh api repos/Tsuketee/kotoneko/pulls?head=Tsuketee:claude/konbini-approval-checklist-ub6g5s --jq '.[] | [.number,.state,.mergeable_state]'` · merged ดูที่ `pulls/<n> --jq .merged`) · งานใหม่เริ่ม branch จาก main ล่าสุดหลัง merge · main มี ruleset ต้องผ่าน PR ที่ CI ผ่าน
2. ดู CI ด้วย `gh api repos/Tsuketee/kotoneko/commits/<sha>/check-runs --jq '.check_runs[] | [.name,.conclusion] | @tsv'` **แยกรอบ push กับรอบ PR** · `gh pr` ใช้ไม่ได้ ใช้ `gh api` REST · เปิด PR: `gh api repos/Tsuketee/kotoneko/pulls -f title=… -f head=<branch> -f base=main -F body=@<ไฟล์>`
3. hook: `node kotoneko/tools/hooks/install-parent.js --check` (จาก `/home/user`) ต้องผ่าน · ฟอนต์ `fc-match "serif:lang=ja"` = Noto Serif CJK JP (ยืนยันแล้ว 2026-12-01 บนเครื่องใหม่ setup script ทำงาน)
4. ท้าย session พิมพ์ `/session-wrapup`

## ทำแล้ว session 2026-12-04 (`inspiring-johnson`) · branch `claude/inspiring-johnson-q9p4rf`
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| v204 | ร้านสะดวกซื้อของจริง (FEATURE_MAP 5.1 · ค่าจาก `docs/PET_PIXEL.md` หัวข้อร้านสะดวกซื้อ): แตะชั้นขนมแมว ชั้นข้าวปั้น ตู้แช่ 2 บาน แคชเชียร์ในฉาก (ไม่มีปุ่ม "เข้าร้าน") · ของบนชั้นชนิดละ 3 เติม 6:00 (`M.kbnS`) · 売り切れ · ปุ่ม − คืนขึ้นชั้น · ของลอยลงตะกร้า 620 ms · แคชเชียร์แบบ ค ใบเสร็จ `Nこ × ราคา` · ตัด "สำหรับแมว" · งานพ่วง: หัวหมวดของเดิม/ของเล่นในร้านออนไลน์ · ถุงโชคดีของเล่นบอกว่าวางในห้อง · ตู้ขายตั๋วออนเซ็นแตะได้ · test 8 ข้อ `e2e.js "คอนบินิ:"` (commit ตอนยังล้ม `e227ac7`) | `test-results/e2e/*-scene-labels.png` `*-soldout.png` `*-cold.png` `*-warm-ask.png` `*-thanks.png` `*-night.png` · อนิเมชันจากแอปจริง https://claude.ai/artifact/JxSQ3kbesbfLYiZ6ZUfA4q |
| v204 | หยิบย้ายแมว 5 ข้อ (เจ้าของอนุมัติทั้งหมด 2026-12-04): ร่าง 1 ดิ้นขา · หลับแล้วถูกหยิบสะดุ้งตื่นก่อน · หน้าตามร่างระหว่างถูกหิ้ว · ข้อความใต้ฉาก "กดค้างที่ตัวน้องเพื่อยกย้าย" (ขึ้นจนกว่าจะยกครั้งแรก · ตัดสินเอง ยังไม่ได้ถามเจ้าของ) · กรอบแตะแมวเฉพาะรูปทรง · test 5 ข้อ (commit ตอนยังล้ม `cd1374f`) | `test-results/e2e/*-carry-kick.png` `*-carry-hint.png` · อนิเมชันจากแอปจริง https://claude.ai/artifact/JAfV42MHeS1trLJm3HAG6y |

- แก้ test หลัง commit ตอนยังล้ม (บั๊กของ test เอง ไม่ได้ผ่อนเงื่อนไข): คอนบินิ ของลอย หยุดนาฬิกาก่อนคลิก (`clock.install` ปล่อยเวลาเดินเอง ของลอยจบก่อนวัด) และวัดตำแหน่งตะกร้าหลังคลิก (แถบรายการเลื่อนไอคอน) · หยิบย้ายแมว ข้อดิ้น เปิดอนิเมชันคืนก่อนกดด้วยนิ้ว (ขั้นก่อนหน้าปิดไว้)
- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (แตะชั้นในฉาก · ของลอยลงตะกร้า · กดค้างแมวหลับ · แตะช่องว่างข้างหู) · ยังไม่มี PR
- ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-04): A1 corrections-log แถว DoD hook จับเอง 2 ครั้ง ไม่บวกจำนวน · B ไม่มีแถวใหม่ครบ 3 · C1 verify-app อนิเมชัน DOM ใช้ `tools/proto-shots.js` · C2 verify-app หยุดนาฬิกาก่อนกดเมื่อวัดของที่กำลังเคลื่อน · D ยังไม่มีบรรทัด CLAUDE.md ที่ตัวตรวจครอบครบ
- **งานถัดไป**: ดู CI ของ commit ล่าสุด (รอบ push) · เปิด PR เมื่อเจ้าของสั่ง · ทดสอบบน iPad จริง

## ทำแล้ว session 2026-12-03 → 04 (หยิบย้ายแมว) · branch `claude/konbini-approval-checklist-ub6g5s`
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| v203 | กดค้างที่ตัวเพื่อหยิบย้ายแมว: ต้นแบบ ก ลากเอง · ข แตะที่วาง · ค ย้ายให้เอง → **เลือก ก** → รอบสองท่าห้อยจากหนังคอตามภาพตัวอย่างของเจ้าของ (เอามือออก · ห้อยตามแรงโน้มถ่วง · สีเหมือนตอนนั่ง · สัดส่วนกลม ขาสั้น · หางยาวขึ้น) → "ใช้ได้" · FEATURE_MAP 4 · test 7 ข้อ `e2e.js "หยิบย้ายแมว:"` (commit ตอนยังล้ม `4422522`) | หน้าเทียบ https://claude.ai/artifact/SycxpkH94LvTM5ezXmkw4Q · อนิเมชันจากแอปจริง https://claude.ai/artifact/NTNLhLPi48vwQaEWSU9yZv · `test-results/e2e/*-carry-drag.png` `*-carry-placed.png` |

- ยังไม่ได้ใส่ (เสนอแล้ว เจ้าของยังไม่ตอบ): ร่าง 1 ดิ้นขาระหว่างถูกหิ้ว · แมวหลับแล้วถูกหยิบให้สะดุ้งตื่นก่อน · หูลู่/ตาหยีระหว่างถูกหิ้ว · กรอบแตะแมวเฉพาะรูปทรง · ข้อความบอกวิธีใต้ฉาก ("กดค้างที่ตัวน้องเพื่อยกย้าย") ยังไม่มี มีแค่ aria-label
- ร้านสะดวกซื้อของจริง (งานถัดไปข้อ 4) เลื่อนเป็น v204 · branch ต้นแบบ `-carry-a/b/c/r2` อยู่แค่ในเครื่องนี้
- ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-04): A1 corrections-log ท่าตามหลักฟิสิกส์ 1 → 2 · A2 สัดส่วนตัวละคร 4 → 7 · A3 แถวใหม่สีแมวนอกทางปกติ · A4 hook จับเอง 3 ครั้ง · **B1 e2e `"แมวพิกเซล: ท่าใหม่ไม่ล้นกรอบ"`** (ยืนยัน: ยืดหางเลยกรอบ = ล้ม) · C1 C2 C3 skill prototype-compare (ท่าใหม่ของแมว · ของที่วาดทับฉาก · บันทึกค่าทันทีเมื่อใช้ได้) · C4 verify-app (anim-record ส่ง PointerEvent จริง) · D ยังไม่มีบรรทัด CLAUDE.md ที่ตัวตรวจครอบครบ
- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (กดค้างด้วยนิ้ว/Apple Pencil · ลากใกล้ขอบจอ) · ยกระหว่างแมวเล่นของเล่นในห้อง · CI รอบ push ของ `578516e` ผ่าน · ยังไม่มี PR

## ทำแล้ว session 2026-12-02 → 03 (`determined-bardeen` → `konbini-approval-checklist`) · branch `claude/konbini-approval-checklist-ub6g5s`
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| — | ร้านสะดวกซื้อแตะของในฉาก: ต้นแบบ 3 แบบ (ก ตู้ระยะใกล้ · ข แผงติดฉาก · ค ตะกร้าในมือ) → **หยิบแบบ ก + แคชเชียร์แบบ ค** + ของบนชั้นชนิดละ 3 เติม 6:00 + ตัด "สำหรับแมว" ทุกที่ → รอบสอง (ของลอยลงตะกร้า 620 ms · 売り切れ · ใบเสร็จ `Nこ × ราคา`) → เจ้าของ "ใช้ได้" | หน้าเทียบ https://claude.ai/artifact/PfitiB7cEXLuqSPf1QeyMX · `docs/PET_PIXEL.md` ท้ายไฟล์ (ค่าที่ใช้ทำของจริง) · commit `d396122` |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-03): A1 corrections-log อนิเมชันต้องเป็นหน้าเล่น 2 → 3 · A2 ไม่นับ (ปรับรูปแบบใบเสร็จหลังเห็นงาน) · A3 hook push จับเองอีกครั้ง · **B1 `tools/proto-shots.js` ภาพ `anim:`** (หยุดนาฬิกาของหน้าแล้วถ่ายทีละ 1/30 วิ เป็น `.anim.html` · ต้นแบบมี rAF/`@keyframes` แต่ไม่มีภาพ `anim:` = exit 1 · test 3 ข้อใน `tests/hooks.js` commit ตอนยังล้มก่อน `f60d022`) · C1 C2 SKILL prototype-compare (ตรึงเวลาในต้นแบบ · สูตรอนิเมชันหยิบใส่ตะกร้า) · E1 E2 | branch เดียวกัน |

- **branch ต้นแบบ `claude/determined-bardeen-vdhhoj-konbini-a/b/c/r2` หายไปกับเครื่องเดิม** (ไม่ได้ push ก่อนย้าย session · E3 ทำไม่ได้) · ภาพทุกภาพยังอยู่ในหน้าเทียบ · สูตรอนิเมชันคัดจากโค้ดในหน้าเทียบลง `docs/PET_PIXEL.md` แล้ว
- D (ลบบรรทัด CLAUDE.md): ยังไม่มีบรรทัดไหนที่ตัวตรวจครอบครบ (อ่าน FEATURE_MAP ก่อนแก้ · DoD · ห้าม comment แก้ตัว · ตอบภาษาไทย)

## ทำแล้ว session 2026-12-01 (`admiring-mendel`) · branch `claude/admiring-mendel-maqhb8`
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| — | ตรวจเริ่ม session: hook ผ่าน · ฟอนต์ Noto Serif CJK JP · PR #46 #47 CI ผ่าน → เจ้าของ merge ทั้งคู่ | main `e78db0d` |
| — | ถามก่อนทำต้นแบบ: ข้าวโรยปลาโอแห้ง 16 · ปลาย่าง 36 · ของตามฤดูแสดงอย่างเดียว · ปลดล็อกอาหาร + ซื้อของและเงิน 10 คำ · ต้นแบบรอบแรก ก ข ค → เจ้าของ "ยังไม่แน่ใจ อยากได้แบบสวย สะอาดตา น่ารับประทาน อารมณ์ตลาดตอนเช้า" → รอบสอง (แบบ ก เกลา) → **เลือกแบบ ก ทุกอย่าง + แถบเวลาเปิดแบบ ค** | หน้าเทียบ https://claude.ai/artifact/Gz26jpXBA9b3ZZK4A1Vd3H · `docs/PET_PIXEL.md` ท้ายไฟล์ |
| v202 | ตลาดเช้า (FEATURE_MAP 5.5): `js/market.js` ฉาก `mkBg` `mkLive` (`js/scenes.js`) แตะแผงข้าว/ปลา/ผัก · ภาพอาหารระยะใกล้ · แถบเวลา 0–24 ชม. · ของตามฤดูวันละ 3 อย่าง · ปิดแล้วแผงคลุมผ้า · อาคาร `SITE.market` แทนแปลง s1 · ทางเดินในลานหน้าสถานีเชื่อมถนน WEST (เดิมไม่ต่อกับทางเดินอื่น) · ของเดิมไม่เหลืออาหารเมื่อปลดล็อกครบ · ประโยคประจำที่ 8 ประโยค (เจ้าของเลือกครบ) | `test-results/e2e/*-hours.png` `*-closed.png` `*-veg.png` · อนิเมชันจากแอปจริง https://claude.ai/artifact/S91bTU49QoupNbJHcvXPfP |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-01): A1 corrections-log แถวต้นแบบเลียนของจริง 1 → 2 (สวย สะอาดตา น่ากิน) · A2 DoD hook จับเอง 2 ครั้ง · C1 prototype-compare สถานที่ใหม่ในต้นแบบ + `setTod`/ธีม · C2 prototype-compare เจ้าของยังไม่แน่ใจ → รอบสอง `r2.js` · C3 verify-app anim-record เลื่อน `Date.now` แทน `setNow` | branch เดียวกัน |

- test ที่ยังล้ม commit ก่อนโค้ด (`9912863`) · แก้ test เดิม 2 ข้อตามของที่เปลี่ยน (แปลงว่าง 4 → 3 · ฉาก 8 → 9) · แก้บั๊กของ test ใหม่ 2 จุดหลัง commit (อ่าน `MKT_VEG` เป็นแถว · คำต้องห้าม いか เจอใน すいか → ตรวจทั้งคำ) ไม่ได้ผ่อนเงื่อนไข · `npm run check` ผ่าน 12 ขั้น (e2e 116 · flows 10 · hooks 51)
- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (แตะแผงด้วยนิ้ว/Apple Pencil · แถบเวลาบนจอจริง · กล่องคำพูดประโยคยาว) · ภาพอาหารระยะใกล้โหมดมืดในแอปจริง (ดูแค่ในต้นแบบ)
- branch ต้นแบบ `claude/admiring-mendel-maqhb8-market-a/b/c/r2` อยู่แค่ในเครื่องนี้ ไม่ได้ push (ภาพอยู่ในหน้าเทียบ)

## ทำแล้ว session 2026-12-01 (`handoff-hooks-check`) · branch `claude/handoff-hooks-check-lkz2sl`
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| — | คำตัดสินเรื่องค้าง 4 ข้อ (AskUserQuestion): ราคาข้าวกล่องสถานี **ยืนยัน 20/25/45/60** หลังดูตารางเทียบ · 吉 凶 **ใส่คำอ่านกำกับ** · branch protection **เจ้าของตั้งเองแล้ว** (proxy ของ session ปฏิเสธ `PUT …/branches/main/protection` HTTP 403) · ร้านสะดวกซื้อแตะของในฉาก **ทำหลังออนเซ็น** | `docs/PET_PIXEL.md` ท้ายไฟล์ |
| v200 | ใบเซียมซีมีคำอ่านกำกับตัวใหญ่ (`shr-slip-rd` · ขนาด 0.3 เท่า) · คำบรรยายคัตซีนช็อต 4 "大吉 (だいきち) โชคดีมาก" · ตัวตรวจ FEATURE_MAP เทียบราคาข้าวกล่องสถานี (`me`) และราคาร้านออนไลน์ที่เขียนเทียบ | `test-results/e2e/*-slip-kichi-rd.png` `*-slip-kyo-rd.png` |

| — | branch protection: เจ้าของตั้ง ruleset `main` เอง (Active · Include default branch · ห้ามลบ · ห้าม force push · ต้องผ่าน `npm run check` และ `เพิ่มเลข VERSION แล้ว`) · AI ตรวจด้วย `gh api repos/Tsuketee/kotoneko/rules/branches/main` แล้ว | — |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-01): A1 A2 corrections-log (hook ข้อ 8 บล็อกกลาง session · ไม่บวกจำนวน) · C1 session-wrapup (hook ข้อ 8 บล็อกกลาง session) · C2 verify-app (ตัวญี่ปุ่นแนวตั้งซ้อน = ฟอนต์ · test วัดจากขนาดตัวอักษร) · C3 setup script ของ environment "Kotoneko" ติดตั้ง `fonts-noto-cjk` + `/etc/fonts/local.conf` ให้ serif ภาษาญี่ปุ่นเป็น Noto Serif CJK JP · C4 หัวข้อสภาพแวดล้อมด้านล่าง | branch เดียวกัน |

- ฟอนต์ serif สำรองเดิมในเครื่อง cloud (WenQuanYi) วางคันจิแนวตั้งซ้อนกัน (大吉 · 今日) เป็นมาก่อนงานนี้ · แก้ในเครื่องนี้ด้วย C3 แล้วภาพถูก (`test-results/e2e/*-slip-kichi-rd.png`) · **setup script ใหม่ยังไม่ได้พิสูจน์บนเครื่องที่สร้างใหม่** ให้ session ถัดไปตรวจ `fc-match "serif:lang=ja"` ต้องเป็น Noto Serif CJK JP · **ยังไม่ได้ทดสอบ** บน iPad Safari จริง
- **สภาพแวดล้อม (C4)**: proxy ของ session cloud ไม่ให้เขียน branch protection/ruleset ผ่าน API (`PUT …/branches/main/protection` ได้ HTTP 403) · งานแบบนี้เจ้าของตั้งเองที่ Settings → Rules → Rulesets · AI อ่านได้อย่างเดียว (`gh api …/rules/branches/main` · `…/rulesets/<id>`) · ruleset ใหม่ต้องตั้ง Enforcement = Active และ Target = Include default branch ไม่งั้นไม่มีผล (รอบแรกเป็น disabled + target ว่าง)
- PR [#46](https://github.com/Tsuketee/kotoneko/pull/46) (v200 + เอกสารก่อนจบ session) CI ผ่านทั้งรอบ push และ PR · รอเจ้าของ merge

## ทำแล้ว session 2026-12-01 ช่วงหลัง: ออนเซ็นบนเขา v201 · branch `claude/handoff-hooks-check-lkz2sl-onsen` (แตกจาก #46)
| เวอร์ชัน | งาน | หลักฐาน |
|---|---|---|
| — | ถามก่อนทำต้นแบบ (นม 12 · ดังโงะ 16 · ทำความสะอาด 20 โคบัง สนิท +5 · สกปรกเต็ม 3 วัน เห็นฝุ่น · ปลดล็อกร่างกาย+ธรรมชาติ 10 คำ) · ต้นแบบ 3 แบบ (ก เคาน์เตอร์ · ข ลงมือเอง · ค ตู้ขายตั๋ว) → **เลือก ข ทั้งหมด** · ถามเพิ่ม: สกปรกเริ่มหลังปลดล็อก · เฉพาะแมว · ทำความสะอาดได้เมื่อเห็นฝุ่นแล้ว | หน้าเทียบ https://claude.ai/artifact/WVb4Sj2jZcZx11EYFfFT3r · `docs/PET_PIXEL.md` ท้ายไฟล์ |
| v201 | ออนเซ็น (FEATURE_MAP 5.4): ฉากพิกเซล `onsBg` · แตะของในฉาก 4 จุด · มุมสัตว์เลี้ยงจ่ายแล้วลากแปรงปัดฝุ่นเอง (`M.onsP` ปิดกลางทางแปรงต่อได้) ผ้าอุ่น · หลอดความสะอาด `pet-clean` · ฝุ่นบนขน (`dust` ของ `PixelCat.mount` · `PixelCat.portrait`) · นม/ดังโงะ `map:'onsen'` · อาคาร `SITE.onsen` แทนแปลง s2 · ถนน `ONS` แยกจากถนนสายเก่าในแผนที่ (เดิมทางแยกอยู่นอกขอบขวา) · ฉาก SVG token `--o-*` สำหรับกระต่าย/หมา | `test-results/e2e/*-pet-brushing.png` · อนิเมชันจากแอปจริง https://claude.ai/artifact/GGD7KupSwXUVnkqn9884kE |

- test ที่ยังล้ม commit ก่อนโค้ด (`0d13d0d`) · `npm run check` ผ่าน 12 ขั้น (e2e 110 · flows 10 · hooks 49) · ข้อมูลใหม่ใน `M`: `M.pet.cl` (เวลาทำความสะอาดล่าสุด) `M.onsP` (จ่ายแล้วยังแปรงไม่เสร็จ)
- แก้ test เดิม 2 ข้อตามของที่เปลี่ยน: แผนที่นับแปลงว่าง 5 → 4 · ฉากตามฤดูนับฉาก 7 → 8
- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (ลากแปรงด้วยนิ้ว/Apple Pencil บนแมวตัวใหญ่ · ขนาดของที่แตะในฉากออนเซ็น) · setup script ส่วนฟอนต์บนเครื่องใหม่
- branch ต้นแบบ `claude/handoff-hooks-check-lkz2sl-onsen-a/b/c` อยู่แค่ในเครื่องนี้ ไม่ได้ push
- ก่อนจบ session รอบสาม (เจ้าของอนุมัติทั้งหมด 2026-12-01): A4 corrections-log · C6 `tools/anim-record.js` หาผืนผ้าใบหลังรัน `before` (+ test · SKILL verify-app) · C7 `tests/hooks.js` ลบ tmp ท้ายไฟล์ · รายการควรปรับปรุงเพิ่ม 5 ข้อ
- ก่อนจบ session รอบสอง (เจ้าของอนุมัติทั้งหมด 2026-12-01): A3 corrections-log แถวใหม่ (แก้ js/data ผ่านเชลล์) · B1 `approval-gate.js` ถามก่อนคำสั่งเชลล์ที่เขียน js/data · C5 SKILL prototype-compare ขั้น 5 · ประโยคประจำที่ออนเซ็น 4 ประโยคใส่แล้ว

## ทำแล้ว session 2026-11-30 → 12-01 (`determined-sagan`) · PR #44 merged
| เวอร์ชัน | งาน | หน้าเทียบ / หลักฐาน |
|---|---|---|
| v196 | ของแต่งบ้านแบบ ข: พรมลายคลื่นหน้าชั้นหนังสือ · ลิ้นมังกร · โปสเตอร์ภูเขาติดเทป · ดารุมะบนพื้น แมวยกเท้าแตะ (ท่าใหม่ `batR/L`) ดารุมะโยกกลับตั้งเองแบบสปริงหน่วง 0.55 วิ · ลูกบอลชนก็โยก · สั่งได้ อยู่ในถุงโชคดี (16 ชิ้น ราคาถุง 143) · ขายสัตว์ทุกชนิด (เจ้าของตอบ) | https://claude.ai/artifact/HdvMjg44mF2u3xt1o63tYK · อนิเมชันจากแอปจริง https://claude.ai/artifact/HJrhSh2Hc8Wg8w7WNaDoMz |
| v197 | ศาลเจ้าแบบ ค: แตะของในฉากได้เลย ไม่มีปุ่มเข้าศาลเจ้า (แมวกวักเซียมซี · แผงเอมะ · กล่องเซียมซีลายขน · ซุ้มเครื่องราง) · ปุ่ม ? ป้ายชื่อ 4 วิ ครั้งแรกขึ้นเอง · ปุ่มท้ายหน้าเป็น "ปิด" · ลบหน้าลานเดิม · หลังคาทองแดงเขียว (หน้าลานแบบหน้าต่าง 3 แบบรอบแรก เจ้าของไม่เลือก https://claude.ai/artifact/DBRE9nrPyc7VNHwZKm9Noj) | https://claude.ai/artifact/8bYxTgeFceJGwWxByqykmq |
| v198 | ร้านออนไลน์: ไอคอนตะกร้ามุมขวาบน (ปลายแถบที่อยู่) แบบแอปช้อปปิ้ง มีเลขจำนวนชิ้น แตะแล้วไปหน้าคำสั่งซื้อ · เอาตะกร้าออกจากแถบซ้าย (เจ้าของส่งภาพ Shopee · ยืนยันขวาบน) | `test-results/e2e/*-cart-icon-*.png` |
| v199 | สถานีรถไฟ: แตะของในฉาก (แผงข้าวกล่อง ตู้ตั๋ว โต๊ะปั๊มตรา) · ตู้กดตั๋วอาหาร 食券機 แบบตู้จริง (ป้ายไฟ ช่องรูปมีไฟ ป้ายราคา LED จอ Energy ตั๋วกระดาษ · กด = หัก Energy ตั๋วออก · แตะตั๋ว = อาหารเข้าตู้) · ตู้ตั๋วโตเกียว/โอซาก้า "เร็วๆ นี้" · ตราประทับวันละครั้งตามฤดู · ข้าวกล่อง 4 อย่างออกจากหมวดของเดิมเมื่อปลดล็อกสถานี · ส่วนแตะของในฉากใช้ร่วมกัน (`SPOT_UI` `spotDeco` ใน `js/place.js` · `SPOTS` ใน `js/pixelcat.js`) | https://claude.ai/artifact/27Anuo4R3A5bHejqWZqdtf |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-12-01): corrections-log A1 (แถวใหม่ต้นแบบต้องเหมือนของจริง · ก่อนจบ session 5 ครั้ง · DoD hook บล็อก 2 ครั้ง) · SKILL C1 session-wrapup (เปิด session มาสรุปอย่างเดียว ดู branch อื่นก่อน) · C2 prototype-compare (หน้าจอเลียนของจริงใส่รายละเอียดตั้งแต่รอบแรก · ห้าม `--no-verify`) · C3 verify-app (anim-record ห้าม `render()` ใน before · ระวังกล่องพัสดุจาก seed) · HANDOFF | branch `claude/determined-sagan-ixwfp4` |

- `npm run check` ผ่าน 12 ขั้น (e2e 103/103 · flows 10 · hooks 47 · unit 12) · ทุกงาน commit test ที่ยังล้มก่อนโค้ด · คำตัดสินทั้งหมดอยู่ใน `docs/PET_PIXEL.md` (ท้ายไฟล์)
- ข้อมูลใหม่ใน `M`: `M.tips[ที่]` (ป้ายครั้งแรก) · `M.staTk` (ตั๋วอาหารรอรับ) · `M.stamps` (วันที่ปั๊มตรา) · ของแต่งบ้านอยู่ใน `PixelCat.decor()` (มาจาก `nsSync`)
- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (แตะดารุมะ · ขนาดของที่แตะในฉากศาลเจ้า/สถานี · ไอคอนตะกร้า · ปุ่มในตู้กดตั๋ว) · ยังไม่ได้บันทึกอนิเมชันตั๋วเลื่อนออกจากตู้ (0.45 วิ) เป็นหน้าเล่น
- branch ต้นแบบ 12 อัน (`claude/determined-sagan-ixwfp4-decor-a/b/c` `-shrine-a/b/c` `-shrtap-a/b/c` `-station-a/b/c`) อยู่แค่ในเครื่องเดิม ไม่ได้ push · ภาพอยู่ในหน้าเทียบทุกหน้า

## รอเจ้าของตัดสิน
- ไม่มี (ตอบครบ 2026-12-03: ร้านสะดวกซื้อรอบสอง "ใช้ได้" · รายการก่อนจบ session อนุมัติทั้งหมด)

## งานถัดไป (เรียงตามที่เจ้าของบอก)
1. ~~**ออนเซ็น**~~ (v201 เสร็จแล้ว รอ push/PR) (แปลงว่างบนเขา): ขายนมอุ่นๆ กับดังโงะ (ย้ายจากหมวดของเดิม · ราคาในแมพถูกกว่าร้านออนไลน์) · ระบบความสกปรกของสัตว์เลี้ยง ไม่ลงโทษ · จ่ายค่าเข้าแช่บ่อด้วยโคบัง แมวทำความสะอาดที่มุมสัตว์เลี้ยง (แปรงขน ผ้าอุ่น) ไม่ลงบ่อร้อน · บ่อแช่เท้าฟรีไม่ช่วยทำความสะอาด (คำตัดสิน 2026-11-24 ใน `docs/PET_PIXEL.md`) · ใช้แตะของในฉากแบบเดียวกับศาลเจ้า/สถานี (ลงทะเบียน `SPOT_UI` + `SPOTS`)
2. ~~**ตลาดเช้า**~~ v202 เสร็จแล้ว (branch `claude/admiring-mendel-maqhb8` · FEATURE_MAP 5.5 · คำตัดสินใน `docs/PET_PIXEL.md`)
3. ~~ครบ 3 ที่แล้วหมวด "ของเดิม" ไม่เหลืออาหาร~~ (มี e2e ตรวจแล้วใน v202) · หัวหมวดของเดิมยังเขียน "อาหารญี่ปุ่นจะย้ายไปแมพ" แม้ย้ายครบแล้ว
4. **ร้านสะดวกซื้อของจริง (v203)** · เลือกแบบครบแล้ว ไม่ต้องทำต้นแบบใหม่ · ค่าทั้งหมดอยู่ใน `docs/PET_PIXEL.md` หัวข้อ "ร้านสะดวกซื้อแตะของในฉาก"
   - commit test ที่ยังล้มก่อน แล้วค่อยเขียนโค้ด (`js/konbini.js` · ฉากใน `js/scenes.js` · `SPOT_UI`/`SPOTS`)
   - แตะของในฉาก 4 จุด (ชั้นขนม · ชั้นข้าวปั้นแบบเปิด · ตู้แช่ 2 บาน · เครื่องคิดเงิน) และเอาปุ่ม `place-shop` ("เข้าร้าน") ออก · โอเด้ง เครื่องชงกาแฟ ชั้นนิตยสาร ตู้ของทอด เป็นฉากอย่างเดียว
   - ของบนชั้นชนิดละ 3 ชิ้น (`M.kbnS`) เติมใหม่ 6:00 · ป้าย 売り切れ เมื่อหมด · ปุ่ม − คืนของขึ้นชั้น
   - อนิเมชันหยิบใส่ตะกร้า 620 ms (สูตรใน PET_PIXEL) · ไอคอนตะกร้าซ้ายปุ่ม "ไปแคชเชียร์" · บันทึกเป็นหน้าเล่นด้วย `tools/anim-record.js` หรือภาพ `anim:` ให้เจ้าของดู
   - แคชเชียร์แบบ ค: ตะกร้าบนเคาน์เตอร์มีของตามจำนวน · ใบเสร็จชื่อญี่ปุ่นมีไทยตัวเล็กข้างใต้ · `Nこ × ราคา`
   - ตัดคำ "สำหรับแมว" ทุกที่ในแอป (`grep -rn 'สำหรับแมว' js index.html FEATURE_MAP.md`)
   - งานเพิ่ม 4 ข้อ: หัวหมวด "ของเดิม" (ยังเขียน "อาหารญี่ปุ่นจะย้ายไปแมพ") · หัวหมวดของเล่น (ยังเขียน "ยังไม่ได้วาดลงในห้อง") · ข้อความถุงโชคดีของเล่น (ยังบอก "ใส่ได้ที่คลังสะสม") · ตู้ตั๋วในฉากออนเซ็นแตะได้
   - ราคา ลดราคากลางคืน 22:00–05:00 ถุง 1 Energy ตู้กับข้าวชนิดละ 9 ไม่เปลี่ยน
- เริ่มแต่ละที่ด้วย skill `prototype-compare` · ถามคำถามที่เปลี่ยนเนื้อหา (ราคา เวลา) ก่อนด้วย AskUserQuestion

## ควรปรับปรุง (AI เสนอ · ยังไม่ได้ทำ)
- ~~หัวหมวดของเล่นในร้านยังเขียน "ยังไม่ได้วาดลงในห้อง เร็วๆ นี้" ทั้งที่วาดแล้ว (v195)~~ (v204)
- ~~ได้ของเล่นจากถุงโชคดี หน้าต่างบอก "ใส่ได้ที่คลังสะสม" ซึ่งผิด (ของเล่นวางในห้องเอง · ของแต่งบ้านแก้แล้วใน v196)~~ (v204)
- ~~ของเล่น/ของแต่งบ้านขายสัตว์ทุกชนิด แต่วาดเฉพาะห้องแมว~~ → เจ้าของเลือกขายเฉพาะแมว 2026-12-04 (v205 · `e2e.js "ขายเฉพาะแมว"`)
- ~~ของแต่งบ้านยังเลือกเก็บ/วางไม่ได้ (ROADMAP)~~ → คลังสะสมแตะเก็บ/วาง ของเล่น ของแต่งบ้าน โคมกระดาษ (เจ้าของเลือก 2026-12-04 · v205 · `e2e.js "คลังสะสม: ของเล่น ของแต่งบ้าน"`)
- ~~บ่อแช่เท้าออนเซ็น: ต้นแบบให้แมวเดินไปนั่งข้างบ่อ ของจริงขึ้นแค่หน้าต่างข้อความ (`onsFoot`)~~ (v205 เจ้าของเลือก "เดินไปนั่ง ไม่มีหน้าต่าง" · `test-results/e2e/*-foot-bath.png` `*-foot-bask.png`)
- ~~ตู้ขายตั๋วในฉากออนเซ็นวาดไว้ข้างทางเข้าแต่แตะไม่ได้~~ (v204)
- ~~ฝุ่นบนขนขึ้นเฉพาะฉากหน้าแรกกับแมวตัวใหญ่ · แมวบนแผนที่และหน้าโปรไฟล์ยังไม่มีฝุ่น~~ (v205 · `e2e.js "ฝุ่นบนขนขึ้นบนแมวในแผนที่"` · `test-results/e2e/*-map-dust.png` `*-prof-dust.png`)
- ~~ใบเซียมซีมีคำอ่านสองที่ (คำอ่านกำกับตัวใหญ่ + บรรทัดล่าง "だいきち · โชคดีมาก")~~ (v205 บรรทัดล่างเหลือแค่ความหมายภาษาไทย · `e2e.js "คำอ่านที่เดียว"`)
- ~~หัวหมวด "ของเดิม" ในร้านออนไลน์ยังเขียน "อาหารญี่ปุ่นจะย้ายไปแมพ" แม้ย้ายครบ 3 ที่แล้ว (v202)~~ (v204)
- แผงผักผลไม้ตลาดเช้ายังซื้อไม่ได้ รอฟีเจอร์ทำอาหาร

## ทำแล้ว session 2026-11-30 (`great-galileo`) · merged ใน PR #42 #43
| งาน | ผล |
|---|---|
| ต้นแบบของเล่นรอบ 1 (แบบ ก ชิดผนัง · ข ฉากหน้า · ค มุมเล่นรวม) | เจ้าของเลือก ก + "เอาอุโมงค์ออก" · https://claude.ai/artifact/VcWxE7y5qcmitUwbaQgM8N |
| ต้นแบบรอบ 2 (จังหวะตามฟิสิกส์ หลังเจ้าของบอกว่ากระโจนลอยค้างนาน) | "ใช้ได้แล้ว" · ลบอุโมงค์ออกจากร้าน · ขอท่าใหม่กระโดดขึ้นที่สูง |
| **v195** ของเล่นในห้อง (FEATURE_MAP ข้อ 4, 15 · `docs/PET_PIXEL.md` คำตัดสิน 2026-11-30) | คอนโดแมวไม้ ไม้ตกแมว ลูกบอลกระดิ่ง · แมวเล่นเอง · ลอยตัวตาม `airT()` · ท่า `leapUpR/L` · แตะแมวบนคอนโดได้ (`cat.ey`) · ของเล่นเข้าถุงโชคดี (เจ้าของตอบ "ได้" · ถุง 12 ชิ้น) · อนิเมชันจากแอปจริง https://claude.ai/artifact/6Ye4Rb8JyQvDXeJTGjrqd5 เจ้าของตอบ "ใช้ได้แล้ว" |
| PR [#42](https://github.com/Tsuketee/kotoneko/pull/42) | **merged** (main 0edbff0 CI ผ่าน) · ก่อน merge CI 1e2d516 รอบ push ✅ รอบ PR ❌ (test คัตซีนเซียมซีที่รอด้วยนาฬิกาจริง ไม่เกี่ยวกับงานนี้) → แก้ใน E1 บน branch เดิม (ยังไม่มี PR) |
| ก่อนจบ session (เจ้าของอนุมัติทั้งหมด) | E1 test คัตซีน 大吉 เดินนาฬิกาของหน้า (ภายใต้โหลด แบบเดิมล้ม 4/4 แบบใหม่ผ่าน) · B1 `tools/anim-record.js` + test ใน `tests/hooks.js` · A1–A3 corrections-log · C1–C5 SKILL (CI ด้วย `gh api` แยกรอบ push/PR · อนิเมชันต้องบันทึกจากแอปจริง · จังหวะตามฟิสิกส์ · วิธีประกอบฉากในต้นแบบ) · D1 ลบบรรทัด "ห้ามบอกว่าเสร็จ…ยังไม่ได้ทดสอบ" ออกจาก CLAUDE.md |

- **ยังไม่ได้ทดสอบ**: iPad Safari จริง (ท่ากระโดด แตะแมวบนคอนโดด้วยนิ้ว/Apple Pencil) · ช่วงแมวอยู่บนคอนโดแล้วมีเหตุการณ์จากการเรียน (แมวเล่นท่าบนคอนโดเลย ยังไม่มี test เฉพาะ) · ชุดมิโกะยังไม่ได้เทียบแหล่งข้อมูลหลัก (ค้างจาก v194)
- branch ต้นแบบ `claude/great-galileo-1a8pro-toys-a/b/c` อยู่แค่ในเครื่องเดิม ไม่ได้ push (ภาพอยู่ในหน้าเทียบ)
- **เรื่องค้างให้เจ้าของตัดสิน**: ~~ของเล่นขายให้สัตว์เลี้ยงทุกชนิด จะขายเฉพาะแมวไหม~~ (ขายเฉพาะแมว 2026-12-04) · ใบเซียมซีใช้ 吉 凶 (ไม่อยู่ใน N5) ใส่คำอ่านหรือคงไว้ · ตั้ง branch protection

## ทำแล้ว session 2026-11-29 (`wizardly-cannon`)
| เวอร์ชัน | งาน | PR |
|---|---|---|
| v192 | คัตซีนเซียมซีแบบ ค พิกเซล (`js/shrcut.js`) | [#40](https://github.com/Tsuketee/kotoneko/pull/40) merged |
| v193 | โหมดทดสอบของผู้ดูแล (ตามให้ทัน main 2 รอบ) | [#36](https://github.com/Tsuketee/kotoneko/pull/36) merged |
| v194 | คัตซีนยกระดับ: ค้นรายละเอียดศาลเจ้า (รายงานอยู่ที่ `/home/user/reports/` ในเครื่องเดิม · ข้อสรุปอยู่ใน `docs/PET_PIXEL.md`) · ลานศาลเจ้าครบ 12 อย่าง · แมวกวักชุดมิโกะวาดจากแมวพิกเซลของแอป (ลายสามสี) · ยาว 7 วินาที · หน้าเล่นอนิเมชัน https://claude.ai/artifact/Bt2aiLQXP58nPYUFXjQufz | [#41](https://github.com/Tsuketee/kotoneko/pull/41) merged |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด): corrections-log A1–A4 · skill `session-wrapup` + hook จบ session (B1) · e2e ชุดมิโกะไม่ยื่นนอกทรงแมว (B2) · SKILL verify-app C1–C3 · prototype-compare C4–C5 · hook "ยังไม่ได้ทดสอบ" + pageerror (D2) · C6 ขอเปิด host ค้นคว้าในสภาพแวดล้อม | branch เดียวกับ v194 |

- ยังไม่ได้ทดสอบ: iPad Safari จริง (คัตซีน 7 วินาที · ตัวคะนะบนป้ายใช้ฟอนต์ของเครื่อง) · ปุ่มโหมดทดสอบกับบัญชีผู้ดูแลจริงบน Supabase
- เรื่องค้างให้เจ้าของตัดสิน: ใบเซียมซีใช้ 吉 凶 ซึ่งไม่อยู่ใน N5 (มีมาก่อนงานนี้) จะใส่คำอ่านกำกับหรือคงไว้

## ทำแล้ว 2026-11-24 ถึง 2026-11-29 (ก่อนหน้า)
| เวอร์ชัน | งาน | PR |
|---|---|---|
| v189 | ร้านออนไลน์แบบ ค คอมพิวเตอร์ในห้อง (FEATURE_MAP 15) · หน้าเทียบ https://claude.ai/artifact/VSacbYufXmsaBRnhJGAqLN | [#37](https://github.com/Tsuketee/kotoneko/pull/37) merged |
| v190 | ศาลเจ้า ねこまち神社 (FEATURE_MAP 5.2) · หน้าเทียบ https://claude.ai/artifact/SQgDKpFd3pN2ZT5Md66sm5 | [#38](https://github.com/Tsuketee/kotoneko/pull/38) merged |
| v191 | ปลดล็อกแผนที่นับคำ N5 แม้เปิด N4/N3 + หมวด N4/N3 ใกล้เคียง · ที่ที่ล็อกมีปุ่มเรียนตามหมวด (FEATURE_MAP 5) | [#39](https://github.com/Tsuketee/kotoneko/pull/39) merged |
| — | ก่อนจบ session (เจ้าของอนุมัติทั้งหมด 2026-11-29): corrections-log A1–A5 · ESLint `kotoneko/class-prefix` (B1) · `npm run check` เตือนเมื่อ hook ไม่ทำงาน (B2) · ตัวตรวจ FEATURE_MAP นับ `unlock.n` (B3) · SKILL verify-app C1–C3 · skill `prototype-compare` + `tools/proto-shots.js` (C4) | [#39](https://github.com/Tsuketee/kotoneko/pull/39) merged |

- branch ต้นแบบ `claude/quirky-newton-get96x-online-a/b/c` และ `-shrine-a/b/c` อยู่แค่ในเครื่องเดิม ไม่ได้ push (ภาพอยู่ในหน้าเทียบ 2 หน้าด้านบน) · ไฟล์ต้นแบบเก่าประกาศชื่อซ้ำกับของจริงแล้ว เอามาใช้ต่อไม่ได้

## (ประวัติ) งานถัดไปตอนจบ 2026-11-29
0. ~~เปิด PR ของ v194~~ (#41 merged) เมื่อเจ้าของตอบ (คัตซีนยกระดับ + งานก่อนจบ session 2026-11-29)
1. วาดของเล่น 4 ชิ้นและของแต่งบ้าน 4 ชิ้นลงฉากห้อง + ท่าแมวเล่นเอง (ตอนนี้ "เร็วๆ นี้" ในร้านออนไลน์)
2. วาดลานศาลเจ้า (ฉากแมวที่ศาลเจ้าและหน้าลานศาลเจ้า) ให้ละเอียด · ใช้รายละเอียดที่ค้นแล้วใน `docs/PET_PIXEL.md` หัวข้อคัตซีนเซียมซี
3. สถานที่ต่อไปตามลำดับเจ้าของ: สถานี (ตั๋วโตเกียว/โอซาก้า ข้าวกล่อง ตราประทับ) → ออนเซ็น → ตลาดเช้า · อาหารญี่ปุ่น 8 เมนูย้ายจากร้านออนไลน์ไปแมพเมื่อมีที่ขาย

## ประวัติก่อนหน้า (ถึง 2026-11-24)
 · งานแมวพิกเซล/แผนที่อยู่ใน `docs/PET_PIXEL.md`

## สถานะ (ตรวจ 2026-11-23 หลัง merge ทั้งหมด)
- **main = v185** (`8a0d27f`) · PR [#28](https://github.com/Tsuketee/kotoneko/pull/28) (v137–v167) · [#29](https://github.com/Tsuketee/kotoneko/pull/29) (v168–v169 + hook) · #30 #31 (แผนถอนวัชพืช v170–v185 จาก session `claude/check-pr-29-ci-x8a185`) **merge ครบแล้ว** · ไม่มี PR ค้าง
- **`npm run check` บน main ผ่านทั้ง 12 ขั้น**: type · lint 0 · schema 9/9 · data 0 จุด · determinism · featuremap · version · test-count · unit 12/12 · hooks 20/20 · e2e 67/67 · flows 9/9
- งานใหม่ให้เริ่ม branch จาก main ล่าสุด · push แบบ force ถูกระบบปฏิเสธ ถ้าต้องตามให้ทัน main ให้ใช้ `git merge origin/main`

## hook ใน session ที่เปิดหลาย repo (แก้แล้ว 2026-11-24 · B1)
- session ที่เปิดหลาย repo เริ่มที่ `/home/user` จึงไม่โหลด `kotoneko/.claude/settings.json` (พบ 2026-11-23 · hook ไม่เคยทำงานใน session แบบนี้จนถึง 2026-11-24)
- ทางแก้: setup script ของสภาพแวดล้อม cloud "Kotoneko" (เจ้าของอนุมัติ 2026-11-24) รัน `npm ci` ใน kotoneko และ `node kotoneko/tools/hooks/install-parent.js` ทุกครั้งที่สร้างเครื่องใหม่ → เขียน `/home/user/.claude/settings.json` ที่เรียก hook ชุดเดียวกันด้วย path เต็ม และตั้ง `CLAUDE_PROJECT_DIR` เป็น kotoneko (session ที่เปิดที่ kotoneko เองจะข้าม ไม่รันซ้ำ)
- **มีผลหลัง merge เข้า main** (setup script ข้ามถ้ายังไม่มี `install-parent.js` บน main) · ทดสอบแล้วในเครื่อง 2026-11-24 ด้วย `claude -p` ที่ `/home/user`: SessionStart/UserPromptSubmit เขียน `kotoneko/test-results/` และ Stop ได้ช่อง `last_assistant_message` `transcript_path` จริง · **ยังไม่ได้ทดสอบบนเครื่องใหม่จริงที่ setup script รันเอง**
- เริ่ม session ใหม่ให้ตรวจ: `node kotoneko/tools/hooks/install-parent.js --check` (จาก `/home/user`) และมี `kotoneko/test-results/session-base.json` · ถ้าไม่มี แปลว่า hook ไม่ถูกโหลด ให้รันคำสั่งติดตั้งเอง แล้วบอกเจ้าของ

## เริ่ม session ใหม่ต้องทำก่อน
1. `npm ci` (setup script ของสภาพแวดล้อมรันให้แล้วตั้งแต่ 2026-11-24 · ถ้าไม่มี `node_modules` ให้รันเอง) · Chromium ของ Playwright มีในเครื่องแล้ว
2. `git fetch origin main` ก่อนรัน check (ขั้น version/test-count เทียบกับ `origin/main` ถ้าค้างเก่าจะเทียบผิดฐาน · session นี้เคยเจอ origin/main ค้างที่ v34)
3. hook (`.claude/settings.json` · session หลาย repo ใช้ไฟล์ที่ `install-parent.js` เขียน ดูหัวข้อด้านบน): หลังแก้ไฟล์ = lint/type ของไฟล์นั้น · ข้อความเจ้าของมี "เสนอแผนก่อน/ยังไม่ต้องแก้" หรือจะแก้ `js/data/` โดยไม่มีคำอนุมัติ = ขอให้เจ้าของกดอนุญาต · คำสั่ง git ที่ทับไฟล์ในเครื่อง (checkout -- · reset --hard · restore · clean -f · stash ตอนมีไฟล์ค้าง) = ขอให้เจ้าของกดอนุญาต · ก่อนจบ turn = ต้องรัน `npm run check` กับโค้ดล่าสุด ข้อความสุดท้ายต้องมีผล test และถ้าแก้ `js/` (นอก `js/data/`) หรือ `css/` ต้องอ้างภาพใน `test-results/` หรือส่งภาพให้เจ้าของ · เรียก `/verify-app` ก่อนบอกว่าเสร็จ

## งานที่ทำ 2026-11-24 (branch `claude/approval-corrections-list-dl8hr0` · v188 · เจ้าของอนุมัติรายการ A1–A4 B1–B4 C1–C6 D1 ทั้งหมด)
| รหัส | งาน |
|---|---|
| A1–A4 | corrections-log: ขอบเขตงาน 7→9 · DoD 5→6 · แถวใหม่ test ต้องล้มก่อนเขียนโค้ด · แถวใหม่ ต้นแบบหลายแบบต้องต่างกันจริงพร้อมภาพเทียบ |
| B1 | `tools/hooks/install-parent.js` + setup script ของสภาพแวดล้อม (ดูหัวข้อ hook ด้านบน) |
| B2 | Stop: แก้ `js/` (นอก `js/data/`) หรือ `css/` แล้วต้องอ้างภาพใน `test-results/` หรือส่งภาพ (SendUserFile) |
| B3 | `PixelCat._t.setRand(seed)` · ขั้น determinism บังคับ `setRand(<seed>)` · ใส่ที่ต้น 23 ช่วงจำลองใน 6 ข้อเดิม (v188) |
| B4 | ขั้น featuremap เทียบตัวเลขเกมใน FEATURE_MAP ข้อ 3, 5.1, 15 กับ `KB` `KBI` `FOOD` `FMAX` `KBN_BAG` |
| C1 C3 C4 | SKILL verify-app: รัน e2e ทีละคำแล้วภาพรอบก่อนหาย · server ที่ถูกหยุดขึ้น exit 144 ปกติ · หลัง push ต้องดู CI ของ commit นั้น |
| C2 | `snap(p, ชื่อ, { animations: true })` ถ่ายกลางอนิเมชันในระบบหลักฐาน · ข้อถุงโชคดีใช้แทน `p.screenshot` เอง |
| C5 | approval-gate รับ Bash: คำสั่ง git ที่ทับไฟล์ในเครื่องต้องให้เจ้าของอนุญาต |
| C6 | สภาพแวดล้อมอนุญาต japan-guide.com japan.travel maff.go.jp (และ www.) · ตอบ HTTP 200 แล้ว |
| D1 | ลบประโยคแนบหลักฐานออกจาก CLAUDE.md (hook Stop ตรวจแทน) |

## งานที่ทำใน session 2026-11-22 → 23
| เวอร์ชัน | งาน |
|---|---|
| v137–v142 | (รอบก่อนหน้าใน branch `claude/affectionate-hypatia-hmsdap`) CI ตรวจ VERSION · CLAUDE.md สั้น · FEATURE_MAP · corrections-log · flows แบบผู้ใช้จริง · tsc strict · ESLint กฎแบ่งชั้น · `npm run check` · hook ตรวจไฟล์ |
| v143 | **ฝึกเขียนด้วยนิ้วได้** + กันฝ่ามือ (`PALM_MS` 1 วินาที · ปากกาแตะลงระหว่างนิ้วลากลบเส้นนิ้ว) · flows 06b |
| v144 | corrections-log 1ก–1จ |
| v145 | **Stop hook** ไม่ให้จบ turn ถ้าโค้ดเปลี่ยนหลัง check (`tools/hooks/stop-check.js` · `tests/hooks.js`) |
| v146 | README หัวข้อ "สั่งงาน Claude Code" (plan mode) |
| v147–v148 | ขั้น determinism + แก้ test แมว 3 ข้อให้ผลเท่ากันทุกวัน |
| v149 | FEATURE_MAP อ้าง e2e ด้วยคำในชื่อข้อ + ขั้น featuremap |
| v150 | SKILL verify-app 3ข–3ฉ · console error มี URL ต้นทาง |
| v151–v154 | ESLint `noInlineConfig` · ขั้น version · ลบ DoD ข้อ 1 · ขั้น test-count (`CHECK_BASE`) |
| v155–v159 | **lint 134 → 0** ตาม `docs/LINT_PLAN.md` (ก–จ) · `CLOUD_HOOKS` · ฟังก์ชันที่เก็บข้อมูล `readJSON` `writeJSON` `readStr` `writeStr` ใน `js/level.js` · เขียนในเครื่องไม่ได้แจ้งผู้ใช้ครั้งเดียว · ไม่ไปหน้า Google ถ้าเก็บ code_verifier ไม่ได้ · ฟังเสียงไม่ได้แจ้งผู้ใช้ |
| v160 | **schema ข้อมูล (zod)** `tools/data-schema.js` · `npm run validate:data` · ขั้น schema/data ใน check · เริ่มที่ 972 จุด |
| v161 | คุนแยกโอกุริงานะด้วย `.` (หน้าจอยังแสดงวงเล็บผ่าน `kunShow`) |
| v162–v163 | แหล่งที่มาค่าเริ่มต้นต่อไฟล์ `SRC_KANJI` `SRC_CONTENT` `SRC_EX` (ใส่รายรายการได้) · ห้ามชื่อตำรา Irodori/Minna/Genki |
| v164–v165 | บทสนทนา `ผู้พูด\|ประโยค\|คำแปล` + ปุ่ม "คำแปล" · **คำแปล 116 บรรทัด AI ร่าง เจ้าของอนุมัติ** (`docs/dialogue-translations-draft.md`) |
| v166 | คำตัวอย่าง 39 คำระบุ `เกินระดับ` · คำอ่านวลียอม `、。！？` · 三百 = "300 (สามร้อย)" → validate:data 0 จุด |
| v167 | บันทึกส่งต่องาน (merge ใน PR #28) |
| v168 | corrections-log ก1–ก5 (ขอบเขตงาน 7 · DoD 5 · ห้ามเดา 3 · ทำทีละข้อ 2 · แถวใหม่ห้ามแก้ข้อมูลโดยไม่ถาม) |
| v169 | ค1–ค5: `pet-grid.js` สร้างโฟลเดอร์เอง · SKILL ขั้น 2.5 `git fetch` · e2e `snap()` · SKILL ขั้น 3/4 · **ตัวตรวจ VERSION บังคับเพิ่มเฉพาะเมื่อไฟล์ที่ผู้ใช้โหลด (`FILES` ใน `sw.js`) เปลี่ยน** |
| (ไม่ต้องเพิ่ม VERSION) | ข1–ข3 hook: `prompt-start.js` (UserPromptSubmit) · `approval-gate.js` (PreToolUse ask) · `stop-check.js` บล็อกเมื่อไฟล์/ข้อมูลเปลี่ยนผิดขอบเขต หรือไม่แนบผล test · กติกาคำใน `tools/hooks/gate-rules.js` · ข2(ข) ทุกไฟล์ใน `js/data/` ต้องมีใน NOTICE.md · ง1–ง4 ลบบรรทัด CLAUDE.md ที่ตัวตรวจครอบแล้ว |

## รอเจ้าของตัดสิน
1. **hook ใน session ที่เปิดหลาย repo**: แก้แล้ว รอยืนยันบนเครื่องใหม่หลัง merge (ดูหัวข้อด้านบน) · ตั้ง branch protection ถ้ายังไม่ได้ตั้ง (Settings → Branches → require "npm run check" และ "เพิ่มเลข VERSION แล้ว")
2. ✅ ชื่อช่อง `prompt` (UserPromptSubmit) และ `last_assistant_message` `transcript_path` (Stop) ยืนยันแล้ว 2026-11-24 จากข้อมูลจริงที่ hook ได้รับ
3. **แผน "ถอนวัชพืช" 17 ข้อ: ทำครบแล้ว (2026-11-23 · v170–v185 · เจ้าของอนุมัติทั้งหมด)** ดูตารางด้านล่าง · เจ้าของตัดสิน 2026-11-23: `style.css` ไม่แยก · ไม่ใช้ Prettier
4. เรื่องเดิม: ลองบน iPad จริง (นิ้ว/Pencil/กันฝ่ามือ · โหมดส่วนตัว · เสียงอ่าน · ปุ่มคำแปล) · กติการ้านค้า/ลายขน/เครื่องประดับ (`docs/PET_PIXEL.md`)

### แผนถอนวัชพืช (สรุป)
| # | สิ่งที่ทำ | ความเสี่ยง |
|---|---|---|
| 1 | ✅ ลบโค้ดตาย `goalHtml` `undo` (v170) · ลบ npm script `test` `test:unit` `test:e2e` (README ใช้ `npm run check`) · ไม่ลบ `pvars` (`pline` ยังใช้ · เจ้าของตัดออก 2026-11-23) · เป้ารายวันเหลือตัวเดียว `M.goal` พิมพ์เองได้ 1–200 (v171 · เจ้าของเลือก) · ลบ CSS `.gl` | ต่ำ |
| 2 | ✅ ลบ comment `sw.js:2` (ขั้น version ครอบ) และ `sw.js:71` (เพิ่ม e2e "PWA:" ออฟไลน์เปิด `?paid=n4` ได้ · v172) · `pet-lines.js:11` เก็บไว้ (กฎห้ามใช้ผลงานผู้อื่นตรวจได้แค่รายชื่อต้องห้าม · เจ้าของเลือก 2026-11-23) | ต่ำ |
| 3 | ✅ e2e "โครงสร้าง:" ลำดับ `<script>` (data → level → core → ตรรกะ → main) · ทุกไฟล์ใน `js/` `js/data/` โหลดครั้งเดียว · ชื่อระดับบนสุดไม่ซ้ำข้ามไฟล์ (อ่านด้วย TypeScript parser) · `pet-lines.js:11` ของข้อ 2 เก็บไว้ตามเดิม (เจ้าของเลือก) | ต่ำ |
| 4 | ✅ e2e "iPad กันซูม": meta viewport · html `touch-action:pan-y` ไม่เลื่อน/เด้งแนวนอน · gesture* และสองนิ้วถูกกัน นิ้วเดียวเลื่อนได้ · ช่องเขียน `none` · ฉากแมว `manipulation` (comment เดิมเขียนผิดว่า none) · ลบ comment `main.js:2` `style.css:5` · v173 | ต่ำ |
| 5 | ✅ e2e "แมวพิกเซล: แตะแมวทุกแบบ" (หัว/ตัว/หาง/แตะรัวจนเดินหนี/กดค้าง/ตอนหลับ/Enter) ความสนิท Energy ภารกิจ และค่าที่บันทึกไม่เปลี่ยน · `pixelcat.js:1553` เหลือแค่ "ห้ามขู่/โก่งหลัง" (ไม่มีตัวตรวจ · ข้อ 6) · v174 | ต่ำ |
| 6 | ✅ กติกาการออกแบบที่ test ไม่ได้ 7 ข้อ → `docs/PET_PIXEL.md` หัวข้อ "กติกาการออกแบบที่ test ตรวจไม่ได้" · comment ในโค้ดเหลือตัวชี้ไปหัวข้อนั้น (รวมกฎห้ามขู่ที่เหลือจากข้อ 5) · v175 | ต่ำ |
| 7 | ✅ ขั้น version: `apple-touch-icon-vN.png` เปลี่ยนหน้าตาแต่ชื่อเดิม (เทียบไฟล์กับฐาน) → ไม่ผ่าน · e2e "ไอคอน:" มีไฟล์เดียว ชื่อตรงกันใน index.html sw.js tools/icon.html · hooks 20 ข้อ · ลบ comment `make-icons.js:2` `index.html:12` · v176 | ต่ำ |
| 8 | ✅ `esc` ตัวเดียวใน `js/core.js` (รวม `esc` ของ `cloud.js` `town.js` และ `pesc` ของ `profile.js`) · e2e "ความปลอดภัย:" ห้ามมีตัวแปลง HTML ในไฟล์อื่น + ชื่อที่มีแท็กไม่กลายเป็น HTML · v177 | ต่ำ–กลาง |
| 9 | ✅ อ่านความคืบหน้าวิธีเดียว `snapshot()` ย้ายไป `js/stats.js` ข้าง `PK` · ส่งออกไฟล์และซิงก์ใช้ตัวเดียวกัน · e2e "ส่งออก/นำเข้า:" ตรวจไฟล์ = snapshot และห้ามมีตัวอ่านซ้ำ · v178 | กลาง |
| 10 | ✅ เขียนความคืบหน้าวิธีเดียว `writeProg(d, all)` ใน `js/stats.js` (แทน `applyData` และการเขียนใน `importProg`) · `packs.js` ใช้ `writeJSON`/`writeStr` · ESLint ให้แตะ localStorage ได้แค่ `js/level.js` · e2e "ที่เก็บข้อมูล:" · v179 | กลาง |
| 11 | ✅ `tests/pet-grid.js` เปิดแอปจริงและใช้ `js/pixelcat.js` (ตาราง 2 ภาพ + จำลองฉาก 30 นาทีผ่าน + ฉากกลางวัน/กลางคืน) · ESLint เลิกอ่าน `docs/pixel-cat10.html` · ลบร่างเก่า 9 ไฟล์ใน `docs/` (เจ้าของสั่ง · ดูได้จาก git `b3e20b8`) · v180 | กลาง |
| 12 | ✅ `tests/e2e.js` เหลือแค่ตัวรัน · ข้อทดสอบ 67 ข้อแยกเป็น `tests/e2e/` data main pet places cloud packs device + `harness.js` (ชื่อข้อครบเดิม) · test-count นับชุด e2e รวมกัน · featuremap/determinism อ่านทุกไฟล์ในชุด | ต่ำ |
| 13 | ✅ `pet.js` → `onboard.js` (ตั้งค่าครั้งแรก) + `rewards.js` (ภารกิจ ความสนิท เหรียญ) · ย้ายทั้งคำสั่งด้วย parser ตรวจแล้วบรรทัดครบไม่ซ้ำ · v181 | กลาง |
| 14 | ✅ `learn.js` → `srs.js` (ทบทวนเว้นระยะ) + `quiz.js` (เลือกข้อ/ตอบ/บันทึก) + `mistakes.js` (หน้าผิดบ่อย) + `kanachart.js` (ตารางคานะ) · บรรทัดครบไม่ซ้ำ · v182 | กลาง |
| 15 | ✅ `cloud.js` → `cloud-sync.js` (ซิงก์) · auth กับ API อยู่ `cloud.js` ต่อ (ESLint ให้เรียกเน็ตได้แค่ `cloud.js`) · `packs.js` → `buy.js` (ซื้อ + ขอคืนเงิน) · บรรทัดครบไม่ซ้ำ · v183 | กลาง |
| 16 | ✅ ฉาก 7 สถานที่ (582 บรรทัด) แยกจาก `pixelcat.js` เป็น `js/scenes.js` แบบ factory `PixelScenes(kit)` · บล็อกย้ายมาตรงทุกบรรทัด · เทียบพิกเซล 336 ภาพ (7 ที่ × 4 ฤดู × 4 ช่วงเวลา × 3 เวลา · ตรึงนาฬิกา/สุ่ม/แมวออกนอกเฟรม) ตรงทุกภาพ · v184 | สูง |
| 17 | ✅ `town.js` เหลือแค่แผนที่ `TownMap` · `placeAsk()` ย้ายไป `js/place.js` · v185 · `style.css` ไม่แยก (เจ้าของยืนยัน · ใช้ร่วมกับ about/privacy/terms · ลำดับกฎ CSS ผูกกันทั้งไฟล์) | กลาง |

## ข้อควรระวังที่เจอใน session นี้
- **ข้อมูล (`js/data/`)**: ห้ามแก้เพื่อให้ validate:data ผ่าน และห้ามแต่งคำอ่าน/ความหมาย/คำแปลเอง ต้องถามเจ้าของทุกครั้ง · ร่างใส่ไฟล์แยกให้ตรวจก่อน (แบบ `docs/dialogue-translations-draft.md`)
- zod ไม่รันกฎระดับทั้งระเบียน (`superRefine`) ถ้าช่องอื่นผิดอยู่ → กฎคันจิเกินชุดจึงแยกเป็น `VocabLevel`
- Node 22 อ่าน `.ts` แบบตัด type อย่างเดียว ห้ามใช้ parameter property (`constructor(readonly x)`) · `tests/payment.mjs` จะล้ม
- ESLint ไม่มี formatter `unix` ในตัวแล้ว (grep ผลจะว่างเงียบ) ใช้ `--format json` หรือค่าเริ่มต้น
- `々` เป็น Script=Han แต่ไม่ใช่คันจิที่ต้องเรียน · ตัวตรวจข้อมูลยกเว้นไว้แล้ว
- คำเตือนใน console ที่แอปตั้งใจพิมพ์ (`console.warn` พร้อมบริบท เช่น "อ่านราคา n3 ไม่ได้ ถือว่ายังไม่เปิดขาย") ไม่ใช่ error
- hook ขอบเขตงานจับคำในข้อความล่าสุดของเจ้าของเท่านั้น คำตอบผ่านหน้าต่างถามตัวเลือก (AskUserQuestion) hook มองไม่เห็น ถ้าแก้ `js/data/` ตามคำตอบแบบนั้น จะมีหน้าต่างขออนุญาตขึ้น ให้เจ้าของกดอนุญาต
- typescript-eslint 8.73 รองรับ TypeScript ถึง 6.0 (ใช้ 6.0.3) · `pet-grid.js` ต้องสร้างโฟลเดอร์ผลลัพธ์ก่อน (`mkdir -p`)
- 404/403/409 ใน console ของ e2e ที่ URL `https://sb.test/` มาจาก Supabase จำลองที่ตั้งใจตอบแบบนั้น

## ข้อความเริ่ม session ใหม่
> อ่าน `docs/HANDOFF.md` ก่อน ตรวจว่า hook ถูกโหลด (`node kotoneko/tools/hooks/install-parent.js --check`) รัน `git fetch origin main` ดูว่า branch `claude/konbini-approval-checklist-ub6g5s` (v203 หยิบย้ายแมว) merge แล้วหรือยัง แล้วเริ่มร้านสะดวกซื้อของจริง v204 ตาม "งานถัดไป" ข้อ 4 (commit test ที่ยังล้มก่อน)
