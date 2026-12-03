// Renders the "Soft glow" app icon set (glowing pink tile + one ink thread loop)
// into assets/images. Run: node scripts/brand-icons.js
const { chromium } = require('playwright');
const path = require('path');

const MARK = 'M6 46 C18 46 28 42 33 32 C38 22 31 12 24 17 C17 22 24 36 38 40 C47 43 54 39 58 32';
const glow = 'radial-gradient(circle at 50% 32%, #FFFFFF 0%, #FBE3F2 22%, #F6B8DD 58%, #EE86C4 100%)';
const mark = (px, color, sw = 6.5) =>
  `<svg width="${px}" height="${px * 44 / 60}" viewBox="2 8 60 44"><path d="${MARK}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const page = (size, bg, inner) =>
  `<html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg}">${inner}</body></html>`;

const out = (f) => path.join(__dirname, '..', 'assets', 'images', f);
const jobs = [
  ['icon.png', 1024, page(1024, glow, mark(560, '#2A2125')), false],
  ['favicon.png', 96, page(96, glow, mark(56, '#2A2125', 7.5)), false],
  ['android-icon-background.png', 512, page(512, glow, ''), false],
  ['android-icon-foreground.png', 512, page(512, 'transparent', mark(230, '#2A2125')), true],
  ['android-icon-monochrome.png', 512, page(512, 'transparent', mark(230, '#000000')), true],
  ['splash-icon.png', 512, page(512, 'transparent', mark(300, '#2A2125')), true],
];

(async () => {
  const b = await chromium.launch();
  for (const [file, size, html, transparent] of jobs) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(html);
    await p.screenshot({ path: out(file), omitBackground: transparent });
    await p.close();
  }
  await b.close();
})();
