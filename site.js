'use strict';

const aliases = {
  reactor: 'experience', journey: 'nexus', hardware: 'experience',
  development: 'engineering', legacy: 'downloads', uses: 'experience'
};
function resolveBookmark() {
  const key = location.hash.slice(1);
  if (Object.hasOwn(aliases, key)) location.replace('#' + aliases[key]);
}
resolveBookmark();
window.addEventListener('hashchange', resolveBookmark);

const menu = document.querySelector('#menu');
menu.hidden = false;
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.querySelector('#links').onclick = () => toggleMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const gallery = document.querySelector('#media');
if (!gallery.hidden) {
  gallery.append(document.querySelector('#captures').content.cloneNode(true));
}

// Original orbital illustration. Cache the dense lines and animate only the tracers.
const canvas = document.querySelector('#space');
const ctx = canvas.getContext('2d');
const motion = document.querySelector('#motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = preference.matches;
let visible = false;
let frame, last = 0, phase = 0;
const tau = Math.PI * 2;
const layer = document.createElement('canvas');
const g = layer.getContext('2d');
const orbits = [[1.54,.34,-.29],[1.33,.63,.46],[1.14,.92,-.78]];
let cx, cy, radius, scale;

function glow(x,y,r,color) {
  const gradient = g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,'transparent');
  g.fillStyle = gradient;
  g.fillRect(x-r,y-r,r*2,r*2);
}
function draw() {
  const {width:w,height:h,left,top} = canvas.getBoundingClientRect();
  const box = document.querySelector('.art').getBoundingClientRect();
  cx = box.left - left + box.width/2;
  cy = box.top - top + box.height*.47;
  radius = Math.min(box.width*.35,box.height*.36);
  scale = Math.min(devicePixelRatio,1.75,1800/w);
  canvas.width = layer.width = Math.round(w*scale);
  canvas.height = layer.height = Math.round(h*scale);
  g.setTransform(scale,0,0,scale,0,0);
  let seed = 57;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  for(let i=0;i<w*h/520;i++){
    const x=rand()*w,y=rand()*h;
    const size=rand()**5*1.6+.45;
    g.globalAlpha = rand()*(Math.abs(x-cx)<radius*1.8 && y>box.top-top ? .92 : .42);
    g.fillStyle='#d4fff9';
    g.fillRect(x,y,size,size);
    if(size>1.85) glow(x,y,6,'#65dfff80');
  }
  g.globalAlpha=1;
  g.translate(cx,cy);
  g.scale(radius,radius);
  g.globalCompositeOperation='lighter';
  glow(0,0,1.6,'#00877488');
  glow(-.4,.35,1.1,'#0047a36a');
  for (const [a,b,angle] of orbits) {
    g.beginPath();
    g.ellipse(0,0,a,b,angle,0,tau);
    g.lineWidth=.003;
    g.strokeStyle='#5affe3a0';
    g.stroke();
  }
  for (let i=0;i<360;i++){
    g.rotate(tau/360);
    g.fillStyle=i%10?'#83ffdd66':'#99ffefcc';
    g.fillRect(1.06,0,i%10?.013:.042,.0035);
  }
  // Project twisting loops onto a translucent shell.
  g.rotate(-.55);
  for(let i=0;i<210;i++){
    const t=i*tau/210;
    g.beginPath();
    for(let j=0;j<=240;j++){
      const a=j*tau/240;
      const r=.65+.31*Math.cos(a)+.04*Math.sin(3*t+2*a);
      const angle=t+.83*Math.sin(a)+.14*Math.sin(t*3+a);
      const x=r*Math.cos(angle);
      const y=r*Math.sin(angle)*.81+.205*Math.sin(a+.6);
      if (!j) g.moveTo(x,y);
      else g.lineTo(x,y);
      if(rand()<.15){
        g.fillStyle=rand()<.5?'#4fffcdbb':'#abffff88';
        g.fillRect(x,y,.005,.005);
      }
    }
    g.lineWidth=.0029;
    g.strokeStyle=i%6===0?'#6effec99':i<105?'#08d5aa44':'#0caabe55';
    g.stroke();
  }
  glow(0,0,.44,'#00ffd9cc');
  glow(0,0,.17,'#6effe5');
  glow(0,0,.066,'#ffffff');
  g.scale(1,.026);
  glow(0,0,1.42,'#68fffeb0');
  paint();
}
function paint(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(layer,0,0);
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(cx,cy);
  for(const [i,[a,b,angle]] of orbits.entries()){
    ctx.save();
    ctx.rotate(angle);
    for(let k=0;k<2;k++){
      const t=phase*(i+1)*.085+i*2.17+k*Math.PI+.23;
      ctx.beginPath();
      ctx.arc(radius*a*Math.cos(t),radius*b*Math.sin(t),i===0?3.4:2.3,0,tau);
      ctx.shadowColor='#20ffdc';
      ctx.shadowBlur=13;
      ctx.fillStyle='#abfff3';
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
function tick(now){
  if(now-last>=50){
    phase+=Math.min(100,now-last)/1000;
    last=now;
    paint();
  }
  frame=requestAnimationFrame(tick);
}
function syncMotion(){
  cancelAnimationFrame(frame);
  motion.querySelector('span').textContent=paused?'Play motion':'Pause motion';
  motion.querySelector('path').setAttribute('d',paused?'M4 2 14 8 4 14Z':'M4 2h3v12H4zM10 2h3v12h-3z');
  if(!paused && visible && !document.hidden) frame=requestAnimationFrame(tick);
}
motion.hidden=false;
motion.onclick=()=>{ paused=!paused; syncMotion(); };
preference.onchange=()=>{ paused=preference.matches; syncMotion(); };
document.addEventListener('visibilitychange',syncMotion);
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncMotion();
}).observe(canvas);
new ResizeObserver(draw).observe(canvas);
syncMotion();
