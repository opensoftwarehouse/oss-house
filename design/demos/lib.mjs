// Shared capture helpers for the /brand2 demo loops.
// Edge via Playwright, 1440x900 @2x, CDP screencast with timestamps, injected cursor, timestamp marks.
import fs from "fs";
import path from "path";
import { chromium } from "playwright-core";

export const VW = 1440, VH = 900, DSF = 2;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const CURSOR = () => {
  const mount = () => {
    if (document.getElementById("__cur")) return;
    const st = document.createElement("style");
    st.textContent = `
#__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform}
#__cur .arrow{position:absolute;left:-5px;top:-3px;width:28px;height:28px;transform-origin:5px 3px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transition:transform .09s ease-out}
#__cur.down .arrow{transform:scale(.86)}
#__cur .chip{position:absolute;left:14px;top:16px;display:none;align-items:center;gap:8px;padding:7px 12px 7px 9px;border-radius:9px;background:#fff;color:#161616;font:500 14px/1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.08);transform:rotate(-2deg)}
#__cur.chip-on .chip{display:flex}
#__cur .chip i{display:block;width:16px;height:18px;border-radius:3px;background:#ffd23f;box-shadow:inset 0 0 0 1.5px #161616}
html,body{scrollbar-width:none}::-webkit-scrollbar{display:none}
.__rip{position:fixed;z-index:2147483646;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid rgba(255,210,63,.95);background:rgba(255,210,63,.18)}`;
    document.documentElement.appendChild(st);
    const c = document.createElement("div");
    c.id = "__cur";
    c.innerHTML = `<svg class="arrow" viewBox="0 0 30 30"><path d="M5 3 L5 22 L9.8 17.9 L12.9 24.8 L16.1 23.4 L13 16.6 L19.4 16.4 Z" fill="#111" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg><div class="chip"><i></i><span></span></div>`;
    document.documentElement.appendChild(c);
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem("__cp")); } catch {}
    const pos = s || { x: -100, y: -100, chip: "" };
    const save = () => { try { sessionStorage.setItem("__cp", JSON.stringify(pos)); } catch {} };
    const set = (x, y) => { c.style.transform = `translate(${x}px,${y}px)`; pos.x = x; pos.y = y; save(); };
    const chip = (name) => { pos.chip = name || ""; c.querySelector(".chip span").textContent = pos.chip; c.classList.toggle("chip-on", !!pos.chip); save(); };
    set(pos.x, pos.y); chip(pos.chip);
    window.addEventListener("mousemove", (e) => set(e.clientX, e.clientY), true);
    window.addEventListener("mousedown", (e) => {
      c.classList.add("down");
      const r = document.createElement("div"); r.className = "__rip"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
      document.documentElement.appendChild(r);
      r.animate([{ transform: "scale(.6)", opacity: 1 }, { transform: "scale(3.4)", opacity: 0 }], { duration: 560, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => r.remove();
    }, true);
    window.addEventListener("mouseup", () => c.classList.remove("down"), true);
    window.__cursor = { chip, set };
  };
  if (document.documentElement) mount();
  document.addEventListener("DOMContentLoaded", mount);
};

/** theme: {key, value} localStorage entry set before first paint */
export async function open({ id, url, zoom = 1, start = { x: 1500, y: 700 }, localStorage = {} }) {
  const LW = Math.round(VW / zoom), LH = Math.round(VH / zoom), LD = DSF * zoom;
  const out = path.resolve("work", id), frames = path.join(out, "frames");
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  const b = await chromium.launch({ channel: "msedge", args: [`--force-device-scale-factor=${LD}`, `--window-size=${LW},${LH}`, "--hide-scrollbars"] });
  const ctx = await b.newContext({ viewport: null, colorScheme: "dark", locale: "en-US", acceptDownloads: true });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: LW, height: LH, deviceScaleFactor: LD, mobile: false });
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  p.on("pageerror", (e) => errs.push("pageerror " + e.message));
  await p.addInitScript((ls) => { for (const [k, v] of Object.entries(ls)) { try { window.localStorage.setItem(k, v); } catch {} } }, localStorage);
  await p.addInitScript(CURSOR);

  let cur = { ...start };
  const marks = {};
  const mark = (n) => { marks[n] = Date.now() / 1000; };
  async function moveTo(x, y, dur) {
    const { x: x0, y: y0 } = cur, dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy) || 1;
    dur ??= Math.max(450, Math.min(850, 360 + d * 0.55));
    const nx = -dy / d, ny = dx / d, bend = Math.min(50, d * 0.06) * (dx > 0 ? -1 : 1);
    const c1 = { x: x0 + dx * 0.3 + nx * bend, y: y0 + dy * 0.3 + ny * bend }, c2 = { x: x0 + dx * 0.75 + nx * bend * 0.5, y: y0 + dy * 0.75 + ny * bend * 0.5 };
    const t0 = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - t0) / dur), e = ease(k), u = 1 - e;
      await p.mouse.move(u ** 3 * x0 + 3 * u * u * e * c1.x + 3 * u * e * e * c2.x + e ** 3 * x, u ** 3 * y0 + 3 * u * u * e * c1.y + 3 * u * e * e * c2.y + e ** 3 * y);
      if (k >= 1) break;
    }
    cur = { x, y };
  }
  async function center(loc) { await loc.waitFor(); const bb = await loc.boundingBox(); return { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2, bb }; }
  async function glideTo(loc, { dx = 0, dy = 0, dur } = {}) { const c = await center(loc); await moveTo(c.x + dx, c.y + dy, dur); return c; }
  async function click(loc, o = {}) { await glideTo(loc, o); await sleep(o.pre ?? 320); await p.mouse.down(); await sleep(85); await p.mouse.up(); }

  await p.goto(url, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await sleep(800);
  await p.mouse.move(start.x, start.y);

  let nf = 0, first = null, last = null;
  async function startCast() {
    cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      const ts = metadata.timestamp; first ??= ts; last = ts;
      fs.writeFile(path.join(frames, ts.toFixed(4) + ".jpg"), Buffer.from(data, "base64"), () => {});
      nf++; cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    });
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VW * DSF, maxHeight: VH * DSF, everyNthFrame: 1 });
    await sleep(250);
    mark("start");
  }
  async function finish() {
    mark("end");
    await sleep(150);
    await cdp.send("Page.stopScreencast");
    await sleep(500);
    fs.writeFileSync(path.join(out, "marks.json"), JSON.stringify({ marks, first, last, nf, VW, VH, DSF, errs }, null, 1));
    await p.screenshot({ path: path.join(out, "final.png") });
    console.log({ id, nf, dur: +(last - first).toFixed(2), start: +(marks.start - first).toFixed(2), end: +(marks.end - first).toFixed(2), errs });
    await b.close();
  }
  return { p, b, mark, moveTo, glideTo, click, center, startCast, finish, marks };
}
