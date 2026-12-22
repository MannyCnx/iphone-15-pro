import { chromium } from "playwright";
const url = process.argv[2];
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const width of [360, 390, 412]) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.6, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" || /Security Policy/i.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on("requestfailed", (q) => errors.push("failed " + q.url().slice(0, 100)));
  await page.goto(url, { waitUntil: "networkidle" });
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  const seen = new Set();
  for (let y = 0; y <= H; y += 400) {
    await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(300);
    const hits = await page.evaluate(() => { const vw = document.documentElement.clientWidth; const o=[]; for (const el of document.querySelectorAll("body *")) { const b = el.getBoundingClientRect(); if (b.width && b.height && (b.right > vw + 1 || b.left < -1)) { let p = el.parentElement, c = false; while (p && p !== document.body) { if (/(hidden|clip)/.test(getComputedStyle(p).overflowX)) { const pb = p.getBoundingClientRect(); if (pb.right <= vw + 1 && pb.left >= -1) { c = true; break; } } p = p.parentElement; } if (!c) o.push(el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + "." + String(el.className).slice(0, 60) + " [" + Math.round(b.left) + "," + Math.round(b.right) + "]"); } } return o.slice(0, 5); });
    for (const h of hits) if (!seen.has(h)) { seen.add(h); console.log(`::warning title=scroll ${width} y=${y}::${h}`); }
  }
  console.log(`::warning title=height ${width}::scrollHeight=${H} finalY=${await page.evaluate(() => window.scrollY)}`);
  const r = await page.evaluate(() => {
    document.body.style.overflowX = "visible"; document.documentElement.style.overflowX = "visible";
    const vw = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      if (b.right > vw + 1 || b.left < -1) {
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body && p !== document.documentElement) { const s = getComputedStyle(p); if (/(hidden|clip)/.test(s.overflowX)) { const pb = p.getBoundingClientRect(); if (pb.right <= vw + 1 && pb.left >= -1) { clipped = true; break; } } p = p.parentElement; }
        if (!clipped) out.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(el.className).slice(0, 80)} [${Math.round(b.left)},${Math.round(b.right)}]`);
      }
    }
    window.scrollTo(2000, window.scrollY); const sx = window.scrollX; window.scrollTo(0, window.scrollY);
    return { sx, html: getComputedStyle(document.documentElement).overflowX, vw, scrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, out: out.slice(0, 15) };
  });
  console.log(`::warning title=width ${width}::vw=${r.vw} scrollX=${r.sx} docScroll=${r.scrollW} bodyScroll=${r.bodyScrollW} errors(${errors.length})=${[...new Set(errors)].slice(0,4).join(" | ")}`);
  for (const o of r.out) console.log(`::warning title=overflow ${width}::${o}`);
  await page.close();
}
await browser.close();
