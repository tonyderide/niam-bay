// Capture d'une planche avec Brave sans tête, pilotée par le protocole de débogage (la capture directe --screenshot reste bloquée sur cette machine).
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [html,png]=process.argv.slice(2), port=9300+Math.floor(Math.random()*500), dir=fs.mkdtempSync(path.join(os.tmpdir(),'heros-cap-'));
const b=spawn('brave-browser',['--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars','--window-size=1600,1000',`--user-data-dir=${dir}`,`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore',detached:true});
const done=c=>{try{process.kill(-b.pid,'SIGKILL')}catch(e){} try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){} process.exit(c)};
setTimeout(()=>{console.log('délai dépassé');done(1)},50000);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let tabs; for(let i=0;i<80;i++){ try{tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if(tabs.find(t=>t.type==='page'))break}catch(e){} await sleep(250)}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pend={}, errs=[]; ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id&&pend[d.id])pend[d.id](d.result||d); if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text); if(d.method==='Page.loadEventFired')pend.load&&pend.load()};
const send=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
const loaded=new Promise(r=>pend.load=r); await send('Page.navigate',{url:'file://'+path.resolve(html)}); await loaded; await sleep(400);
const r=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(png,Buffer.from(r.data,'base64'));
if(errs.length)console.log('ERREURS JS:\n'+errs.join('\n')); console.log('capturé',png,fs.statSync(png).size); done(0);
