'use strict';
/* Carnet de croquis Kagé — outils de dessin (trait vivant, lavis, lumière) */
let ctx; const INK='#2a1f1a';
let _s=1; function srand(s){_s=s|0}
function rnd(){_s|=0;_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
function hex(c){if(Array.isArray(c))return c;c=c.replace('#','');if(c.length==3)c=c.split('').map(x=>x+x).join('');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
function mix(a,b,t){a=hex(a);b=hex(b);return'#'+[0,1,2].map(i=>Math.max(0,Math.min(255,Math.round(a[i]+(b[i]-a[i])*t))).toString(16).padStart(2,'0')).join('')}
function rgba(c,a){c=hex(c);return`rgba(${c[0]},${c[1]},${c[2]},${a})`}
const dk=(c,t=.3)=>mix(c,'#170f1f',t), lt=(c,t=.3)=>mix(c,'#fff4dc',t);
function smooth(p,closed,seg=6){const n=p.length,out=[];if(n<3&&!closed)return p.slice();const g=i=>closed?p[(i%n+n)%n]:p[Math.max(0,Math.min(n-1,i))];const m=closed?n:n-1;
 for(let i=0;i<m;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<seg;j++){const t=j/seg,t2=t*t,t3=t2*t;
  out.push([.5*(2*b[0]+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),.5*(2*b[1]+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)])}}
 if(!closed)out.push(p[n-1]);return out}
function dens(p,step=7){const o=[];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(p[p.length-1]);return o}
/* trait d'encre à épaisseur variable */
function ink(pts,o={}){const w=o.w??1.6,amp=o.amp??.45,taper=o.taper??.8,closed=!!o.closed;
 let p=pts.map(q=>[q[0]+rr(-amp,amp),q[1]+rr(-amp,amp)]);p=o.straight?dens(p):smooth(p,closed);
 const n=p.length;if(n<2)return;const L=[],R=[],ph=rr(0,6.3),f=rr(5,11);
 for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const t=i/(n-1);
  let pr=closed?1:(1-taper)+taper*Math.pow(Math.sin(Math.PI*(t*.94+.03)),.5);pr*=.8+.28*Math.sin(t*f+ph);const hw=Math.max(.18,w*pr/2);
  L.push([p[i][0]-dy*hw,p[i][1]+dx*hw]);R.push([p[i][0]+dy*hw,p[i][1]-dx*hw])}
 ctx.save();ctx.globalAlpha*=(o.alpha??.93);ctx.fillStyle=o.color||INK;ctx.beginPath();ctx.moveTo(L[0][0],L[0][1]);for(const q of L)ctx.lineTo(q[0],q[1]);for(let i=R.length-1;i>=0;i--)ctx.lineTo(R[i][0],R[i][1]);ctx.closePath();ctx.fill();ctx.restore()}
