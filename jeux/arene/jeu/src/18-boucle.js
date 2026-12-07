// ====================================================================
// KAGÉ — 18 BOUCLE : pas de simulation fixe (1/60 s), image, démarrage,
// paramètres d'adresse pour voir sans jouer (?auto=1 &t=N &lieu=… &montre=…).
// ====================================================================
let dernier=0,accu=0,images=0,gele=false,PERF='';
function touchesPanneaux(){const k=inp.touche;inp.touche=0;
 if(inp.sac){inp.sac=false;if(G.etat==='jeu')G.etat='sac';else if(G.etat==='sac')G.etat='jeu'}
 if(inp.pause){inp.pause=false;if(G.etat==='jeu'&&!G.mode)G.etat='pause';else if(G.etat==='pause')G.etat='jeu'}
 if(!k)return;
 if(touchesEssai(k))return;
 if(G.etat==='cartes'&&k<=4)choisitCarte(k-1);
 else if(G.etat==='autel'&&k<=5)acheteAutel(k-1);
 else if(G.etat==='niveau'&&k<=4)repartir(['force','adresse','vitalite','chance'][k-1]);
 else if(G.etat==='jeu'&&G.boutique&&k<=3)achete(k-1);
 else if(k===9){if(G.etat==='titre'){if(!aSauvegarde()||!charger())nouvellePartie();G.etat='jeu';centreCamera()}else if(G.etat==='mort'&&G.h.mortT>2.2)renaitre();else if(G.etat==='fin'||G.etat==='sac'||G.etat==='pause')G.etat='jeu';else if(G.etat==='autel')G.etat='titre'}}
function pas(dt){const h=G.h;G.n++;
 if(G.etat==='titre'||G.etat==='choix'||G.etat==='autel'){G.t+=dt;majVie(dt);majEffets(dt);ambiante(dt);majCamera(dt);return}
 if(G.etat==='niveau'){if(AUTO)repartir(['adresse','force','vitalite','chance'][h.niv%4]);return}
 if(G.etat==='cartes'){if(AUTO)robotCarte();return}
 if(G.etat==='sac'||G.etat==='fin'||G.etat==='bilan'||G.etat==='pause')return;
 G.secousse*=.86;G.flash*=.88;G.rouge*=.95;
 if(G.gel>0){G.gel-=dt;return}
 if(G.guide>0){G.guide-=dt;if(inp.tir||J.r){G.guide=0;G.autoF=0}else return}   // tour 3 : pause guidée du débutant (le pouce fantôme montre le geste ; reprend dès qu'il le fait, 8 s au plus)
 G.t+=dt;if(!h.mort)G.temps+=dt;   // tour 3 : le chrono du bilan s'arrête à la mort
if(G.ban.vie>0)G.ban.vie-=dt;if(G.note.vie>0)G.note.vie-=dt;   // bannière et note s'effacent (avant : elles restaient jusqu'à la suivante)
 if(AUTO)robot(dt);else{h.inp=inp;lireEntrees()}
 majHeros(dt);if(G.mode)majEssai(dt);else{majZones(dt);majVagues(dt)}majDemons(dt);majTirs(dt);majTirsHeros(dt);majButins(dt);if(!G.mode)majRun(dt);majVie(dt);if(!G.mode){majDonjon(dt);majNoteQ()}majEffets(dt);ambiante(dt);majCamera(dt);
 if(G.niveauT>0){G.niveauT-=dt;if(G.niveauT<=0&&h.pts>0&&!h.mort)ouvreCartes()}
 if(h.mort&&G.etat==='jeu'&&h.mortT>1.2){G.etat='mort';if(G.ckBoss&&!G.fait.boss&&!G.mode){G.morts++;G.bilan=null;G.ckMort=1}else finRun(false)}   // tour 4 : mort contre la Dame avec point de reprise : la partie continue (pas d'âmes, une mort de plus)
 if(G.etat==='mort'&&AUTO&&h.mortT>3.4)renaitre();
 if(G.finT>0){G.finT-=dt;if(G.finT<=0)G.etat='fin'}
 if((G.n%600)===0)sauver()}
