// ====================================================================
// KAGÉ — 01 PIXELS : palettes, toile de pixels (Spr), variantes, police 5×7
// Rien n'est une image importée : tout est posé pixel par pixel ici.
// ====================================================================
function hx(h){const n=parseInt(h,16);return(0xff000000|(n&255)<<16|n&0xff00|n>>16&255)>>>0}
// une rampe : la 1re teinte sert de contour coloré, les suivantes vont du sombre au clair
function RP(s){const a=s.split(' ');return{o:hx(a[0]),s:a.slice(1).map(hx),css:a.map(h=>'#'+h)}}
const PAL={
 // --- héros, état Jour
 ivoire:RP('3a3048 8a7f92 bdb3b0 e6dfcf fffaf0'),capJ:RP('3a3048 6e6680 a39aa6 cfc7c0 ece5d8'),or:RP('4a2c10 9a6418 d89a28 ffd24a fff3a8'),nuit:RP('16122a 262244 3a3560 524c80'),
 echJ:RP('4a0c20 96182a d8342c ff6638 ffa860'),
 // --- héros, état Ombre (contour lumineux)
 omb:RP('7a5cf0 100e22 1a1736 282450 3a3470'),ombA:RP('7a5cf0 1c2448 34406e 5a78a8 8fb4d0'),echO:RP('b48cff 4a22a0 7a40d8 a070ff d0b0ff'),
 // --- matières
 acier:RP('14162e 34406e 5a78a8 8fb4d0 d0ecf5 ffffff'),chaine:RP('1a1c2a 4a5068 8088a0 c0c8d8'),gris:RP('14141e 3c3c4c 6a6a7c 9c9cac d0d0dc'),
 bois:RP('1c1018 3a2224 5a3828 7c5230 a07040 c49a5c'),feu:RP('6a1420 c4301c f26a1c ffb02e ffe46a fff8d0'),sang:RP('2a0410 5a0814 8f0f1a c41c22 e83a30'),
 os:RP('4a3a48 8f7b72 cdbf9c f2ecd0 fffbe8'),bronze:RP('2a1c10 5a3c18 8a6424 b8923a e0c060 fff0a0'),langue:RP('5a0f2e a81c3c e8384a ff7a6a'),
 violet:RP('2a0c50 5a20a0 9040e0 c080ff ecd0ff'),cyan:RP('0a3a5a 1880a8 40d0e0 a8fff0 ffffff'),vert:RP('10241c 1c4430 2c6a3c 4c9444 84c050'),
 // --- démons : les clairs sont chauds, les sombres sont froids
 tofu:RP('5a4a38 a89878 d8ccaa f4ecd2 fffdf0'),lamp:RP('4a0a18 8a1420 c8242a f04a34 ff8a50 ffd080'),
 pebroc:RP('12082a 2a1650 46267c 6a3ca8 9460d4 c090f0'),goulu:RP('0a1024 162a44 1f4660 2c6a78 46968a 7cc8a0'),
 dame:RP('2a0614 5a0c20 8a1428 b82030 e03c38 ff7850'),papier:RP('6a3a10 c88a30 ffc860 ffe8a0 fff8e0'),
 // --- gens et bêtes
 peau:RP('5a2a30 a85848 d98a62 f2b888 ffdcb0'),cheveu:RP('0c0a14 1c1a2a 2e2c44 44446a'),chevG:RP('2a2a34 6a6a78 9c9cac d0d0dc'),
 kim1:RP('3a0a1c 7a1a2c b4303a e05a4a'),kim2:RP('0c1838 1c3468 2c549c 4c80c8'),kim3:RP('0c2420 1c4a38 2c7450 50a468'),
 kim4:RP('1c0c34 3c1c64 60309a 8c54c8'),kim5:RP('2c1c0c 5c3c18 8c6424 c09438'),paille:RP('3a2a14 7a5c28 b08c40 dcc068 f4e498'),
 chatN:RP('06060c 14141e 22222e 34344a'),chatR:RP('3a1808 8a4410 d07820 f0a850'),chatB:RP('3a3a48 9a9aa8 d8d8e0 ffffff'),
 // --- décor
 toit:RP('060a1c 10173a 1a2454 263472 364890 4e66b4'),mur:RP('1c141e 3a2c30 5c4840 806850 a88c66 ccb488'),
 pave:RP('0a0a18 1c1c34 282a48 34385c 444a74 5a6090'),dalle:RP('100c18 241c2c 32293c 44394e 584b62 70627a'),
 sceau:RP('14080e 30141e 4a1e28 682a32 8a3c3e'),herbe:RP('0a1818 143028 1c4830 2a6438 44883e'),eau:RP('040a1a 0c1c38 122c50 1c4068 2c5c84'),
 brique:RP('0c0a14 1e1826 2e2636 40364a 554a60'),rouge:RP('3a0810 7a1018 b81c20 e83a2c ff7a4a'),
};
const RARE=[{n:'COMMUN',c:'#9c9cac'},{n:'SOIGNÉ',c:'#6ad46a'},{n:'RARE',c:'#5aa8ff'},{n:'ÉPIQUE',c:'#c080ff'},{n:'LÉGENDAIRE',c:'#ffd24a'}];

