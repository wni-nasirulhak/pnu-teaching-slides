const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const SCRIPT_PATH = path.join(ROOT, "SPEAKER_SCRIPT.md");
const SRC_DIR = path.join(ROOT, "_src");

function conversationalize(text) {
  let t = text.trim();

  const starters = [
    [/^คอร์สนี้/, "โอเค คอร์สนี้"],
    [/^ตลอดคอร์ส/, "ตลอดคอร์สนี้"],
    [/^ระบบที่เราจะทำ/, "ทีนี้ระบบที่เราจะทำ"],
    [/^เราจะ/, "เดี๋ยวเราจะ"],
    [/^สไลด์นี้/, "สไลด์นี้"],
    [/^หนึ่งในเหตุผลที่/, "เหตุผลหนึ่งที่"],
    [/^แม้ระบบจะดูใหญ่/, "ถึงระบบจะดูใหญ่"],
    [/^สำหรับปี 3/, "ถ้าเป็นปี 3"],
    [/^กติกาหลัก/, "กติกาหลัก"],
    [/^ทั้งหมดนี้/, "ทั้งหมดนี้"],
    [/^บทนี้/, "โอเค บทนี้"],
    [/^ลองนึกภาพ/, "ลองนึกภาพตามนะ"],
    [/^ทางแก้ของเรา/, "ทางแก้ของเรา"],
    [/^ระบบนี้มี/, "ในระบบนี้มี"],
    [/^เราตั้งต้น/, "เราเริ่มต้น"],
    [/^นอกจากมี/, "ทีนี้นอกจากมี"],
    [/^advisor กับ student/, "จริงๆ แล้ว advisor กับ student"],
    [/^มุก/, "มุกในสไลด์นี้"],
    [/^สรุป/, "สรุปง่ายๆ"],
    [/^ฝั่งโค้ดของเรา/, "ฝั่งโค้ดของเราเอง"],
    [/^Node ทำหน้าที่/, "เอาง่ายๆ Node ทำหน้าที่"],
    [/^ลำดับติดตั้ง/, "เรื่องลำดับติดตั้ง"],
    [/^หลังติดตั้ง/, "หลังติดตั้งแล้ว"],
    [/^ก่อนลงรายละเอียดโค้ด/, "ก่อนจะลงรายละเอียดโค้ด"],
    [/^ระบบของเราแบ่งเป็น/, "ระบบของเราแยกเป็น"],
    [/^การแยกชั้นแบบนี้/, "การแยกชั้นแบบนี้มันช่วย"],
    [/^เส้นแบ่งหน้าที่/, "เส้นแบ่งหน้าที่ตรงนี้"],
    [/^ดูโครงโฟลเดอร์จริง/, "ถ้าดูโครงโฟลเดอร์จริง"],
    [/^การคุยระหว่าง frontend กับ backend/, "เวลาฝั่ง frontend คุยกับ backend"],
    [/^เวลานักศึกษากด/, "ทีนี้เวลานักศึกษากด"],
    [/^เวลาอ่าน schema จริง/, "เวลาเปิด schema จริง"],
    [/^หลังออกแบบ schema แล้ว/, "หลังจากออกแบบ schema แล้ว"],
    [/^ก่อนอื่น/, "ก่อนอื่นเลย"],
    [/^ถ้าฐานข้อมูลหลุด/, "ลองคิดภาพว่าถ้าฐานข้อมูลหลุด"],
    [/^ในโค้ดจริง/, "ถ้าดูในโค้ดจริง"],
    [/^ให้คิดว่า/, "ลองนึกว่า"],
    [/^flow มีสี่ขั้นง่ายๆ/, "flow นี้มีอยู่สี่ขั้นง่ายๆ"],
    [/^middleware auth/, "ตัว middleware auth"],
    [/^พอรู้แล้วว่าเป็นใคร/, "พอเรารู้แล้วว่าเป็นใคร"],
    [/^นี่คือบทที่เป็นหัวใจ/, "บทนี้ถือว่าเป็นหัวใจ"],
    [/^ใน backend/, "ในฝั่ง backend"],
    [/^route แต่ละตัว/, "route แต่ละตัวจริงๆ"],
    [/^controller มีสองด่านสำคัญ/, "ใน controller เรามีสองด่านสำคัญ"],
    [/^กรณี APPROVED/, "ทีนี้กรณี APPROVED"],
    [/^มาถึงฝั่งหน้าจอแล้ว/, "โอเค มาถึงฝั่งหน้าจอแล้ว"],
    [/^หัวใจแรก/, "หัวใจแรกเลย"],
    [/^React คิดแบบ/, "React มองแบบ"],
    [/^แอปเราไม่ได้มีหน้าเดียว/, "แอปเราไม่ได้มีหน้าเดียวอยู่แล้ว"],
    [/^ข้อมูลบางอย่าง/, "ข้อมูลบางอย่างในแอป"],
    [/^ProtectedRoute/, "ตัว ProtectedRoute"],
    [/^ใน `App\.jsx`/, "ใน `App.jsx` นี่"],
    [/^บทนี้สำคัญมาก/, "บทนี้สำคัญมากจริงๆ"],
    [/^ก่อนกด Enter/, "ก่อนกด Enter ทุกครั้ง"],
    [/^ตอนออกแบบ feature ใหม่/, "เวลาจะออกแบบ feature ใหม่"],
    [/^ตอนให้ช่วยเขียนจริง/, "พอจะให้มันช่วยเขียนจริง"],
    [/^เวลา debug/, "เวลา debug จริงๆ"],
    [/^สรุปทั้งบทคือ/, "สรุปทั้งบทแบบง่ายๆ คือ"],
    [/^ประโยคสำคัญ/, "ประโยคสำคัญของบทนี้"],
    [/^สุดท้ายคะแนน/, "สุดท้ายตอนให้คะแนน"],
    [/^วิธีใช้ AI/, "วิธีใช้ AI ที่คุ้มจริงๆ"],
    [/^หลังจากรู้/, "หลังจากรู้ทั้งเทคนิคทั้งกติกาแล้ว"],
    [/^คำสั่งหลัก/, "คำสั่งหลักที่อยากให้ทำเป็น"],
    [/^งานที่จะผ่าน/, "งานที่จะผ่านจริงๆ"],
    [/^บทสุดท้าย/, "โอเค บทสุดท้าย"],
    [/^เป้าหมายของแล็บ/, "เป้าหมายของแล็บจริงๆ"],
    [/^Claude เด่น/, "ถ้าพูดแบบเร็วๆ Claude เด่น"],
    [/^โจทย์ตั้งต้น/, "โจทย์ตั้งต้นของแล็บ"],
    [/^เราจะทำสามรอบ/, "เดี๋ยวเราจะทำสามรอบ"],
    [/^เกณฑ์เทียบ/, "เกณฑ์ที่เราใช้เทียบ"],
    [/^สิ่งที่ต้องส่ง/, "สิ่งที่ต้องส่งท้ายแล็บ"],
    [/^เป้าหมายสุดท้าย/, "เป้าหมายสุดท้ายของคอร์สนี้"],
  ];

  for (const [pattern, replacement] of starters) {
    t = t.replace(pattern, replacement);
  }

  const replacements = [
    ["เพราะฉะนั้น", "เพราะงั้น"],
    ["ดังนั้น", "เพราะงั้น"],
    ["จึง", "เลย"],
    ["หมายความว่า", "แปลว่า"],
    ["ตัวอย่างเช่น", "อย่างเช่น"],
    ["สิ่งสำคัญคือ", "จุดสำคัญคือ"],
    ["สิ่งสำคัญมากคือ", "จุดสำคัญมากคือ"],
    ["ไม่จำเป็นต้อง", "ไม่ต้อง"],
    ["ทำให้", "มันทำให้"],
    ["จากนั้น", "แล้วจากนั้น"],
    ["ตรงนี้คือ", "ตรงนี้ก็คือ"],
    ["อยากให้", "อยากให้ลอง"],
    ["ผู้ใช้", "user"],
    ["แบบนี้", "แบบนี้แหละ"],
    ["ไม่ใช่แค่", "ไม่ได้มีแค่"],
    ["เวลาอ่าน", "เวลาเปิดดู"],
    ["หน้าตาเดียวกัน", "มุมมองเดียวกัน"],
    ["ใช้งานจริง", "เอาไปใช้งานจริง"],
  ];

  for (const [from, to] of replacements) {
    t = t.replaceAll(from, to);
  }

  t = t
    .replace(/แบบนี้แหละแหละ/g, "แบบนี้แหละ")
    .replace(/เดี๋ยวเดี๋ยว/g, "เดี๋ยว")
    .replace(/อยากให้ลองลอง/g, "อยากให้ลอง")
    .replace(/\s+/g, " ")
    .trim();

  return t;
}

