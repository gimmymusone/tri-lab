/* Telefono: una cosa che il CSS non può fare (assets/mobile.css fa il resto).
   1. FAQ: tutte le domande chiuse, così la prima risposta non riempie lo schermo. */
(() => {
const phone = matchMedia('(max-width:760px)');
const q1 = document.getElementById('faq-q1');
if (phone.matches && q1 && q1.getAttribute('aria-expanded') === 'true') q1.click();
})();
