'use strict';
/* Kagé — carnet de croquis du héros. Bibliothèque de dessin (mannequin 3D projeté + trait de carnet). */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return mul(a,1/l)}, mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
let _s=7; function seed(n){_s=(n>>>0)||1} function rnd(){_s^=_s<<13;_s>>>=0;_s^=_s>>>17;_s^=_s<<5;_s>>>=0;return _s/4294967296}
function interp(tab,t){ if(t<=tab[0][0])return tab[0].slice(1); for(let i=1;i<tab.length;i++){ if(t<=tab[i][0]){const a=tab[i-1],b=tab[i],k=(t-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*k)} } return tab[tab.length-1].slice(1)}

const HEAD=[[0,.08,.1,0],[.1,.26,.3,0],[.28,.36,.42,0],[.47,.38,.44,0],[.63,.355,.40,.03],[.8,.29,.31,.08],[.92,.2,.2,.14],[1,.1,.1,.17]];
const CHEST=[[.05,.66,.3,0],[.35,.86,.42,.04],[.8,.8,.44,.06],[1.25,.66,.37,.03],[1.6,.54,.31,0]];
const ABDO=[[1.5,.54,.31,0],[2.05,.53,.3,0]];
const PELV=[[2.0,.55,.31,0],[2.45,.63,.37,0],[2.8,.34,.3,0]];
const ARMU=[[0,.3,0],[.25,.27,0],[.6,.235,.02],[1,.175,0]];
const ARMF=[[0,.185,0],[.25,.21,0],[.7,.15,0],[1,.115,0]];
const THIGH=[[0,.37,0],[.35,.345,.03],[.75,.26,0],[1,.21,0]];
const SHIN=[[0,.21,0],[.3,.245,-.06],[.7,.16,-.02],[1,.12,0]];

function frame(u,tw){ let r=[Math.cos(tw),0,-Math.sin(tw)]; r=norm(sub(r,mul(u,dot(r,u)))); return {u,r,f:cross(u,r)} }
function build(q){
  const p=Object.assign({root:[0,0,0],spine:[0,-1,0],twist:0,ptwist:0,hyaw:0,hs:1.07,
    aR:[-.28,1,.05],fR:[-.12,1,.25],aL:[.28,1,.05],fL:[.12,1,.25],footR:[-.52,7.65,0],footL:[.52,7.65,0]},q||{});
  const up=norm(p.spine), hipC=add([0,3.85,0],p.root), pu=norm(mix([0,-1,0],up,.5));
  const PF=frame(pu,p.ptwist), CF=frame(up,p.twist), nb=add(hipC,mul(up,2.45));
  const hd=norm(p.head||up), HF=frame(hd,p.twist+p.hyaw), hs=p.hs;
  const headTop=add(add(nb,mul(up,.38)),add(mul(hd,.02+hs),mul(HF.f,.05)));
  const J={p,up,PF,CF,HF,hipC,nb,headTop,hs};
  for(const [S,sg] of [['R',-1],['L',1]]){
    const sh=add(add(nb,mul(up,-.2)),mul(CF.r,sg*.98));
    const el=add(sh,mul(norm(p['a'+S]),1.5)), wr=add(el,mul(norm(p['f'+S]),1.25));
    const hip=add(add(hipC,mul(PF.r,sg*.36)),[0,.05,0]);
    let an=p['foot'+S].slice(); const l1=2.05,l2=1.75;
    let d=sub(an,hip), dist=len(d); const dn=norm(d); if(dist>l1+l2-.01){dist=l1+l2-.01; an=add(hip,mul(dn,dist))}
    const a=(l1*l1-l2*l2+dist*dist)/(2*dist), h=Math.sqrt(Math.max(0,l1*l1-a*a));
    let hint=p['knee'+S]||add(PF.f,mul(PF.r,sg*.3)); hint=norm(sub(hint,mul(dn,dot(hint,dn))));
    const kn=add(add(hip,mul(dn,a)),mul(hint,h));
    let toe=p['toe'+S]; if(!toe){const v=add(PF.f,mul(PF.r,sg*.62)); toe=[v[0],0,v[2]]} toe=norm(toe);
    Object.assign(J,{['sh'+S]:sh,['el'+S]:el,['wr'+S]:wr,['hd'+S]:norm(p['h'+S]||p['f'+S]),['hip'+S]:hip,['kn'+S]:kn,['an'+S]:an,['toe'+S]:toe});
  }
  return J;
}
function limb(p0,p1,tab,front,scale=1,t0=0,t1=1){
  const d=sub(p1,p0), dn=norm(d); let side=cross(dn,front); if(len(side)<.05) side=cross(dn,[1,0,0]); side=norm(side); const fr=cross(side,dn);
  const ts=[t0,...tab.map(r=>r[0]).filter(t=>t>t0&&t<t1),t1];
  return ts.map(t=>{const [r,off]=interp(tab,t); return {c:add(add(p0,mul(d,t)),mul(fr,off)),r:r*scale}});
}
function torso(base,up,F,tab,scale=1,s0=-9,s1=9,arc){
  s0=Math.max(s0,tab[0][0]); s1=Math.min(s1,tab[tab.length-1][0]);
  const ss=[s0,...tab.map(r=>r[0]).filter(t=>t>s0&&t<s1),s1];
  return ss.map(s=>{const [rx,rz,off]=interp(tab,s); return {c:add(add(base,mul(up,-s)),mul(F.f,off)),ax:mul(F.r,rx*scale),bx:mul(F.f,rz*scale),arc}});
}
function headItems(J,scale=1,t0=0,t1=1,back=0,arc){
  const ts=[t0,...HEAD.map(r=>r[0]).filter(t=>t>t0&&t<t1),t1];
  return ts.map(t=>{const [rx,rz,off]=interp(HEAD,t); return {c:add(add(J.headTop,mul(J.HF.u,-t*J.hs)),mul(J.HF.f,off*J.hs-back)),ax:mul(J.HF.r,rx*J.hs*scale),bx:mul(J.HF.f,rz*J.hs*scale),arc}});
}
function headPt(J,t,a,k=1.03){ const [rx,rz,off]=interp(HEAD,t), A=a*Math.PI/180, h=J.hs;
  return add(add(add(J.headTop,mul(J.HF.u,-t*h)),mul(J.HF.r,rx*h*k*Math.sin(A))),mul(J.HF.f,(off+rz*k*Math.cos(A))*h)) }
function headN(J,a){const A=a*Math.PI/180; return add(mul(J.HF.r,Math.sin(A)),mul(J.HF.f,Math.cos(A)))}
function chestPt(J,x,s,k=1.03){ const [rx,rz,off]=interp(s<1.55?CHEST:(s<2.02?ABDO:PELV),s); const z=off+rz*k*Math.sqrt(Math.max(0,1-(x/rx)*(x/rx)));
  return add(add(add(J.nb,mul(J.up,-s)),mul(J.CF.r,x)),mul(J.CF.f,z)) }
function limbPt(p0,p1,tab,front,t,a,k=1.04){ const d=sub(p1,p0), dn=norm(d); let side=cross(dn,front); if(len(side)<.05) side=cross(dn,[1,0,0]); side=norm(side); const fr=cross(side,dn);
  const [r,off]=interp(tab,t), A=a*Math.PI/180; return add(add(add(p0,mul(d,t)),mul(fr,off+r*k*Math.cos(A))),mul(side,r*k*Math.sin(A))) }
