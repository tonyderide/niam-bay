/* éléments de décor et de vie, vus en plongée à trois quarts */
function roofT(x,y,w,d,o={}){const c=o.col||'#56617d',fl=o.fl??7,ry=y-d*.56,by=y-d,g=o.gap||6.5;
 paint([[x+5,by],[x+w-5,by],[x+w+1,ry],[x-1,ry]],lt(c,.2),{grad:[lt(c,.3),lt(c,.1)]});
 for(let tx=x+6;tx<x+w-4;tx+=g)thin(tx,by+1,tx+(tx-(x+w/2))/(w/2)*-3,ry-1,dk(c,.5),.9,.6);
 const fr=[[x-1,ry],[x+w+1,ry],[x+w+fl,y-3],[x+w*.75,y+.5],[x+w*.25,y+.5],[x-fl,y-3]];
 paint(fr,c,{grad:[lt(c,.12),c,dk(c,.22)]});
 for(let tx=x+2;tx<x+w;tx+=g){const k=(tx-(x+w/2))/(w/2);thin(tx,ry+2,tx+k*fl*.95,y-1.5-Math.abs(k)*1.5,dk(c,.6),1,.8);thin(tx+2.4,ry+2,tx+2.4+k*fl*.95,y-2-Math.abs(k)*1.5,lt(c,.5),.8,.4)}
 for(const k of[.2,.4,.6,.8,.93])thin(x-fl*k,ry+(y-ry)*k,x+w+fl*k,ry+(y-ry)*k,dk(c,.5),.7,.45);
 if(o.moss)for(let i=0;i<o.moss;i++)glow(rr(x,x+w),rr(ry+4,y-4),rr(5,12),'#7f9a52',.35,'source-over');
 if(o.snow)0;
 ink([[x-fl,y-3],[x+w*.25,y+.6],[x+w*.75,y+.6],[x+w+fl,y-3]],{w:3,color:dk(c,.62),taper:.3});
 ink([[x-3,ry],[x+w+3,ry]],{w:4.6,color:dk(c,.55),taper:.2,straight:1});thin(x-2,ry-1.6,x+w+2,ry-1.6,lt(c,.55),1,.7);
 ln(x-1,ry,x-fl,y-3,{w:1.7});ln(x+w+1,ry,x+w+fl,y-3,{w:1.7});ln(x+5,by,x-1,ry,{w:1.3});ln(x+w-5,by,x+w+1,ry,{w:1.3});ln(x+5,by,x+w-5,by,{w:1.5});
 blob(ell(x-3,ry,2.6,2.6,7),dk(c,.5),{line:.8,tex:0});blob(ell(x+w+3,ry,2.6,2.6,7),dk(c,.5),{line:.8,tex:0})}
function eaveShadow(x,y,w,h=12){ctx.save();ctx.globalCompositeOperation='multiply';const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(40,22,60,.55)');g.addColorStop(1,'rgba(40,22,60,0)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.restore()}
function wall(x,y,w,h,col,o={}){paint(rect(x,y-h,w,h),col,{grad:[dk(col,.2),col,lt(col,.08)]});
 if(o.planks)for(let px=x+rr(4,8);px<x+w-3;px+=rr(5,9))thin(px,y-h,px,y-3,dk(col,.55),.6,.4);
 if(o.plaster){paint(rect(x+4,y-h+2,w-8,h*.5),o.plaster,{tex:1,edge:0,alpha:.95})}
 for(const px of(o.posts||[0,1]))paint(rect(x+px*(w-4),y-h,4,h),dk(col,.5),{tex:0});
 paint(rect(x,y-4,w,4),'#8a8072',{tex:0});
 ln(x,y-h,x,y,{w:1.7});ln(x+w,y-h,x+w,y,{w:1.7});ln(x-2,y,x+w+2,y,{w:2.1})}
