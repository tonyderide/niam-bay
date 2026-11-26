'use strict';
// Petite boîte à outils de croquis : encre à épaisseur variable, lavis, hachures, papier.
const W=1600,H=1000,TAU=Math.PI*2;
const cv=document.getElementById('c');const g=cv.getContext('2d');
let _s=4242;
function seed(n){_s=n>>>0;}
function R(){_s=(Math.imul(_s,1664525)+1013904223)>>>0;return _s/4294967296;}
function rr(a,b){return a+(b-a)*R();}
const INK='#1b1512';
const SD=[0.55,0.83]; // direction de l'ombre (lumière en haut à gauche)

function expand(pts){const o=[];for(const p of pts){o.push(p);if(p[2]){o.push([p[0],p[1]]);o.push([p[0],p[1]]);}}return o;}
function spline(pts,closed,n){n=n||10;pts=expand(pts);const out=[],L=pts.length;
  const P=i=>closed?pts[((i%L)+L)%L]:pts[Math.max(0,Math.min(L-1,i))];
  const segs=closed?L:L-1;
  for(let i=0;i<segs;i++){const a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);
    if(b[0]===c[0]&&b[1]===c[1])continue;
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
      out.push([0.5*(2*b[0]+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),
                0.5*(2*b[1]+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)]);}}
  if(!closed)out.push([pts[L-1][0],pts[L-1][1]]);
  return out;}
function path(P,closed){g.beginPath();for(let i=0;i<P.length;i++){if(i)g.lineTo(P[i][0],P[i][1]);else g.moveTo(P[i][0],P[i][1]);}if(closed)g.closePath();}
function bbox(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){if(p[0]<a)a=p[0];if(p[1]<b)b=p[1];if(p[0]>c)c=p[0];if(p[1]>d)d=p[1];}return{x:a,y:b,w:c-a,h:d-b};}

function ink(P,o){o=o||{};const w=o.w==null?2.2:o.w,closed=!!o.closed;let sg=1;
  if(closed){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}sg=a>0?1:-1;}
  g.save();g.strokeStyle=o.color||INK;g.lineCap='round';g.globalAlpha=o.alpha==null?1:o.alpha;
  const n=P.length,m=closed?n:n-1,ph=rr(0,10),ph2=rr(0,10);
  for(let i=0;i<m;i++){const p=P[i],q=P[(i+1)%n];const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<1e-6)continue;
    let k;const nz=0.82+0.22*Math.sin(i*0.31+ph)+0.10*Math.sin(i*0.83+ph2);
    if(closed){const d=sg*(dy*SD[0]-dx*SD[1])/l;k=0.42+1.0*Math.max(0,d)+0.12*Math.max(0,-d);}
    else{const t=(i+0.5)/m;k=o.taper===false?1:(o.taper==='end'?1.05-0.9*t:(o.taper==='start'?0.15+0.9*t:0.14+0.95*Math.pow(Math.sin(Math.PI*t),0.55)));}
    g.lineWidth=Math.max(0.45,w*k*nz);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}
  g.restore();}
function sketch(P,closed,amp){amp=amp==null?1.6:amp;g.save();g.strokeStyle='rgba(50,36,28,0.30)';g.lineWidth=0.8;
  for(let k=0;k<2;k++){const a=rr(0,7),b=rr(0,7),f=rr(0.05,0.11);g.beginPath();
    for(let i=0;i<P.length;i++){const x=P[i][0]+Math.sin(i*f+a)*amp+rr(-.3,.3),y=P[i][1]+Math.cos(i*f*1.3+b)*amp+rr(-.3,.3);if(i)g.lineTo(x,y);else g.moveTo(x,y);}
    if(closed)g.closePath();g.stroke();}
  g.restore();}