function ribbon(p0,dir,L,w0,o={}){ const n=o.n||16, cs=[], d=norm(dir); let wv=cross(d,[0,1,0]); if(len(wv)<.05) wv=[1,0,0]; wv=norm(wv); const wu=cross(d,wv), ph=o.ph||0;
  for(let i=0;i<=n;i++){const u=i/n; let c=add(p0,mul(d,L*u));
    c=add(c,mul(wu,(o.amp===undefined?.16:o.amp)*Math.sin(u*(o.freq||1.6)*6.283+ph)*Math.pow(u,.7)*L*.35));
    c=add(c,mul(wv,(o.amp2||0)*Math.sin(u*5+ph*2)*u*L*.3)); c=add(c,[0,(o.grav||0)*u*u*L,0]); cs.push(c)}
  return {kind:'ribbon',cs,w0,end:o.end||'fork',prof:o.prof||(u=>(.5+.5*Math.abs(Math.cos(u*4.2+ph)))*(1-.2*u))}}

/* ---------- palettes ---------- */
const PAL={
 A:{J:{suit:'#efe6d2',suit2:'#5a4b62',armor:'#dba43c',accent:'#d7452c',accent2:'#f0c25a',skin:'#e0b48e',hair:'#2a2330',maskA:'#fdf9ee',maskB:'#3a3148',lensA:'#ffd24a',lensB:'#8d86a0',wrap:'#d9cdb4',boot:'#f1e9d8',metal:'#b9b4aa',gold:'#e2b048',
      ink:'#231c26',shade:'rgba(70,40,80,.30)',hi:'rgba(255,255,255,.6)',glow:'rgba(255,196,70,.55)'},
    O:{suit:'#2b2c52',suit2:'#161629',armor:'#5b62ad',accent:'#8f4de6',accent2:'#b79bff',skin:'#8d7c98',hair:'#0f0e1a',maskA:'#7d7a99',maskB:'#191430',lensA:'#55516e',lensB:'#7ff4ff',wrap:'#3b3b63',boot:'#33345f',metal:'#6d7096',gold:'#7b83d6',
      ink:'#07060f',shade:'rgba(4,4,20,.42)',hi:'rgba(150,200,255,.5)',glow:'rgba(140,100,255,.8)'}},
 B:{J:{suit:'#9a2f2a',suit2:'#4a2530',armor:'#f3ecdc',accent:'#e59a2c',accent2:'#c9342c',skin:'#e0b48e',hair:'#f6efe2',maskA:'#fdf9ee',maskB:'#40303a',lensA:'#ffd24a',lensB:'#8d86a0',wrap:'#d9cdb4',boot:'#f1e9d8',metal:'#b9b4aa',gold:'#e2b048',
      ink:'#231c26',shade:'rgba(70,30,60,.32)',hi:'rgba(255,255,255,.6)',glow:'rgba(255,176,70,.5)'},
    O:{suit:'#1d2748',suit2:'#11132a',armor:'#33324c',accent:'#3d2c86',accent2:'#e24fc0',skin:'#8d7c98',hair:'#6b3fb8',maskA:'#77738f',maskB:'#14101f',lensA:'#55516e',lensB:'#ff62d6',wrap:'#3b3b63',boot:'#2c2c48',metal:'#6d7096',gold:'#a55fe0',
      ink:'#07060f',shade:'rgba(4,4,20,.42)',hi:'rgba(255,150,230,.45)',glow:'rgba(240,80,210,.75)'}},
 C:{J:{suit:'#f4efe4',suit2:'#3a3f55',armor:'#c8c2b6',accent:'#f08a2c',accent2:'#ffd27a',skin:'#e3b68f',hair:'#2a2330',maskA:'#fdf9ee',maskB:'#3a3148',lensA:'#ffe27a',lensB:'#8d86a0',wrap:'#e6dcc6',boot:'#f08a2c',metal:'#c9c4ba',gold:'#e2b048',pants:'#56617f',
      ink:'#231c26',shade:'rgba(60,40,90,.30)',hi:'rgba(255,255,255,.6)',glow:'rgba(255,170,60,.5)'},
    O:{suit:'#22222f',suit2:'#12121c',armor:'#4a4f6c',accent:'#31d9bb',accent2:'#9bfff0',skin:'#8f8098',hair:'#0f0e1a',maskA:'#77738f',maskB:'#100f1c',lensA:'#55516e',lensB:'#8afff0',wrap:'#3a3c58',boot:'#1c8f80',metal:'#6d7096',gold:'#31d9bb',pants:'#191a2b',
      ink:'#07060f',shade:'rgba(4,4,20,.42)',hi:'rgba(120,255,235,.45)',glow:'rgba(50,220,190,.75)'}}
};