function lattice(x,y,w,h,nx,ny,col,a=.8){for(let i=1;i<nx;i++)thin(x+w*i/nx,y,x+w*i/nx,y+h,col,.8,a);for(let j=1;j<ny;j++)thin(x,y+h*j/ny,x+w,y+h*j/ny,col,.8,a)}
function shoji(x,y,w,h,o={}){const nx=o.nx||Math.max(2,Math.round(w/7)),ny=o.ny||3;paint(rect(x-1.5,y-1.5,w+3,h+3),'#35221a',{tex:0});paint(rect(x,y,w,h),o.lit?'#f4d79a':'#cfc5ae',{tex:0});lattice(x,y,w,h,nx,ny,'#35221a');
 if(o.lit){light(x+w/2,y+h+4,o.r||50,o.lc||'#ffb060',o.a||.7);emit(()=>{paint(rect(x,y,w,h),'#ffd98a',{grad:['#fff1c4','#ffc670'],tex:0});if(o.sil)o.sil();lattice(x,y,w,h,nx,ny,'#4a2c16',.9);glow(x+w/2,y+h/2,w*.9,'#ffb85a',.3)})}}
function door(x,y,w,h,col='#4a2f20'){paint(rect(x,y,w,h),col,{grad:[dk(col,.3),col]});lattice(x,y,w,h,Math.round(w/4),2,dk(col,.6),.9);ln(x+w/2,y,x+w/2,y+h,{w:1.3});outline(rect(x,y,w,h),{w:1.2})}
function noren(x,y,w,h,col,o={}){const n=o.n||3,pw=w/n;ln(x-3,y,x+w+3,y,{w:2,color:'#2a1a12'});for(let i=0;i<n;i++){const a=x+i*pw+.6,b=a+pw-1.2,sw=rr(-1.5,1.5);const p=[[a,y+1],[b,y+1],[b+sw,y+h+rr(-1,1)],[(a+b)/2+sw,y+h+rr(-2,1)],[a+sw,y+h+rr(-1,1)]];paint(p,col,{grad:[lt(col,.1),dk(col,.15)],tex:0});outline(p,{w:.8,alpha:.8});thin((a+b)/2,y+3,(a+b)/2+sw,y+h-2,dk(col,.4),.6,.4)}
 if(o.mark!==0){const cx=x+w/2,cy=y+h*.5;ink(ell(cx,cy,h*.22,h*.22,8),{closed:1,w:1.4,color:'#f3ead6',amp:.2});if(o.mark!=1)thin(cx-h*.1,cy,cx+h*.1,cy,'#f3ead6',1.3,.95)}}
function glyphs(x,y,s,n,col,vert=1){for(let i=0;i<n;i++){const cx=x+(vert?0:i*s*1.15),cy=y+(vert?i*s*1.15:0),k=1+Math.floor(rnd()*3);for(let j=0;j<=k;j++){const h=rnd()<.5;ink([[cx+rr(-.45,.0)*s,cy+rr(-.45,.3)*s],[cx+rr(-.2,.2)*s,cy+rr(-.2,.2)*s],[cx+rr(.1,.45)*s,cy+rr(-.3,.45)*s]],{w:s*.2,color:col,amp:0,taper:.7})}}}
function signV(x,y,w,h,col,o={}){paint(rect(x,y,w,h),col,{grad:[lt(col,.1),dk(col,.12)]});outline(rect(x,y,w,h),{w:1.3});if(o.txt){[...o.txt].forEach((ch,i)=>txt(ch,x+w/2,y+(i+1)*(h-4)/o.txt.length,{size:o.size||w*.95,color:o.tc||'#1b1412',align:'center',style:'normal',weight:'bold',font:'"Ubuntu","Fira Sans",sans-serif'}))}else glyphs(x+w/2,y+w*.7,w*.7,Math.floor((h-4)/(w*.8)),o.tc||'#1b1412')}
function lantern(x,y,r,o={}){const col=o.col||'#df3a22',ry=r*(o.tall||1.25);const d=em=>{thin(x,y-ry-(o.hang??5),x,y-ry,'#1b1412',1,.9);
  paint(ell(x,y,r,ry,10),col,{smooth:1,tex:0,grad:em?[lt(col,.25),mix(col,'#ffd070',.55),col]:[lt(col,.15),col,dk(col,.3)]});
  for(const k of[-.5,0,.5])thin(x-r*Math.sqrt(1-k*k*.9),y+k*ry,x+r*Math.sqrt(1-k*k*.9),y+k*ry,dk(col,.45),.6,.5);
  ink(ell(x,y,r,ry,10),{closed:1,w:1,alpha:.85,amp:.2});paint(rect(x-r*.55,y-ry-1.5,r*1.1,2.8),'#1b1412',{tex:0});paint(rect(x-r*.5,y+ry-1.3,r,2.6),'#1b1412',{tex:0});thin(x,y+ry+1,x,y+ry+5,'#d9a13a',1.1,.95);
  if(o.mark)thin(x-r*.3,y,x+r*.3,y,'#1b1412',1.4,.9)};
 d(0);if(o.lit!==0){light(x,y+r*1.5,o.R||r*8,o.lc||'#ff9648',o.a||.75);emit(()=>{d(1);glow(x,y,r*2.8,o.lc||'#ffae5a',.5)})}}
