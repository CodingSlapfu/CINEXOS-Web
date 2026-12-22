'use strict';
const motion = document.getElementById('motion');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
let choice = null;
// Retain an explicit choice across visits; migrate the earlier tab-only setting.
try { const value = localStorage.getItem("cinex-motion")||sessionStorage.getItem("cinex-motion"); if(value==="play"||value==="pause"){choice=value;localStorage.setItem("cinex-motion",value);} } catch (_) {try{const value=sessionStorage.getItem("cinex-motion");if(value==="play"||value==="pause")choice=value;}catch(_){} }
function motionState(){
  const paused = choice==='pause'||(choice!== 'play'&&reduce.matches);
  document.body.classList.toggle('motion-off',paused);
  document.documentElement.classList.toggle('motion-off',paused);
  document.documentElement.classList.toggle('motion-opt-in',choice==='play');
  motion.setAttribute('aria-pressed',String(paused));
  motion.textContent = paused ? 'Play motion' : 'Pause motion';
  motion.title = paused && reduce.matches ? 'System reduced-motion preference is active. Play to opt in on this site.' : 'Toggle wallpaper and Reactor animations';
  document.dispatchEvent(new Event('cinex-motion-change'));
}
motion.addEventListener('click',()=>{
  choice=document.body.classList.contains('motion-off')?'play':'pause';
  try{localStorage.setItem("cinex-motion",choice)}catch(_){try{sessionStorage.setItem("cinex-motion",choice)}catch(_){}}
  motionState();
});
reduce.addEventListener('change',()=>{choice=null;try{localStorage.removeItem("cinex-motion")}catch(_){}try{sessionStorage.removeItem("cinex-motion")}catch(_){}motionState()});motionState();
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