function ln(x1,y1,x2,y2,o={}){const L=Math.hypot(x2-x1,y2-y1),b=(o.bow??.012)*L*rr(-1,1);const mx=(x1+x2)/2-(y2-y1)/L*b,my=(y1+y2)/2+(x2-x1)/L*b;ink([[x1,y1],[mx,my],[x2,y2]],o)}
function outline(poly,o={}){for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];ln(a[0],a[1],b[0],b[1],o)}}
function thin(x1,y1,x2,y2,col,w=.7,a=.5){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=col||INK;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1+rr(-.4,.4),y1+rr(-.4,.4));ctx.quadraticCurveTo((x1+x2)/2+rr(-.8,.8),(y1+y2)/2+rr(-.8,.8),x2+rr(-.4,.4),y2+rr(-.4,.4));ctx.stroke();ctx.restore()}
function path(poly,sm){const p=sm?smooth(poly,true):poly;ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(const q of p)ctx.lineTo(q[0],q[1]);ctx.closePath()}
function bbox(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return[a,b,c,d]}
/* lavis : aplat nuancé + granulation */
function paint(poly,col,o={}){ctx.save();ctx.globalAlpha*=(o.alpha??1);path(poly,o.smooth);const[a,b,c,d]=bbox(poly);
 if(o.grad){const g=o.horiz?ctx.createLinearGradient(a,0,c,0):ctx.createLinearGradient(0,b,0,d);o.grad.forEach((k,i)=>g.addColorStop(i/(o.grad.length-1),k));ctx.fillStyle=g}else ctx.fillStyle=col;ctx.fill();
 if(o.tex!==0){ctx.clip();const ar=(c-a)*(d-b),n=Math.min(9,Math.max(2,Math.round(ar/2200)));for(let i=0;i<n;i++){const x=rr(a,c),y=rr(b,d),r=rr(.25,.6)*Math.sqrt(ar)*.6+3,g=ctx.createRadialGradient(x,y,0,x,y,r),dark=rnd()<.5;g.addColorStop(0,dark?'rgba(30,15,40,.10)':'rgba(255,245,220,.11)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
  if(o.edge!==0){path(poly,o.smooth);ctx.strokeStyle='rgba(25,12,30,.16)';ctx.lineWidth=3;ctx.stroke()}}
 ctx.restore();if(o.ink)outline(poly,typeof o.ink=='object'?o.ink:{w:o.ink})}
function blob(poly,col,o={}){paint(poly,col,{smooth:1,...o});if(o.line!==0)ink(poly,{closed:1,w:o.line||1.3,color:o.lc||INK,alpha:o.la??.9})}
function ell(x,y,rx,ry,n=10,rot=0){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283+rot;p.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry])}return p}
function rect(x,y,w,h){return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
function hatch(poly,o={}){const[a,b,c,d]=bbox(poly),g=o.gap||4,an=o.ang??-.9;ctx.save();path(poly,o.smooth);ctx.clip();const L=(c-a)+(d-b);const cx=(a+c)/2,cy=(b+d)/2,dx=Math.cos(an),dy=Math.sin(an);
 for(let k=-L;k<L;k+=g){const ox=cx-dy*k,oy=cy+dx*k;thin(ox-dx*L,oy-dy*L,ox+dx*L,oy+dy*L,o.color||INK,o.w||.7,o.alpha||.35)}ctx.restore()}
function shadow(poly,a=.28,sm){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a;ctx.fillStyle='#2b1d4a';path(poly,sm);ctx.fill();ctx.restore()}
function softShadow(x,y,rx,ry,a=.35){ctx.save();ctx.globalCompositeOperation='multiply';ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(35,20,60,${a})`);g.addColorStop(.6,`rgba(35,20,60,${a*.7})`);g.addColorStop(1,'rgba(35,20,60,0)');ctx.fillStyle=g;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore()}
function glow(x,y,r,col,a=.5,mode='lighter',sy=1){ctx.save();ctx.globalCompositeOperation=mode;ctx.translate(x,y);ctx.scale(1,sy);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.45,rgba(col,a*.35));g.addColorStop(1,rgba(col,0));ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore()}
/* lumière : carte de lumière multipliée, puis émissifs */
let LIGHTS=[],EMIT=[];
function light(x,y,r,col,a=1,sy=1){LIGHTS.push({x,y,r,col,a,sy})}
function emit(fn){EMIT.push(fn)}
function applyLight(amb,o={}){const c=ctx.canvas,lm=document.createElement('canvas');lm.width=c.width;lm.height=c.height;const l=lm.getContext('2d');l.fillStyle=amb;l.fillRect(0,0,c.width,c.height);
 if(o.ambGrad){const g=l.createLinearGradient(0,0,0,c.height);o.ambGrad.forEach((k,i)=>g.addColorStop(i/(o.ambGrad.length-1),k));l.fillStyle=g;l.fillRect(0,0,c.width,c.height)}
 l.setTransform(ctx.getTransform());const sv=ctx;ctx=l;for(const q of LIGHTS)glow(q.x,q.y,q.r,q.col,q.a,'lighter',q.sy);ctx=sv;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='multiply';ctx.drawImage(lm,0,0);ctx.restore();
 for(const q of LIGHTS)glow(q.x,q.y,q.r*.55,q.col,q.a*(o.bloom??.16),'lighter',q.sy);
 for(const f of EMIT)f();LIGHTS=[];EMIT=[]}
/* texte manuscrit */
function txt(s,x,y,o={}){const size=o.size||19;ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);ctx.font=`${o.style||'italic'} ${o.weight||''} ${size}px ${o.font||'Z003, "URW Chancery L", cursive'}`;ctx.fillStyle=o.color||INK;ctx.globalAlpha*=(o.alpha??.95);ctx.textBaseline='alphabetic';
 let w=0;const cs=[...s].map(ch=>{const m=ctx.measureText(ch).width+(o.sp||0);w+=m;return[ch,m]});let cx=o.align=='center'?-w/2:o.align=='right'?-w:0;
 for(const[ch,m]of cs){ctx.save();ctx.translate(cx,rr(-.6,.6)*size/20);ctx.rotate(rr(-.03,.03));ctx.fillText(ch,0,0);if(o.bold)ctx.fillText(ch,.5,0);ctx.restore();cx+=m}ctx.restore();return w}
function para(lines,x,y,o={}){const lh=o.lh||(o.size||19)*1.18;lines.forEach((s,i)=>txt(s,x,y+i*lh,o))}
function arrow(pts,o={}){ink(pts,{w:o.w||1.8,color:o.color||INK,taper:.5});const n=pts.length,a=pts[n-2],b=pts[n-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]),s=o.s||9;
 ln(b[0],b[1],b[0]-Math.cos(an-.45)*s,b[1]-Math.sin(an-.45)*s,{w:o.w||1.8,color:o.color});ln(b[0],b[1],b[0]-Math.cos(an+.45)*s,b[1]-Math.sin(an+.45)*s,{w:o.w||1.8,color:o.color})}
function tag(letter,x,y,r=17,col='#b8321f'){ctx.save();ctx.fillStyle='rgba(243,234,216,.9)';ctx.beginPath();ctx.arc(x,y,r+1,0,6.3);ctx.fill();ctx.restore();ink(ell(x,y,r,r*.94,9,rr(0,6)),{closed:1,w:2.4,color:col});ink(ell(x+1,y,r+2.5,r+1.5,8,rr(0,6)).slice(0,6),{w:1.2,color:col,alpha:.6});txt(letter,x,y+r*.42,{size:r*1.5,color:col,align:'center',bold:1})}
/* papier */
function grain(c,a=.07,sc=1){const n=document.createElement('canvas');n.width=n.height=256;const g=n.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*150;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.globalCompositeOperation='overlay';c.fillStyle=c.createPattern(n,'repeat');c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()}
function paper(W,H){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f3ead8');g.addColorStop(1,'#e9dcc3');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<26;i++)glow(rr(0,W),rr(0,H),rr(80,300),pick(['#c9b089','#fff9ea','#d8c3a0']),.10,'source-over');
 for(let i=0;i<500;i++){ctx.fillStyle=`rgba(90,60,30,${rr(.02,.07)})`;ctx.fillRect(rr(0,W),rr(0,H),rr(.5,2),rr(.5,1.4))}
 const v=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(90,60,25,.20)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
/* vignette de jeu : dessinée hors écran en 844×390 puis collée dans le carnet */
function panel(x,y,w,fn,o={}){const BW=o.bw||844,BH=o.bh||390,h=Math.round(w*BH/BW),SS=2,c=document.createElement('canvas');c.width=w*SS;c.height=h*SS;const sv=ctx;ctx=c.getContext('2d');ctx.scale(w*SS/BW,w*SS/BW);fn();grain(ctx,.09);ctx=sv;
 ctx.save();ctx.shadowColor='rgba(60,35,10,.45)';ctx.shadowBlur=14;ctx.shadowOffsetX=3;ctx.shadowOffsetY=5;ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);ctx.restore();
 ctx.imageSmoothingQuality='high';ctx.drawImage(c,x,y,w,h);
 outline(rect(x,y,w,h),{w:2.6,bow:.002});outline(rect(x-3,y-3,w+6,h+6),{w:.9,alpha:.5,bow:.003});return h}
function tape(x,y,w,h,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle='rgba(236,222,170,.72)';ctx.fillRect(-w/2,-h/2,w,h);ctx.strokeStyle='rgba(120,100,50,.25)';ctx.strokeRect(-w/2,-h/2,w,h);ctx.restore()}
function swatch(x,y,cols,s=22){cols.forEach((c,i)=>{blob(ell(x+i*(s+5)+s/2,y+s/2,s/2,s/2,8,rr(0,6)),c,{line:1})})}
function boot(W,H,draw){document.body.style.cssText='margin:0;background:#e9dcc3;overflow:hidden';const c=document.createElement('canvas');c.width=W;c.height=H;c.style.display='block';document.body.appendChild(c);ctx=c.getContext('2d');
 const go=()=>{try{draw();window.__fini=true}catch(e){window.__fini=true;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,60);ctx.fillStyle='red';ctx.font='16px monospace';ctx.fillText(String(e)+' '+(e.stack||'').split('\n')[1],10,30);console.error(e)}};
 (document.fonts&&document.fonts.load?document.fonts.load('italic 20px Z003').then(go,go):go())}