function stringLanterns(x1,y1,x2,y2,n,sag,o={}){const P=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t+sag*4*t*(1-t)];ink([P(0),P(.25),P(.5),P(.75),P(1)],{w:1,color:'#1b1412',taper:.1,amp:0});
 for(let i=0;i<n;i++){const t=(i+.5)/n,[px,py]=P(t);lantern(px+rr(-.8,.8),py+(o.r||4.5)*1.25+4,o.r||4.5,{...o,col:o.cols?o.cols[i%o.cols.length]:o.col,hang:4})}}
function pole(x,y,h,o={}){softShadow(x+3,y,7,2.5,.35);ink([[x,y],[x+.6,y-h*.5],[x+.3,y-h]],{w:3.4,color:'#3f332f',taper:.12,amp:.2});thin(x-.8,y-2,x-.5,y-h+2,'#8a7a6a',.8,.5);
 for(const k of[5,12]){ln(x-11,y-h+k,x+11,y-h+k,{w:2.2,color:'#3f332f',taper:.2});for(const dx of[-10,-4,4,10])blob(ell(x+dx,y-h+k-2,1.2,1.5,6),'#c8c2b4',{line:0,tex:0})}
 if(o.box!==0){paint(rect(x+2.5,y-h+19,7,11),'#70767a',{tex:0});outline(rect(x+2.5,y-h+19,7,11),{w:1})}
 if(o.lamp){ln(x,y-h+26,x-12,y-h+24,{w:1.6});lantern(x-12,y-h+29,3,{col:'#f0e2b0',lc:'#ffd38a',R:60,tall:.8,hang:2})}}
function wire(x1,y1,x2,y2,sag=7,a=.75,w=.9){ink([[x1,y1],[(x1+x2)/2,(y1+y2)/2+sag],[x2,y2]],{w,color:'#17121a',alpha:a,taper:.1,amp:0})}
function laundry(x1,y1,x2,y2,n,sag=5){const P=t=>[x1+(x2-x1)*t,y1+(y2-y1)*t+sag*4*t*(1-t)];wire(x1,y1,x2,y2,sag,.8);
 for(let i=0;i<n;i++){const[px,py]=P((i+.6)/(n+.2)),c=pick(['#f2efe6','#9db7d6','#e6b0a0','#f0d98c','#b8d4b0','#d6d0e8']),k=rnd(),sw=rr(-1.5,1.5);
  let p;if(k<.4)p=[[px-5,py],[px-2,py+1],[px+2,py+1],[px+5,py],[px+7,py+5],[px+4,py+6],[px+4+sw,py+13],[px-4+sw,py+13],[px-4,py+6],[px-7,py+5]];
  else if(k<.75)p=[[px-4,py],[px+4,py],[px+4+sw,py+rr(9,14)],[px-4+sw,py+rr(9,14)]];else p=[[px-4,py],[px+4,py],[px+5+sw,py+14],[px+1+sw,py+14],[px,py+5],[px-1+sw,py+14],[px-5+sw,py+14]];
  paint(p,c,{tex:0,grad:[c,dk(c,.14)]});outline(p,{w:.8,alpha:.8})}}
