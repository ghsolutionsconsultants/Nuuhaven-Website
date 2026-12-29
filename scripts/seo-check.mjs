// Checks the built site (out/) against docs/SEO-PLAYBOOK.md, page by page:
// title and description length, one h1, canonical, robots, language, image
// alt text, structured data, share-preview tags, internal links and sitemap
// coverage. Run after `npm run build`:  node scripts/seo-check.mjs [out]
import fs from "fs";
import path from "path";

const OUT = path.resolve(process.argv[2] || "out");
const SITE = "https://nuuhaven.com";
const pages = [];
(function walk(dir, rel = "") {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith("_") || f.name.startsWith("__")) continue;
    const p = path.join(dir, f.name), r = rel + "/" + f.name;
    if (f.isDirectory()) walk(p, r);
    else if (f.name.endsWith(".html") && !(f.name === "index.html" && rel)) pages.push([r, p]); // skip /x/index.html slash copies
  }
})(OUT);

const attr = (tag, name) => (tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1];
const metaContent = (html, key, val) => { const m = html.match(new RegExp(`<meta[^>]*${key}="${val}"[^>]*>`)); return m ? attr(m[0], "content") : undefined; };
const decode = (s = "") => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const exists = (u) => {
  const p = u.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  if (p === "/") return true;
  return [path.join(OUT, p), path.join(OUT, p + ".html"), path.join(OUT, p, "index.html")].some((f) => fs.existsSync(f) && fs.statSync(f).isFile());
};

const sitemap = fs.existsSync(path.join(OUT, "sitemap.xml")) ? fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8") : "";
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const robotsTxt = fs.existsSync(path.join(OUT, "robots.txt")) ? fs.readFileSync(path.join(OUT, "robots.txt"), "utf8") : "";

let problems = 0, warnings = 0;
const rows = [];
for (const [rel, file] of pages.sort()) {
  const html = fs.readFileSync(file, "utf8");
  const route = rel === "/index.html" ? "/" : rel.replace(/\.html$/, "");
  const issues = [], notes = [];
  const bad = (m) => { issues.push(m); problems++; };
  const warn = (m) => { notes.push(m); warnings++; };
  const robots = metaContent(html, "name", "robots") || "";
  const noindex = /noindex/.test(robots);
  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1]);
  const desc = decode(metaContent(html, "name", "description"));
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const lang = (html.match(/<html[^>]*lang="([^"]*)"/) || [])[1];
  const h1s = (html.match(/<h1[\s>]/g) || []).length;

  const redirectOnly = /id="__next_error__"/.test(html); // Next.js redirect() pages
  if (lang !== "en-ZA" && !redirectOnly) bad(`lang="${lang}" (want en-ZA)`);
  if (redirectOnly && !noindex) bad("redirect page is indexable");
  if (!noindex) {
    if (!title) bad("no title"); else if (title.length > 60) warn(`title ${title.length} chars`); else if (title.length < 30) warn(`title short (${title.length})`);
    if (!desc) bad("no description"); else if (desc.length > 160 || desc.length < 120) warn(`description ${desc.length} chars`);
    if (h1s !== 1) bad(`${h1s} h1 headings`);
    const want = route === "/" ? SITE : SITE + route;
    if (canonical !== want) bad(`canonical ${canonical || "missing"} (want ${want})`);
    if (!/max-image-preview:large/.test(robots)) warn("robots lacks max-image-preview:large");
    if (!metaContent(html, "property", "og:image")) bad("no og:image");
    if (!metaContent(html, "property", "og:image:alt")) warn("no og:image:alt");
    if (metaContent(html, "name", "keywords")) warn("keywords meta (ignored by Google)");
    if (sitemap && !inSitemap.has(route === "/" ? SITE + "/" : SITE + route) && !inSitemap.has(route === "/" ? SITE : SITE + route)) bad("not in sitemap");
  } else if (inSitemap.has(SITE + route)) bad("noindex page is in the sitemap");

  // Images: alt text present (empty alt is fine for decoration)
  const noAlt = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt=/.test(m[0])).length;
  if (noAlt) bad(`${noAlt} img without alt`);
  // Structured data must parse
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const types = [];
  for (const m of ld) { try { const j = JSON.parse(m[1]); (j["@graph"] || [j]).forEach((n) => types.push(n["@type"])); } catch { bad("JSON-LD does not parse"); } }
  if (!noindex && !ld.length) bad("no structured data");
  // Internal links resolve
  const broken = new Set();
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    const h = decode(m[1]);
    if (h.startsWith("/") && !h.startsWith("//") && !exists(h)) broken.add(h);
    if (h.startsWith(SITE) && !exists(h.slice(SITE.length) || "/")) broken.add(h);
  }
  if (broken.size) bad(`broken links: ${[...broken].join(", ")}`);
  rows.push({ route, robots: noindex ? "noindex" : "index", title: title?.length ?? 0, desc: desc?.length ?? 0, h1: h1s, ld: types.join("+") || "-", issues, notes });
}

console.log(`SEO check: ${pages.length} pages in ${path.relative(process.cwd(), OUT) || "."}\n`);
for (const r of rows) {
  const flag = r.issues.length ? "FAIL" : r.notes.length ? "warn" : " ok ";
  console.log(`[${flag}] ${r.route.padEnd(28)} ${r.robots.padEnd(8)} title ${String(r.title).padStart(2)}  desc ${String(r.desc).padStart(3)}  h1 ${r.h1}  ${r.ld}`);
  for (const i of r.issues) console.log(`         ✗ ${i}`);
  for (const n of r.notes) console.log(`         · ${n}`);
}
console.log("");
if (!robotsTxt) { console.log("✗ no robots.txt"); problems++; } else if (!/Sitemap:/i.test(robotsTxt)) { console.log("✗ robots.txt has no Sitemap line"); problems++; }
if (!sitemap) { console.log("✗ no sitemap.xml"); problems++; } else console.log(`sitemap.xml: ${inSitemap.size} URLs, ${(sitemap.match(/<image:image>/g) || []).length} images`);
const nf = path.join(OUT, "404.html");
if (fs.existsSync(nf) && !/noindex/.test(metaContent(fs.readFileSync(nf, "utf8"), "name", "robots") || "")) { console.log("✗ 404.html is not noindex"); problems++; }
console.log(`\n${problems} problem(s), ${warnings} warning(s)`);
process.exit(problems ? 1 : 0);
