/* ============================================================================
   build.mjs — assemble each chapter's index.html + present.html from one lean
   source file at _src/<chapter>.html.

   index.html : inlines the shared kit (assets/deck.css, deck.js, controller.js)
                and embeds meme images (data-meme="NAME.jpg") as base64 data-URIs.
   present.html: generated from a template using the chapter's accent, title,
                slideshow island, scene count, and prev/next neighbours.

   Why inline? The HyperFrames interactive slideshow player resolves a
   composition's relative sub-resource URLs against the SITE ROOT, so external
   <link>/<script src>/<img src> 404 in present mode. Inlining is the only
   reliable path that works in present + snapshot + MP4 render, all offline.

   Usage:
     node build.mjs                       # build every chapter with a source
     node build.mjs 06-backend-api ...     # build specific chapters
   ============================================================================ */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(ROOT, 'assets/deck.css'), 'utf8');
const deckjs = readFileSync(join(ROOT, 'assets/deck.js'), 'utf8');
const controller = readFileSync(join(ROOT, 'assets/controller.js'), 'utf8');
const MEME_DIR = join(ROOT, 'meme');

const ALL = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^\d\d-/.test(d.name))
  .map((d) => d.name)
  .sort();

function mimeOf(name) {
  const ext = name.split('.').pop().toLowerCase();
  return ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
}
function dataUri(name) {
  const p = join(MEME_DIR, name);
  if (!existsSync(p)) throw new Error('meme not found: ' + name);
  return 'data:' + mimeOf(name) + ';base64,' + readFileSync(p).toString('base64');
}

// data-img="<path relative to repo root>" — embed any image (jpg/png/webp) as data-URI
function dataImg(rel) {
  const p = join(ROOT, rel);
  if (!existsSync(p)) throw new Error('image not found: ' + rel);
  const ext = rel.split('.').pop().toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  return 'data:' + mime + ';base64,' + readFileSync(p).toString('base64');
}

function extract(src, re, fallback = '') {
  const m = src.match(re);
  return m ? m[1].trim() : fallback;
}

function presentHtml(chapter, src) {
  const style = extract(src, /<html[^>]*style="([^"]*)"/i);
  const accent = (style.match(/--accent:\s*([^;]+)/) || [, '#6366f1'])[1].trim();
  const accent2 = (style.match(/--accent-2:\s*([^;]+)/) || [, '#22d3ee'])[1].trim();
  const fullTitle = extract(src, /<title>([\s\S]*?)<\/title>/i, chapter);
  const hubTitle = fullTitle.split('—')[0].trim();
  const island = extract(src, /<script type="application\/hyperframes-slideshow\+json">([\s\S]*?)<\/script>/i, '{ "slides": [] }');
  let n = 1;
  try { n = JSON.parse(island).slides.length; } catch { n = (island.match(/"sceneId"/g) || []).length || 1; }

  const i = ALL.indexOf(chapter);
  const prev = i > 0 ? ALL[i - 1] : null;
  const next = i >= 0 && i < ALL.length - 1 ? ALL[i + 1] : null;
  const prevLink = prev ? `<a href="../${prev}/present">‹ ก่อนหน้า</a>` : `<span class="muted">‹ ก่อนหน้า</span>`;
  const nextLink = next ? `<a href="../${next}/present">ถัดไป ›</a>` : `<span class="muted">ถัดไป ›</span>`;

  return `<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${hubTitle} — นำเสนอ</title>
    <script src="https://cdn.jsdelivr.net/npm/@hyperframes/player@0.6.121/dist/hyperframes-player.global.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@hyperframes/player@0.6.121/dist/slideshow/hyperframes-slideshow.global.js"></script>
    <style>
      :root { --accent: ${accent}; --accent-2: ${accent2}; }
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 100%; height: 100%; overflow: hidden; background: #0b1020; font-family: "Leelawadee UI","Tahoma",system-ui,sans-serif; }
      .hubbar { position: fixed; top: 0; left: 0; right: 0; height: 50px; display: flex; align-items: center; gap: 14px; padding: 0 18px; background: #0e1326; border-bottom: 1px solid rgba(148,163,184,.18); z-index: 10; }
      .hubbar::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); }
      .hubbar a { color: #cbd5e1; text-decoration: none; font-size: 14px; font-weight: 600; padding: 7px 13px; border-radius: 9px; border: 1px solid rgba(148,163,184,.22); transition: background .15s, color .15s, border-color .15s; }
      .hubbar a:hover { background: rgba(99,102,241,.16); color: #fff; border-color: var(--accent); }
      .hubbar .title { color: #fff; font-weight: 800; font-size: 15px; display: flex; align-items: center; gap: 9px; }
      .hubbar .title .d { width: 9px; height: 9px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px var(--accent); }
      .hubbar .spacer { flex: 1; }
      .hubbar .muted { color: #475569; font-size: 14px; padding: 7px 13px; }
      .prog { display: flex; align-items: center; gap: 10px; min-width: 210px; }
      .prog .track { position: relative; flex: 1; height: 6px; border-radius: 999px; background: rgba(148,163,184,.18); overflow: hidden; }
      .prog .bar { position: absolute; left: 0; top: 0; bottom: 0; width: 9%; border-radius: 999px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width .3s ease; }
      .prog .count { font-size: 13px; font-weight: 700; color: #94a3b8; font-variant-numeric: tabular-nums; min-width: 44px; text-align: right; }
      .stage { position: absolute; top: 50px; left: 0; right: 0; bottom: 0; }
      hyperframes-slideshow { display: block; position: relative; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div class="hubbar">
      <a href="../">☰ ทุกบท</a>
      <span class="title"><span class="d"></span>${hubTitle}</span>
      <div class="prog">
        <div class="track"><div class="bar" id="pbar"></div></div>
        <div class="count" id="pcount">1 / ${n}</div>
      </div>
      <span class="spacer"></span>
      ${prevLink}
      ${nextLink}
    </div>
    <div class="stage">
      <hyperframes-slideshow tabindex="0">
        <hyperframes-player interactive style="position: absolute; inset: 0" src="index.html"></hyperframes-player>
        <script type="application/hyperframes-slideshow+json">
${island}
        </script>
      </hyperframes-slideshow>
    </div>
    <script>
      function focusDeck(){ var s=document.querySelector('hyperframes-slideshow'); if(s) s.focus(); }
      setTimeout(focusDeck, 700);
      document.querySelector('.stage').addEventListener('click', focusDeck);
      (function(){
        var N = ${n}, i = 0;
        var bar = document.getElementById('pbar'), cnt = document.getElementById('pcount');
        function render(){ bar.style.width = ((i+1)/N*100) + '%'; cnt.textContent = (i+1) + ' / ' + N; }
        var NEXT = { 'ArrowRight':1, ' ':1, 'Spacebar':1, 'PageDown':1 };
        var PREV = { 'ArrowLeft':1, 'Backspace':1, 'PageUp':1 };
        window.addEventListener('keydown', function(e){
          if (NEXT[e.key]) { i = Math.min(N-1, i+1); render(); }
          else if (PREV[e.key]) { i = Math.max(0, i-1); render(); }
          else if (e.key === 'Home') { i = 0; render(); }
          else if (e.key === 'End') { i = N-1; render(); }
        }, true);
        render();
      })();
    </script>
  </body>
</html>
`;
}