function steam(x,y,s=1,a=.5){for(let i=0;i<8;i++){const t=i/7;glow(x+Math.sin(t*5+x)*9*s*t+rr(-2,2),y-t*48*s,(6+t*17)*s,'#ffffff',a*(1-t*.8),'screen')}
 ink([[x-3*s,y-6*s],[x+5*s,y-17*s],[x-4*s,y-29*s],[x+4*s,y-43*s]],{w:1.1,color:'#ffffff',alpha:.4});ink([[x+4*s,y-10*s],[x+9*s,y-20*s],[x+3*s,y-33*s]],{w:.8,color:'#ffffff',alpha:.3})}
function plant(x,y,s=1,col='#4f7d45',pot='#9a5a3c'){softShadow(x+2,y,6*s,2*s,.3);paint([[x-3.5*s,y-6*s],[x+3.5*s,y-6*s],[x+2.6*s,y],[x-2.6*s,y]],pot,{tex:0,ink:1});
 for(let i=0;i<7;i++){const a=-1.57+rr(-1.2,1.2),l=rr(6,11)*s;ink([[x,y-6*s],[x+Math.cos(a)*l*.6,y-6*s+Math.sin(a)*l*.7],[x+Math.cos(a)*l,y-6*s+Math.sin(a)*l*.85]],{w:2.2*s,color:rnd()<.5?col:lt(col,.2),taper:.85})}}