/* ---------- costumes ---------- */
function costume(D,J,tier,o={}){
  const L=[], P=(name,col,items,x)=>{const pt=Object.assign({name,col,items,decals:[],bias:0},x||{});L.push(pt);return pt};
  const {nb,up,CF,PF,HF,headTop,hs}=J, hd=HF.u;
  const Z={A:{pel:'suit2',abd:'suit',che:'suit',nk:'suit2',hd:'suit',au:'suit2',af:'suit2',ha:'suit2',th:'suit2',sh:'suit2',ft:'boot'},
           B:{pel:'suit2',abd:'suit',che:'suit',nk:'suit2',hd:'armor',au:'suit',af:'suit2',ha:'suit2',th:'suit',sh:'suit2',ft:'armor'},
           C:{pel:'pants',abd:'suit2',che:'suit2',nk:'skin',hd:'skin',au:'suit',af:'skin',ha:'suit2',th:'pants',sh:'pants',ft:'boot'}}[D];
  const wind=norm(o.wind||[-.9,-.08,-.5]);
  P('pelvis',Z.pel,torso(nb,up,PF,PELV));
  const abdo=P('abdo',Z.abd,torso(nb,up,CF,ABDO));
  const chest=P('chest',Z.che,torso(nb,up,CF,CHEST));
  P('yoke',Z.che,[{c:add(nb,mul(up,.3)),r:.2},{c:add(add(nb,mul(up,-.04)),mul(CF.r,.62)),r:.2},{c:add(add(nb,mul(up,-.04)),mul(CF.r,-.62)),r:.2}]);
  P('neck',Z.nk,limb(add(nb,mul(up,-.1)),add(headTop,mul(hd,-.8*hs)),[[0,.21,0],[1,.19,0]],CF.f));
  const head=P('head',Z.hd,headItems(J),{bias:.12});
  const lens=(sg,cA)=>({pts:[[.45,8],[.405,30],[.43,50],[.5,46],[.525,22]].map(q=>headPt(J,q[0],sg*q[1])),fill:cA,stroke:'ink',lw:.7,n:headN(J,sg*28),glow:cA==='lensA'?'lensA':'lensB'});
  const S2=[['R',-1],['L',1]];
  for(const [S,sg] of S2){
    const sh=J['sh'+S],el=J['el'+S],wr=J['wr'+S],hdr=J['hd'+S],hip=J['hip'+S],kn=J['kn'+S],an=J['an'+S],toe=J['toe'+S];
    const au=P('armU'+S,Z.au,limb(sh,el,ARMU,CF.f)), af=P('armF'+S,Z.af,limb(el,wr,ARMF,CF.f));
    const fist=(o.hands||(o.pose||{}).hands||{})[S]!=='open';
    P('hand'+S,Z.ha,fist?[{c:wr,r:.125},{c:add(wr,mul(hdr,.2)),r:.175}]:[{c:wr,r:.115},{c:add(wr,mul(hdr,.3)),r:.15},{c:add(wr,mul(hdr,.62)),r:.08}],{bias:.01});
    const th=P('thigh'+S,Z.th,limb(hip,kn,THIGH,PF.f)), shn=P('shin'+S,Z.sh,limb(kn,an,SHIN,PF.f));
    const foot=P('foot'+S,Z.ft,[{c:an,r:.14},{c:add(add(an,[0,.2,0]),mul(toe,-.14)),r:.18},{c:add(add(an,[0,.24,0]),mul(toe,.5)),r:.15},{c:add(add(an,[0,.29,0]),mul(toe,.86)),r:.09}]);
    const band=(p0,p1,tab,fr,t,col)=>({pts:Array.from({length:17},(_,i)=>limbPt(p0,p1,tab,fr,t,i*22.5,1.0)),stroke:col||'ink',lw:.6,closed:true,soft:1});
    if(D==='A'){
      if(tier>=2) P('gaunt'+S,'armor',limb(el,wr,ARMF,CF.f,1.22,.16,.9),{bias:.02,mat:'metal'}).decals.push(band(el,wr,ARMF,CF.f,.3),band(el,wr,ARMF,CF.f,.72));
      else P('gaunt'+S,'wrap',limb(el,wr,ARMF,CF.f,1.1,.25,.95),{bias:.02}).decals.push(band(el,wr,ARMF,CF.f,.4),band(el,wr,ARMF,CF.f,.55),band(el,wr,ARMF,CF.f,.7),band(el,wr,ARMF,CF.f,.85));
      if(tier>=2) P('pad'+S,'armor',[{c:add(add(sh,mul(up,.1)),mul(CF.r,sg*.05)),r:.34}],{bias:.05,mat:'metal'});
      if(tier>=3){ P('pad2'+S,'gold',[{c:add(add(sh,mul(up,.3)),mul(CF.r,sg*.16)),r:.25},{c:add(add(sh,mul(up,.52)),mul(CF.r,sg*.5)),r:.05}],{bias:.07,mat:'metal'});
        P('thp'+S,'armor',limb(hip,kn,THIGH,PF.f,1.1,.3,.7,),{bias:.01,mat:'metal'}); }
      P('boot'+S,'boot',limb(kn,an,SHIN,PF.f,1.2,tier>=2?.34:.55,1),{bias:.02}).decals.push(band(kn,an,SHIN,PF.f,.5),band(kn,an,SHIN,PF.f,.85));
      if(tier>=2) P('knee'+S,'armor',[{c:add(kn,mul(PF.f,.1)),r:.2},{c:add(add(kn,mul(PF.f,.08)),[0,.2,0]),r:.14}],{bias:.04,mat:'metal'});
      if(S==='R'){ const hp=add(add(hip,mul(PF.r,-.3)),[0,.55,0]); P('holster','suit2',[{c:hp,r:.15},{c:add(hp,[0,.42,0]),r:.14}],{bias:.03}).decals.push(
        ...[-.06,0,.06].map(k=>({pts:[add(add(hp,mul(PF.f,k*1.6)),mul(PF.r,-.15)),add(add(hp,mul(PF.f,k*1.6)),add(mul(PF.r,-.15),[0,.45,0]))],stroke:'metal',lw:1.6}))); }
    }
    if(D==='B'){
      P('gaunt'+S,'armor',limb(el,wr,ARMF,CF.f,1.38,.08,.95),{bias:.02,mat:'metal'}).decals.push(band(el,wr,ARMF,CF.f,.2,'accent2'),band(el,wr,ARMF,CF.f,.8,'accent2'));
      P('greave'+S,'armor',limb(kn,an,SHIN,PF.f,1.28,.08,1),{bias:.02,mat:'metal'}).decals.push(band(kn,an,SHIN,PF.f,.25,'accent2'),band(kn,an,SHIN,PF.f,.8,'accent2'));
      P('knee'+S,'accent',[{c:add(kn,mul(PF.f,.12)),r:.23},{c:add(add(kn,mul(PF.f,.14)),[0,-.25,0]),r:.1}],{bias:.04,mat:'metal'});
      P('tasset'+S,'armor',[{c:add(add(hip,mul(PF.r,sg*.3)),[0,.1,0]),r:.3},{c:add(add(hip,mul(PF.r,sg*.36)),[0,.7,0]),r:.24}],{bias:.08,mat:'metal'});
      if(S==='L'){ P('pauld1','armor',[{c:add(add(sh,mul(up,.12)),mul(CF.r,.1)),r:.46},{c:add(add(sh,mul(up,-.12)),mul(CF.r,.3)),r:.36}],{bias:.07,mat:'metal'});
        P('pauld2','accent',[{c:add(add(sh,mul(up,.42)),mul(CF.r,.0)),r:.3},{c:add(add(sh,mul(up,.75)),mul(CF.r,.35)),r:.06}],{bias:.09,mat:'metal'});
        L.push(Object.assign(ribbon(add(add(sh,mul(CF.f,-.32)),mul(up,.1)),o.cape||[.12,1,-.22],4.3,1.55,{amp:.05,freq:.8,ph:1,n:14,end:'rag',prof:u=>.55+.55*u}),{name:'cape',col:'accent',decals:[],bias:-.25,cloth:1}));
      } else P('pauld0','armor',[{c:add(add(sh,mul(up,.1)),mul(CF.r,-.05)),r:.33}],{bias:.05,mat:'metal'});
    }
    if(D==='C'){
      au.items=limb(sh,el,ARMU,CF.f,1.2);
      P('cuff'+S,'accent',limb(el,wr,ARMF,CF.f,1.45,0,.14),{bias:.03});
      P('fwrap'+S,'wrap',limb(el,wr,ARMF,CF.f,1.07,.3,.97),{bias:.02}).decals.push(...[.42,.55,.68,.81].map(t=>band(el,wr,ARMF,CF.f,t)));
      th.items=limb(hip,kn,THIGH,PF.f,1.2);
      P('bag'+S,'pants',[...limb(kn,an,SHIN,PF.f,1.5,0,.5),{c:mix(kn,an,.62),r:.2}],{bias:.02});
      P('awrap'+S,'wrap',limb(kn,an,SHIN,PF.f,1.15,.62,1),{bias:.03}).decals.push(band(kn,an,SHIN,PF.f,.72),band(kn,an,SHIN,PF.f,.84));
      foot.items.forEach(it=>it.r*=1.12);
    }
  }
  /* emblème fendu : disque moitié jour, moitié ombre */
  const emblem=(x,s,r)=>{const arc=(a0,a1)=>Array.from({length:11},(_,i)=>{const a=(a0+(a1-a0)*i/10)*Math.PI/180;return chestPt(J,x+r*Math.sin(a),s-r*Math.cos(a))});
    return [{pts:arc(-200,-20),fill:'maskA',stroke:'ink',lw:.7,n:CF.f},{pts:arc(-20,160),fill:'maskB',stroke:'ink',lw:.7,n:CF.f}]};
  if(D==='A'){
    head.items.push({c:add(add(headTop,mul(hd,-.6*hs)),mul(HF.f,-.2*hs)),r:.37*hs});
    head.decals.push(
      {pts:[[.56,-80],[.6,-40],[.63,0],[.6,40],[.56,80],[.78,62],[.95,26],[1,0],[.95,-26],[.78,-62]].map(q=>headPt(J,q[0],q[1])),fill:'suit2',stroke:'ink',lw:.6,n:HF.f},
      {pts:[[.66,0],[.99,0]].map(q=>headPt(J,q[0],q[1])),stroke:'ink',lw:.5,n:HF.f},
      {pts:[[.27,0],[.25,-32],[.33,-64],[.5,-70],[.6,-46],[.62,-14],[.66,0]].map(q=>headPt(J,q[0],q[1])),fill:'maskA',stroke:'ink',lw:.8,n:headN(J,-30)},
      {pts:[[.27,0],[.25,32],[.33,64],[.5,70],[.6,46],[.62,14],[.66,0]].map(q=>headPt(J,q[0],q[1])),fill:'maskB',stroke:'ink',lw:.8,n:headN(J,30)},
      lens(-1,'lensA'),lens(1,'lensB'));
    if(tier>=2) head.decals.push({pts:[[.3,0],[.2,-20],[.07,-5],[.16,0],[.07,5],[.2,20]].map(q=>headPt(J,q[0],q[1],1.06)),fill:'gold',stroke:'ink',lw:.7,n:HF.f});
    if(tier>=3) for(const sg of [-1,1]) L.push(Object.assign(ribbon(headPt(J,.3,sg*62),add(add(mul(HF.r,sg*.55),mul(hd,.8)),mul(HF.f,-.35)),.75*hs,.24*hs,{amp:0,n:5,end:'point',prof:u=>1-u*.9}),{name:'fin',col:'gold',decals:[],bias:.1}));
    P('scarf','accent',[{c:add(add(nb,mul(up,.36)),mul(CF.f,.02)),ax:mul(CF.r,.4),bx:mul(CF.f,.44)},{c:add(add(nb,mul(up,.08)),mul(CF.f,.06)),ax:mul(CF.r,.55),bx:mul(CF.f,.5)}],{bias:.04,cloth:1})
      .decals.push({pts:[-.4,-.15,.1,.35].map((x,i)=>add(add(nb,mul(up,.3-i*.03)),add(mul(CF.r,x),mul(CF.f,.47)))),stroke:'ink',lw:.5,n:CF.f,soft:1});
    const s0=add(add(nb,mul(up,.22)),add(mul(CF.f,-.42),mul(CF.r,-.12))), Ls=[1.5,3.4,4.6][tier-1];
    L.push(Object.assign(ribbon(s0,wind,Ls,.42,{ph:.3,grav:.05}),{name:'tail1',col:'accent',decals:[],bias:-.1,cloth:1}));
    L.push(Object.assign(ribbon(add(s0,[.05,.08,0]),add(wind,[0,.2,.12]),Ls*.78,.36,{ph:2.2,grav:.1}),{name:'tail2',col:'accent',decals:[],bias:-.12,cloth:1}));
    if(tier>=3) L.push(Object.assign(ribbon(add(s0,[0,-.05,0]),add(wind,[0,-.22,-.1]),Ls*.6,.3,{ph:4,grav:.02}),{name:'tail3',col:'accent2',decals:[],bias:-.14,cloth:1}));
    P('belt','accent',torso(nb,up,PF,PELV,1.08,2.0,2.2),{bias:.06,cloth:1});
    const kp=add(add(J.hipC,mul(PF.r,.42)),add(mul(PF.f,.3),[0,-.28,0]));
    P('knot','accent',[{c:kp,r:.13}],{bias:.3});
    L.push(Object.assign(ribbon(kp,[.12,1,.05],tier>=3?2.2:1.5,.3,{amp:.06,ph:1,n:8}),{name:'sash',col:'accent',decals:[],bias:.28,cloth:1}));
    chest.decals.push({pts:[[-.62,.2],[-.3,.62],[0,1.0],[.3,.62],[.62,.2]].map(q=>chestPt(J,q[0],q[1])),stroke:'armor',lw:2.2,n:CF.f},
      {pts:[[-.5,1.2],[0,1.45],[.5,1.2]].map(q=>chestPt(J,q[0],q[1])),stroke:'suit2',lw:1.2,n:CF.f}, ...emblem(0,.6,.2));
    abdo.decals.push({pts:[[0,1.5],[0,2.0]].map(q=>chestPt(J,q[0],q[1])),stroke:'ink',lw:.5,n:CF.f,soft:1});
    if(tier>=3) P('plate','armor',torso(nb,up,CF,CHEST,1.05,.25,.95,[-70,70]),{bias:.02,mat:'metal'}).decals.push(...emblem(0,.6,.24));
  }
  if(D==='B'){
    head.decals.push(
      {pts:[[.08,0],[.2,48],[.45,74],[.7,62],[.9,34],[1,0]].map(q=>headPt(J,q[0],q[1])),fill:'maskB',stroke:'ink',lw:.7,n:headN(J,35)},
      {pts:[[.33,-6],[.27,-34],[.3,-56],[.37,-30]].map(q=>headPt(J,q[0],q[1])),fill:'accent2',n:headN(J,-30)},
      {pts:[[.33,6],[.27,34],[.3,56],[.37,30]].map(q=>headPt(J,q[0],q[1])),fill:'accent2',n:headN(J,30)},
      lens(-1,'lensA'),lens(1,'lensB'),
      {pts:[[.72,-36],[.76,-12],[.74,0],[.76,12],[.72,36],[.84,22],[.87,0],[.84,-22]].map(q=>headPt(J,q[0],q[1])),fill:'suit2',stroke:'ink',lw:.7,n:HF.f},
      ...[-1,1].map(sg=>({pts:[[.74,sg*30],[.9,sg*26],[.76,sg*18]].map(q=>headPt(J,q[0],q[1],1.07)),fill:'armor',stroke:'ink',lw:.6,n:headN(J,sg*25)})),
      {pts:[[.1,0],[.22,-7],[.3,0],[.22,7]].map(q=>headPt(J,q[0],q[1],1.05)),fill:'accent',stroke:'ink',lw:.6,n:HF.f});
    for(const sg of [-1,1]){ const b=headPt(J,.2,sg*44,.95), dir=norm(add(add(mul(HF.r,sg*.5),mul(hd,.85)),mul(HF.f,-.1)));
      P('horn'+sg,'accent',[0,.25,.5,.75,1].map(u=>({c:add(add(b,mul(dir,u*.72*hs)),mul(HF.f,-u*u*.22*hs)),r:(.115-.09*u)*hs})),{bias:.13,mat:'metal'}); }
    L.push(Object.assign(ribbon(headPt(J,.12,180,.9),add(mul(wind,.45),[0,.8,-.35]),2.7,.5,{ph:1.4,amp:.1,grav:.1,end:'rag',prof:u=>(.5+.5*Math.sin(u*3.1))*(1.1-.3*u)}),{name:'mane',col:'hair',decals:[],bias:.02,cloth:1}));
    P('plate','armor',torso(nb,up,CF,CHEST,1.07,.22,1.3,[-78,78]),{bias:.03,mat:'metal'}).decals.push(
      {pts:[[-.75,.85],[-.3,1.05],[0,.95],[.3,1.05],[.75,.85]].map(q=>chestPt(J,q[0],q[1],1.1)),stroke:'accent2',lw:1.6,n:CF.f},...emblem(0,.58,.25).map(d=>(d.pts=d.pts.map(p=>add(p,mul(CF.f,.04))),d)));
    const rope=P('rope','accent2',torso(nb,up,PF,PELV,1.14,1.96,2.2),{bias:.1,cloth:1});
    rope.decals.push(...[-.5,-.3,-.1,.1,.3,.5].map(x=>({pts:[chestPt(J,x-.06,1.98,1.16),chestPt(J,x+.06,2.2,1.16)],stroke:'ink',lw:.6,n:PF.f})));
    const kp=add(add(J.hipC,mul(PF.r,-.3)),add(mul(PF.f,.38),[0,-.3,0]));
    P('knot','accent2',[{c:kp,r:.17}],{bias:.3});
    for(const k of [0,1]) L.push(Object.assign(ribbon(kp,[-.1+.2*k,1,.05],1.5+.3*k,.2,{amp:.05,ph:k*2,n:8,end:'rag'}),{name:'tass'+k,col:'accent2',decals:[],bias:.28,cloth:1}));
  }
  if(D==='C'){
    P('hair','hair',[...headItems(J,1.1,0,.4,.05),{c:add(add(headTop,mul(hd,-.5*hs)),mul(HF.f,-.22*hs)),r:.36*hs}],{bias:.125});
    const sp=[[.02,0,.5],[.1,60,.45],[.1,-60,.45],[.12,150,.5],[.12,-150,.5],[.3,180,.55],[.05,25,.55],[.06,-110,.4],[.2,115,.42],[.5,180,.4]];
    sp.forEach((q,i)=>{const b=headPt(J,q[0],q[1],.9), n=norm(add(add(headN(J,q[1]),mul(hd,1.1-q[0]*2)),mul(HF.f,-.5)));
      L.push(Object.assign(ribbon(b,n,q[2]*hs,.3*hs,{amp:0,n:4,end:'point',prof:u=>1-u*.92}),{name:'spk'+i,col:'hair',decals:[],bias:.13}))});
    head.decals.push(
      {pts:[[.38,0],[.36,-40],[.38,-80],[.54,-80],[.585,-34],[.545,0]].map(q=>headPt(J,q[0],q[1])),fill:'maskA',stroke:'ink',lw:.7,n:headN(J,-35)},
      {pts:[[.38,0],[.36,40],[.38,80],[.54,80],[.585,34],[.545,0]].map(q=>headPt(J,q[0],q[1])),fill:'maskB',stroke:'ink',lw:.7,n:headN(J,35)},
      lens(-1,'lensA'),lens(1,'lensB'),
      {pts:[[.6,0],[.68,3],[.7,0]].map(q=>headPt(J,q[0],q[1],1.08)),stroke:'ink',lw:.6,n:HF.f,soft:1},
      {pts:[[.815,-13],[.83,0],[.81,14]].map(q=>headPt(J,q[0],q[1],1.02)),stroke:'ink',lw:.8,n:HF.f},
      {pts:[[.36,-80],[.34,0],[.36,80]].map(q=>headPt(J,q[0],q[1],1.05)),stroke:'accent',lw:2.6,n:HF.f});
    const hb=headPt(J,.37,172);
    L.push(Object.assign(ribbon(hb,wind,2.5,.26,{ph:.5,grav:.1}),{name:'hb1',col:'accent',decals:[],bias:-.05,cloth:1}));
    L.push(Object.assign(ribbon(hb,add(wind,[0,.3,.1]),1.9,.22,{ph:2.5,grav:.15}),{name:'hb2',col:'accent',decals:[],bias:-.06,cloth:1}));
    const jk=P('jacket','suit',torso(nb,up,CF,CHEST,1.12,.05,1.3),{bias:.03,cloth:1});
    jk.decals.push({pts:[[-.13,.1],[.13,.1],[.2,1.3],[-.2,1.3]].map(q=>chestPt(J,q[0],q[1],1.13)),fill:'suit2',stroke:'ink',lw:.7,n:CF.f},
      {pts:[[-.7,.55],[-.42,.62],[-.38,.95],[-.72,.9]].map(q=>chestPt(J,q[0],q[1],1.14)),stroke:'accent',lw:1.5,closed:true,n:CF.f},...emblem(.45,.62,.15).map(d=>(d.pts=d.pts.map(p=>add(p,mul(CF.f,.06))),d)));
    P('hem','accent',torso(nb,up,CF,CHEST,1.16,1.24,1.4),{bias:.04});
    P('collar','suit',[{c:add(nb,mul(up,.5)),ax:mul(CF.r,.36),bx:mul(CF.f,.4),arc:[40,320]},{c:add(nb,mul(up,.1)),ax:mul(CF.r,.48),bx:mul(CF.f,.46)}],{bias:.05,cloth:1});
    P('belt','suit2',torso(nb,up,PF,PELV,1.07,2.0,2.14),{bias:.06});
    const cc=add(add(nb,mul(up,-.85)),mul(CF.f,-.5));
    L.push({name:'chakram',kind:'tube',w:.13,col:'metal',decals:[],bias:-.05,closed:true,pts:Array.from({length:28},(_,i)=>{const a=i/28*6.283;return add(cc,add(mul(CF.r,Math.cos(a)*.95),add(mul(up,Math.sin(a)*.95),mul(CF.f,-.12*Math.cos(a)))))})});
    L.push({name:'strap',kind:'tube',w:.12,col:'suit2',decals:[],bias:.06,pts:[[.6,.1],[.35,.5],[.05,.95],[-.3,1.3]].map(q=>chestPt(J,q[0],q[1],1.18))});
  }
  return L;
}

