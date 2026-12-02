/* Framework A3 (sezione «Il nostro modo di lavorare»): semiruota a sei passi che segue lo scroll.
   I testi stanno nell'HTML (#cf > .cfl): questo file li legge e costruisce la ruota. Senza JS resta l'elenco.
   La sezione resta ferma (sticky) mentre l'utente scorre: la ruota gira e la scheda a destra cambia passo.
   Clic su un passo o tasti ←/→: la pagina scorre fino a quel passo. Niente avanzamento automatico. */
(function(){
'use strict';
const host=document.getElementById('cf'),list=host&&host.querySelector('.cfl');
if(!list)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=()=>matchMedia('(max-width:760px)').matches;
const $=(r,s)=>r.querySelector(s),$$=(r,s)=>[].slice.call(r.querySelectorAll(s));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const txt=(li,s)=>{const e=li.querySelector(s);return e?e.textContent.trim():''};

/* d e x sono le liste vere dell'HTML (x si riempie col pulsante «Per chi»): si spostano nella scheda, non si copiano */
const STEPS=$$(list,':scope > li').map(li=>({n:li.dataset.n,name:li.dataset.name,k:txt(li,'.cfl-k'),t:txt(li,'.cfl-tt'),a:txt(li,'.cfl-a'),d:li.querySelector('.a3-d:not(.a3-x)'),x:li.querySelector('.a3-x')}));
const N=STEPS.length;
if(!N)return;
const ICON=[
 '<svg viewBox="0 0 120 120" class="cf-svg cf-i1" aria-hidden="true"><path class="ln" d="M14 104h92M14 104V16"/><g><rect class="vo b" x="26" y="60" width="16" height="44" rx="3"/><rect class="vo b" x="52" y="40" width="16" height="64" rx="3"/><rect class="vo b" x="78" y="68" width="16" height="36" rx="3"/></g><path class="ln tr" d="M22 70L50 46L74 58L100 24"/><circle class="vo" cx="100" cy="24" r="4"/></svg>',
 '<svg viewBox="0 0 120 120" class="cf-svg cf-i2" aria-hidden="true"><path class="ln path" d="M16 100C40 100 40 64 62 64S84 30 100 30"/><circle class="ln" cx="16" cy="100" r="4" style="fill:#fff"/><circle class="vo" cx="100" cy="30" r="6"/><circle class="ring" cx="100" cy="30" r="10" style="fill:none;stroke:#19E67C;stroke-width:2"/></svg>',
 '<svg viewBox="0 0 120 120" class="cf-svg cf-i3" aria-hidden="true"><path class="ln" d="M34 60h14M72 60h14"/><rect class="ln blk" x="10" y="46" width="24" height="28" rx="6"/><rect class="ln blk" x="48" y="46" width="24" height="28" rx="6"/><rect class="ln blk" x="86" y="46" width="24" height="28" rx="6"/><circle class="vo dot" cx="22" cy="92" r="5"/><path class="ln" d="M22 92h76" style="opacity:.25"/></svg>',
 '<svg viewBox="0 0 120 120" class="cf-svg cf-i4" aria-hidden="true"><circle class="ln" cx="60" cy="60" r="44"/><circle class="ln" cx="60" cy="60" r="36" style="opacity:.3"/><path class="ln" d="M60 12v8M60 100v8M12 60h8M100 60h8"/><g class="needle"><path d="M60 24L67 60H53Z" style="fill:#FF3B30"/><path d="M60 96L67 60H53Z" style="fill:#2b2d51"/></g><circle cx="60" cy="60" r="4" style="fill:#fff;stroke:#2b2d51;stroke-width:2"/></svg>'
];
const I5='<svg viewBox="0 0 120 120" class="cf-svg cf-i5" aria-hidden="true"><circle class="ln" cx="60" cy="60" r="42"/><circle class="ln" cx="60" cy="60" r="26" style="opacity:.55"/><path class="ln" d="M60 8v14M60 98v14M8 60h14M98 60h14"/><circle class="vo" cx="60" cy="60" r="8"/><circle class="ring" cx="60" cy="60" r="12" style="fill:none;stroke:#19E67C;stroke-width:2"/></svg>';
const I6='<svg viewBox="0 0 120 120" class="cf-svg cf-i6" aria-hidden="true"><circle class="vo" cx="60" cy="20" r="7"/><path class="ln rt" d="M60 27v26M60 53L34 78M60 53L86 78M34 78L22 102M34 78L46 102M86 78L74 102M86 78L98 102"/></svg>';
/* contesto · situazione · cause · soluzione · piano · standard */
const ICONS=[I5,ICON[0],I6,ICON[2],ICON[1],ICON[3]];
const icon=k=>ICONS[k%ICONS.length];

const NS='http://www.w3.org/2000/svg';
const SP=38,Y=20; /* SP: gradi tra due passi (ben distanziati: se ne vedono 3-4 alla volta, gli altri entrano girando) · Y: quanto il passo attivo scende lungo la ruota dal primo all'ultimo */

const node=(s,k)=>'<button type="button" class="cf-n" data-k="'+k+'" aria-label="'+esc(s.n+' '+s.k+': '+s.t)+'"><i class="cf-dot"></i><b>'+esc(s.n)+'</b><span>'+esc(s.name)+'</span></button>';
const card=(s,k)=>'<article class="cf-card"><p class="cf-no"><b>'+esc(s.n)+'</b><i></i><em>'+esc(s.k)+'</em></p>'+
  '<p class="cf-q">'+esc(s.t)+'</p><div class="cf-body"><div class="cf-ic">'+icon(k)+'</div><div class="cf-tx"><p class="cf-a">'+esc(s.a)+'</p><div class="cf-ls"></div></div></div>'+
  '<span class="cf-big" aria-hidden="true">'+esc(s.n)+'</span></article>';

const ui=document.createElement('div');
ui.className='cf';
ui.innerHTML='<div class="cf-stage"><svg class="cf-rim" aria-hidden="true"><defs><clipPath id="cf-clip"><rect class="cf-clipr" y="0"/></clipPath></defs><circle class="cf-band"/><g clip-path="url(#cf-clip)"><g class="cf-ticks"></g></g><circle class="cf-ring"/><path class="cf-arc"/></svg>'+
  STEPS.map(node).join('')+
  '<div class="cf-mq" aria-live="polite">'+STEPS.map(s=>'<p>'+esc(s.t)+'</p>').join('')+'</div></div>'+
  '<div class="cf-side"><div class="cf-wrap"><div class="cf-cards">'+STEPS.map(card).join('')+'</div></div></div>';
list.hidden=true;
list.after(ui);
const head=host.closest('section').querySelector('.sec-head');
if(phone()&&head){head.classList.remove('reveal');head.removeAttribute('style');ui.prepend(head)} /* si scorre già col titolo sullo schermo */

const clipr=$(ui,'.cf-clipr'),stage=$(ui,'.cf-stage'),svg=$(ui,'.cf-rim'),ring=$(ui,'.cf-ring'),band=$(ui,'.cf-band'),ticks=$(ui,'.cf-ticks'),arc=$(ui,'.cf-arc'),
      nodes=$$(ui,'.cf-n'),cards=$$(ui,'.cf-card'),mqs=$$(ui,'.cf-mq p');
cards.forEach((c,k)=>{const box=$(c,'.cf-ls');[STEPS[k].d,STEPS[k].x].forEach(u=>{if(u)box.appendChild(u)})});
let W=0,H=0,R=0,cx=0,cy=0,cur=0,rot=0,last=0,raf=0,seg=0;
const pt=a=>{const r=a*Math.PI/180;return[cx+R*Math.cos(r),cy+R*Math.sin(r)]};
const mk=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e};

const TAIL=.8;
let vw=0;
/* altezza della sezione = scheda + un tratto di scroll per ogni passo */
function measure(){
  if(!phone())seg=Math.round(innerHeight*.62);
  else if(vw!==innerWidth){vw=innerWidth;seg=Math.round(innerHeight*.4)} /* telefono: l'altezza cambia solo se cambia la larghezza. La barra di Safari che si apre e chiude spostava tutta la pagina */
  host.style.height=(ui.offsetHeight+seg*(N-1+TAIL))+'px'; /* TAIL: sosta in più sull'ultimo passo prima di passare alla sezione dopo */
}
/* dove deve stare la ruota in base allo scroll: ogni passo ha una sosta (la scheda resta ferma) e uno scatto */
function target(){
  if(N<2)return 0;
  const r=host.getBoundingClientRect(),top=parseFloat(getComputedStyle(ui).top)||0,range=host.offsetHeight-ui.offsetHeight-seg*TAIL;
  return (range>0?clamp((top-r.top)/range,0,1):0)*(N-1); /* lineare: niente zone morte, lo scatto al passo lo fa snap() */
}
function goTo(k){
  const r=host.getBoundingClientRect(),top=parseFloat(getComputedStyle(ui).top)||0,range=host.offsetHeight-ui.offsetHeight-seg*TAIL;
  scrollTo({top:scrollY+r.top-top+range*clamp(k,0,N-1)/Math.max(1,N-1),behavior:reduce?'auto':'smooth'});
}

function layout(){
  W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
  const pm=phone(),xa=pm?Math.min(150,W*.36):W-44;           /* xa: dove sta il passo attivo, in orizzontale */
  R=pm?H/2-19:Math.min(H*.43,xa);cx=xa-R;cy=H/2;   /* il raggio lascia posto a fascia e tacche: niente taglio in alto e in basso */
  ui.style.setProperty('--xa',xa+'px');
  ui.style.setProperty('--ch',pm?'auto':Math.ceil(2*R*Math.sin((N-1)/2*Y*Math.PI/180)+96)+'px'); /* la scheda è alta quanto serve per stare davanti a tutti i passi */
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);
  [ring,band].forEach(c=>{c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.setAttribute('r',R)});
  clipr.setAttribute('x',cx);clipr.setAttribute('width',Math.max(0,W-cx));clipr.setAttribute('height',H); /* tacche solo a destra del centro: niente linee sotto le etichette */
  ticks.innerHTML='';
  for(let i=-40;i<=40;i++){const r=i*SP/5*Math.PI/180,r1=R+8,r2=R+(i%5===0?28:19);
    ticks.appendChild(mk('line',{x1:cx+r1*Math.cos(r),y1:cy+r1*Math.sin(r),x2:cx+r2*Math.cos(r),y2:cy+r2*Math.sin(r)}))}
  measure();apply();draw();
}
function draw(){
  const pm=phone(),sp=pm?50:SP,A=pm?16:(rot-(N-1)/2)*Y; /* telefono: il passo attivo resta fermo, sopra si vede solo il precedente */
  ui.style.setProperty('--dy',(R*Math.sin(A*Math.PI/180)).toFixed(1)+'px');
  ui.style.setProperty('--lo',Math.max(0,1-Math.abs(rot-Math.round(rot))*2.6).toFixed(2)); /* la linea guida sparisce mentre la ruota gira e si riaggancia al passo nuovo */
  ui.style.setProperty('--lg',(W-(cx+R*Math.cos(A*Math.PI/180))-7).toFixed(1)+'px'); /* distanza dal passo attivo al bordo della ruota */
  nodes.forEach((n,k)=>{
    const d=k-rot,a=d*sp+A,r=a*Math.PI/180,x=cx+R*Math.cos(r),y=cy+R*Math.sin(r),near=1-Math.min(1,Math.abs(d)),vis=pm?clamp(d>0?1-d*2.5:(d+1.6)/.6,0,1):clamp((74-Math.abs(a))/14,0,1);
    n.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-100%,-50%) translateX(7px) scale('+(1+.14*near).toFixed(3)+')';
    n.style.opacity=vis.toFixed(2);n.style.pointerEvents=vis>.4?'':'none';
  });
  if(rot>.02){const[x1,y1]=pt(Math.max(A-rot*sp,pm?A-sp:-100)),[x2,y2]=pt(A);arc.setAttribute('d','M'+x1+' '+y1+' A'+R+' '+R+' 0 0 1 '+x2+' '+y2);arc.style.opacity=1}else arc.style.opacity=0;
  ticks.setAttribute('transform','rotate('+(A-rot*SP).toFixed(2)+' '+cx+' '+cy+')');
}
function apply(){
  nodes.forEach((n,k)=>{n.classList.toggle('on',k===cur);k===cur?n.setAttribute('aria-current','step'):n.removeAttribute('aria-current')});
  mqs.forEach((e,k)=>e.classList.toggle('on',k===cur));
  cards.forEach((c,k)=>{c.classList.toggle('on',k===cur);c.setAttribute('aria-hidden',k===cur?'false':'true')});
}
function frame(t){
  raf=requestAnimationFrame(frame);
  const dt=Math.min(100,t-last||16);last=t;
  const to=target();
  rot=reduce?to:Math.abs(to-rot)<.0008?to:rot+(to-rot)*Math.min(1,dt*.012); /* la ruota insegue lo scroll con un piccolo ritardo: scorre morbida */
  const k=Math.round(rot);if(k!==cur){cur=k;apply()}
  draw();
}
nodes.forEach(n=>n.addEventListener('click',()=>goTo(+n.dataset.k)));
ui.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();goTo(Math.min(N-1,cur+1))}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();goTo(Math.max(0,cur-1))}
});
new ResizeObserver(layout).observe(stage);
addEventListener('resize',measure);
/* scatto al passo: appena lo scroll si ferma a metà tra due passi, la pagina va al passo successivo nella direzione in cui si stava scorrendo.
   Così anche uno scroll minimo porta al passo dopo e la ruota non resta mai ferma a metà. */
