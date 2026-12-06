// Flow: blocks -> Hero 02 -> responsive preview (tablet, phone). Run: bun cd-ui.mjs
import { open, sleep } from "./lib.mjs";

const h = await open({ id: "cd-ui", url: "https://cd-ui.vercel.app/en", localStorage: { theme: "dark" }, start: { x: 1100, y: 640 } });
const { p, mark, moveTo, glideTo, click } = h;
const smoothScroll = (y, dur = 800) => p.evaluate(([y, dur]) => new Promise((r) => {
  const s = scrollY, st = performance.now(), e = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  (function f() { let t = (performance.now() - st) / dur; if (t > 1) t = 1; scrollTo(0, s + (y - s) * e(t)); t < 1 ? requestAnimationFrame(f) : r(); })();
}), [y, dur]);

p.on("response", (r) => { if (r.status() >= 400) console.log("HTTP", r.status(), r.url()); });
await h.startCast();
await sleep(1100);
await click(p.getByRole("link", { name: "blocks", exact: true }).first(), { pre: 250 });
await p.waitForURL(/\/blocks$/); await p.waitForLoadState("networkidle"); await sleep(1000);
mark("grid");
const card = p.locator('a[href$="/blocks/hero-02"]').first();
await smoothScroll(await p.evaluate(() => { const a = document.querySelector('a[href$="/blocks/hero-02"]').getBoundingClientRect(); return scrollY + a.top + a.height / 2 - innerHeight / 2; }), 900);
await sleep(300);
await click(card, { pre: 300 });
await p.waitForURL(/hero-02/); await p.waitForLoadState("networkidle"); await sleep(800);
mark("hero02");
const tab = p.getByRole("button", { name: "Tablet" }).first();
await smoothScroll(await p.evaluate(() => scrollY + [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "preview").getBoundingClientRect().top - 90), 800);
await sleep(300);
await click(tab, { pre: 300 }); await sleep(1100);
mark("tablet");
await click(p.getByRole("button", { name: "Mobile" }).first(), { pre: 250 }); await sleep(1300);
mark("phone");
await click(p.getByRole("button", { name: "Desktop" }).first(), { pre: 250 }); await sleep(1700);
mark("result");
await h.finish();