/* ---------- géométrie 2D ---------- */
function hull(P){ P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[],hi=[];
  for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(let i=P.length-1;i>=0;i--){const p=P[i];while(hi.length>1&&cr(hi[hi.length-2],hi[hi.length-1],p)<=0)hi.pop();hi.push(p)}
  lo.pop();hi.pop();return lo.concat(hi)}
function chaikin(P,closed=true,it=1){ for(let k=0;k<it;k++){const Q=[],n=P.length; for(let i=0;i<(closed?n:n-1);i++){const a=P[i],b=P[(i+1)%n]; Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])} if(!closed){Q.unshift(P[0]);Q.push(P[n-1])} P=Q} return P}
function catmull(P,k=8){ const out=[]; for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t; out.push([0,1].map(d=>.5*((2*p1[d])+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3)))}} out.push(P[P.length-1]); return out}
function path(ctx,P,closed=true,dx=0,dy=0){ctx.moveTo(P[0][0]+dx,P[0][1]+dy);for(let i=1;i<P.length;i++)ctx.lineTo(P[i][0]+dx,P[i][1]+dy);if(closed)ctx.closePath()}
function sk(ctx,P,closed,w,col,o={}){ const n=P.length; if(n<2)return; let cx=0,cy=0; for(const p of P){cx+=p[0];cy+=p[1]} cx/=n;cy/=n;
  ctx.strokeStyle=col; ctx.lineCap='round'; const ph=rnd()*9, m=closed?n:n-1;
  for(let i=0;i<m;i++){const a=P[i],b=P[(i+1)%n]; const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1; let nx=dy/l,ny=-dx/l;
    if(nx*((a[0]+b[0])/2-cx)+ny*((a[1]+b[1])/2-cy)<0){nx=-nx;ny=-ny}
    const k=closed?Math.max(0,nx*.6+ny*.8):Math.pow(Math.sin(Math.PI*(i+.5)/m),.6);
    ctx.lineWidth=Math.max(.35,w*(closed?(.5+1.0*k):(.4+.75*k))*(.85+.3*Math.sin(i*.9+ph)));
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()} }
function mkProj(x0,y0,s,yaw,pitch){ const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch||0),sp=Math.sin(pitch||0);
  const rot=v=>{const x=v[0]*cy+v[2]*sy,z=-v[0]*sy+v[2]*cy;return [x,v[1]*cp+z*sp,z*cp-v[1]*sp]};
  const pr=p=>{const r=rot([p[0],p[1]-8,p[2]]);return [x0+r[0]*s,y0+r[1]*s,r[2]]}; pr.s=s; pr.rot=rot; return pr}
