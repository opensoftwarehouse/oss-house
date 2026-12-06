// Flow: drop a SQL dump on the hub -> tables -> preview -> Excel -> convert. Run: bun converter-hub.mjs
import fs from "fs";
import { open, sleep } from "./lib.mjs";

const SQL = "data/livraria-mare.sql";
const h = await open({ id: "converter-hub", url: "https://convert-hub-web.vercel.app/", zoom: 0.8, localStorage: { theme: "dark" } });
const { p, mark, moveTo, glideTo, click, center } = h;

await h.startCast();
await sleep(1200);
await p.evaluate(() => window.__cursor.chip("livraria-mare.sql"));
const zone = p.getByText("Drop any file here");
const zc = await center(zone);
await moveTo(zc.x - 10, zc.y + 6, 1000);
const content = fs.readFileSync(SQL, "utf8");
const el = await zone.first().elementHandle();
const fire = (type) => el.evaluate((e, { type, content }) => {
  const dt = new DataTransfer(); dt.items.add(new File([content], "livraria-mare.sql", { type: "application/sql" }));
  e.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
}, { type, content });
await fire("dragenter"); await fire("dragover"); await sleep(150); await fire("dragover"); await sleep(350);
mark("drop");
await fire("drop");
await p.evaluate(() => window.__cursor.chip(""));
await p.waitForURL("**/sql**", { timeout: 8000 });
await p.waitForSelector("text=3 tables");
mark("tables");
await sleep(1500);
mark("preview");
await click(p.getByRole("button", { name: "Preview livros" }), { pre: 250 });
await sleep(1700);
mark("select-all");
await click(p.locator("label", { hasText: "Select all" }).first(), { dx: -40, pre: 220 });
await sleep(500);
mark("excel");
await click(p.getByText("One sheet per table").first(), { dy: -8, pre: 250 });
await sleep(600);
const conv = p.getByRole("button", { name: /^convert$/i }).first();
await conv.evaluate((e) => e.scrollIntoView({ behavior: "smooth", block: "center" }));
await sleep(900);
mark("convert");
await click(conv, { pre: 250 });
await sleep(1200);
await p.evaluate(() => window.scrollTo({ top: 99999, behavior: "smooth" }));
await sleep(900);
mark("result");
await sleep(1900);
await h.finish();
