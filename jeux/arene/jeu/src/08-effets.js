// ====================================================================
// KAGÉ — 08 EFFETS : réserves d'objets réutilisés (aucune allocation par image)
// particules, morceaux de démon, sang qui reste au sol, chiffres, anneaux, bulles.
// ====================================================================
function reserve(n,f){const a=[];for(let i=0;i<n;i++)a.push(f());return a}
// k : 'sang','etin' (étincelle lumineuse),'fum','douille','feuille','braise','eclab' (éclaboussure de pluie),'esprit','conf'
const PART=reserve(700,()=>({k:'',x:0,y:0,z:0,vx:0,vy:0,vz:0,vie:0,max:1,c:'#fff',t:1,g:0}));let pI=0;
function part(k,x,y,z,vx,vy,vz,vie,c,t,g){let p=null;for(let i=0;i<40;i++){const q=PART[pI=(pI+1)%PART.length];if(q.vie<=0){p=q;break}}if(!p)p=PART[pI];
 p.k=k;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.vie=p.max=vie;p.c=c;p.t=t||1;p.g=g||0;return p}
const MORC=reserve(140,()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,s:null,vie:0,rb:0}));let mI=0;
function morceau(s,x,y,z,vx,vy,vz){const m=MORC[mI=(mI+1)%MORC.length];if(m.vie>0)poseMorceau(m);m.s=s;m.x=x;m.y=y;m.z=z;m.vx=vx;m.vy=vy;m.vz=vz;m.vie=4;m.rb=0}
function poseMorceau(m){if(solide(m.x,m.y)!==1){solx.drawImage(m.s.c,rond(m.x-m.s.ox),rond(m.y-m.s.oy))}m.vie=0}
const NUMS=reserve(48,()=>({x:0,y:0,t:'',c:'#fff',s:1,vie:0,max:1,vy:0}));let nI=0;
function chiffre(x,y,t,c,s,d){const n=NUMS[nI=(nI+1)%NUMS.length];n.x=x+rr(-3,3);n.y=y;n.t=String(t);n.c=c||'#ffffff';n.s=s||1;n.vie=n.max=d||.7;n.vy=-26}
const ANN=reserve(30,()=>({x:0,y:0,r0:0,r1:0,c:'#fff',vie:0,max:1}));let aI=0;
function anneau(x,y,r0,r1,c,d){const a=ANN[aI=(aI+1)%ANN.length];a.x=x;a.y=y;a.r0=r0;a.r1=r1;a.c=c;a.vie=a.max=d||.35}
const BULLES=reserve(14,()=>({o:null,t:'',vie:0,dy:0}));let bI=0;
function bulle(o,t,d,dy){for(const b of BULLES)if(b.vie>0&&b.o===o){b.t=t;b.vie=d||1.6;return}const b=BULLES[bI=(bI+1)%BULLES.length];b.o=o;b.t=t;b.vie=d||1.6;b.dy=dy||0}
// ---------- le sang : il gicle en gouttes, retombe, et reste peint dans le sol
const SGC=PAL.sang.css;
function tache(x,y,r){if(x<2||y<2||x>PW-2||y>PH-2)return;const n=flo(r*r*1.6)+2;
 for(let i=0;i<n;i++){const a=rnd()*TAU,d=rnd()*rnd()*r,px=rond(x+cos(a)*d*1.3),py=rond(y+sin(a)*d*.8),t=solide(px,py);if(t===1&&solide(px,py+TU)===1)continue;
  solx.fillStyle=SGC[d<r*.4?2:rnd()<.3?4:3];solx.fillRect(px,py,d<r*.3&&rnd()<.5?2:1,1)}
 const i=(y>>4)*MW+(x>>4);if(sangT[i]<250)sangT[i]+=r>3?3:1}
function sang(x,y,z,n,f,dx,dy){for(let i=0;i<n;i++){const a=rnd()*TAU,v=rr(.3,1)*f;part('sang',x,y,z,cos(a)*v+(dx||0)*f*.6,sin(a)*v*.7+(dy||0)*f*.6,rr(30,120),1.2,SGC[rnd()<.4?4:3],rnd()<.25?2:1,300)}}
function etincelles(x,y,z,n,c,f){for(let i=0;i<n;i++){const a=rnd()*TAU,v=rr(.3,1)*(f||60);part('etin',x,y,z,cos(a)*v,sin(a)*v*.7,rr(10,70),rr(.2,.5),c,1,160)}}
function fumee(x,y,z,n,c){for(let i=0;i<n;i++)part('fum',x+rr(-3,3),y+rr(-2,2),z,rr(-6,6),rr(-3,3),rr(8,22),rr(.5,1.1),c||'#8088a0',rnd()<.5?2:3,0)}
function majEffets(dt){
 for(const p of PART){if(p.vie<=0)continue;p.vie-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;
  if(p.z<0){if(p.k==='sang'){tache(p.x,p.y,p.t>1?2.6:1.5);p.vie=0}else if(p.k==='douille'){p.z=0;p.vz=-p.vz*.4;p.vx*=.5;p.vy*=.5;if(abs(p.vz)<12){p.vz=0;p.g=0;p.vx=p.vy=0}}else if(p.k==='etin'||p.k==='conf'){p.z=0;p.vz=-p.vz*.4;p.vx*=.6;p.vy*=.6}else if(p.k==='feuille'){p.z=0;p.vz=0;p.vx*=.9}else p.z=0}
  if(p.k==='fum'){p.vx*=.98;p.vy*=.98}
  if(p.k==='douille'&&p.vie<=0&&solide(p.x,p.y)!==1){solx.fillStyle='#9a6418';solx.fillRect(rond(p.x),rond(p.y),2,1)}}
 for(const m of MORC){if(m.vie<=0)continue;m.vie-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;m.vz-=320*dt;
  if(mur(m.x,m.y)){m.x-=m.vx*dt;m.y-=m.vy*dt;m.vx*=-.5;m.vy*=-.5;tache(m.x,m.y,2)}
  if(m.z<0){m.z=0;m.rb++;if(m.rb<3&&abs(m.vz)>30){m.vz=-m.vz*.45;m.vx*=.6;m.vy*=.6;tache(m.x,m.y,2.2)}else{m.vz=0;m.vx*=.8;m.vy*=.8;if(hyp(m.vx,m.vy)<6){tache(m.x,m.y,3);poseMorceau(m)}}}
  if(m.vie<=0&&m.s)poseMorceau(m)}
 for(const n of NUMS)if(n.vie>0){n.vie-=dt;n.y+=n.vy*dt;n.vy*=.94}
 for(const a of ANN)if(a.vie>0)a.vie-=dt;
 for(const b of BULLES)if(b.vie>0)b.vie-=dt;
 for(const f of ECL)if(f.vie>0)f.vie-=dt}
