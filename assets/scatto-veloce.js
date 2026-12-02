/* Scorrimento veloce dentro le sezioni a scatti (framework A3, portfolio): invece di passo per passo si salta alla sezione accanto.
   Veloce = più di FAST px di rotella/trackpad in WIN ms. Sono le due manopole da regolare se il salto scatta troppo presto o troppo tardi.
   Sul telefono: uno swipe lungo e rapido (vedi sotto). Dopo il salto l'inerzia del trackpad viene assorbita. */
(function(){
'use strict';
const FAST=600,WIN=140;
let log=[],lock=0,last=0,prev=0,inside=null;
const fermo=h=>{if(!h)return false;const r=h.getBoundingClientRect();return r.top<innerHeight*.15&&r.bottom>innerHeight*.85};
const sezione=()=>['cf','pf'].map(i=>document.getElementById(i)).find(h=>fermo(h)&&!h.classList.contains('statico'))||null;
addEventListener('wheel',e=>{
  const now=performance.now();
  if(now-prev>160)inside=sezione(); /* conta solo un gesto iniziato a sezione già ferma: l'inerzia che arriva da sopra non la fa saltare */
  prev=now;
  if(lock){ if(now-last<180&&now-lock<1800){last=now;e.preventDefault();e.stopImmediatePropagation()}else lock=0 }
},{passive:false,capture:true});
function salta(d,host){
  const sec=host.closest('section'),t=d>0?sec.nextElementSibling:sec;
  if(!t)return;
  const y=scrollY+t.getBoundingClientRect().top-(d>0?0:innerHeight);
  lock=last=performance.now();log=[];
  scrollTo({top:y,behavior:'smooth'});
}
window.scattoVeloce=function(d,e,mag,host){
  if(e.type!=='wheel'||inside!==host)return false;
  const now=performance.now();
  log=log.filter(x=>now-x.t<WIN&&x.d===d);log.push({t:now,d:d,m:mag});
  if(log.reduce((a,x)=>a+x.m,0)<FAST)return false;
  e.preventDefault();salta(d,host);return true;
};
let y0=null,t0=0;
addEventListener('touchstart',e=>{y0=e.touches[0].clientY;t0=performance.now()},{passive:true});
addEventListener('touchend',e=>{
  if(y0===null)return;const dy=y0-e.changedTouches[0].clientY,dt=performance.now()-t0;y0=null;
  if(Math.abs(dy)<innerHeight*.35||dt>260||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const host=sezione();
  if(host&&host.contains(e.target))setTimeout(()=>salta(dy>0?1:-1,host),30);
},{passive:true});
})();
