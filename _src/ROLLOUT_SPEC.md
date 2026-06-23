# Rollout spec — redesign a teaching-slide chapter (HyperFrames)

You author ONE lean source file: `d:\Winona\Programmer\pnu-teaching-slides\_src\<chapter>.html`.
Do NOT write index.html or present.html — `build.mjs` generates both from your source.
Do NOT touch any other chapter or any assets/ file.

## Read first (REQUIRED, in order)
1. `_src\04-data-model.html` — the GOLD reference. Copy its exact shape: `<!doctype html>`, `<html lang="th" style="--accent:…; --accent-2:…; --accent-soft:…">`, head (meta, viewport `width=1920,height=1080`, `<title>NN · ชื่อ — Student Project Tracker</title>`, gsap script, the build comment), `<body>` → `#root` wrapper → `.scene` divs → slideshow island `<script type="application/hyperframes-slideshow+json">`. NOTHING else (no inlined CSS/JS — build adds it).
2. `assets\deck.css` — the ONLY classes you may use (read it for the full list).
3. `<chapter>\index.html` — the CURRENT chapter. PRESERVE its teaching content, scene order, and speaker notes. You are re-skinning with the kit, not rewriting the lesson.

## Components (all from deck.css)
- `.kicker` = small pill label; start it with an icon `<svg class="ic ic-24"><use href="#ic-NAME"/></svg>`.
- `.headline` / `.headline.sm`; wrap 1-2 key words in `<span class="hl">…</span>` (gradient).
- `.sub` (use `<b>` for emphasis).
- `.bullets` > `li`, each `li` STARTS with `<svg class="ic"><use href="#ic-NAME"/></svg>` then text.
- `.chips` > `.chip.s0|s1|s2|s3|s4` (state colours: s0 slate, s1 cyan, s2 amber, s3 green, s4 red), each chip may start with an icon.
- `.grid2`/`.grid3` > `.iconcard` (optional `.indigo/.cyan/.amber/.green`), inside: `.ichead`(>icon) + `.tag` + `<h3>` + `<p>`.
- `.flow` > `.node`(+optional `.s1..s4`, may contain `<small>`) and `.arrow`(>`<svg class="ic ic-32"><use href="#ic-arrow"/></svg>`).
- `.codewin` (IDE block): `.titlebar`( `.tl`>3×`<i>` + `.fname` + `.lang` ) then `<pre>` with each line wrapped `<span class="row">…</span>` (one physical line, NO newlines between rows). Syntax spans inside rows: `.k` keyword, `.s` string, `.c` comment, `.f` function/decorator, `.n` number, `.op` operator, `.ty` type/Class. Mark the key teaching line with `<span class="row focus">`. Keep ≤12 rows so it fits 1080px height. NEVER inline a real codewin taller than ~12 rows.
- Callouts: `.try` (icon `#ic-bulb`, green — "ลองเอง/ลองคิด"), `.trap` (icon `#ic-alert`, red — common mistake), `.promptcard` (icon `#ic-chat`, accent — a real AI prompt to try). Each = icon + `<div><div class="lbl">LABEL</div><div class="body">…</div></div>`.
- `.footer` = `<span class="dot"></span>` + short text; `.quip` = a witty one-liner (joke); `.pageno` = "NN".

## Meme slide (full-bleed)
A `.scene.memeslide` between sections:
```
<div id="memeX" class="scene clip memeslide" data-composition-id="memeX" data-start="…" data-duration="7" data-label="มีม: …">
  <div class="memetag">// สั้นๆ</div>
  <img class="memeimg" alt="คำอธิบายรูป" data-meme="EXACT FILENAME.jpg" />
  <div class="memecap">คำโยงเข้าบทเรียนสั้นๆ <span class="tag">tag</span></div>
  <div class="pageno">NN</div>
</div>
```
The image already has Thai text baked in — keep memetag/memecap SHORT. Use the EXACT filename (Thai, with .jpg). NO src attribute.

## Icons available (`#ic-NAME`)
target layers rocket bot sparkles shield check x clock circle loader upload revise alert bulb code terminal chat database lock server layout branch book cap arrow flag users wrench coffee

