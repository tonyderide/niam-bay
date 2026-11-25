#!/usr/bin/env node
// Mesure en temps réel du temps par image : lance le navigateur sans fenêtre, AVEC carte graphique, en émulation de téléphone
// (844×390, densité 2, processeur ralenti), laisse le robot jouer et relève Jeu.mes toutes les 10 s.
// Les drapeaux --use-angle=vulkan --enable-features=Vulkan sont nécessaires pour que le navigateur sans fenêtre se serve de la vraie
// carte graphique (sinon : SwiftShader, rendu logiciel, 600 ms par image). La première ligne affichée dit quel rendu est utilisé.
// Usage : node outils/mesure.js [fichier html] [ralentissement processeur = 4] [durée max en s = 200] [paramètres d'URL]
const { spawn } = require('child_process'), path = require('path'), http = require('http');
const fichier = process.argv[2] || 'index.html', frein = +(process.argv[3] || 4), dureeMax = +(process.argv[4] || 200), extra = process.argv[5] || 'auto=1&mission=m01';
const port = 9300 + Math.floor(Math.random() * 500), profil = require('os').tmpdir() + '/aria-mesure-' + process.pid;
const nav = spawn('brave-browser', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + profil, '--window-size=844,390',
  '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=vulkan', '--enable-features=Vulkan', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore', detached: true });
// le lanceur brave-browser est un script : on tue tout le groupe, sinon le navigateur reste orphelin et mange le processeur
const tue = () => { try { process.kill(-nav.pid, 'SIGKILL'); } catch (e) { try { nav.kill('SIGKILL'); } catch (e2) { } } try { require('fs').rmSync(profil, { recursive: true, force: true }); } catch (e) { } };
process.on('SIGTERM', () => { tue(); process.exit(1); }); process.on('SIGINT', () => { tue(); process.exit(1); });
const dort = ms => new Promise(r => setTimeout(r, ms));
const json = url => new Promise((ok, ko) => http.get(url, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => { try { ok(JSON.parse(d)); } catch (e) { ko(e); } }); }).on('error', ko));
(async () => {
  let cibles = null;
  for (let i = 0; i < 60 && !(cibles && cibles.some(c => c.type === 'page')); i++) { await dort(250); try { cibles = await json('http://127.0.0.1:' + port + '/json'); } catch (e) { } }
  const page = cibles.find(c => c.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const attente = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && attente.has(d.id)) { attente.get(d.id)(d.result || d.error); attente.delete(d.id); } };
  await new Promise(r => ws.onopen = r);
  const cdp = (method, params) => new Promise(r => { attente.set(++id, r); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const evalue = async e => { const r = await cdp('Runtime.evaluate', { expression: e, returnByValue: true }); return r && r.result ? r.result.value : null; };
  await cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
  await cdp('Emulation.setCPUThrottlingRate', { rate: frein });
  await cdp('Page.enable');
  const gpu = await cdp('SystemInfo.getInfo').catch(() => null);
  await cdp('Page.navigate', { url: 'file://' + path.resolve(__dirname, '..', fichier) + '?fps=1&' + extra });
  await dort(2500);
  console.log('rendu graphique : ' + (await evalue(`(() => { const c = document.createElement('canvas'), g = c.getContext('webgl'); if (!g) return 'pas de WebGL'; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'inconnu'; })()`)));
  console.log('fichier ' + fichier + ' · processeur ralenti ×' + frein + ' · 844×390 densité 2 · ' + (await evalue('Ecran.cv.width + "×" + Ecran.cv.height + " px"')));
  await evalue('__mesure()');
  const tout = { n: 0, dt: 0, js: 0, lentes: 0, ratees: 0, pire: 0, jsMax: 0 };
  for (let k = 0; k < dureeMax / 10; k++) {
    await dort(10000);
    const m = await evalue('__mesure()'); if (!m) { console.log('(pas de mesure)', await evalue('document.getElementById("err").textContent')); break; }
    console.log(JSON.stringify(m));
    tout.n += m.images; tout.dt += m.msParImage * m.images; tout.js += m.msJs * m.images; tout.lentes += m.lentes; tout.ratees += m.ratees; tout.pire = Math.max(tout.pire, m.pireMs); tout.jsMax = Math.max(tout.jsMax, m.msJsMax);
    if (m.fini) break;
  }
  console.log('TOTAL ' + tout.n + ' images · ' + (tout.dt / tout.n).toFixed(2) + ' ms par image (' + (1000 * tout.n / tout.dt).toFixed(1) + ' i/s) · JavaScript ' + (tout.js / tout.n).toFixed(2) + ' ms (max ' + tout.jsMax + ') · images > 20,5 ms : ' + tout.lentes + ' (' + (100 * tout.lentes / tout.n).toFixed(1) + ' %) · > 34 ms : ' + tout.ratees + ' · pire ' + tout.pire + ' ms');
  console.log('erreurs : ' + JSON.stringify(await evalue('document.getElementById("err").textContent')) + ' · état : ' + (await evalue('document.title')));
  ws.close(); tue(); await dort(300); tue(); process.exit(0);
})().catch(e => { console.error(e); tue(); process.exit(1); });
