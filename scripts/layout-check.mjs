import { chromium } from "playwright";
const url = process.argv[2];
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const width of [360, 390, 412]) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: "networkidle" });
  for (let y = 0; y < 12000; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(250); }
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (b.right > vw + 1 || b.left < -1) {
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body) { const s = getComputedStyle(p); if (/(hidden|clip)/.test(s.overflowX)) { const pb = p.getBoundingClientRect(); if (pb.right <= vw + 1 && pb.left >= -1) { clipped = true; break; } } p = p.parentElement; }
        if (!clipped) out.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(el.className).slice(0, 80)} [${Math.round(b.left)},${Math.round(b.right)}]`);
      }
    }
    return { vw, scrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, out: out.slice(0, 15) };
  });
  console.log(`::warning title=width ${width}::vw=${r.vw} docScroll=${r.scrollW} bodyScroll=${r.bodyScrollW} errors=${errors.slice(0,2).join(" | ")}`);
  for (const o of r.out) console.log(`::warning title=overflow ${width}::${o}`);
  await page.close();
}
await browser.close();
