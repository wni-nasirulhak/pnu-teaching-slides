# PNU Teaching Slides — Student Project Tracker

สไลด์การสอน (HyperFrames slideshow) สำหรับคอร์ส "สร้าง Student Project Tracker ด้วย AI" — CS/IT ปี 3–4

แต่ละบท = โฟลเดอร์ย่อย 1 โฟลเดอร์ แยกออกจาก repo โปรเจคจริง (`pnu-project-tracker`) เพื่อไม่ให้ปนกัน

---

## โครงสร้าง

```
pnu-teaching-slides/
├── 00-overview/        ภาพรวมคอร์ส + roadmap 12 บท
├── 01-the-project/     รู้จัก Tracker · stage pipeline · roles
├── 02-tooling-setup/   ติดตั้ง Node/Git/VS Code + AI tools
├── 03-architecture/    client-server · frontend/backend · REST
├── 04-data-model/      Prisma schema · relations · project_stages
├── 05-auth-security/   JWT · bcrypt · role-based access
├── 06-backend-api/     Express routes/controllers · stage state machine
├── 07-frontend-react/  components · router · context · เรียก API
├── 08-ai-prompting/    Prompt cheatsheet แยกตามขั้นงาน
├── 09-ai-ethics/       Rubric จริยธรรม · Review & Justify
├── 10-workflow/        ปี3 vs ปี4 · feature branch · การส่งงาน
└── 11-lab-workshop/    Lab เทียบ Claude / Windsurf / Antigravity
```

แต่ละบทมี:
- `index.html` — HyperFrames composition (สไลด์ + animation + island) — ไฟล์หลัก
- `present.html` — ตัว wrapper เปิดนำเสนอแบบคลิกทีละสไลด์ (โหลด player จาก CDN)
- `package.json`, `hyperframes.json`, `meta.json` — config ของ HyperFrames
- `snapshots/` — ภาพ PNG ตัวอย่างแต่ละสไลด์ (เกิดจากคำสั่ง snapshot)

---

## วิธีเปิดดู/นำเสนอ

ต้องมี Node.js 18+ · ครั้งแรก HyperFrames จะโหลด Chrome ให้เอง (สำหรับ snapshot/render)

### 1) เปิดเมนูรวม แล้วเลือกบท (แนะนำ)
รัน static server ที่โฟลเดอร์รวมนี้ (เปิดไฟล์ตรงๆ ไม่ได้ เพราะ iframe ต้อง same-origin):
```powershell
npx --yes serve -l 4173 .
```
เปิดเบราว์เซอร์ → **http://localhost:4173/** → เห็นเมนู 12 บท คลิกบทไหนก็เริ่มได้เลย
- ในแต่ละบทมีแถบบน: **☰ ทุกบท** (กลับเมนู) · **‹ ก่อนหน้า / ถัดไป ›** (สลับบท)
- **→ / Space** = สไลด์ถัดไป · **←** = ย้อนกลับ · **P** = Presenter mode (จอผู้บรรยาย + speaker notes + จับเวลา)
- 1 สไลด์ = 1 คลิก (เนื้อหา fade ขึ้นพร้อมกันตอนเข้า) · ปุ่ม fullscreen อยู่แถบล่างขวา

### 2) Studio (แก้ไข + พรีวิวไทม์ไลน์)
```powershell
cd 00-overview
npm run dev
```

### 3) Render เป็นวิดีโอ MP4 (เอาไปเปิดในคลาส ไม่ต้องต่อเน็ต)
```powershell
cd 00-overview
npm run render
```

### ตรวจ + ดูภาพตัวอย่างแต่ละสไลด์
```powershell
cd 00-overview
npm run check       # lint + validate
npm run snapshot    # บันทึก PNG ลง snapshots/
```

---

## ธีม (ใช้ร่วมทุกบท)

- พื้นหลัง navy เข้ม + gradient · ตัวอักษร IBM/Leelawadee (Thai) ขนาดใหญ่อ่านง่ายจากหลังห้อง
- สี accent ผูกกับสถานะ stage ของระบบจริง:
  - `NOT_STARTED` เทา · `IN_PROGRESS` ฟ้า · `SUBMITTED` เหลือง · `APPROVED` เขียว · `NEEDS_REVISION` แดง
- หลักการ: 1 สไลด์ = 1 ใจความ · headline เป็นประโยคที่เข้าใจได้ทันที · โค้ดเป็น snippet สั้น

> สไลด์ออกแบบด้วย [HyperFrames](https://github.com/heygen-com/hyperframes) — เขียนด้วย HTML/CSS + GSAP, นำเสนอในเบราว์เซอร์หรือ render เป็นวิดีโอได้