function crate(x,y,w,h,col='#a67c4e'){softShadow(x+w/2+3,y,w*.7,3,.35);paint(rect(x,y-h,w,h),col,{grad:[lt(col,.15),dk(col,.15)]});paint([[x,y-h],[x+w,y-h],[x+w-2,y-h-4],[x+2,y-h-4]],lt(col,.25),{tex:0});outline(rect(x,y-h,w,h),{w:1.2});thin(x,y-h/2,x+w,y-h/2,INK,.7,.5);thin(x+w/2,y-h,x+w/2,y,INK,.7,.4)}
function person(x,y,o={}){const h=o.h||40,d=o.dir||1,ph=o.ph??rr(0,6),top=o.top||'#3b4a6b',bot=o.bot||'#2a2a38',skin=o.skin||'#e0b08e',hair=o.hair||'#1d1512',G=o.ghost;
 const shY=y-h*.80,hipY=y-h*.46,hy=y-h*.905,hr=h*.078,sw=h*(o.fem?.115:.145),hw=h*.085,st=Math.sin(ph)*h*.10*(o.still?0.2:1);
 if(G){ctx.save();ctx.globalAlpha=G}else softShadow(x+3,y+1,h*.24,h*.07,.42);
 const C=c=>G?'#cfe0ff':c;
 if(o.robe){const p=[[x-hw*1.1,hipY-h*.1],[x+hw*1.1,hipY-h*.1],[x+hw*1.5,y-1.5],[x-hw*1.5,y-1.5]];paint(p,C(top),{tex:0,grad:G?null:[top,dk(top,.25)]});outline(p,{w:1,alpha:.85});blob(ell(x-hw*.7,y-.5,2,1.2,6),'#221814',{line:0,tex:0});blob(ell(x+hw*.7,y-.5,2,1.2,6),'#221814',{line:0,tex:0})}
 else{for(const k of[-1,1]){const fx=x+k*hw*.55+k*st*d;ink([[x+k*hw*.5,hipY],[x+k*hw*.55+k*st*d*.4,(hipY+y)/2],[fx,y-1]],{w:h*.092,color:C(bot),taper:.25,amp:0});if(!G)blob(ell(fx+d*1.2,y-.5,2.4,1.3,6),'#17110f',{line:0,tex:0})}}
 const tp=[[x-sw,shY],[x+sw,shY],[x+hw*1.05,hipY+2],[x-hw*1.05,hipY+2]];
 for(const k of[-1,1]){const hx=x+k*(sw+1)-k*st*d*.9;ink([[x+k*sw*.92,shY+1.5],[x+k*(sw+1.5),shY+h*.17],[hx,shY+h*.34]],{w:h*.07,color:C(dk(top,.12)),taper:.3,amp:0});if(!G)blob(ell(hx,shY+h*.355,1.5,1.5,6),skin,{line:0,tex:0})}
 paint(tp,C(top),{tex:0,grad:G?null:[lt(top,.12),dk(top,.18)]});outline(tp,{w:1.05,alpha:.9});
 if(o.obi)paint(rect(x-hw*1.1,hipY-h*.12,hw*2.2,h*.07),o.obi,{tex:0});
 if(o.bag){paint(rect(x+d*hw*1.2-3,hipY-3,6,7),o.bag,{tex:0,ink:.9})}
 paint(rect(x-1.3,shY-h*.05,2.6,h*.05),C(skin),{tex:0});
 blob(ell(x,hy,hr,hr*1.08,9),C(skin),{line:.9,tex:0});
 if(!G){if(o.bald)0;else{paint(ell(x-d*.5,hy-hr*.42,hr*1.08,hr*.82,9),hair,{smooth:1,tex:0});if(o.long)paint([[x-hr*1.1,hy-hr*.4],[x+hr*1.1,hy-hr*.4],[x+hr*1.15,hy+hr*2.2],[x-hr*1.15,hy+hr*2.2]],hair,{tex:0,alpha:d>0?1:.95});if(o.bun)blob(ell(x,hy-hr*1.35,hr*.5,hr*.45,7),hair,{line:0,tex:0})}
  if(o.long)blob(ell(x+d*.4,hy+hr*.2,hr*.72,hr*.8,8),skin,{line:0,tex:0})}
 if(o.hat){const p=[[x-hr*2.6,hy-hr*.1],[x,hy-hr*2.1],[x+hr*2.6,hy-hr*.1],[x,hy+hr*.5]];paint(p,C(o.hat),{tex:0,grad:G?null:[lt(o.hat,.2),dk(o.hat,.2)]});outline(p,{w:1});thin(x,hy-hr*2.1,x,hy+hr*.4,INK,.6,.4)}
 if(o.umb){const uy=hy-hr*2.3,rx=h*.36,ry=h*.17;thin(x+d*2,shY+h*.3,x+d*2,uy,'#2a1a12',1.2,.9);const p=ell(x+d*2,uy,rx,ry,12);paint(p,o.umb,{smooth:1,tex:0,alpha:o.umbA||1,grad:[lt(o.umb,.25),dk(o.umb,.2)]});for(let i=0;i<8;i++){const a=i/8*6.283;thin(x+d*2,uy-ry*.25,x+d*2+Math.cos(a)*rx,uy+Math.sin(a)*ry,dk(o.umb,.5),.6,.6)}ink(p,{closed:1,w:1.1,alpha:.85})}
 if(o.carry)o.carry(x,shY,hipY,d);
 if(G)ctx.restore()}
function chain(pts,o={}){const p=smooth(pts,false,10);ink(pts,{w:1.6,color:'#20180f',taper:.1,amp:0});for(let i=0;i<p.length;i+=2){ctx.fillStyle=i%4?'#f1e2b8':'#8f8470';ctx.beginPath();ctx.arc(p[i][0],p[i][1],.9,0,6.3);ctx.fill()}
 const b=p[p.length-1],a=p[p.length-4],an=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(an),s=Math.sin(an);const bl=[[b[0]+c*9,b[1]+s*9],[b[0]-s*2.6,b[1]+c*2.6],[b[0]-c*2,b[1]-s*2],[b[0]+s*2.6,b[1]-c*2.6]];paint(bl,'#e8edf2',{tex:0,grad:['#ffffff','#9aa6b6']});outline(bl,{w:.9})}