## HARD RULES (break these → build/lint fails)
- File path: `_src\<chapter>.html` only.
- Every `.scene`: `data-composition-id` (unique), `data-start`, `data-duration`, `data-label`. data-start sequential & non-overlapping (each start = prev start + prev duration). Durations 7-9s. `#root` `data-duration` = last scene (start+duration).
- The island lists EVERY scene by `sceneId` IN ORDER, each with a Thai `notes`. Meme scenes included.
- ~9-11 scenes incl. 1-2 memes. One idea per slide. Thai content, English technical terms. Headlines short.
- Keep the build comment in head EXACTLY as in 04 (no `</head>`/`</body>`/`<html` literals in any comment).
- pageno on every scene.
- After writing, RE-READ your file once: verify sequential timings, island matches scenes 1:1, exact meme filenames, no inlined kit, valid HTML.

## Real code (pull verbatim, trim to ≤12 rows, from d:\Winona\Programmer\pnu-project-tracker)
- 02: terminal commands (node -v / git / npm create vite). lang "bash", fname a shell.
- 03: real folder tree of `backend/src` + `frontend/src` (use a codewin, lang "txt", fname "project/").
- 05: `backend/src/lib/jwt.js` (signToken/verifyToken), `backend/src/middleware/auth.js` (authRequired Bearer extract), `backend/src/controllers/auth.controller.js` (bcrypt.hash(password,10)).
- 06: `backend/src/constants.js` (STAGE_TRANSITIONS + canTransition), `backend/src/controllers/projectStages.controller.js` (roleMayTransition + the 2-gate check that throws 409 then 403), `backend/src/lib/http.js` (asyncHandler).
- 07: `frontend/src/api/client.js` (api() fetch+JWT), `frontend/src/context/AuthContext.jsx` (login), `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/App.jsx` (role-based <Routes>).
- 01/08/09/10/11: concept-led; codewin optional. 08 = use `.promptcard` heavily (real prompts). 09 = `.try`/`.trap` heavily. 11 = `.grid3` comparing Claude/Windsurf/Antigravity.

## Per-chapter assignment
| chapter | accent / accent-2 / accent-soft | memes (data-meme, exact filenames) |
|---|---|---|
| 01-the-project | #22d3ee / #38bdf8 / rgba(34,211,238,0.16) | จ้างทำเว็ปขายของ แต่ขายไม่ได้.jpg · เกมส์อยู่ไหนน.jpg |
| 02-tooling-setup | #10b981 / #34d399 / rgba(16,185,129,0.16) | stack overflow.jpg · หัดใช้ AI.jpg |
| 03-architecture | #8b5cf6 / #a78bfa / rgba(139,92,246,0.16) | refactor code.jpg · คุณมีอะไรที่ผมไม่มีบ้าง.jpg |
| 05-auth-security | #f43f5e / #fb7185 / rgba(244,63,94,0.16) | local pass but faild on prod.jpg · แก้ error แต่ลืมเซฟไฟล์.jpg |
| 06-backend-api | #6366f1 / #818cf8 / rgba(99,102,241,0.16) | tester ส่งยิ้ม.jpg · ทำไหมบัคนี้ถึงรอดสายตา tester ไปได้.jpg |
| 07-frontend-react | #0ea5e9 / #38bdf8 / rgba(14,165,233,0.16) | ฟีเจอร์นี้ใช้งานไมได้ครับ.jpg · ลองกดปุ่ม 100 ครั้งติด.jpg |
| 08-ai-prompting | #d946ef / #e879f9 / rgba(217,70,239,0.16) | ai ฟรีคำตอบมั่ว.jpg · ai เขียนโค้ด.jpg |
| 09-ai-ethics | #10b981 / #6ee7b7 / rgba(16,185,129,0.16) | แก้โค้ดมั่ว แต่ตรง req.jpg · อยากได้โค้ดไม่มีบัค แต่ไม่อยาก test.jpg |
| 10-workflow | #f97316 / #fb923c / rgba(249,115,22,0.16) | deploy วันนี้น่ะ.jpg · โปรเจคไม่มี deadline.jpg |
| 11-lab-workshop | #a855f7 / #c084fc / rgba(168,85,247,0.16) | เปลี่ยนตัว ai.jpg · สิ่งที่ claude ทำได้.jpg · แก้เองเร็วกว่า.jpg · ai ล้.jpg |

Meme files live in `d:\Winona\Programmer\pnu-teaching-slides\meme\`. Verify each filename exists there before using it.
