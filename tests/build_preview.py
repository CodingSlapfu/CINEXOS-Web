"""Generate a local-only responsive browser QA fixture, reproducing current page assets.
The result is a test harness, not a different production website.
"""
from pathlib import Path
import html,base64
p=Path('.')
page=(p/'index.html').read_text()
page=page.replace('<link rel="stylesheet" href="pure.css?v=5">','<style>'+(p/'pure.css').read_text()+'</style>')
for name in ('pure.js','allprism.js'):
    page=page.replace(f'<script defer src="{name}?v=4"></script>', '')
    page=page.replace('</body>', '<script>'+(p/name).read_text()+'</script></body>')
for asset,mime in [('assets/pure-mark.svg','image/svg+xml'),('assets/aurora-ultra.webp','image/webp'),('assets/allprism-dec22.webp','image/webp')]:
    encoded='data:'+mime+';base64,'+base64.b64encode((p/asset).read_bytes()).decode()
    page=page.replace(asset,encoded)
outer='''<!doctype html><html lang="en"><meta charset="utf-8"><title>CINEX PURE viewport QA fixture</title>
<style>body{background:#101b2b;color:#f0f5ff;font:15px system-ui;margin:16px}button{padding:10px;margin-right:9px}iframe{display:block;border:1px solid #8ab6e8;width:390px;max-width:100%;height:844px;margin-top:12px}pre{white-space:pre-wrap}</style>
<h1>CINEX PURE — viewport test</h1><p>Isolated source-equivalent iframe; actual browser renderer and viewport, not a physical H618 benchmark. Results measure browser animation callbacks, not GPU presentation FPS.</p>
<button id="mobile">390 CSS px</button><button id="desktop">1280 CSS px</button><button id="measure">Measure 120 animation frames</button><pre id="results" aria-live="polite">Awaiting load</pre><iframe id="view" title="CINEX PURE responsive preview" srcdoc="'''+html.escape(page,quote=True)+'''"></iframe>
<script>
const frame=document.getElementById("view"),output=document.getElementById("results");
function measure(){let f=frame.contentWindow,d=frame.contentDocument;let t=[];
let info={viewport:f.innerWidth,documentWidth:d.documentElement.scrollWidth,featureColumns:f.getComputedStyle(d.querySelector(".features")).gridTemplateColumns,renderer:d.querySelector("#pure-wallpaper").dataset.renderer,motion:f.matchMedia("(prefers-reduced-motion: reduce)").matches};
function next(v){t.push(v);if(t.length<121){f.requestAnimationFrame(next);return;}let ds=t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b);info.samples=ds.length;info.medianMs=Math.round(ds[60]*100)/100;info.p95Ms=Math.round(ds[113]*100)/100;info.over25Ms=ds.filter(x=>x>25).length;output.textContent=JSON.stringify(info,null,2)}
output.textContent="Measuring "+JSON.stringify(info);f.requestAnimationFrame(next)}
frame.addEventListener("load",()=>{output.textContent="Loaded: "+frame.contentWindow.innerWidth+" CSS px";});
document.getElementById("mobile").onclick=()=>{frame.style.width="390px";output.textContent="390 CSS px selected; measure again."};
document.getElementById("desktop").onclick=()=>{frame.style.width="1280px";output.textContent="1280 CSS px selected; measure again."};
document.getElementById("measure").onclick=measure;
</script></html>'''
(p/'tests/viewport-qa.html').write_text(outer)