function paint(P,o){o=o||{};const b=bbox(P);const mn=Math.min(b.w,b.h),mx=Math.max(b.w,b.h);g.save();path(P,true);
  let f=o.fill||'#888';
  if(Array.isArray(f)){const gr=g.createLinearGradient(b.x+b.w*0.25,b.y,b.x+b.w*0.75,b.y+b.h);f.forEach((c,i)=>gr.addColorStop(i/(f.length-1),c));f=gr;}
  g.fillStyle=f;g.globalAlpha=o.alpha==null?1:o.alpha;g.fill();g.globalAlpha=1;g.clip();
  if(o.tex!==false){for(let i=0;i<7;i++){const x=rr(b.x,b.x+b.w),y=rr(b.y,b.y+b.h),r=rr(.18,.5)*mx+2;
    const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,R()<.5?'rgba(25,10,35,0.10)':'rgba(255,240,215,0.11)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr;g.fillRect(b.x-2,b.y-2,b.w+4,b.h+4);}}
  const sh=o.shade==null?0.42:o.shade,dep=(o.depth==null?0.2:o.depth)*mn+1.5;
  const cres=(dx,dy)=>{g.beginPath();g.rect(b.x-60,b.y-60,b.w+120,b.h+120);for(let i=0;i<P.length;i++){const x=P[i][0]+dx,y=P[i][1]+dy;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();};
  if(sh>0){g.save();g.fillStyle=o.shadeColor||('rgba(22,8,38,'+(sh*0.36).toFixed(3)+')');for(const m of[0.55,0.85,1.15,1.5]){cres(-SD[0]*dep*m,-SD[1]*dep*m);g.fill('evenodd');}g.restore();
    if(o.hatch!==false&&mn>26){g.save();cres(-SD[0]*dep*0.9,-SD[1]*dep*0.9);g.clip('evenodd');g.strokeStyle='rgba(20,10,14,'+(o.hatchA||0.30)+')';g.lineWidth=0.75;
      const sp=o.hatchSp||4.6;for(let t=-b.h;t<b.w+b.h;t+=sp){g.beginPath();const j=rr(-1,1);g.moveTo(b.x+t+j,b.y+b.h+2);g.lineTo(b.x+t+b.h*0.55+rr(-2,2),b.y-2);g.stroke();}
      g.restore();}}
  const li=o.light==null?0.22:o.light;
  if(li>0){g.save();g.fillStyle=o.lightColor||('rgba(255,248,225,'+(li*0.5).toFixed(3)+')');for(const m of[0.45,0.8,1.2]){cres(SD[0]*dep*m,SD[1]*dep*m);g.fill('evenodd');}g.restore();}
  g.restore();}

function shape(ctrl,o){o=o||{};const P=o.straight?ctrl:spline(ctrl,true,o.n);paint(P,o);
  if(o.sketch!==false)sketch(P,true,o.amp);
  if(o.ink!==false)ink(P,{closed:true,w:o.w,color:o.inkc});return P;}
function stroke(ctrl,o){o=o||{};const P=o.straight?ctrl:spline(ctrl,false,o.n);ink(P,o);return P;}
function ell(cx,cy,rx,ry,rot,n){const p=[];n=n||10;rot=rot||0;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a)*rx,y=Math.sin(a)*ry;p.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]);}return p;}
function rot(pts,a,ox,oy){ox=ox||0;oy=oy||0;const c=Math.cos(a),s=Math.sin(a);return pts.map(p=>{const q=[ox+(p[0]-ox)*c-(p[1]-oy)*s,oy+(p[0]-ox)*s+(p[1]-oy)*c];if(p[2])q.push(1);return q;});}
function mv(pts,dx,dy,sx,sy){sx=sx==null?1:sx;sy=sy==null?sx:sy;return pts.map(p=>{const q=[p[0]*sx+dx,p[1]*sy+dy];if(p[2])q.push(1);return q;});}
function at(x,y,s,fn){g.save();g.translate(x,y);if(Array.isArray(s))g.scale(s[0],s[1]);else g.scale(s,s);fn();g.restore();}

