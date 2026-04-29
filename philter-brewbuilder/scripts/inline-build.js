// inline-build.js
// Stamps the built JS (and CSS if emitted separately) directly into Philter.html
// so the whole site works as a single self-contained file — no server, no file:// CORS issues.
// Run via: npm run build:inline

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST      = join(__dirname, '..', 'dist');
const PHILTER   = join(__dirname, '..', '..', 'Philter.html');

const jsPath  = join(DIST, 'brew-builder.js');
const cssPath = join(DIST, 'brew-builder.css');

const js  = readFileSync(jsPath, 'utf8');
const css = existsSync(cssPath) ? readFileSync(cssPath, 'utf8') : null;

let html = readFileSync(PHILTER, 'utf8');

// ── Replace <link> with inline <style> (only if a separate CSS file was emitted) ──
if (css) {
  html = html.replace(
    /<!-- Brew Builder — built assets.*?-->\s*\n\s*<link rel="stylesheet" href="philter-brewbuilder\/dist\/brew-builder\.css">/s,
    `<!-- Brew Builder CSS (inlined) -->\n  <style id="philter-brewbuilder-css">\n${css}\n  </style>`
  );
} else {
  // No separate CSS file — Vite injected it into the JS bundle at runtime.
  // Remove the link tag if present.
  html = html.replace(
    /<!-- Brew Builder — built assets.*?-->\s*\n\s*<link rel="stylesheet" href="philter-brewbuilder\/dist\/brew-builder\.css">\s*\n/s,
    ''
  );
}

// ── Replace <script> with inline <script> ────────────────────────────────
html = html.replace(
  /<!-- Brew Builder React app -->\s*\n\s*<script[^>]*src="philter-brewbuilder\/dist\/brew-builder\.js"[^>]*><\/script>/,
  `<!-- Brew Builder JS (inlined) -->\n  <script id="philter-brewbuilder-js">\n${js}\n  </script>`
);

writeFileSync(PHILTER, html, 'utf8');
const cssMsg = css ? `, ${(css.length / 1024).toFixed(0)} kB CSS` : ' (CSS injected by JS)';
console.log(`✅  Brew Builder inlined into Philter.html (${(js.length / 1024).toFixed(0)} kB JS${cssMsg})`);
