/* Hero scura: finché è in cima alla pagina il logo 3-LAB diventa chiaro (solo la classe hx-dark sul body). */
(function(){
  var hero=document.getElementById('top');
  if(!hero)return;
  function t(){document.body.classList.toggle('hx-dark',window.scrollY<hero.offsetHeight-80)}
  addEventListener('scroll',t,{passive:true});
  addEventListener('resize',t);
  t();
})();