function limb(a,b,w1,w2,o){o=o||{};const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,bu=o.bulge==null?1.14:o.bulge;
  const q=(t,s,w)=>[a[0]+dx*t+nx*s*w,a[1]+dy*t+ny*s*w],wm=(w1+w2)/2;
  return shape([q(0,.75,w1),q(.28,1,w1*bu),q(.72,1,wm*0.95),q(1,.85,w2),q(1+w2*0.6/l,0,0),q(1,-.85,w2),q(.72,-1,wm*0.95),q(.28,-1,w1*bu),q(0,-.75,w1),q(-w1*0.55/l,0,0)],o);}

function glow(x,y,r,rgb,a,op){g.save();g.globalCompositeOperation=op||'screen';const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba('+rgb+','+(a==null?0.8:a)+')');gr.addColorStop(0.35,'rgba('+rgb+','+(a==null?0.8:a)*0.4+')');gr.addColorStop(1,'rgba('+rgb+',0)');
  g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}
function soft(x,y,rx,ry,rgb,a,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,'rgba('+rgb+','+a+')');gr.addColorStop(0.55,'rgba('+rgb+','+a*0.75+')');gr.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=gr;g.fillRect(-rx,-rx,2*rx,2*rx);g.restore();}
function hex2rgb(h){const n=parseInt(h.slice(1),16);return((n>>16)&255)+','+((n>>8)&255)+','+(n&255);}
function wash(cx,cy,rx,ry,col,o){o=o||{};const n=o.n||5,al=o.a==null?0.34:o.a;const cols=Array.isArray(col)?col:[col];g.save();
  for(let k=0;k<n*3;k++){const a=rr(0,TAU),d=rr(0,.5);soft(cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,rx*rr(.55,.9),ry*rr(.5,.85),hex2rgb(cols[k%cols.length]),al*0.75,rr(0,3));}
  for(let k=0;k<2;k++){const pts=[],m=10;for(let i=0;i<m;i++){const a=i/m*TAU+rr(-.15,.15),r=rr(.7,1.0)*(k?0.8:1);pts.push([cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r]);}
    const P=spline(pts,true,10);g.globalAlpha=al*0.42;g.fillStyle=cols[k%cols.length];path(P,true);g.fill();g.globalAlpha=al*0.5;g.strokeStyle=cols[k%cols.length];g.lineWidth=1.2;g.stroke();}
  g.globalAlpha=al*0.9;g.fillStyle=cols[0];
  for(let i=0;i<16;i++){const a=rr(0,TAU),d=rr(.95,1.22);g.beginPath();g.arc(cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,rr(.8,3.4),0,TAU);g.fill();}
  g.restore();}

