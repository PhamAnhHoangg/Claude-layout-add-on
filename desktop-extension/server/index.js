#!/usr/bin/env node
// Claude Layout: a Claude Desktop extension. It gives Claude two tools,
// layout_on and layout_off. They put your wallpaper (and the settings panel)
// into Claude's own windows, or take them out again.
//
// How: Claude's "Enable Main Process Debugger" (Developer menu) opens a
// debugging port on 127.0.0.1:9229. This extension connects ONLY to that local
// port, asks Claude's main process to add one stylesheet to claude.ai windows,
// and disconnects. No other network, no chat content read, nothing sent out.

'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const PORT = 9229;
const HOST = '127.0.0.1';
const here = __dirname;

// ---------- tiny local WebSocket client (127.0.0.1 only) ----------
function wsEvaluate(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    const u = new URL(wsUrl);
    if (u.hostname !== HOST) return reject(new Error('Refusing non-local debugger address.'));
    const key = crypto.randomBytes(16).toString('base64');
    const req = http.request({
      host: HOST, port: u.port, path: u.pathname,
      headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Key': key, 'Sec-WebSocket-Version': '13' },
    });
    const timer = setTimeout(() => { req.destroy(); reject(new Error('Claude did not answer in time.')); }, 20000);
    req.on('error', e => { clearTimeout(timer); reject(e); });
    req.on('upgrade', (_res, sock) => {
      const send = text => {
        const payload = Buffer.from(text, 'utf8');
        const mask = crypto.randomBytes(4);
        let header;
        if (payload.length < 126) header = Buffer.from([0x81, 0x80 | payload.length]);
        else if (payload.length < 65536) { header = Buffer.alloc(4); header[0] = 0x81; header[1] = 0x80 | 126; header.writeUInt16BE(payload.length, 2); }
        else { header = Buffer.alloc(10); header[0] = 0x81; header[1] = 0x80 | 127; header.writeBigUInt64BE(BigInt(payload.length), 2); }
        const masked = Buffer.alloc(payload.length);
        for (let i = 0; i < payload.length; i++) masked[i] = payload[i] ^ mask[i & 3];
        sock.write(Buffer.concat([header, mask, masked]));
      };
      let buf = Buffer.alloc(0);
      let parts = [];
      sock.on('data', chunk => {
        buf = Buffer.concat([buf, chunk]);
        for (;;) {
          if (buf.length < 2) return;
          const fin = (buf[0] & 0x80) !== 0;
          const op = buf[0] & 0x0f;
          let len = buf[1] & 0x7f;
          let off = 2;
          if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
          else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
          if (buf.length < off + len) return;
          const data = buf.subarray(off, off + len);
          buf = buf.subarray(off + len);
          if (op === 8) { sock.destroy(); return; }
          if (op === 1 || op === 0) {
            parts.push(data);
            if (fin) {
              const text = Buffer.concat(parts).toString('utf8');
              parts = [];
              let msg; try { msg = JSON.parse(text); } catch (e) { continue; }
              if (msg.id === 1) {
                clearTimeout(timer);
                sock.destroy();
                if (msg.result && msg.result.exceptionDetails) return reject(new Error(msg.result.exceptionDetails.text || 'Claude reported an error.'));
                return resolve(msg.result && msg.result.result ? msg.result.result.value : undefined);
              }
            }
          }
        }
      });
      sock.on('error', e => { clearTimeout(timer); reject(e); });
      send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, includeCommandLineAPI: true, returnByValue: true, awaitPromise: true } }));
    });
    req.end();
  });
}

