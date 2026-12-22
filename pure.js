'use strict';
const motion = document.getElementById('motion');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
let manualPause = false;
function motionState(){
  const paused = reduce.matches || manualPause;
  document.body.classList.toggle('motion-off',paused);
  document.documentElement.classList.toggle('motion-off',paused);
  motion.setAttribute('aria-pressed',String(paused));
  motion.textContent = reduce.matches ? 'Reduced motion' : paused ? 'Resume motion' : 'Pause motion';
  motion.disabled = reduce.matches;
}
motion.addEventListener('click',()=>{manualPause=!manualPause;motionState();});
reduce.addEventListener('change',motionState);motionState();
document.addEventListener('visibilitychange',()=>{document.body.toggleAttribute('data-hidden',document.hidden);});
const labels = {base:'BASE — calm white breathing.',gold:'SSJX1 — animated gold.',lightning:'SSJX2 — radiant gold / white.',god:'GOD — fiery red.',blue:'SSJ GOD — divine blue / white.'};
const stage = document.getElementById('reactor-stage');
const status = document.getElementById('reactor-status');
document.querySelectorAll('input[name=reactor]').forEach(input=>{
  input.addEventListener('change',()=>{if(input.checked){stage.dataset.state=input.value;status.textContent=labels[input.value];}});
});
if('IntersectionObserver' in window){
  const io = new IntersectionObserver(entries=>{for(const e of entries){document.body.toggleAttribute(e.target.id==='top'?'data-hero-off':'data-reactor-off',!e.isIntersecting);}}, {threshold:.01});
  io.observe(document.getElementById('top'));io.observe(stage);
}
