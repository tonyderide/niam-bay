'use strict';
// PC avec carte graphique (Chrome) : les petites toiles cachées (sprites, découpes, sols) sont relues pixel par pixel ;
// sur une toile en mémoire graphique chaque relecture bloque la page (jeu gelé sur PC, 30/11). On les garde en mémoire vive.
(function(){const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){if(t==='2d'&&!this.isConnected)a=Object.assign({willReadFrequently:true},a||{});return o.call(this,t,a)}})();
// ====================================================================
// KAGÉ — 00 BASE : paramètres d'adresse, hasard à graine, petites fonctions
// Tous les fichiers de src/ sont collés bout à bout par assemble.sh :
// ils partagent le même espace de noms. L'ordre des numéros compte.
// ====================================================================
const Q=new URLSearchParams(location.search);
const AUTO=Q.get('auto')==='1',TSKIP=+Q.get('t')||0,PLANCHE=Q.has('planche'),LIEU=Q.get('lieu')||'',MONTRE=Q.get('montre')||'',
 IMMORTEL=Q.get('immortel')==='1',OMBRE0=Q.get('ombre')==='1',FIGE=Q.get('fige')==='1';
// mode démonstration : on ne lit ni n'écrit la sauvegarde du joueur
// le sang : « à souhait » par défaut, « raisonnable » avec ?sang=0 (moins de gouttes, moins de morceaux)
const SANG=Q.get('sang')!=='0',KS=SANG?1:.35;
// essai : ?arme=katana|chaine|sulfateuse|etoiles|bombe force l'arme du robot ; ?gel=S fige S secondes après la première mise à mort
const SANSB=Q.get('bulles')==='0';   // ?bulles=0 : ni bulles ni chiffres (captures nettes)
const ARMEF=Q.get('arme')||'',GELM=Q.has('gel')?+Q.get('gel'):-1;
const ESSAI=AUTO||TSKIP>0||LIEU!==''||MONTRE!==''||PLANCHE;
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,hyp=Math.hypot,atan2=Math.atan2,flo=Math.floor,rond=Math.round;
let graine=((+Q.get('graine')||7)*2654435761)>>>0;
function rnd(){graine|=0;graine=graine+0x6D2B79F5|0;let t=Math.imul(graine^graine>>>15,1|graine);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// second hasard, réservé au sang et aux morceaux : ils ne dérangent pas la suite de rnd() qui mène la partie
let graineV=0x2545F491;function rv(){graineV^=graineV<<13;graineV^=graineV>>>17;graineV^=graineV<<5;return(graineV>>>0)/4294967296}
const rvr=(a,b)=>a+rv()*(b-a);
const rr=(a,b)=>a+rnd()*(b-a),ri=(a,b)=>a+flo(rnd()*(b-a+1)),pick=a=>a[flo(rnd()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function hash(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y){const xi=flo(x),yi=flo(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u),lerp(hash(xi,yi+1),hash(xi+1,yi+1),u),v)}
function angDiff(a,b){return((b-a+PI)%TAU+TAU)%TAU-PI}
function mkCv(w,h){const c=document.createElement('canvas');c.width=max(1,w|0);c.height=max(1,h|0);return c}
const TU=16;              // côté d'une tuile, en pixels du jeu
// l'état du jeu vit dans G (rempli par 12-partie.js) ; le héros dans G.h
let G=null;
