// usage: node shot.mjs fichier.html sortie.png
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
const [html, out] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 600);
const U = mkdtempSync(tmpdir() + '/kage-shot-');
const br = spawn('/usr/bin/brave-browser', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--no-first-run', '--window-size=1600,1000', '--user-data-dir=' + U, '--remote-debugging-port=' + port, 'about:blank'], { stdio: 'ignore', detached: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fin = (c) => { try { process.kill(-br.pid, 'SIGKILL'); } catch (e) { } setTimeout(() => { try { rmSync(U, { recursive: true, force: true }); } catch (e) { } process.exit(c); }, 400); };
setTimeout(() => { console.log('TIMEOUT'); fin(2); }, 80000);
let ws;
for (let i = 0; i < 100; i++) { try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const p = l.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch (e) { } await sleep(300); }
if (!ws) { console.log('pas de page'); fin(3); }
await new Promise(r => ws.onopen = r);
let id = 0; const wait = {}; const errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) wait[d.id](d.result || d); if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || JSON.stringify(d.params.exceptionDetails).slice(0, 400)); if (d.method === 'Runtime.consoleAPICalled') errs.push('console: ' + d.params.args.map(a => a.value).join(' ')); };
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await cmd('Runtime.enable'); await cmd('Page.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
await cmd('Page.navigate', { url: 'file://' + html });
await sleep(2500);
const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1600, height: 1000, scale: 1 } });
if (r.data) { writeFileSync(out, Buffer.from(r.data, 'base64')); console.log('ok', out); } else console.log('echec', JSON.stringify(r).slice(0, 300));
if (errs.length) console.log('ERREURS JS:\n' + errs.slice(0, 6).join('\n'));
fin(0);