function shapeOf(pt,pr){
  if(pt.kind==='tube') return pt.pts.map(pr);
  if(pt.kind==='ribbon'){ const C=pt.cs.map(pr), n=C.length, A=[],B=[];
    for(let i=0;i<n;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)]; const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=i/(n-1); let h=pt.w0*pr.s*.5*pt.prof(u);
      if(pt.end==='point'&&i===n-1)h=0; A.push([C[i][0]-dy/l*h,C[i][1]+dx/l*h]); B.push([C[i][0]+dy/l*h,C[i][1]-dx/l*h])}
    const e=C[n-1],e0=C[n-2]; let tip=[];
    if(pt.end==='fork') tip=[[e[0]-(e[0]-e0[0])*.9,e[1]-(e[1]-e0[1])*.9]];
    if(pt.end==='rag'){const a=A[n-1],b=B[n-1],dx=e[0]-e0[0],dy=e[1]-e0[1]; tip=[.2,.4,.6,.8].map((t,i)=>[a[0]+(b[0]-a[0])*t+dx*(i%2?.9:-.5),a[1]+(b[1]-a[1])*t+dy*(i%2?.9:-.5)])}
    return A.concat(tip,B.reverse()) }
  const pts=[]; for(const it of pt.items){ if(it.r!==undefined){const c=pr(it.c),R=it.r*pr.s; for(let k=0;k<16;k++)pts.push([c[0]+R*Math.cos(k*.3927),c[1]+R*Math.sin(k*.3927)])}
    else {const a0=it.arc?it.arc[0]:0,a1=it.arc?it.arc[1]:337.5; for(let k=0;k<=16;k++){const a=(a0+(a1-a0)*k/16)*Math.PI/180; pts.push(pr(add(it.c,add(mul(it.ax,Math.sin(a)),mul(it.bx,Math.cos(a))))))}} }
  return chaikin(hull(pts),true,1);
}
const colOf=(pal,c)=>pal[c]||c;

