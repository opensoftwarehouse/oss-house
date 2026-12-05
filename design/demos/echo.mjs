// Flow: write three one-line notes, press Enter on each, then find one with Ctrl K. Run: bun echo.mjs
import { open, sleep } from "./lib.mjs";

const h = await open({ id: "echo", url: "https://app.useecho.dev/", start: { x: 1100, y: 700 } });
const { p, mark, moveTo } = h;
// setup (not recorded): finish the two-question onboarding and dismiss the tour
await p.getByRole("button", { name: "Start writing" }).click();
await sleep(1200);
await p.getByRole("button", { name: "Skip the tour" }).first().click();
await sleep(600);
const ta = p.locator("textarea");
await ta.click();
await p.reload({ waitUntil: "networkidle" });
await sleep(1200);
await p.locator("textarea").click();

await h.startCast();
await sleep(900);
mark("write");
const notes = [
  "Send the revised quote to Marina by Friday",
  "Book the venue for the team offsite before 20 December",
  "Idea: a weekly digest of notes I never reopened",
];
for (const t of notes) {
  await p.keyboard.type(t, { delay: 38 });
  await sleep(350);
  await p.keyboard.press("Enter");
  await sleep(900);
}
mark("saved");
await sleep(500);
await p.keyboard.press("Control+k");
await sleep(700);
for (const ch of "quote") { await p.keyboard.type(ch); await sleep(110); }
await sleep(1500);
mark("result");
await sleep(1300);
await h.finish();
