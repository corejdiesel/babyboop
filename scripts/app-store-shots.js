// App Store screenshots from the web build and demo data.
// 1) npm run build:web   2) serve dist on :8090 (any static server with SPA fallback)
// 3) node scripts/app-store-shots.js  ->  docs/screenshots/app-store/{6.9,6.3}/*.png
const { chromium } = require('playwright');
const B = process.env.BASE ?? 'http://localhost:8090';
const SIZES = { '6.9': { width: 440, height: 956 }, '6.3': { width: 402, height: 874 } }; // x3 = 1320x2868, 1206x2622
const SHOTS = [
  ['1-month', '/home'],
  ['2-answer', '/home', async (p) => { await p.mouse.wheel(0, 300); await p.waitForTimeout(400); await p.getByText('Voice note', { exact: true }).first().click(); await p.waitForTimeout(2500); await p.getByLabel('Stop recording').click(); await p.waitForTimeout(600); await p.getByText('Turn my voice note', { exact: false }).click(); await p.waitForTimeout(1200); await p.mouse.wheel(0, 240); }],
  ['3-library', '/collections'],
  ['4-grandma', '/read', async (p) => { await p.mouse.wheel(0, 260); }],
  ['5-circle', '/circle'],
  ['6-capsule', '/capsule'],
];
(async () => {
  const fs = require('fs');
  const b = await chromium.launch();
  for (const [size, vp] of Object.entries(SIZES)) {
    fs.mkdirSync(`docs/screenshots/app-store/${size}`, { recursive: true });
    for (const [name, path, act] of SHOTS.filter(([n]) => !process.argv[2] || process.argv[2].split(',').includes(n))) {
      const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      const p = await ctx.newPage();
      await p.goto(B + '/demo?to=/home'); await p.waitForTimeout(1500);
      await p.goto(B + path); await p.waitForTimeout(3600);
      if (act) { await act(p); await p.waitForTimeout(900); }
      await p.screenshot({ path: `docs/screenshots/app-store/${size}/${name}.png`, omitBackground: false });
      await ctx.close();
    }
  }
  await b.close();
})();