function hero(x,y,o={}){const h=o.h||54,d=o.dir||1,om=o.state=='ombre',suit=om?'#17132a':'#272450',acc=om?'#a678ff':'#ffd060',sc=om?'#6d3fd0':'#d0342a';
 const shY=y-h*.80,hipY=y-h*.47,hy=y-h*.90,hr=h*.074,sw=h*.175,hw=h*.08;
 softShadow(x+4,y+1,h*.3,h*.08,.5);
 ink([[x-d*2,shY+1],[x-d*h*.28,shY-h*.07],[x-d*h*.5,shY+h*.08],[x-d*h*.74,shY-h*.02],[x-d*h*.92,shY+h*.1]],{w:h*.085,color:sc,taper:.65,amp:0});
 ink([[x-d*2,shY+2],[x-d*h*.22,shY+h*.1],[x-d*h*.42,shY+h*.22],[x-d*h*.62,shY+h*.18]],{w:h*.06,color:dk(sc,.25),taper:.7,amp:0});
 for(const k of[-1,1]){const fx=x+k*h*.10+d*k*1;ink([[x+k*hw*.5,hipY],[x+k*h*.085,(hipY+y)/2-1],[fx,y-2]],{w:h*.105,color:suit,taper:.22,amp:0});paint([[fx-3,y-h*.17],[fx+3,y-h*.17],[fx+3.5+d,y],[fx-3,y]],dk(suit,.3),{tex:0});thin(fx-3,y-h*.17,fx+3,y-h*.17,acc,1.1,.9)}
 const tp=[[x-sw,shY],[x-sw*.35,shY-h*.03],[x+sw*.35,shY-h*.03],[x+sw,shY],[x+hw*1.15,hipY-h*.06],[x+hw,hipY+2],[x-hw,hipY+2],[x-hw*1.15,hipY-h*.06]];
 // bras arrière
 ink([[x-d*sw*.92,shY+2],[x-d*(sw+3),shY+h*.17],[x-d*(sw-1),shY+h*.31]],{w:h*.085,color:dk(suit,.1),taper:.25,amp:0});
 paint(tp,suit,{tex:0,grad:[lt(suit,.2),suit,dk(suit,.3)]});outline(tp,{w:1.3});
 thin(x-sw*.6,shY+3,x,hipY-h*.1,acc,1.2,.9);thin(x+sw*.6,shY+3,x,hipY-h*.1,acc,1.2,.9);
 paint(rect(x-hw*1.1,hipY-h*.05,hw*2.2,h*.045),acc,{tex:0});
 for(const k of[-1,1])blob(ell(x+k*sw*.92,shY+1.5,h*.055,h*.045,7),lt(suit,.25),{line:.8,tex:0});
 // bras qui tient la chaîne
 const hx=x+d*(sw+h*.2),hyy=shY+h*.06;ink([[x+d*sw*.92,shY+2],[x+d*(sw+h*.09),shY+h*.1],[hx,hyy]],{w:h*.085,color:suit,taper:.25,amp:0});blob(ell(hx,hyy,2.2,2.2,6),acc,{line:.8,tex:0});
 if(o.whip)chain([[hx,hyy],...o.whip.map(q=>[x+q[0],y+q[1]])]);
 // tête : capuche + masque à deux visages
 blob(ell(x,hy,hr*1.18,hr*1.25,9),suit,{line:1.1,tex:0});
 const m=ell(x+d*.6,hy+hr*.18,hr*.82,hr*.86,9);paint(m,'#f4efe2',{smooth:1,tex:0});ctx.save();path(m,1);ctx.clip();ctx.fillStyle='#17132a';ctx.fillRect(x+d*.6,hy-hr*2,hr*2,hr*4);ctx.restore();ink(m,{closed:1,w:.8,amp:.1});
 emit(()=>{glow(x,y-h*.5,h*.75,acc,om?.22:.16);ctx.fillStyle=acc;ctx.fillRect(x+d*.6-hr*.55,hy+hr*.05,hr*.4,1.3);ctx.fillRect(x+d*.6+hr*.15,hy+hr*.05,hr*.4,1.3)})}