// Tirs : clair (or/blanc) et sombre (violet/noir)
function bullet(x,y,r,dark){g.save();
  if(dark){glow(x,y,r*2.6,'190,60,255',0.55);g.fillStyle='#e45cff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#16071f';g.beginPath();g.arc(x,y,r*0.66,0,TAU);g.fill();}
  else{glow(x,y,r*2.6,'255,200,90',0.6);g.fillStyle='#ffc23c';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#fffdf0';g.beginPath();g.arc(x,y,r*0.62,0,TAU);g.fill();}
  g.restore();}

// Texte
const HAND='Z003, "URW Chancery L", cursive';
function note(t,x,y,o){o=o||{};g.save();g.translate(x,y);g.rotate(o.rot==null?rr(-.018,.018):o.rot);const sz=o.size||20;
  g.font=(o.bold?'bold ':'')+sz+'px '+(o.font||HAND);g.fillStyle=o.color||'#2c221c';g.textAlign=o.align||'left';g.textBaseline='alphabetic';
  String(t).split('\n').forEach((l,i)=>{if(o.halo){g.strokeStyle=o.halo;g.lineWidth=4;g.lineJoin='round';g.strokeText(l,0,i*sz*1.08);}g.fillText(l,0,i*sz*1.08);});g.restore();}
function label(t,x,y,o){o=o||{};note(t,x,y,Object.assign({font:'"Fira Sans Condensed","Ubuntu",sans-serif',bold:true,size:22,rot:0},o));}
function arrow(x1,y1,x2,y2,bend,o){o=o||{};const mx=(x1+x2)/2-(y2-y1)*(bend||0.2),my=(y1+y2)/2+(x2-x1)*(bend||0.2);
  const P=spline([[x1,y1],[mx,my],[x2,y2]],false,14);ink(P,{w:o.w||1.5,color:o.color||'#2c221c',taper:'start'});
  const a=Math.atan2(y2-my,x2-mx);for(const d of[-.45,.45]){ink([[x2,y2],[x2-Math.cos(a+d)*9,y2-Math.sin(a+d)*9]],{w:o.w||1.5,color:o.color||'#2c221c',taper:false});}}
function brushLine(x1,y1,x2,y2,col,w){const P=spline([[x1,y1],[(x1+x2)/2,(y1+y2)/2+rr(-3,3)],[x2,y2]],false,20);ink(P,{w:w||5,color:col||INK,taper:'end',alpha:.85});}

function paper(){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#efe4cc');gr.addColorStop(.5,'#e9dcc0');gr.addColorStop(1,'#e0d0b0');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<26;i++){const x=rr(0,W),y=rr(0,H),r=rr(80,300);const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.5?'rgba(150,110,60,0.06)':'rgba(255,250,235,0.10)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);}
  g.strokeStyle='rgba(120,90,50,0.07)';g.lineWidth=0.6;for(let i=0;i<500;i++){const x=rr(0,W),y=rr(0,H),a=rr(0,TAU),l=rr(6,26);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}
function finish(){const v=g.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(70,45,20,0.26)');g.fillStyle=v;g.fillRect(0,0,W,H);
  const im=g.getImageData(0,0,W,H),d=im.data;let s=99991;for(let i=0;i<d.length;i+=4){s=(Math.imul(s,1103515245)+12345)>>>0;const n=((s>>>16)&255)/255*14-7;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}g.putImageData(im,0,0);}

// Squelette humain en unités de tête (8 têtes = proportions héroïques)
function rig(o){const u=o.h/(o.heads||8),b=o.build||{};const sh=(b.sh==null?1.15:b.sh)*u,hp=(b.hip==null?0.52:b.hip)*u;
  const lean=o.lean||0,tl=(b.torso==null?2.55:b.torso)*u,la=(b.leg==null?1:b.leg),aa=(b.arm==null?1:b.arm);
  const dir=(p,a,l)=>[p[0]+Math.sin(a)*l,p[1]+Math.cos(a)*l];
  const pel=[o.x,0];const neck=[pel[0]+Math.sin(lean)*tl,pel[1]-Math.cos(lean)*tl];const ht=lean+(o.headTilt||0);
  const hd=[neck[0]+Math.sin(ht)*0.74*u,neck[1]-Math.cos(ht)*0.74*u];const ti=o.tilt||0;
  const sdp=0.28+(o.shDrop||0);const sc=[neck[0]-Math.sin(lean)*sdp*u,neck[1]+Math.cos(lean)*sdp*u];
  const J={u,pel,neck,hd,lean,ht,sh,hp,
    sL:[sc[0]-sh*Math.cos(ti),sc[1]-sh*Math.sin(ti)],sR:[sc[0]+sh*Math.cos(ti),sc[1]+sh*Math.sin(ti)],
    hL:[pel[0]-hp,pel[1]+0.1*u],hR:[pel[0]+hp,pel[1]+0.1*u]};
  const aL=o.aL||[-.12,-.05],aR=o.aR||[.12,.05],lL=o.lL||[-.06,-.02],lR=o.lR||[.06,.02];
  J.eL=dir(J.sL,aL[0],1.5*u*aa);J.wL=dir(J.eL,aL[1],1.3*u*aa);J.eR=dir(J.sR,aR[0],1.5*u*aa);J.wR=dir(J.eR,aR[1],1.3*u*aa);
  J.kL=dir(J.hL,lL[0],2.0*u*la);J.fL=dir(J.kL,lL[1],1.95*u*la);J.kR=dir(J.hR,lR[0],2.0*u*la);J.fR=dir(J.kR,lR[1],1.95*u*la);
  const dy=o.y-0.12*u-Math.max(J.fL[1],J.fR[1]);for(const k in J){if(Array.isArray(J[k]))J[k]=[J[k][0],J[k][1]+dy];}
  J.T=(lx,ly)=>{const c=Math.cos(lean),s=Math.sin(lean);return[J.pel[0]+lx*u*c-ly*u*s,J.pel[1]+lx*u*s+ly*u*c];};// repère du torse (y vers le bas, origine bassin)
  J.Hd=(lx,ly)=>{const c=Math.cos(ht),s=Math.sin(ht);return[J.hd[0]+lx*u*c-ly*u*s,J.hd[1]+lx*u*s+ly*u*c];};
  return J;}
function torso(J,o){o=o||{};const s=J.sh/J.u,wa=o.waist==null?0.62:o.waist,hi=J.hp/J.u+0.3,T=J.T,ch=o.chest==null?0.92:o.chest;
  return shape([T(-0.28,-2.62),T(-s*0.75,-2.42),T(-s*1.02,-2.2),T(-s*ch,-1.6),T(-wa,-0.75),T(-hi,0.05),T(-hi*0.75,0.5),T(0,0.72),T(hi*0.75,0.5),T(hi,0.05),T(wa,-0.75),T(s*ch,-1.6),T(s*1.02,-2.2),T(s*0.75,-2.42),T(0.28,-2.62)],o);}
function arm(J,sd,o,oh){o=o||{};const u=J.u,w=(o.wd||1);const s=J['s'+sd],e=J['e'+sd],h=J['w'+sd];
  limb(s,e,0.36*u*w,0.27*u*w,Object.assign({bulge:1.2},o));limb(e,h,0.27*u*w,0.19*u*w,Object.assign({bulge:1.18},o.fore||o));
  if(oh!==false){const d=Math.atan2(h[1]-e[1],h[0]-e[0]);shape(ell(h[0]+Math.cos(d)*0.2*u,h[1]+Math.sin(d)*0.2*u,0.27*u*w,0.2*u*w,d),Object.assign({},oh||o,{hatch:false}));}}
function leg(J,sd,o,ob){o=o||{};const u=J.u,w=(o.wd||1);const hh=J['h'+sd],k=J['k'+sd],f=J['f'+sd];
  limb(hh,k,0.5*u*w,0.33*u*w,Object.assign({bulge:1.12},o));limb(k,f,0.34*u*w,0.2*u*w,Object.assign({bulge:1.22},o.shin||o));
  if(ob!==false){const dx=(ob&&ob.dir)||(sd==='L'?-1:1);shape([[f[0]-dx*0.2*u,f[1]-0.2*u],[f[0]+dx*0.25*u,f[1]-0.12*u],[f[0]+dx*0.72*u,f[1]+0.06*u],[f[0]+dx*0.7*u,f[1]+0.2*u],[f[0]-dx*0.25*u,f[1]+0.2*u],[f[0]-dx*0.3*u,f[1]]],Object.assign({},ob||o,{hatch:false}));}}
function neckHead(J,o,on){o=o||{};const u=J.u,Hd=J.Hd,w=o.hw||1;limb(J.Hd(0,0.3),[J.neck[0],J.neck[1]+0.2*u],0.24*u*(o.nw||1),0.3*u*(o.nw||1),Object.assign({},on||o,{bulge:1,hatch:false}));
  return shape([Hd(0,-0.54),Hd(0.3*w,-0.46),Hd(0.4*w,-0.1),Hd(0.36*w,0.2),Hd(0.2*w,0.45),Hd(0,0.55),Hd(-0.2*w,0.45),Hd(-0.36*w,0.2),Hd(-0.4*w,-0.1),Hd(-0.3*w,-0.46)],o);}
function face(J,o){o=o||{};const u=J.u,Hd=J.Hd,d=o.dir||0,c=o.color||INK,m=o.mood||0;// mood>0 sévère, <0 doux
  for(const s of[-1,1]){const ex=d*0.1+s*0.17;
    stroke([Hd(ex-s*0.11,-0.12+m*0.05*1),Hd(ex,-0.17),Hd(ex+s*0.12,-0.13-m*0.06)],{w:u*0.045,color:c});
    stroke([Hd(ex-0.09,-0.02),Hd(ex,-0.05),Hd(ex+0.09,-0.02)],{w:u*0.05,color:c});
    g.fillStyle=o.eye||c;const e=Hd(ex+d*0.02,-0.015);g.beginPath();g.arc(e[0],e[1],u*0.035,0,TAU);g.fill();}
  stroke([Hd(d*0.12+0.02,-0.02),Hd(d*0.16+0.05,0.16),Hd(d*0.12-0.02,0.19)],{w:u*0.03,color:c,alpha:.8});
  stroke([Hd(d*0.1-0.1,0.33+(m>0?0.01:0)),Hd(d*0.1,0.32-(m<0?-0.02:0)),Hd(d*0.1+0.1,0.33+(m>0?0.01:-0.02))],{w:u*0.035,color:o.lip||c});}

// Silhouette du héros pour l'échelle (provisoire : masque, écharpe)
function heroSil(h){const J=rig({x:0,y:0,h:h,aL:[-.25,.1],aR:[.3,-.2],lL:[-.16,-.04],lR:[.14,.04],build:{sh:1.1}});
  const o={fill:'#23222e',ink:false,sketch:false,tex:false,shade:0,light:0};
  shape([J.T(0.2,-2.5),[J.neck[0]+h*0.3,J.neck[1]-h*0.04],[J.neck[0]+h*0.42,J.neck[1]+h*0.06,1],[J.neck[0]+h*0.24,J.neck[1]+h*0.05],J.T(0.1,-2.2)],Object.assign({},o,{fill:'#c8312b'}));
  leg(J,'L',o);leg(J,'R',o);arm(J,'L',o);torso(J,o);neckHead(J,o);arm(J,'R',o);
  g.fillStyle='#f4efe2';const e=J.Hd(0.05,-0.03);g.fillRect(e[0]-h*0.03,e[1]-h*0.006,h*0.06,h*0.012);}
function scaleMark(x,y,hh,ratio,fn,txt){// mini comparaison de taille
  at(x,y,1,()=>heroSil(hh));note(txt,x-16,y-hh-7,{size:17,rot:0,color:'#7a2a22'});g.save();g.strokeStyle='rgba(40,30,25,.55)';g.lineWidth=1;g.beginPath();g.moveTo(x-16,y+2);g.lineTo(x+hh*ratio*1.6+40,y+2);g.stroke();g.restore();fn();}

function ribbon(sp,wf,o){const P=spline(sp,false,12),L=[],Rr=[];const n=P.length;
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const w=wf(i/(n-1));L.push([P[i][0]-dy/l*w,P[i][1]+dx/l*w]);Rr.push([P[i][0]+dy/l*w,P[i][1]-dx/l*w]);}
  const out=L.concat(Rr.reverse());paint(out,o);if(o.sketch!==false)sketch(out,true);if(o.ink!==false)ink(out,{closed:true,w:o.w});return{P,out};}
function neon(pts,rgb,w){const P=spline(pts,false,10);g.save();g.lineCap='round';g.lineJoin='round';
  for(const q of[[w*4,.16],[w*2.2,.35],[w,1]]){g.strokeStyle='rgba('+rgb+','+q[1]+')';g.lineWidth=q[0];path(P,false);g.stroke();}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=Math.max(0.8,w*0.35);path(P,false);g.stroke();g.restore();}
function panel(x,y,w,h,r){g.save();g.beginPath();g.roundRect(x,y,w,h,r||10);const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#1c1830');gr.addColorStop(1,'#0c0a16');g.fillStyle=gr;g.fill();g.restore();
  const P=[[x+3,y],[x+w-3,y],[x+w,y+3],[x+w,y+h-3],[x+w-3,y+h],[x+3,y+h],[x,y+h-3],[x,y+3]];ink(P,{closed:true,w:2.4});sketch(P,true,1.2);}
