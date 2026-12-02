// After `next build`: make every page answer with and without a trailing slash.
// GitHub Pages serves /work from work.html but /work/ from work/index.html, so
// without this, links like nuuhaven.com/work/ (common in WhatsApp and email)
// 404 and their link previews fail. Each page's canonical tag still points at
// the slash-free address.
import fs from "fs";
import path from "path";

const OUT = path.resolve(process.argv[2] || "out");
const skip = new Set(["index.html", "404.html", "_not-found.html"]);
let n = 0;
function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== "_next") walk(p); continue; }
    if (!f.name.endsWith(".html") || skip.has(f.name)) continue;
    const target = path.join(dir, f.name.slice(0, -5), "index.html");
    if (fs.existsSync(target)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(p, target);
    n++;
  }
}
if (fs.existsSync(OUT)) {
  walk(OUT);
  console.log(`slash-pages: ${n} pages now also answer at their /slash/ address`);
}