/* ---------- dessin d'une figure ---------- */
function drawFigure(ctx,o){
  const pal=PAL[o.design][o.state], s=o.s, lw=(o.lw||1)*Math.max(.45,s/44), J=build(o.pose);
  const pr=mkProj(o.x,o.y,s,o.yaw||0,o.pitch||0), parts=costume(o.design,J,o.tier||2,o);
  const sh=parts.map((pt,i)=>{const poly=shapeOf(pt,pr); const cs=pt.kind==='tube'?pt.pts:pt.kind==='ribbon'?pt.cs:pt.items.map(it=>it.c); let d=0; for(const c of cs)d+=pr(c)[2]; return {pt,poly,d:d/cs.length+pt.bias+i*1e-4}}).sort((a,b)=>a.d-b.d);
  if(o.guides){ ctx.save(); ctx.strokeStyle='rgba(60,70,110,.28)'; ctx.lineWidth=.8; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(o.x,o.y-8.6*s); ctx.lineTo(o.x,o.y+6); ctx.stroke(); ctx.setLineDash([]);
    for(let i=0;i<=8;i++){ctx.beginPath();ctx.moveTo(o.x-1.5*s,o.y-i*s);ctx.lineTo(o.x-1.5*s-(i%4?5:10),o.y-i*s);ctx.stroke()} ctx.restore(); }
  if(o.ground!==false){ ctx.save(); ctx.translate(o.x,o.y+.05*s); ctx.scale(1,o.pitch?.5:.16); ctx.fillStyle=o.state==='O'?'rgba(5,5,25,.35)':'rgba(60,40,70,.22)'; ctx.beginPath(); ctx.arc(0,0,1.5*s,0,7); ctx.fill(); ctx.restore(); }
  // halo
  if(o.glow!==false){ ctx.save(); ctx.shadowColor=pal.glow; ctx.shadowBlur=(o.state==='O'?16:12)*Math.max(.5,s/44); ctx.strokeStyle=pal.glow; ctx.lineWidth=3*lw; ctx.lineJoin='round';
    for(const h of sh){ctx.beginPath();path(ctx,h.poly,h.pt.kind!=='tube'||h.pt.closed);ctx.stroke()} ctx.restore(); }
  // silhouette
  ctx.lineJoin='round';
  for(const h of sh){ if(h.pt.kind==='tube'){ctx.strokeStyle=pal.ink;ctx.lineWidth=h.pt.w*s+2.6*lw;ctx.beginPath();path(ctx,h.poly,!!h.pt.closed);ctx.stroke()} else sk(ctx,h.poly,true,3.1*lw,pal.ink) }
  for(const h of sh){ const pt=h.pt, P=h.poly, col=colOf(pal,pt.col);
    if(pt.kind==='tube'){ ctx.strokeStyle=pal.ink;ctx.lineWidth=pt.w*s+1.6*lw;ctx.beginPath();path(ctx,P,!!pt.closed);ctx.stroke(); ctx.strokeStyle=col;ctx.lineWidth=pt.w*s;ctx.beginPath();path(ctx,P,!!pt.closed);ctx.stroke();
      ctx.strokeStyle=pal.hi;ctx.lineWidth=Math.max(.5,pt.w*s*.25);ctx.beginPath();path(ctx,P,!!pt.closed,-pt.w*s*.2,-pt.w*s*.2);ctx.stroke(); continue }
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
    const d=Math.max(1.5,Math.min(x1-x0,y1-y0)*.26);
    ctx.fillStyle=col; ctx.beginPath(); path(ctx,P); ctx.fill();
    ctx.save(); ctx.beginPath(); path(ctx,P); ctx.clip();
    ctx.fillStyle=pal.shade; ctx.beginPath(); ctx.rect(x0-9,y0-9,x1-x0+18,y1-y0+18); path(ctx,P,true,-d*.8,-d*.62); ctx.fill('evenodd');
    if(pt.mat==='metal'){ ctx.strokeStyle=pal.hi; ctx.lineWidth=Math.max(1,d*.5); ctx.beginPath(); path(ctx,P,true,d*.75,d*.6); ctx.stroke(); }
    else { ctx.strokeStyle=pal.hi; ctx.globalAlpha=.55; ctx.lineWidth=Math.max(.8,d*.28); ctx.beginPath(); path(ctx,P,true,d*.6,d*.5); ctx.stroke(); ctx.globalAlpha=1 }
    if(o.hatch!==false&&s>=26){ ctx.beginPath(); ctx.rect(x0-9,y0-9,x1-x0+18,y1-y0+18); path(ctx,P,true,-d*1.5,-d*1.15); ctx.clip('evenodd');
      ctx.strokeStyle=pal.ink; ctx.globalAlpha=.3; ctx.lineWidth=.7*lw; const sp=3.1*lw+1.2; ctx.beginPath();
      for(let t=x0-(y1-y0);t<x1;t+=sp){ctx.moveTo(t+rnd(),y0);ctx.lineTo(t+(y1-y0)*.75+rnd(),y1)} ctx.stroke(); ctx.globalAlpha=1 }
    ctx.restore();
    if(pt.kind==='ribbon'&&pt.cloth){ const C=pt.cs.map(pr); ctx.save(); ctx.globalAlpha=.45; sk(ctx,chaikin(C.slice(1,C.length-2).map(c=>[c[0],c[1]]),false,1),false,1.1*lw,pal.ink); ctx.restore(); }
    for(const dc of pt.decals){ if(dc.n&&pr.rot(dc.n)[2]<(dc.soft?-.3:-.12))continue; const Q=dc.pts.map(pr); ctx.save(); ctx.beginPath(); path(ctx,P); ctx.clip();
      const closed=dc.closed||!!dc.fill; ctx.beginPath(); path(ctx,Q,closed);
      if(dc.fill){ ctx.fillStyle=colOf(pal,dc.fill); if(dc.glow&&(dc.fill==='lensA'?o.state==='J':o.state==='O')){ctx.shadowColor=colOf(pal,dc.fill);ctx.shadowBlur=7*lw} ctx.fill(); ctx.shadowBlur=0 }
      if(dc.stroke){ ctx.strokeStyle=colOf(pal,dc.stroke); ctx.lineWidth=(dc.lw||1)*lw; if(dc.soft)ctx.globalAlpha=.55; ctx.stroke() }
      ctx.restore(); }
    if(!/^(abdo|yoke|neck|pelvis)$/.test(pt.name)){ ctx.save(); if(/^(shin|armF|thigh|armU|chest)/.test(pt.name))ctx.globalAlpha=.55; sk(ctx,P,true,1.2*lw,pal.ink); ctx.restore(); }
  }
  const jp={}; for(const k of ['wrR','wrL','hdR','hdL','shR','shL','nb','headTop','hipC','anR','anL','elR','elL','knR','knL']){ if(k[0]==='h'&&k[1]==='d'){const w=k==='hdR'?J.wrR:J.wrL;jp[k]=pr(add(w,mul(J[k],.2)))} else jp[k]=pr(J[k]) }
  jp.pr=pr; jp.J=J; jp.pal=pal; return jp;
}