function unwrapWrappedQuotes(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function syncNotesFromMarkdown() {
  const md = fs.readFileSync(SCRIPT_PATH, "utf8");
  const sections = md
    .split(/^##\s+/m)
    .slice(1)
    .map((chunk) => {
      const lines = chunk.split(/\r?\n/);
      lines.shift();
      const body = lines.join("\n");
      return body
        .split(/^###\s+Slide\s+/m)
        .slice(1)
        .map((slideChunk) => {
          const slideLines = slideChunk.split(/\r?\n/);
          slideLines.shift();
          const scriptLine = (slideLines[0] || "").trim();
          const cueLine = (slideLines[1] || "").trim();
          const script = scriptLine.includes(":")
            ? unwrapWrappedQuotes(scriptLine.slice(scriptLine.indexOf(":") + 1))
            : scriptLine;
          const cue = cueLine.includes(":")
            ? unwrapWrappedQuotes(cueLine.slice(cueLine.indexOf(":") + 1))
            : cueLine;
          return `Script: ${script}\nCue: ${cue}`;
        });
    });

  const files = fs.readdirSync(SRC_DIR).filter((file) => file.endsWith(".html")).sort();
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const full = path.join(SRC_DIR, file);
    const raw = fs.readFileSync(full, "utf8");
    const match = raw.match(/<script type="application\/hyperframes-slideshow\+json">([\s\S]*?)<\/script>/);
    if (!match) throw new Error(`missing slideshow island in ${file}`);
    const island = JSON.parse(match[1]);
    if (island.slides.length !== sections[i].length) {
      throw new Error(`${file}: slide count mismatch ${island.slides.length} vs ${sections[i].length}`);
    }
    island.slides.forEach((slide, idx) => {
      slide.notes = sections[i][idx];
    });
    const formatted = JSON.stringify(island, null, 8);
    const replacement =
      `<script type="application/hyperframes-slideshow+json">\n      ${formatted.replace(/\n/g, "\n      ")}\n    </script>`;
    const updated = raw.replace(
      /<script type="application\/hyperframes-slideshow\+json">([\s\S]*?)<\/script>/,
      replacement,
    );
    fs.writeFileSync(full, updated, "utf8");
  }
}

function updateSpeakerScript() {
  const raw = fs.readFileSync(SCRIPT_PATH, "utf8");
  const updated = raw.replace(/สคริปต์: "([^"]*)"/g, (_match, text) => {
    return `สคริปต์: "${conversationalize(text)}"`;
  });
  fs.writeFileSync(SCRIPT_PATH, updated, "utf8");
}