function findTarget() {
  return new Promise(resolve => {
    const req = http.get({ host: HOST, port: PORT, path: '/json/list', timeout: 3000 }, res => {
      let body = '';
      res.on('data', d => { body += d; });
      res.on('end', () => {
        try {
          const list = JSON.parse(body);
          resolve(list.find(t => /^ws:\/\/127\.0\.0\.1:\d+\//.test(t.webSocketDebuggerUrl || '')) || null);
        } catch (e) { resolve(null); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  });
}

const NOT_REACHABLE = [
  "Couldn't reach Claude's debugger, so nothing changed.",
  'Ask the person to open the Claude menu (☰ top left) > Developer > Enable Main Process Debugger, so it is ticked. The layout then turns on by itself within a few seconds (no need to ask again).',
  "(If there is no Developer menu: Help > Troubleshooting > Enable Developer Mode first.) Claude closes the debugger by itself after a while and when it restarts; that's expected. The layout stays on after the debugger closes, until Claude restarts.",
].join('\n');

function wallpaperDataUrl() {
  const file = (process.env.CL_WALLPAPER || '').trim();
  if (!file) return { error: 'No wallpaper picture is set. Ask the person to pick one in Settings > Extensions > Claude Layout > Configure.' };
  let bytes;
  try { bytes = fs.readFileSync(file); } catch (e) { return { error: `Couldn't read the wallpaper picture at ${file}.` }; }
  const ext = path.extname(file).toLowerCase();
  const mime = { '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp' }[ext] || 'image/jpeg';
  if (bytes.length > 12 * 1024 * 1024) return { error: 'The wallpaper picture is over 12 MB. Pick a smaller one (a 2560px-wide JPG is plenty).' };
  return { url: `data:${mime};base64,${bytes.toString('base64')}` };
}

async function setLayout(on) {
  const target = await findTarget();
  if (!target) return { text: NOT_REACHABLE, isError: true };
  let css = '';
  let panel = '';
  if (on) {
    const wp = wallpaperDataUrl();
    if (wp.error) return { text: wp.error, isError: true };
    css = fs.readFileSync(path.join(here, 'layout.css'), 'utf8').split('__WALLPAPER__').join(wp.url);
    panel = fs.readFileSync(path.join(here, 'panel.js'), 'utf8');
  }
  const expr = fs.readFileSync(path.join(here, 'main-process.js.txt'), 'utf8')
    .replace('__ON__', on ? 'true' : 'false')
    .replace('__PANEL__', () => JSON.stringify(panel))
    .replace('__CSS__', () => JSON.stringify(css));
  try {
    const value = String(await wplEval(target, expr));
    const [state, mode] = value.split('\n');
    const count = Number((state || '').split(':')[1] || 0);
    if (on) {
      return { text: `Layout on in ${count} Claude window(s) (${mode}). The 🎨 button at the bottom right of Claude (or Ctrl+Shift+L) opens sliders for transparency, blur and more. For safety, the person can now untick Developer > Enable Main Process Debugger; the layout stays until Claude restarts.` };
    }
    return { text: 'Layout off. Claude is back to its normal look. For safety, the person can untick Developer > Enable Main Process Debugger.' };
  } catch (e) {
    return { text: `Claude didn't accept the change: ${e.message}`, isError: true };
  }
}
const wplEval = (target, expr) => wsEvaluate(target.webSocketDebuggerUrl, expr);

// ---------- auto-apply ----------
// Remembers whether the person wants the layout on. While it's wanted, this
// checks every few seconds (local port only) whether Claude's debugger is
// open; the moment it is, and the layout isn't in this Claude run yet, it's
// applied by itself. So after a restart, ticking the debugger is the only step.
const os = require('os');
const STATE_FILE = path.join(os.homedir(), '.claude-layout.json');
const wantOn = () => { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')).on !== false; } catch (e) { return true; } };
const rememberOn = on => { try { fs.writeFileSync(STATE_FILE, JSON.stringify({ on })); } catch (e) {} };
const AUTO = String(process.env.CL_AUTO || 'true') !== 'false';
let busy = false;
async function autoTick() {
  if (busy || !AUTO || !wantOn()) return;
  busy = true;
  try {
    const target = await findTarget();
    if (!target) return;
    const already = await wplEval(target, '!!(globalThis.__claudeLayout && globalThis.__claudeLayout.on)').catch(() => true);
    if (already === false) await setLayout(true);
  } catch (e) {
  } finally { busy = false; }
}
setInterval(autoTick, 4000).unref();
autoTick();

// ---------- MCP over stdio (newline-delimited JSON-RPC) ----------
const TOOLS = [
  {
    name: 'layout_on',
    description: "Turns the person's Claude Layout on: their wallpaper behind Claude's chats, frosted panels, and a settings button for transparency. Use when they ask to turn their layout or wallpaper on, or to reload it after changing the picture.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Turn layout on', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'layout_off',
    description: "Turns the person's Claude Layout off, back to Claude's normal look. Use when they ask to turn their layout or wallpaper off.",
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Turn layout off', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
];

const out = msg => process.stdout.write(JSON.stringify(msg) + '\n');

async function handle(msg) {
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications
  try {
    if (method === 'initialize') {
      return out({ jsonrpc: '2.0', id, result: {
        protocolVersion: (params && params.protocolVersion) || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'claude-layout', version: '0.10.1' },
      } });
    }
    if (method === 'ping') return out({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return out({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      const name = params && params.name;
      if (name !== 'layout_on' && name !== 'layout_off') {
        return out({ jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool ${name}` } });
      }
      rememberOn(name === 'layout_on');
      const r = await setLayout(name === 'layout_on');
      return out({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: r.text }], isError: !!r.isError } });
    }
    if (method === 'resources/list') return out({ jsonrpc: '2.0', id, result: { resources: [] } });
    if (method === 'prompts/list') return out({ jsonrpc: '2.0', id, result: { prompts: [] } });
    return out({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (e) {
    return out({ jsonrpc: '2.0', id, error: { code: -32603, message: String(e && e.message || e) } });
  }
}

let pending = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  pending += chunk;
  let nl;
  while ((nl = pending.indexOf('\n')) >= 0) {
    const line = pending.slice(0, nl).trim();
    pending = pending.slice(nl + 1);
    if (!line) continue;
    let msg; try { msg = JSON.parse(line); } catch (e) { continue; }
    inflight++;
    handle(msg).finally(() => { inflight--; if (ended && !inflight) process.exit(0); });
  }
});
let inflight = 0;
let ended = false;
process.stdin.on('end', () => { ended = true; if (!inflight) process.exit(0); });
