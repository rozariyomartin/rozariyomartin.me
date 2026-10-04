/**
 * Builds src/data/writeups.json from the markdown vendored in content/writeups.
 *
 * Run with:  npm run writeups
 *
 * The markdown files are his, copied verbatim from his own repositories, so the
 * writeups render on this site instead of sending the reader to GitHub. Output
 * is committed, so a normal `next build` never needs the source repos.
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "content", "writeups");
const OUT = join(root, "src", "data", "writeups.json");

/** Metadata that is not derivable from the markdown itself. */
const META = {
  "internal-notation":   { event: "L3m0nCTF 2025", year: "2025", category: "Crypto",     role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Cryptography/InternalNotation/Readme.md" },
  "rotating-shadows":    { event: "L3m0nCTF 2025", year: "2025", category: "Crypto",     role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Cryptography/RotatingShadows/Readme.md" },
  "last-call":           { event: "L3m0nCTF 2025", year: "2025", category: "Forensics",  role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Forensics/LastCall/Readme.md" },
  "layers-of-trust":     { event: "L3m0nCTF 2025", year: "2025", category: "Forensics",  role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Forensics/LayersOfTrust/Readme.md" },
  "lost-signal":         { event: "L3m0nCTF 2025", year: "2025", category: "Forensics",  role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Forensics/LostSignal/Readme.md" },
  "nowhere-on-the-road": { event: "L3m0nCTF 2025", year: "2025", category: "Forensics",  role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Forensics/NowhereOnTheRoad/Readme.md" },
  "the-cicada-archives": { event: "L3m0nCTF 2025", year: "2025", category: "Forensics",  role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/Forensics/TheCicadaArchives/Readme.md" },
  "hotel-bagavathi":     { event: "L3m0nCTF 2025", year: "2025", category: "OSINT",      role: "Author", repo: "https://github.com/rozariyomartin/L3m0nCTF2025-Writeups/blob/main/OSINT/Hotel%20Bagavathi/Readme.md" },
  "dtmf":                { event: "0xfun CTF 2026", year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Forensics/DTMF/Writeup.md" },
  "ghost":               { event: "0xfun CTF 2026", year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Forensics/Ghost/Writeup.md" },
  "kd":                  { event: "0xfun CTF 2026", year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Forensics/kd%3E/Writeup.md" },
  "nothing-expected":    { event: "0xfun CTF 2026", year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Forensics/NothingExpected/Writeup.md" },
  "tesla":               { event: "0xfun CTF 2026", year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Forensics/Tesla/writeup.md" },
  "digital-transition":  { event: "0xfun CTF 2026", year: "2026", category: "Hardware",  role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/0xfun/Hardware/DigitalTransition/writeup.md" },
  "dead-frequency":      { event: "KICTF 2026",     year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/KICTF/Forensics/dead/Writeup.md" },
  "heart-beat":          { event: "KICTF 2026",     year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/KICTF/Forensics/HeartBeat/Writeup.md" },
  "childhood-photo":     { event: "KICTF 2026",     year: "2026", category: "Forensics", role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/KICTF/Forensics/Childhood-Photo/Writeup.md" },
  "catch-the-wind":      { event: "KICTF 2026",     year: "2026", category: "Misc",      role: "Solve",  repo: "https://github.com/rozariyomartin/CTF_Writeups/blob/main/2026/KICTF/Misc/Catch-the-wind/Writeup.md" },
};

/**
 * Two Notion writeups exist but their content is not reachable from here —
 * Notion serves it to a logged-in browser session. They are listed, with an
 * honest note, rather than dropped or invented.
 */
const EXTERNAL = [
  {
    slug: "secleaf-ctf",
    title: "SecLeaf CTF",
    event: "SecLeaf Q2 CTF 2026",
    year: "2026",
    category: "Mixed",
    role: "Solve",
    place: 1,
    repo: "https://rozariyomartin.notion.site/ebd//36a41764502f80a5867dd6830185ee8b",
    external: true,
    summary:
      "First place at SecLeaf Q2 CTF 2026. The writeup is published on Notion, " +
      "which cannot be read without a browser session, so it is linked rather " +
      "than reproduced here.",
  },
  {
    slug: "ramunchers-ctf",
    title: "RAMunchers CTF",
    event: "RAMunchers CTF",
    year: "2026",
    category: "Mixed",
    role: "Solve",
    place: 3,
    repo: "https://rozariyomartin.notion.site/ebd//36341764502f80b5a8efe9e018912bdb",
    external: true,
    summary:
      "Third place. Also published on Notion and linked rather than reproduced, " +
      "for the same reason.",
  },
];

/**
 * Display titles. The markdown H1 is unreliable here — several files open with
 * a code fence, a challenge-overview line, or nothing at all, and a naive read
 * picks up whatever comment happens to contain a hash.
 */
const TITLES = {
  "internal-notation":   "Internal Notation",
  "rotating-shadows":    "Rotating Shadows",
  "last-call":           "Mystery Call",
  "layers-of-trust":     "Layers of Trust",
  "lost-signal":         "Lost Signal",
  "nowhere-on-the-road": "Nowhere on the Road",
  "the-cicada-archives": "The Cicada Archives",
  "hotel-bagavathi":     "Hotel Bagavathi",
  "dtmf":                "DTMF",
  "ghost":               "Ghost",
  "kd":                  "kd>",
  "nothing-expected":    "Nothing Expected",
  "tesla":               "Tesla",
  "digital-transition":  "Digital Transition",
  "dead-frequency":      "Dead Frequency",
  "heart-beat":          "Heart Beat",
  "childhood-photo":     "Childhood Photo",
  "catch-the-wind":      "Catch the Wind",
};

/** Turn a heading into a stable, readable id. */
const slugify = (s) =>
  s.toLowerCase().replace(/[`*_]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Sanitiser. The markdown is his own, but it is still third-party input being
 * injected as HTML, so anything that can execute or exfiltrate is stripped
 * rather than trusted.
 */
function sanitize(html) {
  return html
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|form)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|link|meta|form)\b[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/(href|src)\s*=\s*("|')?\s*javascript:[^"'>\s]*("|')?/gi, "")
    .replace(/(href|src)\s*=\s*("|')?\s*data:text\/html[^"'>\s]*("|')?/gi, "");
}

/** Wide tables get a scroll container rather than pushing the page sideways. */
function wrapTables(html) {
  return html.replace(/<table>[\s\S]*?<\/table>/gi, (m) => `<div class="tableWrap">${m}</div>`);
}

/** Images in these writeups point at GitHub attachment URLs. */
function normaliseImages(html) {
  return html
    .replace(/<img([^>]*?)>/gi, (m, attrs) => {
      const loading = attrs.includes("loading=") ? "" : ' loading="lazy" decoding="async"';
      return `<img${attrs}${loading}>`;
    })
    .replace(/<img([^>]*?)\ss*\/?>/gi, (m) => m.replace(/\s*\/>$/, " />"));
}

/** Give every heading an id so the page can build a table of contents. */
function addHeadingIds(html) {
  const seen = new Map();
  return html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    if (!text) return m;
    let id = slugify(text);
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    const clean = attrs.replace(/\sid="[^"]*"/, "");
    return `<${tag}${clean} id="${id}">${inner}</${tag}>`;
  });
}

const files = readdirSync(SRC).filter((f) => f.endsWith(".md"));

const out = [];

for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  const meta = META[slug];
  if (!meta) {
    console.warn(`  ! no metadata for ${slug} — skipped`);
    continue;
  }

  const raw = readFileSync(join(SRC, file), "utf8");

  // Drop the leading H1 — the page already renders the title — and the
  // Role/Category lines, since both are carried in the metadata.
  const body = raw
    .replace(/^\s*#\s+.*$/m, "")
    .replace(/^\s*\*\*(?:Role|Category|Event):\*\*.*$/gm, "")
    .trim();

  let html = marked.parse(body, { gfm: true, breaks: false });
  html = addHeadingIds(wrapTables(sanitize(normaliseImages(html))));

  const title = TITLES[slug] ?? slug;

  const headings = [...html.matchAll(/<(h[23])[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/gi)].map(
    (m) => ({ level: m[1] === "h2" ? 2 : 3, id: m[2], text: m[3].replace(/<[^>]+>/g, "").trim() }),
  );

  out.push({ slug, title, ...meta, html, headings, bytes: html.length });
}

for (const e of EXTERNAL) out.push(e);

// Newest first, then alphabetical — a stable order across rebuilds.
out.sort((a, b) => (b.year.localeCompare(a.year) || a.title.localeCompare(b.title)));

writeFileSync(OUT, JSON.stringify(out, null, 0));

const rendered = out.filter((w) => !w.external);
console.log(`wrote ${out.length} writeups to src/data/writeups.json`);
console.log(`  ${rendered.length} rendered on-site (${rendered.reduce((n, w) => n + w.bytes, 0)} bytes of html)`);
console.log(`  ${out.length - rendered.length} external (Notion, content not reachable)`);
for (const w of out) {
  console.log(`   ${w.year}  ${w.role === "Author" ? "authored" : "solved  "}  ${w.title}`);
}