function cat(x,y,s=1,col='#2a2422',pose='sit',d=1){softShadow(x+1,y+.5,7*s,2.4*s,.38);const L={line:.9,tex:0},ears=(cx,cy,r)=>{for(const k of[-1,1])paint([[cx+k*r*.95,cy-r*.3],[cx+k*r*.75,cy-r*1.55],[cx+k*r*.1,cy-r*.8]],col,{tex:0,ink:.8})};
 if(pose=='sit'){ink([[x-d*3*s,y-1.2*s],[x-d*8*s,y-1*s],[x-d*10*s,y-5*s],[x-d*8.5*s,y-8*s]],{w:2*s,color:col,taper:.5,amp:0});blob(ell(x,y-4.2*s,3.6*s,4.4*s,9),col,L);ears(x+d*1.2*s,y-10*s,2.7*s);blob(ell(x+d*1.2*s,y-10*s,2.7*s,2.5*s,8),col,L);thin(x+d*.2*s,y-10*s,x+d*.9*s,y-10*s,'#ffe27a',1*s,.95);thin(x+d*1.7*s,y-10*s,x+d*2.4*s,y-10*s,'#ffe27a',1*s,.95)}
 else if(pose=='walk'){ink([[x-d*6*s,y-6*s],[x-d*10*s,y-9*s],[x-d*10.5*s,y-14*s]],{w:1.9*s,color:col,taper:.5,amp:0});for(const k of[-4.5,-2.5,2.5,4.8])thin(x+k*s,y-4*s,x+(k+(k>0?1:-1)*d*.8)*s,y,col,1.7*s,1);blob(ell(x,y-5.6*s,6.2*s,2.9*s,10),col,L);ears(x+d*6.8*s,y-8*s,2.5*s);blob(ell(x+d*6.8*s,y-8*s,2.6*s,2.4*s,8),col,L)}
 else{ink([[x-d*5*s,y-2*s],[x-d*6.5*s,y+.5*s],[x-d*1*s,y+1.2*s],[x+d*3*s,y+.6*s]],{w:1.9*s,color:col,taper:.5,amp:0});blob(ell(x,y-2.6*s,5.6*s,3.1*s,10),col,L);ears(x+d*3.8*s,y-3.6*s,2.4*s);blob(ell(x+d*3.8*s,y-3.6*s,2.5*s,2.2*s,8),col,L)}}
function tree(x,y,r,cols,o={}){softShadow(x+r*.3,y+3,r*1.05,r*.34,.45);ink([[x,y],[x+rr(-2,2),y-r*.5],[x+rr(-3,3),y-r*1.05]],{w:r*.22,color:o.trunk||'#3f2a20',taper:.3});ink([[x,y-r*.5],[x-r*.3,y-r*.85]],{w:r*.09,color:o.trunk||'#3f2a20'});ink([[x,y-r*.6],[x+r*.32,y-r*.95]],{w:r*.08,color:o.trunk||'#3f2a20'});
 const cy0=y-r*1.3,n=o.n||16;
 for(let pass=0;pass<3;pass++)for(let i=0;i<n;i++){const a=rr(0,6.283),k=Math.sqrt(rnd())*(pass==2?.62:.82),cx=x+Math.cos(a)*r*k+(pass-1)*-r*.08,cy=cy0+Math.sin(a)*r*k*.66+(1-pass)*r*.16,c=cols[i%cols.length],rad=r*rr(.2,.36)*(pass==2?.8:1),col=pass==0?dk(c,.42):pass==1?c:lt(c,.3);
   paint(ell(cx,cy,rad,rad*.78,8,rr(0,6)).map(q=>[q[0]+rr(-2.5,2.5),q[1]+rr(-2.5,2.5)]),col,{smooth:1,tex:0,alpha:pass==2?.85:.96})}
 for(let i=0;i<r*2.2;i++){const a=rr(0,6.3),k=Math.sqrt(rnd())*.95,px=x+Math.cos(a)*r*k,py=cy0+Math.sin(a)*r*k*.68,c=cols[Math.floor(rnd()*cols.length)];ink([[px,py],[px+rr(-3,3),py+rr(1,3.5)]],{w:2.2,color:rnd()<.5?lt(c,.45):dk(c,.3),taper:.9,amp:0,alpha:.8})}
 for(let i=0;i<5;i++){const a=rr(2.4,6.6);ink([0,.35,.7].map(t=>[x+Math.cos(a+t)*r*.92,cy0+Math.sin(a+t)*r*.66]),{w:1.3,alpha:.55})}}