function etatCourt(){const h=G.h;document.title='Kagé · '+PERF+'t='+G.temps.toFixed(0)+' '+G.etat+' '+G.zone.id+(h.omb?' OMBRE':' JOUR')+' pv='+h.pv+' nv='+h.niv+' or='+h.or+' enn='+G.nbActifs+' tirs='+nT+' zoom='+ZOOM.toFixed(2)+' q='+G.quete+' tues='+G.tues+' anim='+h.an+' morts='+G.morts+' serie='+G.combo+' smax='+G.comboMax+' sang='+rond(h.sang)+' cartes='+G.cartes.length+' vagues='+G.vagues+(G.bilan?' ames='+G.bilan.ames:'')+(ES?' essai='+ES.mode+' et='+ES.t.toFixed(0)+' viv='+ES.vivants+' max='+ES.maxEcran+(ES.issue?' issue='+ES.issue:''):'')}
// les animations du héros les plus jouées sont cuites au démarrage, un peu à chaque image (2,5 ms au plus) : plus d'à-coup au premier coup de katana
const CUIS=[];
function prepareCuisson(){for(const an of['attente','marche','course','katana1','katana2','katana3','fouet','fouetRetour','moulinet','etoiles','eventail','sulfateuse','sulfChauffe','roulade','ruee','basculeJ','basculeO','touche','sprint','reculons','pasCote','lancerCourse'])
 for(let o=1;o>=0;o--)for(let d=0;d<8;d++)for(let f=0;f<ANIMS[an].n;f++)CUIS.push([an,f,d,o])}
function cuisson(){if(!CUIS.length)return;const t0=performance.now();while(CUIS.length&&performance.now()-t0<2.5){const q=CUIS.pop();heroSpr(q[0],q[1],q[2],q[3],0,0)}}
function image(ts){const dt=min(.05,(ts-dernier)/1000||0);dernier=ts;
 touchesPanneaux();cuisson();
 if(!gele&&gelMort())gele=true;
 if(!gele){accu+=dt*(G.niveauT>0&&G.etat==='jeu'?.3:1);let n=0;while(accu>=1/60&&n<4){pas(1/60);accu-=1/60;n++}if(n===4)accu=0}
 rendu();interface_();if((++images%20)===1)etatCourt();if(images>=3)window.__fini=true;requestAnimationFrame(image)}