// ---------- SPR : petite toile de pixels, ombrage par teintes, contour coloré
class Spr{
 constructor(w,h){this.w=w;this.h=h;this.k=1;this.kx=0;this.ky=0;this.c=new Uint32Array(w*h);this.o=new Uint32Array(w*h)}
 raw(x,y,c,o){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.c[i]=c;this.o[i]=o||this.o[i]||c}
 px(x,y,c,o){if(this.k!==1){x=this.kx+(x-this.kx)*this.k;y=this.ky+(y-this.ky)*this.k}x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.c[i]=c;this.o[i]=o||this.o[i]||c}
 sh(R,l,x,y,d){const n=R.s.length;let v=l*n+(d?((x+y)&1?d:-d)*n*.25:0);return R.s[v<0?0:v>=n?n-1:v|0]}
 ball(cx,cy,rx,ry,R,o){o=o||{};const b=o.b||0,d=o.d||0,K=this.k;if(K!==1){cx=this.kx+(cx-this.kx)*K;cy=this.ky+(cy-this.ky)*K;rx*=K;ry*=K}
  for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
   const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d2=nx*nx+ny*ny;if(d2>1)continue;if(o.clip&&!o.clip(x,y))continue;
   const l=.5-nx*.3-ny*.38+Math.sqrt(1-d2)*.22-.12+b;this.raw(x,y,this.sh(R,l,x,y,d),R.o)}}
 seg(x0,y0,x1,y1,r,R,o){o=o||{};const K=this.k;if(K!==1){x0=this.kx+(x0-this.kx)*K;y0=this.ky+(y0-this.ky)*K;x1=this.kx+(x1-this.kx)*K;y1=this.ky+(y1-this.ky)*K;r*=K}const b=o.b||0,d=o.d||0,dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1e-6;
  for(let y=Math.floor(Math.min(y0,y1)-r);y<=Math.max(y0,y1)+r;y++)for(let x=Math.floor(Math.min(x0,x1)-r);x<=Math.max(x0,x1)+r;x++){
   const px=x+.5,py=y+.5,t=clamp(((px-x0)*dx+(py-y0)*dy)/l2,0,1),qx=px-(x0+dx*t),qy=py-(y0+dy*t),d2=(qx*qx+qy*qy)/(r*r);if(d2>1)continue;
   const l=.5-qx/r*.3-qy/r*.38+Math.sqrt(1-d2)*.22-.12+b;this.raw(x,y,this.sh(R,l,x,y,d),R.o)}}
 disc(cx,cy,rx,ry,c,o){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry;if(nx*nx+ny*ny<=1)this.px(x,y,c,o)}}
 T(x,y){return[this.kx+(x-this.kx)*this.k,this.ky+(y-this.ky)*this.k]}
 rect(x,y,w,h,c,o){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,c,o)}
 has(x,y){if(this.k!==1){x=this.kx+(x-this.kx)*this.k;y=this.ky+(y-this.ky)*this.k}x=Math.floor(x);y=Math.floor(y);return x>=0&&y>=0&&x<this.w&&y<this.h&&this.c[y*this.w+x]!==0}
 outline(){const w=this.w,h=this.h,c=this.c,o=this.o,n=new Uint32Array(c);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(c[i])continue;let k=0;
   if(y<h-1&&c[i+w])k=o[i+w];else if(x>0&&c[i-1])k=o[i-1];else if(x<w-1&&c[i+1])k=o[i+1];else if(y>0&&c[i-w])k=o[i-w];
   if(k)n[i]=k}
  this.c=n;return this}
 cv(){const c=mkCv(this.w,this.h),g=c.getContext('2d'),im=g.createImageData(this.w,this.h);new Uint32Array(im.data.buffer).set(this.c);g.putImageData(im,0,0);return c}
 fin(ox,oy,noOut){if(!noOut)this.outline();return{c:this.cv(),ox,oy}}
}
// variantes : f = miroir, w = blanc (flash), s = silhouette (ombre portée), b1 b2 b3 = blessé (voir abime)
function variant(s,k){if(s[k])return s[k];if(k[0]==='b')return s[k]=abime(s,k);const c=mkCv(s.c.width,s.c.height),g=c.getContext('2d');
 if(k[0]==='f'){g.translate(c.width,0);g.scale(-1,1);g.drawImage(k.length>1?variant(s,k.slice(1)):s.c,0,0)}
 else{g.drawImage(s.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=k==='w'?'#fff':k==='r'?'#ff5a40':k==='e'?'#bcd0ff':k==='o'?'#ffc020':k==='v'?'#70e040':'#05040c'
;g.fillRect(0,0,c.width,c.height)}
 return s[k]=c}
const SC={};
function sp(key,gen){return SC[key]||(SC[key]=gen())}
// découpe une image en deux moitiés (haut, bas) : sert à la mort « tranché »
// coupe en biais (sens = ±1) : deux toiles pleine taille, la tranche peinte en chair rouge, un point d'os
function moities(s,sens){const k=sens<0?'mo0':'mo1';if(s[k])return s[k];const w=s.c.width,h=s.c.height,bb=boite(s),m=flo(bb.y0+(bb.y1-bb.y0)*.5),pente=.4*(sens<0?-1:1),
  a=mkCv(w,h),b=mkCv(w,h),ga=a.getContext('2d'),gb=b.getContext('2d');ga.drawImage(s.c,0,0);gb.drawImage(s.c,0,0);
 const ia=ga.getImageData(0,0,w,h),ib=gb.getImageData(0,0,w,h),da=new Uint32Array(ia.data.buffer),db=new Uint32Array(ib.data.buffer),C=PAL.sang.s,O=PAL.os.s;
 for(let x=0;x<w;x++){const yl=m+rond((x-w/2)*pente);for(let y=0;y<h;y++){const i=y*w+x;if(y<yl)db[i]=0;else da[i]=0}
  if(yl-1>=0&&yl-1<h&&da[(yl-1)*w+x])da[(yl-1)*w+x]=(x&3)===1?O[3]:C[3];if(yl>=0&&yl<h&&db[yl*w+x]){db[yl*w+x]=(x&3)===1?O[3]:C[3];if(yl+1<h&&db[(yl+1)*w+x])db[(yl+1)*w+x]=C[1]}}
 ga.putImageData(ia,0,0);gb.putImageData(ib,0,0);
 return s[k]={a:{c:a,ox:s.ox,oy:m+rond((s.ox-w/2)*pente)},b:{c:b,ox:s.ox,oy:s.oy},m,pente,y0:bb.y0}}
// image tournée de q huitièmes de tour, cuite une fois (les morceaux roulent sans transformation à chaque image)
function tourne(s,q){q=((q%8)+8)%8;if(!q)return s;const k='r'+q;if(s[k])return s[k];const w=s.c.width,h=s.c.height,D=Math.ceil(hyp(w,h))+2,c=mkCv(D,D),g=c.getContext('2d');
 g.imageSmoothingEnabled=false;g.translate(D>>1,D>>1);g.rotate(q*PI/4);g.drawImage(s.c,-s.ox,-s.oy);return s[k]={c,ox:D>>1,oy:D>>1}}
// boîte englobante des pixels pleins (calculée une fois par image)
function boite(s){if(s.bb)return s.bb;const w=s.c.width,h=s.c.height,d=new Uint32Array(s.c.getContext('2d').getImageData(0,0,w,h).data.buffer);let x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[y*w+x]>>>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 return s.bb={x0,y0,x1:max(x0,x1),y1:max(y0,y1)}}
// tête arrachée : le haut de l'image (la tête) et le reste (le corps, cou rouge) ; deux images prêtes pour morceau()
function decoupe(s,fr){if(s.dc)return s.dc;const w=s.c.width,h=s.c.height,bb=boite(s),cut=flo(bb.y0+(bb.y1-bb.y0)*(fr||.46)),t=mkCv(w,cut+1),c=mkCv(w,h),gt=t.getContext('2d'),gc=c.getContext('2d');
 gt.drawImage(s.c,0,0);gc.drawImage(s.c,0,0);gc.clearRect(0,0,w,cut);const it=gt.getImageData(0,0,w,cut+1),ic=gc.getImageData(0,0,w,h),dt_=new Uint32Array(it.data.buffer),dc=new Uint32Array(ic.data.buffer),C=PAL.sang.s,O=PAL.os.s;
 for(let x=0;x<w;x++){dt_[cut*w+x]=0;if(dt_[(cut-1)*w+x])dt_[(cut-1)*w+x]=C[3];if(dc[cut*w+x]){dc[cut*w+x]=(x&3)===2?O[3]:C[3];if(cut+1<h&&dc[(cut+1)*w+x])dc[(cut+1)*w+x]=C[2]}}
 gt.putImageData(it,0,0);gc.putImageData(ic,0,0);
 return s.dc={t:{c:t,ox:rond((bb.x0+bb.x1)/2),oy:cut},c:{c,ox:s.ox,oy:s.oy},cut,h:s.oy-cut}}
// blessures : b1 (66 % de vie) deux trous ; b2 (33 %) quatre trous et un morceau en moins (corne, bras, coin du crâne) ; b3 criblé
function abime(s,k){const n=+k[1],w=s.c.width,h=s.c.height,c=mkCv(w,h),g=c.getContext('2d');g.drawImage(s.c,0,0);const bb=boite(s),bw=bb.x1-bb.x0+1,bh=bb.y1-bb.y0+1;
 const im=g.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer),C=PAL.sang.s,Co=PAL.sang.o,op=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&(d[y*w+x]>>>24)>0;
 if(n>=2){const cx=bb.x0+bw*.22,cy=bb.y0+bh*.16,r=max(3,bw*.24),r2=r*r,fr=(r+1.6)*(r+1.6);
  for(let y=bb.y0;y<bb.y0+bh*.55;y++)for(let x=bb.x0;x<bb.x0+bw*.6;x++){const q=(x-cx)*(x-cx)+(y-cy)*(y-cy)*1.4;if(q<r2)d[y*w+x]=0;else if(q<fr&&op(x,y))d[y*w+x]=(x+y)&1?C[2]:C[3]}}
 const nt=n===1?2:n===2?4:9;
 for(let i=0;i<nt;i++){const x=bb.x0+2+flo(hash(i*7+3,n>2?i:5)*(bw-4)),y=bb.y0+3+flo(hash(i*11+1,9)*(bh-6));if(!op(x,y)||!op(x+1,y+1)||!op(x-1,y))continue;
  d[y*w+x]=Co;d[y*w+x+1]=Co;d[(y+1)*w+x]=C[0];d[(y+1)*w+x+1]=Co;d[y*w+x-1]=C[3];if(op(x,y-1))d[(y-1)*w+x]=C[3];
  for(let j=2;j<2+(i%3)+1;j++)if(op(x,y+j))d[(y+j)*w+x]=j&1?C[1]:C[2]}
 g.putImageData(im,0,0);return c}

