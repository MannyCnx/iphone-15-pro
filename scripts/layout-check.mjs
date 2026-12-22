import { chromium } from "playwright";
const url = process.argv[2];
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const width of [360, 390, 412]) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" || /Security Policy/i.test(m.text())) errors.push(m.text().slice(0, 160)); });
  page.on("requestfailed", (q) => errors.push("failed " + q.url().slice(0, 100)));
  await page.goto(url, { waitUntil: "networkidle" });
  for (let y = 0; y < 12000; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(250); }
  await page.waitForTimeout(1500);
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