// placer le héros pour une démonstration
function placer(l){const h=G.h,arme=()=>{h.armes.katana=1;h.melee='katana';G.quete=1},tout=()=>{arme();G.fait.rue=G.fait.cache=1;COFFRES[0].ouv=1;BOT.vuM=1;for(let i=ENN.length-1;i>=0;i--)ENN.splice(i,1);h.armes.sulf=2;h.dist='sulf';h.niv=5;h.st.force=2;h.st.adresse=2;h.st.vitalite=1;h.pv=pvMax(h);for(const k of['s1','s2','s3','s4','s5','s6'])G.fait[k]=1;INTER.on=1;setPorte('grille',1);setPorte('cle',1);setPorte('bains',1);setPorte('sceau',1);G.dj.objet=1;G.dj.sceau=1;G.dj.lant=[1,1,1];G.dj.cof=1;COFFRES[1].ouv=1;G.quete=5;for(const z of ZONES)decouvre(z)};
 const loin=()=>{G.fait.rue=G.fait.cache=1;COFFRES[0].ouv=1;BOT.vuM=1;for(let i=ENN.length-1;i>=0;i--)ENN.splice(i,1)};
 if(l==='donjon'){arme();loin();h.x=70.5*TU;h.y=27*TU}
 else if(l==='cle'){arme();loin();G.fait.s1=1;h.x=78.5*TU;h.y=18.5*TU}
 else if(l==='inter'){arme();loin();G.fait.s1=1;G.fait.s2=1;G.fait.s3=1;G.ne.s3=1;setPorte('cle',1);h.x=79*TU;h.y=39*TU}
 else if(l==='coffre'){arme();loin();setPorte('cle',1);G.fait.s1=G.fait.s2=G.fait.s3=1;INTER.on=1;setPorte('grille',1);h.x=92*TU;h.y=40*TU}
 else if(l==='cache'){arme();h.omb=1;setPorte('palis',1);h.x=31.5*TU;h.y=13*TU}
 else if(l==='boss'){tout();h.x=96.6*TU;h.y=27*TU}
 else if(l==='melee'){tout();delete G.fait.s1;h.x=79*TU;h.y=27*TU;G.zone=zoneDe(h.x,h.y);G.ne.s1=1;for(let k=0;k<3;k++)for(const[ty,x,y]of NAISS.s1)nait(ty,(x+k*.7)*TU,(y+k*.6)*TU,'s1',0);h.st.vitalite=6;h.pv=pvMax(h)}
 else if(l==='abattoir'){tout();h.x=16*TU;h.y=27*TU;G.zone=zoneDe(h.x,h.y);const z=G.zone.id;(Q.get('mur')==='1'?[[0,4,-36],[1,-22,-34],[0,24,-38]]:[[3,40,-6],[2,-34,10],[1,30,24],[0,-26,-16],[0,10,34],[4,70,8],[2,60,-20]]).forEach(([ty,dx,dy])=>nait(ty,h.x+dx,h.y+dy,z,0));h.st.vitalite=6;h.pv=pvMax(h)}
 else if(l==='marchand'){arme();h.or=80;h.x=772;h.y=25.6*TU}
 // acte 1 : chaque salle et chaque casse-tête du donjon, la rue
 else if(l==='plaque'){arme();loin();G.fait.s1=1;h.x=79*TU;h.y=28.6*TU}
 else if(l==='alcove'){arme();loin();G.fait.s1=G.fait.s2=1;G.mz.s2={ph:'fin'};const k=butin('cle',79*TU,3.9*TU,0);if(k)k.vx=k.vy=0;h.sang=40;h.x=78.6*TU;h.y=7.6*TU}
 else if(l==='galerie'){arme();loin();G.fait.s1=G.fait.s2=1;G.mz.s2={ph:'fin'};h.cle=1;h.sang=60;h.x=89.5*TU;h.y=8.6*TU}
 else if(l==='galerie2'){arme();loin();G.fait.s1=G.fait.s2=G.fait.s5=1;G.mz.s2={ph:'fin'};h.cle=1;G.dj.lant=[1,1,1];G.dj.cof=1;h.x=93*TU;h.y=8*TU}
 else if(l==='bassin'){arme();loin();G.fait.s1=G.fait.s2=G.fait.s3=G.fait.s5=1;G.ne.s3=1;setPorte('bains',1);h.cle=1;G.dj.objet=1;h.sang=60;h.x=79*TU;h.y=39.4*TU}
 else if(l==='reserve'){arme();loin();G.fait.s1=G.fait.s2=G.fait.s3=G.fait.s5=1;setPorte('bains',1);INTER.on=1;setPorte('grille',1);h.cle=1;G.dj.objet=1;h.sang=60;h.x=93*TU;h.y=40.5*TU}
 else if(l==='gouffre'||l==='sceau'){arme();loin();G.fait.s1=G.fait.s2=G.fait.s3=G.fait.s4=G.fait.s5=1;setPorte('bains',1);INTER.on=1;setPorte('grille',1);COFFRES[1].ouv=1;h.armes.sulf=1;h.dist='sulf';h.cle=1;G.dj.objet=1;h.sang=60;
  if(l==='sceau'){G.fait.s6=1;h.x=115.5*TU;h.y=41.5*TU}else{h.x=104.5*TU;h.y=41.5*TU}}
 else if(l==='mio'){arme();loin();G.dj.objet=1;G.dj.mio=[1,0,0];h.x=640;h.y=24.4*TU}
 else if(l==='kenta'){arme();loin();h.x=KENTA.x+30;h.y=KENTA.y+12;if(Q.get('chat')==='3'){G.chat=3;G.fait.chat=1}}   // &chat=3 : la quête rendue (Princesse dans les bras de Kenta)
 G.check.x=h.x;G.check.y=h.y;G.zone=zoneDe(h.x,h.y);decouvre(G.zone);if(!G.zone.ext)for(const z of ZONES)if(z.id==='s1'||G.fait[z.id])decouvre(z);if(OMBRE0){h.omb=1;mondeBascule(h)}armeForcee()}
