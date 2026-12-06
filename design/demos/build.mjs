// Frames + marks -> constant 30fps MP4 (+ poster webp) in public/brand2/videos. Run: bun build.mjs <id> [crf]
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const id = process.argv[2], crf = process.argv[3] || "22";
const W = path.resolve("work", id), OUT = path.resolve("../../public/brand2/videos");
fs.mkdirSync(OUT, { recursive: true });
const M = JSON.parse(fs.readFileSync(path.join(W, "marks.json"), "utf8"));
const T0 = M.marks.start - M.first, T1 = M.marks.end - M.first;
const ff = (a) => execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", ...a], { stdio: "inherit", maxBuffer: 1 << 28 });

const files = fs.readdirSync(path.join(W, "frames")).filter((f) => f.endsWith(".jpg")).sort();
const ts = files.map((f) => parseFloat(f.slice(0, -4)) - M.first);
let list = "";
files.forEach((f, i) => {
  const next = i + 1 < files.length ? ts[i + 1] : T1;
  if (ts[i] >= T1) return;
  list += `file '${path.join(W, "frames", f).split(path.sep).join("/")}'\nduration ${Math.max(0.001, next - ts[i]).toFixed(5)}\n`;
});
list += list.split("\n").filter((l) => l.startsWith("file")).at(-1) + "\n"; // concat ignores the last duration unless the file repeats
fs.writeFileSync(path.join(W, "list.txt"), list);
const dur = T1 - T0;
const mp4 = path.join(OUT, id + ".mp4");
ff(["-f", "concat", "-safe", "0", "-i", path.join(W, "list.txt"), "-ss", T0.toFixed(3), "-t", dur.toFixed(3),
  "-vf", "fps=30,scale=1920:1200:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", crf, "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", mp4]);
ff(["-i", mp4, "-frames:v", "1", "-c:v", "libwebp", "-quality", "85", path.join(OUT, id + ".webp")]);

// luma check
const out = execFileSync("ffmpeg", ["-hide_banner", "-i", mp4, "-vf", "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 });
const y = [...out.matchAll(/YAVG=([\d.]+)/g)].map((m) => +m[1]);
const jumps = y.map((v, i) => [i, i ? Math.abs(v - y[i - 1]) : 0]).filter(([, d]) => d > 4).map(([i, d]) => `f${i} (${(i / 30).toFixed(2)}s) +${d.toFixed(1)}`);
console.log({ id, seconds: +dur.toFixed(2), mb: +(fs.statSync(mp4).size / 1e6).toFixed(2), frames: y.length, lumaJumps: jumps });