function flagstones(x,y,w,h,col,o={}){paint(rect(x,y,w,h),col,{grad:o.grad||[dk(col,.1),col,lt(col,.08)]});const rh=o.rh||16;for(let ry=y;ry<y+h;ry+=rh){thin(x,ry,x+w,ry,dk(col,.5),.7,.3);for(let px=x+rr(0,30);px<x+w;px+=rr(18,42))thin(px,ry,px+rr(-2,2),ry+rh,dk(col,.5),.7,.28)}
 for(let i=0;i<(o.spots??40);i++)glow(rr(x,x+w),rr(y,y+h),rr(6,22),pick([dk(col,.35),lt(col,.4),'#7f8a5a']),.16,'source-over')}
function house(x,w,o={}){const gy=o.gy||168,wh=o.wh||68,ey=gy-wh+8,col=o.col||'#7b5239';wall(x,gy,w,wh,col,{planks:1,plaster:o.plaster,posts:o.posts});if(o.front)o.front(x,gy,w,gy-wh);
 if(o.tier){wall(x+o.tier,ey-34,w-2*o.tier,26,col,{planks:1});shoji(x+w/2-12,ey-56,24,12,{lit:1,r:30,a:.4});roofT(x+o.tier-6,ey-50,w-2*o.tier+12,44,{col:o.rc});}
 roofT(x-4,ey,w+8,o.rd||88,{col:o.rc,moss:o.moss});eaveShadow(x,ey,w,13)}
function yatai(x,y){softShadow(x+4,y+2,44,8,.5);paint(rect(x-34,y-22,68,22),'#8a4b2a',{grad:['#a05a33','#6b3820'],ink:1.3});for(let i=-28;i<30;i+=9)thin(x+i,y-21,x+i,y-1,'#3a2014',.7,.5);
 for(const k of[-30,30])blob(ell(x+k,y,6,6,9),'#2a1c16',{line:1,tex:0});ln(x-33,y-22,x-33,y-58,{w:2,color:'#3a2418'});ln(x+33,y-22,x+33,y-58,{w:2,color:'#3a2418'});
 const r=[[x-42,y-52],[x+42,y-52],[x+36,y-70],[x-36,y-70]];paint(r,'#b23a26',{grad:['#c94a30','#8f2a1c']});outline(r,{w:1.4});for(let i=-30;i<=30;i+=12)thin(x+i,y-70,x+i*1.15,y-52,'#f3e6c8',2.2,.75);
 noren(x-30,y-52,60,11,'#263a66',{n:5,mark:0});emit(()=>{glow(x,y-34,40,'#ffb660',.55);paint(rect(x-30,y-40,60,17),'#ffd58a',{tex:0,alpha:.55})});light(x,y-20,95,'#ffa850',.9);
 for(const k of[-18,0,16]){blob(ell(x+k,y-24,4.5,2.2,8),'#efe6d2',{line:.9,tex:0})}lantern(x+40,y-46,4,{col:'#f1e3b4',lc:'#ffd08a',R:36,hang:3})}
function toro(x,y,s=1,lit=1){softShadow(x+2,y+1,9*s,3*s,.4);const c='#9a968c';paint(rect(x-4*s,y-4*s,8*s,4*s),c,{ink:1});paint(rect(x-2*s,y-14*s,4*s,10*s),c,{ink:1});paint(rect(x-4.5*s,y-22*s,9*s,8*s),lt(c,.1),{ink:1});paint([[x-8*s,y-22*s],[x+8*s,y-22*s],[x+3*s,y-28*s],[x-3*s,y-28*s]],dk(c,.15),{ink:1.1});blob(ell(x,y-29.5*s,1.8*s,1.8*s,6),c,{line:.8,tex:0});
 if(lit){light(x,y-14*s,42*s,'#ffbf70',.6);emit(()=>{paint(rect(x-2.5*s,y-20.5*s,5*s,5*s),'#ffd98a',{tex:0});glow(x,y-18*s,11*s,'#ffb860',.6)})}}
