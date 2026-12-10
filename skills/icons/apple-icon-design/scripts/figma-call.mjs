// Minimal stdio client for figma-console-mcp (southleft). Use it when the server is
// installed locally but not registered as MCP tools in this Claude session.
//
//   node figma-call.mjs <calls.json>
//
// calls.json = [{ "name": "figma_execute", "arguments": { "timeout": 60000 },
//                 "codeFile": "build.js",        // optional: file whose text becomes arguments.code
//                 "saveB64": "out.png" }]        // optional: write a base64 string returned by the code to a file
// Relative paths resolve against the folder that holds calls.json. Images returned by tools
// (e.g. figma_capture_screenshot) are saved there as shot_<ts>_<n>.png.
//
// Server lookup: $FIGMA_CONSOLE_ROOT/node_modules/.bin/figma-console-mcp, then ./node_modules/.bin,
// then `npx -y figma-console-mcp`. Token: $FIGMA_ACCESS_TOKEN or ~/.secrets/figma-token (never printed).
import { spawn } from "node:child_process";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve, join } from "node:path";

const callsPath = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(callsPath)) { console.error("usage: node figma-call.mjs <calls.json>"); process.exit(2); }
const base = dirname(callsPath);
const at = p => resolve(base, p);
const tokPath = join(homedir(), ".secrets/figma-token");
const token = process.env.FIGMA_ACCESS_TOKEN || (existsSync(tokPath) ? readFileSync(tokPath, "utf8").trim() : "");
const calls = JSON.parse(readFileSync(callsPath, "utf8"));

const roots = [process.env.FIGMA_CONSOLE_ROOT, process.cwd()].filter(Boolean);
const bin = roots.map(r => join(r, "node_modules/.bin/figma-console-mcp")).find(existsSync);
const [cmd, args, cwd] = bin ? [bin, [], dirname(dirname(dirname(bin)))] : ["npx", ["-y", "figma-console-mcp"], process.cwd()];

const child = spawn(cmd, args, { cwd, env: { ...process.env, FIGMA_ACCESS_TOKEN: token, ENABLE_MCP_APPS: "true" }, stdio: ["pipe", "pipe", "pipe"] });
let buf = "", id = 10; const pending = new Map();
child.stderr.on("data", d => { if (process.env.DBG) process.stderr.write(d); });
child.stdout.on("data", d => {
  buf += d; let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!l) continue;
    try { const m = JSON.parse(l); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } } catch {}
  }
});
const send = (method, params) => new Promise(r => { const i = id++; pending.set(i, r); child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: i, method, params }) + "\n"); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let imgN = 0;
const text = m => m.error ? "ERROR " + JSON.stringify(m.error) : (m.result?.content ?? []).map(c => {
  if (c.type === "image") { const f = at(`shot_${Date.now()}_${imgN++}.png`); writeFileSync(f, Buffer.from(c.data, "base64")); return "[image saved " + f + "]"; }
  return c.text ?? `[${c.type}]`;
}).join("\n");

await send("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "claude-code-cli", version: "1" } });
child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
// The Desktop Bridge plugin needs a moment to attach after the server starts.
let connected = false;
for (let k = 0; k < 20; k++) {
  const s = text(await send("tools/call", { name: "figma_get_status", arguments: {} }));
  if (/"connected"\s*:\s*true|transport.*websocket.*connected|Connected/i.test(s) && !/not connected/i.test(s)) { connected = true; break; }
  await sleep(1500);
}
console.log("bridge connected:", connected);
if (!connected) console.log("Open Figma Desktop and run the Figma Console 'Desktop Bridge' plugin in the target file, then retry.");

for (const c of calls) {
  const a = c.codeFile ? { ...c.arguments, code: readFileSync(at(c.codeFile), "utf8") } : (c.arguments || {});
  const r = await send("tools/call", { name: c.name, arguments: a });
  if (c.saveB64) {
    try { const j = JSON.parse(r.result.content[0].text); writeFileSync(at(c.saveB64), Buffer.from(j.result, "base64")); console.log("saved " + at(c.saveB64)); }
    catch { console.log("saveB64 failed: " + text(r).slice(0, 800)); }
    continue;
  }
  // Long results used to be cut at 12k characters (breaking JSON.parse downstream). Now the full text is
  // written to a file and a short, still-parseable summary is printed. A base64 PNG result is saved as .png.
  const full = text(r), MAX = +(process.env.FIGMA_CALL_MAX || 12000);
  if (full.length <= MAX) { console.log(`=== ${c.name}\n` + full); continue; }
  const stamp = `${Date.now()}_${imgN++}`, out = at(`result_${stamp}.json`); writeFileSync(out, full);
  let summary = { _mcp: "figma-call", success: null, resultLength: full.length, savedTo: out };
  try {
    const j = JSON.parse(full); summary.success = j.success;
    if (typeof j.result === "string" && j.result.startsWith("iVBORw0KGgo")) {
      const png = at(`result_${stamp}.png`); writeFileSync(png, Buffer.from(j.result, "base64")); summary.png = png;
    } else summary.preview = String(typeof j.result === "string" ? j.result : JSON.stringify(j.result)).slice(0, 1500);
    if (j.error) summary.error = j.error;
  } catch { summary.preview = full.slice(0, 1500); }
  console.log(`=== ${c.name} (long result saved)\n` + JSON.stringify(summary));
}
child.kill(); process.exit(0);