// ?arme=… : le robot ne se sert que de cette arme (essais et captures des mises à mort)
function armeForcee(){const h=G.h,k=ARMEF==='sulfateuse'?'sulf':ARMEF;if(!k)return;if(k==='bombe'){h.bombes=9;return}if(!ARMES[k])return;h.armes[k]=max(1,h.armes[k]||0);if(ARMES[k].melee)h.melee=k;else h.dist=k}
function gelMort(){return GELM>=0&&G.pm>=0&&G.t-G.pm>=GELM}
function demarre(){resize();if(PEINT){prepPeint();prepHeroToile()}
 if(PLANCHE){document.body.style.overflow='auto';ui.style.position='static';planche();window.__fini=true;return}
 if(MONTRE==='anims'){plancheAnims();window.__fini=true;return}
 peindreSol();construire();ajouteDecor();construireDonjon();construireEnvers();
construireJour();peindreDonjon();peintDecor();pdAttache();repeindreDecor();initUi();peupleVie();initMaree();nouvellePartie();
 if(LIEU)placer(LIEU);else{if(OMBRE0){G.h.omb=1;mondeBascule(G.h)}armeForcee()}
 if(!ESSAI||MONTRE==='titre')G.etat='titre';
 demarreEssai();
 centreCamera();
 if(TSKIP>0){const N=rond(TSKIP*60);for(let i=0;i<N;i++){pas(1/60);if(G.etat==='fin'&&MONTRE!=='fin')G.etat='jeu';if(G.etat==='mort'&&!AUTO)break;if(gelMort())break}}
 if(Q.has('tt')){const T=+Q.get('tt');for(let i=0;i<T*60*3&&G.temps<T;i++){pas(1/60);if(G.etat==='fin')G.etat='jeu'}}   // ?tt=N : avance jusqu'à N secondes de jeu (temps du chrono, pas des pas)
 const h=G.h;
 if(MONTRE==='sac'){h.butin.push(0,4,6,8);h.pts=2;G.etat='sac'}else if(MONTRE==='niveau'||MONTRE==='cartes'){h.niv=7;h.armes.katana=3;h.cartes.soif=1;h.cartes.tetes=1;G.cartes.push('katana','soif','tetes');h.pts=1;ouvreCartes()}
 else if(MONTRE==='pause')G.etat='pause';else if(MONTRE==='autel'){META.ames=128;META.total=212;META.ach.sang=1;G.etat='autel'}

 else if(MONTRE==='mort'||MONTRE==='mort2'){h.pv=1;h.inv=0;heroTouche(h,1,0);h.mortV=MONTRE==='mort'?1:2;h.an='mort'+h.mortV;for(let i=0;i<(+Q.get('img')||170);i++)pas(1/60)}
 else if(MONTRE==='fin'){G.fin='PURIFIÉE';G.etat='fin'}
 if(FIGE)gele=true;
 if(Q.has('perf')){let t0=performance.now();for(let i=0;i<200;i++)pas(1/60);const a=(performance.now()-t0)/200;t0=performance.now();for(const k in PQT)delete PQT[k];for(let i=0;i<200;i++){rendu();PQ0=performance.now();interface_();PQ('interface')}const b=(performance.now()-t0)/200;PERF='pas='+a.toFixed(2)+'ms rendu='+b.toFixed(2)+'ms ';window.__info=Object.entries(PQT).map(([k,v])=>k+'='+(v/200).toFixed(2)).join(' ');}
 prepareCuisson();addEventListener('resize',()=>{resize();if(PEINT){prepPeint();prepHeroToile()}initUi();centreCamera()});etatCourt();requestAnimationFrame(image)}
// demarre() est appelé à la fin du dernier fichier (19-essais.js), une fois toutes les constantes posées