// ---------- POLICE BITMAP 5×7 (majuscules + accents)
// ---------- POLICE BITMAP 5×7 (majuscules + accents)
const FNT={};
(function(){const d={A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 10001 11110 10001 10001 11110',C:'01110 10001 10000 10000 10000 10001 01110',D:'11110 10001 10001 10001 10001 10001 11110',
E:'11111 10000 10000 11110 10000 10000 11111',F:'11111 10000 10000 11110 10000 10000 10000',G:'01110 10001 10000 10111 10001 10001 01110',H:'10001 10001 10001 11111 10001 10001 10001',
I:'111 010 010 010 010 010 111',J:'00111 00010 00010 00010 00010 10010 01100',K:'10001 10010 10100 11000 10100 10010 10001',L:'10000 10000 10000 10000 10000 10000 11111',
M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',P:'11110 10001 10001 11110 10000 10000 10000',
Q:'01110 10001 10001 10001 10101 10010 01101',R:'11110 10001 10001 11110 10100 10010 10001',S:'01111 10000 10000 01110 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',
U:'10001 10001 10001 10001 10001 10001 01110',V:'10001 10001 10001 10001 10001 01010 00100',W:'10001 10001 10001 10101 10101 11011 10001',X:'10001 10001 01010 00100 01010 10001 10001',
Y:'10001 10001 01010 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111',
0:'01110 10001 10011 10101 11001 10001 01110',1:'010 110 010 010 010 010 111',2:'01110 10001 00001 00010 00100 01000 11111',3:'11110 00001 00001 01110 00001 00001 11110',
4:'00010 00110 01010 10010 11111 00010 00010',5:'11111 10000 11110 00001 00001 10001 01110',6:'00110 01000 10000 11110 10001 10001 01110',7:'11111 00001 00010 00100 01000 01000 01000',
8:'01110 10001 10001 01110 10001 10001 01110',9:'01110 10001 10001 01111 00001 00010 01100',
'.':'0 0 0 0 0 0 1',',':'00 00 00 00 00 01 10','!':'1 1 1 1 1 0 1','?':'01110 10001 00001 00010 00100 00000 00100',':':'0 0 1 0 0 1 0',"'":'1 1 0 0 0 0 0',
'-':'000 000 000 111 000 000 000','+':'000 000 010 111 010 000 000','%':'11001 11010 00010 00100 01000 01011 10011','/':'001 001 010 010 010 100 100',
'(':'01 10 10 10 10 10 01',')':'10 01 01 01 01 01 10','×':'000 000 101 010 101 000 000',' ':'000 000 000 000 000 000 000','Œ':'0111111 1001000 1001000 1001110 1001000 1001000 0111111',
'>':'1000 0100 0010 0001 0010 0100 1000','•':'00 00 11 11 00 00 00'};
 for(const k in d){const r=d[k].split(' ');FNT[k]={w:r[0].length,r}}
})();
const ACC={'É':['E',1],'È':['E',2],'Ê':['E',3],'À':['A',2],'Â':['A',3],'Ù':['U',2],'Û':['U',3],'Î':['I',3],'Ô':['O',3],'Ç':['C',4],'Ï':['I',5]};
const ACP={1:['00010','00100'],2:['01000','00100'],3:['00100','01010'],5:['01010','00000'],4:['00100','01000']};
function tw(str){str=String(str).toUpperCase();let w=0;for(const ch of str){const b=ACC[ch]?ACC[ch][0]:ch;w+=(FNT[b]||FNT['?']).w+1}return w-1}
const TC=new Map();
function tcv(str,col,ol){const k=str+'|'+col+'|'+ol;let c=TC.get(k);if(c)return c;if(TC.size>900)TC.clear();
 const w=tw(str)+2;c=mkCv(Math.max(1,w),14);const g=c.getContext('2d');
 const draw=(ox,oy)=>{let x=1+ox;for(const ch of str){const a=ACC[ch],G=FNT[a?a[0]:ch]||FNT['?'];
   for(let j=0;j<7;j++)for(let i=0;i<G.w;i++)if(G.r[j][i]==='1')g.fillRect(x+i,4+j+oy,1,1);
   if(a){const p=ACP[a[1]],ax=x+Math.floor((G.w-5)/2),ay=a[1]===4?11:1;for(let j=0;j<2;j++)for(let i=0;i<5;i++)if(p[j][i]==='1')g.fillRect(ax+i,ay+j+oy,1,1)}
   x+=G.w+1}};
 if(ol){g.fillStyle=ol;for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])draw(a,b)}
 g.fillStyle=col;draw(0,0);TC.set(k,c);return c}