function build(chapter) {
  const srcPath = join(ROOT, '_src', chapter + '.html');
  if (!existsSync(srcPath)) return false;
  const src = readFileSync(srcPath, 'utf8');
  let html = src;

  // 1) embed memes: data-meme="NAME.jpg" -> src="data:..."
  let memeCount = 0;
  html = html.replace(/data-meme="([^"]+)"/g, (_m, name) => {
    memeCount++;
    return 'src="' + dataUri(name.trim()) + '"';
  });
  html = html.replace(/data-img="([^"]+)"/g, (_m, rel) => {
    memeCount++;
    return 'src="' + dataImg(rel.trim()) + '"';
  });

  // insert before the LAST occurrence of a tag (avoids matching tag text that
  // may appear inside comments/strings in the source).
  const insertBefore = (s, tag, payload) => {
    const i = s.lastIndexOf(tag);
    if (i < 0) throw new Error('missing ' + tag + ' in ' + chapter);
    return s.slice(0, i) + payload + s.slice(i);
  };

  // 2) inline the kit before </head>
  html = insertBefore(html, '</head>', '\n    <style>\n' + css + '\n    </style>\n    <script>\n' + deckjs + '\n    </script>\n  ');

  // 3) inline the timeline controller before </body>
  html = insertBefore(html, '</body>', '\n    <script>\n' + controller + '\n    </script>\n  ');

  writeFileSync(join(ROOT, chapter, 'index.html'), html, 'utf8');
  writeFileSync(join(ROOT, chapter, 'present.html'), presentHtml(chapter, src), 'utf8');
  console.log(`✓ ${chapter}  (${memeCount} meme${memeCount === 1 ? '' : 's'}, ${Math.round(html.length / 1024)}KB)`);
  return true;
}

const args = process.argv.slice(2);
const chapters = args.length
  ? args
  : readdirSync(join(ROOT, '_src'), { withFileTypes: true })
      .filter((d) => d.isFile() && /^\d\d-.*\.html$/.test(d.name))
      .map((d) => d.name.replace(/\.html$/, ''))
      .sort();

let built = 0;
for (const c of chapters) if (build(c)) built++;
console.log(`\n${built} chapter(s) built.`);
if (!built) console.log('(no _src/<chapter>.html found — author one per chapter first)');