/* ---------- chaîne-fouet et armes de lancer ---------- */
function chainDraw(ctx,ctrl,o){ const pal=o.pal, k=o.link||7, P=catmull(ctrl,12), R=[P[0]]; let acc=0;
  for(let i=1;i<P.length;i++){ let a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]); while(acc+l>=k*.92){const t=(k*.92-acc)/l; a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; R.push(a); l=Math.hypot(b[0]-a[0],b[1]-a[1]); acc=0} acc+=l }
  ctx.save(); ctx.lineCap='round';
  if(o.glow){ ctx.save(); ctx.shadowColor=pal.glow; ctx.shadowBlur=12; ctx.strokeStyle=pal.glow; ctx.lineWidth=k*.5; ctx.beginPath(); path(ctx,P,false); ctx.stroke(); ctx.restore(); }
  for(let i=0;i<R.length-1;i++){ const a=R[i],b=R[i+1],ang=Math.atan2(b[1]-a[1],b[0]-a[0]); ctx.save(); ctx.translate((a[0]+b[0])/2,(a[1]+b[1])/2); ctx.rotate(ang);
    if(i%2){ ctx.strokeStyle=pal.ink; ctx.lineWidth=k*.5; ctx.beginPath(); ctx.moveTo(-k*.34,0); ctx.lineTo(k*.34,0); ctx.stroke(); ctx.strokeStyle=o.col||pal.metal; ctx.lineWidth=k*.26; ctx.stroke(); }
    else { ctx.strokeStyle=pal.ink; ctx.lineWidth=k*.36; ctx.beginPath(); ctx.ellipse(0,0,k*.66,k*.36,0,0,7); ctx.stroke(); ctx.strokeStyle=o.col||pal.metal; ctx.lineWidth=k*.16; ctx.stroke(); }
    ctx.restore(); }
  const e=R[R.length-1],e0=R[R.length-3]||R[0],ang=Math.atan2(e[1]-e0[1],e[0]-e0[0]);
  ctx.translate(e[0],e[1]); ctx.rotate(ang); ctx.fillStyle=o.tipCol||pal.gold; ctx.strokeStyle=pal.ink; ctx.lineWidth=Math.max(1,k*.18); ctx.lineJoin='round';
  if(o.glow){ctx.shadowColor=pal.glow;ctx.shadowBlur=10}
  ctx.beginPath();
  if(o.tip==='masse'){ for(let i=0;i<12;i++){const a=i/12*6.283,r=k*(i%2?.9:1.7); ctx.lineTo(k*1.3+Math.cos(a)*r,Math.sin(a)*r)} ctx.closePath() }
  else if(o.tip==='cadenas'){ ctx.rect(k*.4,-k*.95,k*2.1,k*1.9) }
  else { ctx.moveTo(0,0); ctx.quadraticCurveTo(k*1.2,-k*1.3,k*3.8,0); ctx.quadraticCurveTo(k*1.2,k*1.3,0,0) }
  ctx.fill(); ctx.shadowBlur=0; ctx.stroke();
  if(o.tip==='cadenas'){ctx.beginPath();ctx.arc(k*1.45,0,k*.3,0,7);ctx.fillStyle=pal.ink;ctx.fill()} else if(o.tip!=='masse'){ctx.beginPath();ctx.moveTo(k*.5,0);ctx.lineTo(k*3.2,0);ctx.lineWidth=.8;ctx.stroke()}
  ctx.restore(); }
