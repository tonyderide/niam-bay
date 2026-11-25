// Pilote Brave sans écran par le protocole de débogage (aucune dépendance ; node ≥ 22 pour WebSocket).
// Usage : node pilote.js <url> <expression qui devient vraie> <expression à renvoyer> [capture.png] [délai max s] [options brave…]
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const [url, pret, renvoie, png, maxi, ...opts] = process.argv.slice(2);
const port = 9300 + Math.floor(process.pid % 500), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'aria-son-'));
const b = spawn('brave-browser', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1688,1700', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, ...opts, 'about:blank'], { stdio: 'ignore' });
const dort = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let cible = null;
  for (let i = 0; i < 60 && !cible; i++) { await dort(250); try { cible = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(c => c.type === 'page'); } catch (e) { /* pas encore prêt */ } }
  const ws = new WebSocket(cible.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let n = 0; const att = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && att[d.id]) { att[d.id](d.result || d); delete att[d.id]; } };
  const cmd = (method, params) => new Promise(r => { const id = ++n; att[id] = r; ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const ev = async e => { const r = await cmd('Runtime.evaluate', { expression: e, returnByValue: true, userGesture: true }); return r.result ? r.result.value : undefined; };
  await cmd('Page.enable'); await cmd('Page.navigate', { url });
  const fin = Date.now() + (+maxi || 120) * 1000; let ok = false;
  while (Date.now() < fin) { await dort(300); if (await ev('!!(' + pret + ')')) { ok = true; break; } }
  process.stdout.write(String(await ev(renvoie)) + '\n');
  if (png && png !== '-') { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(png, Buffer.from(r.data, 'base64')); }
  ws.close(); b.kill(); await dort(300); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { /* rien */ }
  process.exit(ok ? 0 : 2);
})().catch(e => { console.error(e); b.kill(); process.exit(1); });