let lastY=scrollY,dir=1,snapT=0;
function snap(){
  if(phone())return; /* telefono: si scorre liscio, la pagina non si muove da sola */
  const r=host.getBoundingClientRect(),top=parseFloat(getComputedStyle(ui).top)||0;
  if(r.top>top+1||r.bottom<innerHeight-1)return;               /* solo mentre la sezione è ferma sullo schermo */
  const s=target(),f=s-Math.floor(s);
  if(f<.02||f>.98||s>=N-1)return;                               /* già su un passo */
  goTo(dir>0?Math.ceil(s):Math.floor(s));
}
addEventListener('scroll',()=>{const y=scrollY;if(y!==lastY)dir=y>lastY?1:-1;lastY=y;clearTimeout(snapT);snapT=setTimeout(snap,110)},{passive:true});
/* pagina bloccata a scatti: mentre la sezione è ferma sullo schermo, un gesto (rotella, trackpad, swipe) = un passo.
   L'inerzia del trackpad non conta come gesto nuovo: serve una pausa di 160 ms, oppure 1,1 s dall'ultimo scatto.
   Al passo 01 risalendo e al 06 scendendo il gesto passa alla pagina, che riprende a scorrere. snap() resta per barra e tastiera. */
const pinned=()=>{const r=host.getBoundingClientRect(),top=parseFloat(getComputedStyle(ui).top)||0;return r.top<=top+2&&r.bottom>=innerHeight-2};
let stepT=0,evT=0,acc=0,armed=true;
function gesture(d,e,mag){ /* d: +1 giù, -1 su · mag: intensità del movimento · true = gesto preso dal rullino */
  if(reduce||!pinned())return false;
  const s=target();
  if((d>0&&s>=N-1-.02)||(d<0&&s<=.02))return false;
  if(window.scattoVeloce&&scattoVeloce(d,e,mag,host))return true;
  if(e.cancelable)e.preventDefault();
  const now=performance.now();
  if(now-evT>160||now-stepT>1100){if(!armed)acc=0;armed=true}
  evT=now;
  if(!armed)return true;
  acc+=mag;if(acc<24)return true;
  acc=0;armed=false;stepT=now;
  goTo(d>0?Math.floor(s+.02)+1:Math.ceil(s-.02)-1);
  return true;
}
addEventListener('wheel',e=>{if(e.deltaY&&!gesture(e.deltaY>0?1:-1,e,Math.abs(e.deltaY)))acc=0},{passive:false});
let ty=null,tdone=false;
addEventListener('touchstart',e=>{ty=e.touches[0].clientY;tdone=false},{passive:true});
addEventListener('touchmove',e=>{
  if(ty===null||phone())return;const dy=ty-e.touches[0].clientY;if(Math.abs(dy)<6)return;
  if(tdone){if(e.cancelable)e.preventDefault();return} /* lo swipe ha già fatto il suo passo: il resto del tocco non muove la pagina */
  if(Math.abs(dy)<40){if(gesture(dy>0?1:-1,e,0))return;ty=null;return} /* swipe di almeno 40 px = un passo */
  armed=true;acc=0;evT=0;
  if(gesture(dy>0?1:-1,e,99))tdone=true;else ty=null;
},{passive:false});
addEventListener('touchend',()=>{ty=null;tdone=false},{passive:true});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();apply()});
rot=target();cur=Math.round(rot);
apply();layout();
/* l'animazione gira solo quando la sezione è in vista */
new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting&&!raf){last=0;raf=requestAnimationFrame(frame)}
  else if(!e.isIntersecting&&raf){cancelAnimationFrame(raf);raf=0}
}),{rootMargin:'100px 0px'}).observe(host);
})();