function prop(ctx,kind,x,y,r,ang,pal,glow){ ctx.save(); ctx.translate(x,y); ctx.rotate(ang||0); ctx.lineJoin='round'; ctx.strokeStyle=pal.ink; ctx.lineWidth=Math.max(1,r*.09);
  if(glow){ctx.shadowColor=pal.glow;ctx.shadowBlur=r*.6}
  const g=ctx.createLinearGradient(-r,-r,r,r); g.addColorStop(0,'#fff'); g.addColorStop(.35,pal.metal); g.addColorStop(1,pal.suit2); ctx.fillStyle=g;
  ctx.beginPath();
  if(kind==='lame'){ ctx.moveTo(-r,0); ctx.lineTo(-r*.3,-r*.22); ctx.lineTo(r*1.1,0); ctx.lineTo(-r*.3,r*.22); ctx.closePath(); ctx.fill(); ctx.shadowBlur=0; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r*.3,0); ctx.lineTo(r*1.0,0); ctx.lineWidth=.8; ctx.stroke(); ctx.fillStyle=pal.accent; ctx.fillRect(-r*1.45,-r*.07,r*.5,r*.14); ctx.strokeRect(-r*1.45,-r*.07,r*.5,r*.14); ctx.beginPath(); ctx.arc(-r*1.6,0,r*.14,0,7); ctx.lineWidth=Math.max(1,r*.07); ctx.stroke(); }
  if(kind==='etoile'){ for(let i=0;i<8;i++){const a=i/8*6.283,q=i%2?r*.28:r; ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)} ctx.closePath(); ctx.fill(); ctx.shadowBlur=0; ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,r*.13,0,7); ctx.fillStyle=pal.ink; ctx.fill();
    for(let i=0;i<4;i++){const a=i/4*6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*.2,Math.sin(a)*r*.2); ctx.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9); ctx.lineWidth=.7; ctx.stroke()} }
  if(kind==='chakram'){ ctx.arc(0,0,r,0,7); ctx.arc(0,0,r*.68,0,7,true); ctx.fill('evenodd'); ctx.shadowBlur=0; ctx.stroke(); for(let i=0;i<6;i++){const a=i/6*6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r); ctx.lineTo(Math.cos(a+.25)*r*1.22,Math.sin(a+.25)*r*1.22); ctx.lineTo(Math.cos(a+.5)*r,Math.sin(a+.5)*r); ctx.fillStyle=pal.gold; ctx.fill(); ctx.stroke()}
    ctx.beginPath(); ctx.arc(0,0,r*.84,-2.4,-1.2); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1.2; ctx.stroke(); }
  if(kind==='disque'){ ctx.arc(0,0,r,0,7); ctx.fill(); ctx.shadowBlur=0; ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,r,-1.571,1.571); ctx.fillStyle=pal.maskB; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,r*.25,0,7); ctx.fillStyle=pal.gold; ctx.fill(); ctx.stroke(); }
  ctx.restore(); }

/* ---------- papier, lavis, annotations ---------- */
const HAND='"Z003","URW Chancery L","Comic Neue",cursive';
function paper(ctx,W,H,n){ seed(n||3); const g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#f3ecdc'); g.addColorStop(1,'#e6dcc6'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(let i=0;i<14000;i++){ctx.fillStyle=rnd()<.5?'rgba(120,100,70,.05)':'rgba(255,255,255,.09)';ctx.fillRect(rnd()*W,rnd()*H,1+rnd()*1.6,1+rnd()*1.6)}
  ctx.save(); ctx.filter='blur(30px)'; for(let i=0;i<7;i++){ctx.fillStyle='rgba(150,120,80,.06)';ctx.beginPath();ctx.ellipse(rnd()*W,rnd()*H,80+rnd()*200,50+rnd()*120,rnd()*3,0,7);ctx.fill()} ctx.restore();
  const v=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.75); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(70,50,30,.2)'); ctx.fillStyle=v; ctx.fillRect(0,0,W,H); }
function wash(ctx,x,y,rx,ry,col,n=7,blur=16){ ctx.save(); ctx.filter=`blur(${blur}px)`; ctx.fillStyle=col; for(let i=0;i<n;i++){ctx.beginPath();ctx.ellipse(x+(rnd()-.5)*rx*.7,y+(rnd()-.5)*ry*.7,rx*(.45+rnd()*.4),ry*(.45+rnd()*.4),(rnd()-.5)*.8,0,7);ctx.fill()} ctx.restore(); }
function note(ctx,t,x,y,o={}){ ctx.save(); ctx.translate(x,y); ctx.rotate(o.rot||0); ctx.font=`${o.w||''} ${o.size||19}px ${o.font||HAND}`; ctx.textAlign=o.align||'left'; ctx.fillStyle=o.col||'#2b2740';
  String(t).split('\n').forEach((l,i)=>ctx.fillText(l,0,i*(o.size||19)*1.08)); ctx.restore(); }
function arrow(ctx,x1,y1,x2,y2,o={}){ ctx.save(); ctx.strokeStyle=o.col||'#2b2740'; ctx.lineWidth=o.w||1.2; ctx.lineCap='round'; const mx=(x1+x2)/2+(y2-y1)*(o.bend===undefined?.18:o.bend),my=(y1+y2)/2-(x2-x1)*(o.bend===undefined?.18:o.bend);
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(mx,my,x2,y2); ctx.stroke(); const a=Math.atan2(y2-my,x2-mx); ctx.beginPath(); ctx.moveTo(x2-8*Math.cos(a-.4),y2-8*Math.sin(a-.4)); ctx.lineTo(x2,y2); ctx.lineTo(x2-8*Math.cos(a+.4),y2-8*Math.sin(a+.4)); ctx.stroke(); ctx.restore(); }
function tag(ctx,t,x,y,r,col){ ctx.save(); ctx.fillStyle=col||'#c8402c'; ctx.beginPath(); for(let i=0;i<24;i++){const a=i/24*6.283,q=r*(.93+rnd()*.14);ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)} ctx.closePath(); ctx.fill();
  ctx.fillStyle='#fff8ea'; ctx.font=`bold ${r*1.25}px "DejaVu Serif",serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,x,y+r*.06); ctx.restore(); }
function swatches(ctx,x,y,cols,sz=16){ cols.forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x+i*(sz+4),y,sz*.52,sz*.46,.3,0,7);ctx.fill();ctx.strokeStyle='rgba(30,20,40,.6)';ctx.lineWidth=.8;ctx.stroke()}) }
function panel(ctx,x,y,w,h,col,rot){ ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(rot||0); ctx.fillStyle='rgba(40,30,20,.18)'; ctx.fillRect(-w/2+3,-h/2+4,w,h); ctx.fillStyle=col||'rgba(34,30,72,.95)'; ctx.beginPath();
  const P=[]; for(let i=0;i<=10;i++)P.push([-w/2+w*i/10,-h/2+(rnd()-.5)*2.4]); for(let i=1;i<=6;i++)P.push([w/2+(rnd()-.5)*2.4,-h/2+h*i/6]); for(let i=1;i<=10;i++)P.push([w/2-w*i/10,h/2+(rnd()-.5)*2.4]); for(let i=1;i<6;i++)P.push([-w/2+(rnd()-.5)*2.4,h/2-h*i/6]);
  path(ctx,P); ctx.fill(); const g=ctx.createRadialGradient(0,0,10,0,0,Math.max(w,h)*.7); g.addColorStop(0,'rgba(110,80,200,.28)'); g.addColorStop(1,'rgba(110,80,200,0)'); ctx.fillStyle=g; ctx.fill(); ctx.restore(); }
