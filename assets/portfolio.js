/* Portfolio della home: la ruota 3D delle anteprime (tamburo, come la vecchia ruota del portfolio) sta a sinistra,
   tagliata dai bordi dello schermo; il progetto attivo davanti, la sua scheda a destra. La sezione resta ferma mentre si scorre:
   un gesto (rotella, trackpad, swipe) = un progetto; al primo e all'ultimo la pagina riprende a scorrere.
   Clic su un'anteprima laterale o tasti ←/→: si va a quel progetto. Senza JS restano le schede in colonna. */
(function(){
'use strict';
const host=document.getElementById('pf');if(!host)return;
const stage=host.querySelector('.pf-stage'),ui=host.querySelector('.pf'),
      meds=[].slice.call(host.querySelectorAll('.pf-m')),cards=[].slice.call(host.querySelectorAll('.pf-card'));
const N=meds.length;if(!N||N!==cards.length)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,phone=()=>matchMedia('(max-width:760px)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rad=d=>d*Math.PI/180;
if(phone()){   // telefono: niente ruota né sezione ferma, ogni scheda ha la sua anteprima sopra
  cards.forEach((c,k)=>c.prepend(meds[k]));host.classList.add('statico');
  meds.forEach(m=>{const v=m.querySelector('video');if(v&&!reduce)v.autoplay=true});
  return;
}
host.classList.add('on');
const vids=meds.map(m=>m.querySelector('video'));
const TAIL=.8;   // sosta in più sull'ultimo progetto prima della sezione dopo
const STEP=40,DRUM=2.22,BOW=1.82,LENS=2.7;   // geometria della vecchia ruota del portfolio (WorksWheel)
let W=0,H=0,cw=0,ch=0,drumR=0,bow=0,rot=0,cur=-1,last=0,raf=0,seg=0,playing=-1;

function measure(){
  seg=Math.round(innerHeight*(phone()?.5:.62));
  host.style.height=(ui.offsetHeight+seg*(N-1+TAIL))+'px';
}
const range=()=>host.offsetHeight-ui.offsetHeight-seg*TAIL;
const topOf=()=>parseFloat(getComputedStyle(ui).top)||0;
function target(){
  if(N<2)return 0;
  const r=host.getBoundingClientRect(),g=range();
  return (g>0?clamp((topOf()-r.top)/g,0,1):0)*(N-1);
}
function goTo(k){
  const r=host.getBoundingClientRect();
  scrollTo({top:scrollY+r.top-topOf()+range()*clamp(k,0,N-1)/Math.max(1,N-1),behavior:reduce?'auto':'smooth'});
}

function layout(){
  W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
  const pm=phone();
  cw=Math.min(W*(pm?.74:.8),H*(pm?.95:.62)*1.6);ch=cw/1.6;     // anteprima 16:10
  const xc=pm?W/2:W-22-cw/2;                                    // centro del progetto attivo: a destra nella colonna, al centro sul telefono
  drumR=ch*DRUM;bow=ch*BOW;
  stage.style.perspective=(ch*LENS)+'px';stage.style.perspectiveOrigin=xc+'px 50%';
  meds.forEach(m=>{m.style.width=cw+'px';m.style.height=ch+'px';m.style.left=(xc-cw/2)+'px';m.style.top=(H/2-ch/2)+'px'});
  measure();draw();
}
function draw(){   // tamburo: i vicini girano in profondità sopra e sotto e piegano verso sinistra, tagliati dai bordi
  meds.forEach((m,k)=>{
    const d=k-rot,deg=d*STEP,ad=Math.abs(d);
    m.style.transform='translateZ('+(-drumR).toFixed(1)+'px) translateX('+(-bow*(1-Math.cos(rad(deg)))).toFixed(1)+'px) rotateX('+(-deg).toFixed(2)+'deg) translateZ('+drumR.toFixed(1)+'px)';
    m.style.opacity=String(clamp(1-ad/.75,0,1));          // a ruota ferma si vede solo il progetto attivo: i vicini sembravano barre bianche
    m.style.pointerEvents=ad<.5?'':'none';
    m.style.zIndex=String(10-Math.round(ad));
  });
}
function video(n){   // un solo video in riproduzione: quello del progetto attivo
  if(n===playing)return;
  if(playing>=0&&vids[playing])vids[playing].pause();
  playing=n;const v=n>=0?vids[n]:null;
  if(v&&!reduce){v.playbackRate=+v.dataset.rate||1;v.play().catch(()=>{})}
}
function apply(){
  meds.forEach((m,k)=>{const on=k===cur;m.tabIndex=0;m.setAttribute('aria-current',on?'true':'false')});
  cards.forEach((c,k)=>{c.classList.toggle('on',k===cur);c.setAttribute('aria-hidden',k===cur?'false':'true');c.querySelectorAll('a').forEach(a=>a.tabIndex=k===cur?0:-1)});
}
function frame(t){
  raf=requestAnimationFrame(frame);
  const dt=Math.min(100,t-last||16);last=t;
  const to=target();
  rot=reduce?to:Math.abs(to-rot)<.0008?to:rot+(to-rot)*Math.min(1,dt*.012);
  const k=Math.round(rot);if(k!==cur){cur=k;apply()}
  video(Math.abs(rot-cur)<.08?cur:-1);
  draw();
}
// anteprima laterale: porta a quel progetto; quella attiva apre il caso (è un link)
meds.forEach((m,k)=>m.addEventListener('click',e=>{if(k!==cur){e.preventDefault();goTo(k)}}));
ui.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();goTo(Math.min(N-1,cur+1))}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();goTo(Math.max(0,cur-1))}
});
new ResizeObserver(layout).observe(stage);
addEventListener('resize',measure);

/* ponytail: scatti e gesti copiati da assets/cosa-facciamo.js (rullino A3); se cambia la logica lì, va cambiata anche qui */
let lastY=scrollY,dir=1,snapT=0;
function snap(){
  const r=host.getBoundingClientRect();
  if(r.top>topOf()+1||r.bottom<innerHeight-1)return;
  const s=target(),f=s-Math.floor(s);
  if(f<.02||f>.98||s>=N-1)return;
  goTo(dir>0?Math.ceil(s):Math.floor(s));
}
addEventListener('scroll',()=>{const y=scrollY;if(y!==lastY)dir=y>lastY?1:-1;lastY=y;clearTimeout(snapT);snapT=setTimeout(snap,110)},{passive:true});
const pinned=()=>{const r=host.getBoundingClientRect();return r.top<=topOf()+2&&r.bottom>=innerHeight-2};
let stepT=0,evT=0,acc=0,armed=true;
function gesture(d,e,mag){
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
  if(ty===null)return;const dy=ty-e.touches[0].clientY;if(Math.abs(dy)<6)return;
  if(tdone){if(e.cancelable)e.preventDefault();return}
  if(Math.abs(dy)<40){if(gesture(dy>0?1:-1,e,0))return;ty=null;return}
  armed=true;acc=0;evT=0;
  if(gesture(dy>0?1:-1,e,99))tdone=true;else ty=null;
},{passive:false});
addEventListener('touchend',()=>{ty=null;tdone=false},{passive:true});

rot=target();cur=Math.round(rot);apply();layout();
new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting&&!raf){last=0;raf=requestAnimationFrame(frame)}
  else if(!e.isIntersecting&&raf){cancelAnimationFrame(raf);raf=0;video(-1)}
}),{rootMargin:'100px 0px'}).observe(host);
})();
