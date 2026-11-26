// Capture d'une planche : lance Brave sans fenêtre, lit le canvas, écrit le PNG, ferme Brave.
// usage : node cap.js page.html sortie.png
const {spawn}=require('child_process');const fs=require('fs');const os=require('os');const path=require('path');const http=require('http');
const [html,png]=process.argv.slice(2);const port=9900+Math.floor(Math.random()*90);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'bestiaire-'));
const br=spawn('/usr/bin/brave-browser',['--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars','--window-size=1600,1000','--user-data-dir='+prof,'--remote-debugging-port='+port,'--no-first-run','about:blank'],{stdio:'ignore',detached:true});
const done=(c,m)=>{if(m)console.log(m);try{process.kill(-br.pid,'SIGKILL');}catch(e){}setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){}process.exit(c);},400);};
setTimeout(()=>done(1,'délai dépassé'),80000);
const get=u=>new Promise((res,rej)=>http.get(u,r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res(d));}).on('error',rej));
(async()=>{let list;for(let i=0;i<80;i++){try{list=JSON.parse(await get('http://127.0.0.1:'+port+'/json/list'));if(list.some(t=>t.type==='page'))break;}catch(e){}await new Promise(r=>setTimeout(r,250));}
  const tg=list.find(t=>t.type==='page');const ws=new WebSocket(tg.webSocketDebuggerUrl);let id=0;const pend={};let loaded;const ld=new Promise(r=>loaded=r);
  ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pend[m.id]){pend[m.id](m.result||m);delete pend[m.id];}
    if(m.method==='Page.loadEventFired')loaded();
    if(m.method==='Runtime.consoleAPICalled')console.log('console:',m.params.args.map(a=>a.value).join(' '));
    if(m.method==='Runtime.exceptionThrown')console.log('ERREUR:',JSON.stringify(m.params.exceptionDetails.exception&&m.params.exceptionDetails.exception.description||m.params.exceptionDetails.text).slice(0,600));};
  const send=(method,params)=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params:params||{}}));});
  await new Promise(r=>ws.onopen=r);await send('Page.enable');await send('Runtime.enable');
  await send('Page.navigate',{url:'file://'+path.resolve(html)});for(let i=0;i<150;i++){await new Promise(r=>setTimeout(r,300));const q=await Promise.race([send('Runtime.evaluate',{expression:'window.__fini===true',returnByValue:true}),new Promise(r=>setTimeout(()=>r({}),2500))]);if(q.result&&q.result.value===true)break;}
  const ev=async e=>{const r=await Promise.race([send('Runtime.evaluate',{expression:e,returnByValue:true}),new Promise(r=>setTimeout(()=>r({}),20000))]);return r.result&&r.result.value;};
  const len=await ev("(window.__png=document.getElementById('c').toDataURL('image/png').split(',')[1]).length");
  if(!len)return done(1,'pas d\'image');let v='x,';
  for(let o=0;o<len;o+=200000){const part=await ev('window.__png.slice('+o+','+(o+200000)+')');if(typeof part!=='string')return done(1,'morceau perdu '+o);v+=part;}
  fs.writeFileSync(png,Buffer.from(v.split(',')[1],'base64'));done(0,'écrit '+png+' '+fs.statSync(png).size+' octets');
})().catch(e=>done(1,'échec '+e));
