/* Telefono: due cose che il CSS non può fare (assets/mobile.css fa il resto).
   1. FAQ: tutte le domande chiuse, così la prima risposta non riempie lo schermo.
   2. Disegno a corsie dei Servizi: l'altezza segue i pezzi già arrivati, senza vuoto in fondo. */
(() => {
const phone = matchMedia('(max-width:760px)');
const q1 = document.getElementById('faq-q1');
if (phone.matches && q1 && q1.getAttribute('aria-expanded') === 'true') q1.click();

const vis = document.querySelector('#servizi .v5-vis'), svg = vis && vis.querySelector('.sw-v');
if (!svg) return;
const H = [456, 456, 456, 516, 612];   // scheda 1-3: corsie; 4: + company brain; 5: + indicatori (viewBox originale 360×612)
const fit = () => svg.setAttribute('viewBox', '0 0 360 ' + (phone.matches ? H[+vis.dataset.k || 0] : 612));
new MutationObserver(fit).observe(vis, { attributes: true, attributeFilter: ['data-k'] });
phone.addEventListener('change', fit);
fit();
})();
