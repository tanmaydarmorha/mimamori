// Demo console: a local control panel that starts the scripted demo (scripts/demo.sh) and the cloud reset.
// Each run opens its own visible Chrome windows, exactly like the command line; the panel only starts, stops and logs.
//
//   node demo/console/server.mjs            # then open http://127.0.0.1:4545
//   MIMAMORI_DEMO_URL=https://<web-ui> PROJECT=<gcp-project> node demo/console/server.mjs
//
// Listens on 127.0.0.1 only. No dependencies beyond Node.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const PORT = Number(process.env.DEMO_CONSOLE_PORT || 4545);

// What each scenario does to the shared demo slots (see demo/cases-en.md, "At a glance").
// uses: the run freezes or uses up that slot's payee, so it can't be shown again until a reset.
// needs: the run pays that slot's payee and skips itself if it is already frozen.
const GROUPS = [
  { title: "Hero: fake police (slot 1)", ids: ["hero-en-full", "hero-en", "hero"] },
  { title: "Scam stories (slots 2–7)", ids: ["slot2-en", "slot3-en", "slot4-en", "slot5-en", "slot6-en", "slot7-en"] },
  { title: "Scam stories in Japanese (pause only, repeatable)", ids: ["slot2-ja", "slot3-ja", "slot4-ja", "slot5-ja", "slot6-ja", "slot7-ja"] },
  { title: "No false alarms", ids: ["genuine-en", "trap-secret-en", "small", "genuine"] },
  { title: "Safety checks", ids: ["impostor-en", "split", "split-slot7", "impostor"] },
];
const USES = { hero: 1, "hero-en-full": 1, split: 1, "split-slot7": 7, ...Object.fromEntries([2, 3, 4, 5, 6, 7].map((n) => [`slot${n}-en`, n])) };
const NEEDS = { genuine: 1, "genuine-en": 1, impostor: 1, "impostor-en": 1, small: 1, "hero-en": 1 };

const scenario = (id) => JSON.parse(fs.readFileSync(path.join(root, "demo", "scenarios", `${id}.json`), "utf8"));
const catalog = GROUPS.map((g) => ({
  title: g.title,
  items: g.ids.map((id) => { const s = scenario(id); return { id, story: s.story, uses: USES[id] ?? null, needs: NEEDS[id] ?? null }; }),
}));

