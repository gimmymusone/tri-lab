/* Sezione «Cosa facciamo»: le cinque schede del company brain avanzano da sole ogni 7 secondi, come le storie.
   Si fermano se il mouse è sopra la sezione, se la sezione non è sullo schermo o se sono aperti i dettagli; un clic sceglie la scheda.
   Senza JavaScript resta leggibile la prima scheda e i tre servizi sotto. */
(() => {
const box = document.querySelector('#servizi .v5'); if (!box) return;
const vis = box.querySelector('.v5-vis'), tabs = [...box.querySelectorAll('.v5-tabs button')], st = [...box.querySelectorAll('.cb2-st')], DUR = 7000;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const passi = [...document.querySelectorAll('#servizi .cb-flusso li')];
let k = 0, t0 = performance.now(), hold = false, seen = false, last = performance.now();
/* disegno a corsie: data-f = compare dalla scheda f, data-u = resta fino alla scheda u (1–5); l'ordine corre più veloce dopo il redesign */
const parts = [...vis.querySelectorAll('[data-f]')], route = [...vis.querySelectorAll('.sw-tok animateMotion')], days = [...vis.querySelectorAll('.sw-okb')];
/* 02: il totale scende da 11 a 4 giorni insieme alla barra */
let cnt = [], visto = false;
const count = on => { cnt.forEach(clearTimeout); const put = n => days.forEach(d => d.textContent = n + ' giorni');
  put(on ? 11 : 4); cnt = on ? [10,9,8,7,6,5,4].map((n,j) => setTimeout(() => put(n), 700 + j*320)) : []; };
const go = i => { k = i; t0 = performance.now(); vis.dataset.k = i;
  passi.forEach((p,j) => p.classList.toggle('on', j === i));
  parts.forEach(e => e.classList.toggle('off', !(i + 1 >= +e.dataset.f && (!e.dataset.u || i + 1 <= +e.dataset.u))));
  route.forEach(a => a.setAttribute('dur', i ? '3.2s' : '8s'));
  const prima = i === 1 && !visto && !reduce;
  if (i === 1) visto = true; else if (visto) vis.classList.add('vista');
  vis.classList.toggle('prima', prima); count(prima);
  tabs.forEach((t,j) => { t.classList.toggle('on', j === i); t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
  st.forEach((s,j) => { s.classList.toggle('on', j === i); s.hidden = false; s.setAttribute('aria-hidden', j !== i); }); };
tabs.forEach((t,i) => {
  t.addEventListener('click', () => go(i));
  t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    e.preventDefault(); const n = (k + d + tabs.length) % tabs.length; go(n); tabs[n].focus(); });
});
box.addEventListener('mouseenter', () => hold = true); box.addEventListener('mouseleave', () => hold = false);
box.addEventListener('focusin', () => hold = true); box.addEventListener('focusout', () => hold = false);
new IntersectionObserver(es => { seen = es[0].isIntersecting; }, {threshold:.35}).observe(box);
const f = t => { const dt = t - last; last = t; if (hold || !seen || reduce || box.querySelector('.cb2-st.on .cb-det[open], .cb-flusso[open]')) t0 += dt;
  const p = Math.min(1, (t - t0) / DUR);
  tabs.forEach((x,j) => x.querySelector('b').style.transform = 'scaleX('+(j < k ? 1 : j === k ? p : 0)+')');
  if (p >= 1) go((k + 1) % tabs.length); requestAnimationFrame(f); };
go(0); requestAnimationFrame(f);
/* i tre servizi entrano quando la parte arriva sullo schermo */
const open = document.querySelector('#servizi .cb-open');
if (open) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.05}); io.observe(open); }
})();