function cleanupSpeakerScript() {
  const raw = fs.readFileSync(SCRIPT_PATH, "utf8");
  const updated = raw
    .replaceAll("มุกในสไลด์นี้นี้", "มุกในสไลด์นี้")
    .replaceAll("แบบนี้แหละมันทำให้", "แบบนี้ทำให้")
    .replaceAll("แบบนี้แหละมันช่วยมันทำให้", "แบบนี้ช่วยให้")
    .replaceAll("ข้อจำกัดแบบนี้แหละมันทำให้", "ข้อจำกัดแบบนี้ช่วยให้")
    .replaceAll("การแยกชั้นแบบนี้แหละมันช่วยมันทำให้", "การแยกชั้นแบบนี้ช่วยให้")
    .replaceAll("สรุปง่ายๆบทนี้", "สรุปง่ายๆ บทนี้")
    .replaceAll("ไม่ได้มีแค่ output", "ไม่ใช่แค่ output")
    .replaceAll("เพราะแบบนั้น", "ถ้าเป็นแบบนั้น")
    .replaceAll("เหตุผลหนึ่งที่เราทำโปรเจคนี้ได้สอนง่าย", "เหตุผลหนึ่งที่โปรเจคนี้สอนง่าย")
    .replaceAll("ข้อมูลบางอย่างในแอปทั้งแอป", "ข้อมูลบางอย่างที่ทั้งแอป")
    .replaceAll("สไลด์นี้เอาไว้", "สไลด์นี้เอาไว้")
    .replaceAll("มุกในสไลด์นี้ QA", "มุก QA")
    .replaceAll("มุกในสไลด์นี้ '", "มุก '");
  fs.writeFileSync(SCRIPT_PATH, updated, "utf8");
}

if (process.argv.includes("--cleanup")) {
  cleanupSpeakerScript();
  syncNotesFromMarkdown();
  console.log("Speaker script cleanup applied.");
} else {
  updateSpeakerScript();
  cleanupSpeakerScript();
  syncNotesFromMarkdown();
  console.log("Speaker script and slide notes updated.");
}