// drawT : y = haut des lettres. o.al 'c'|'r', o.s échelle, o.ol contour ('' pour aucun)
function drawT(g,str,x,y,col,o){o=o||{};str=String(str).toUpperCase();const s=o.s||1,ol=o.ol===undefined?'#1a1024':o.ol;
 if(typeof PEINT!=='undefined'&&PEINT&&RU>1){const c=tcvL(str,col||'#efe3bf',ol,s),w=tw(str)*s;if(o.al==='c')x-=w/2;else if(o.al==='r')x-=w;g.drawImage(c,x-s,y-4*s,(tw(str)+2)*s,14*s);return}
 const c=tcv(str,col||'#efe3bf',ol),w=(c.width-2)*s;
 if(o.al==='c')x-=w/2;else if(o.al==='r')x-=w;g.drawImage(c,Math.round(x-s),Math.round(y-4*s),c.width*s,c.height*s)}
// texte lisse (rendu peint) : même boîte que la police de pixels (tw × 7 px de capitales), dessiné à la résolution de l'écran
const TCL=new Map();
function tcvL(str,col,ol,s){const R=RU*s,k=str+'|'+col+'|'+ol+'|'+R;let c=TCL.get(k);if(c)return c;if(TCL.size>900)TCL.clear();
 const w=tw(str)+2;c=mkCv(Math.ceil(w*R),Math.ceil(14*R));const g=c.getContext('2d');g.font='700 '+(10.2*R).toFixed(1)+'px system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';g.textBaseline='alphabetic';
 const m=g.measureText(str).width||1,sx=min(1.12,(w-2)*R/m);g.setTransform(sx,0,0,1,R,0);g.lineJoin='round';
 if(ol){g.strokeStyle=ol;g.lineWidth=2.2*R;g.strokeText(str,0,11.2*R)}g.fillStyle=col;g.fillText(str,0,11.2*R);TCL.set(k,c);return c}
function wrap(str,maxW){const out=[];let cur='';for(const w of String(str).split(' ')){const t=cur?cur+' '+w:w;if(tw(t)>maxW&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
(function(){const d={'<':'0001 0010 0100 1000 0100 0010 0001','=':'000 000 111 000 111 000 000','*':'000 101 010 111 010 101 000','"':'101 101 000 000 000 000 000',
 '«':'00000 00000 01010 10100 01010 00000 00000','»':'00000 00000 10100 01010 10100 00000 00000','’':'1 1 0 0 0 0 0','♥':'00000 01010 11111 11111 01110 00100 00000',
 '◆':'00000 00100 01110 11111 01110 00100 00000','…':'00000 00000 00000 00000 00000 00000 10101','_':'000 000 000 000 000 000 111','~':'00000 00000 01000 10101 00010 00000 00000'};
 for(const k in d){const r=d[k].split(' ');FNT[k]={w:r[0].length,r}}})();