const gcloudProject = () => {
  try { return execFileSync("gcloud", ["config", "get", "project"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
};

const state = {
  url: process.env.MIMAMORI_DEMO_URL || "http://localhost:8080",
  project: process.env.PROJECT || gcloudProject(),
  job: null, // { kind, id, startedAt }
  last: null, // { kind, id, status, secs }
  usedSlots: new Set(),
  log: [],
};
let child = null;
let stopping = false; // a Stop was requested: the shell exits non-zero, but the run was stopped, not failed
const clients = new Set();

const send = (event, data) => { const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`; for (const c of clients) c.write(msg); };
const snapshot = () => ({ url: state.url, project: state.project, job: state.job, last: state.last, usedSlots: [...state.usedSlots].sort() });
const pushLog = (line) => { state.log.push(line); if (state.log.length > 2000) state.log.shift(); send("log", line); };
// Playwright and the runner use colour codes; the panel shows plain text.
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, "");

function start(kind, id, cmd, args, env) {
  if (child) return { ok: false, error: "Something is already running. Stop it first." };
  state.job = { kind, id, startedAt: Date.now() };
  pushLog(`\n$ ${[cmd, ...args].map((a) => (a === state.url ? "<url>" : a)).join(" ")}`);
  child = spawn(cmd, args, { cwd: root, env: { ...process.env, ...env, FORCE_COLOR: "0" }, detached: true });
  let buf = "";
  const onData = (d) => { buf += strip(d.toString()); const lines = buf.split("\n"); buf = lines.pop(); lines.forEach(pushLog); };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  child.on("close", (code, signal) => {
    if (buf) pushLog(buf);
    const secs = Math.round((Date.now() - state.job.startedAt) / 1000);
    const status = signal || stopping ? "stopped" : code === 0 ? "passed" : "failed";
    stopping = false;
    if (kind === "run" && status === "passed" && USES[id]) state.usedSlots.add(USES[id]);
    if (kind === "reset" && status === "passed") state.usedSlots.clear();
    state.last = { kind, id, status, secs };
    state.job = null;
    child = null;
    pushLog(`— ${kind === "reset" ? "reset" : id}: ${status} (${secs}s)`);
    send("state", snapshot());
  });
  send("state", snapshot());
  return { ok: true };
}

function stop() {
  if (!child) return { ok: false, error: "Nothing is running." };
  stopping = true;
  try { process.kill(-child.pid, "SIGTERM"); } catch {} // the whole group: the runner and its Chrome windows
  return { ok: true };
}

const body = (req) => new Promise((res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { try { res(JSON.parse(b || "{}")); } catch { res({}); } }); });
const json = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
const KNOWN = new Set(GROUPS.flatMap((g) => g.ids));

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  if (req.method === "GET" && pathname === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(fs.readFileSync(path.join(here, "index.html")));
  }
  if (req.method === "GET" && pathname === "/api/catalog") return json(res, 200, { catalog, ...snapshot() });
  if (req.method === "GET" && pathname === "/api/events") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
    res.write(`event: state\ndata: ${JSON.stringify(snapshot())}\n\n`);
    res.write(`event: backlog\ndata: ${JSON.stringify(state.log.slice(-400))}\n\n`);
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  if (req.method !== "POST") return json(res, 404, { error: "not found" });
  const b = await body(req);
  if (pathname === "/api/settings") {
    if (typeof b.url === "string" && /^https?:\/\/[^\s]+$/.test(b.url.trim())) state.url = b.url.trim().replace(/\/+$/, "");
    if (typeof b.project === "string" && /^[a-z][a-z0-9-]{4,29}$/.test(b.project.trim())) state.project = b.project.trim();
    send("state", snapshot());
    return json(res, 200, snapshot());
  }
  if (pathname === "/api/run") {
    if (!KNOWN.has(b.id)) return json(res, 400, { error: "Unknown scenario." });
    const args = [b.id, "--url", state.url];
    if (["slow", "normal", "fast"].includes(b.speed)) args.push("--speed", b.speed);
    if (b.clean) args.push("--clean");
    if (b.record) args.push("--record");
    const r = start("run", b.id, "scripts/demo.sh", args, {});
    return json(res, r.ok ? 200 : 409, r);
  }
  if (pathname === "/api/reset") {
    if (!state.project) return json(res, 400, { error: "Set the GCP project first." });
    const r = start("reset", null, "scripts/cloud-reset.sh", [], { PROJECT: state.project });
    return json(res, r.ok ? 200 : 409, r);
  }
  if (pathname === "/api/stop") { const r = stop(); return json(res, r.ok ? 200 : 409, r); }
  if (pathname === "/api/warm") {
    // Wake the scaled-down services before a juror sits down: one cheap GET through the web UI's proxy to each backend.
    // (Not /healthz: Cloud Run's front end reserves paths ending in "z".) Any reply from the app itself counts as
    // awake, including a 404 or 422 from FastAPI; only 5xx, timeouts and network errors mean it didn't come up.
    const targets = [["web-ui", "/config.json"], ["core-bank", "/api/core/customers"], ["scoring", "/api/scoring/"],
      ["case-svc", "/api/case/playbooks"], ["conversation", "/api/conversation/notices"]];
    const t0 = Date.now();
    const results = await Promise.all(targets.map(async ([name, p]) => {
      const t = Date.now();
      try {
        const r = await fetch(state.url + p, { signal: AbortSignal.timeout(60000) });
        const secs = ((Date.now() - t) / 1000).toFixed(1);
        return `${name} ${r.status < 500 ? "awake" : `HTTP ${r.status}`} (${secs}s)`;
      } catch (e) { return `${name} ${e.name === "TimeoutError" ? "timeout" : "unreachable"}`; }
    }));
    pushLog(`— warm up (${Math.round((Date.now() - t0) / 1000)}s): ${results.join(" · ")}`);
    return json(res, 200, { ok: true, results });
  }
  if (pathname === "/api/mark") {
    // Mark a slot as used or free by hand (e.g. after showing it manually in the browser).
    const n = Number(b.slot);
    if (n >= 1 && n <= 7) { b.used ? state.usedSlots.add(n) : state.usedSlots.delete(n); send("state", snapshot()); }
    return json(res, 200, snapshot());
  }
  json(res, 404, { error: "not found" });
});

server.listen(PORT, "127.0.0.1", () => console.log(`Demo console: http://127.0.0.1:${PORT}  (target ${state.url.startsWith("http://localhost") ? state.url : "set from MIMAMORI_DEMO_URL"})`));
const shutdown = () => { stop(); process.exit(0); };
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
