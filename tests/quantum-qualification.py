"""Qualify CINEX Quantum in the actual static page with sandboxed Chromium.
No device access, public release claims or performance benchmark.
"""
import argparse,json,time,hashlib,statistics
from functools import partial
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--chrome',required=True)
p.add_argument('--out',required=True)
p.add_argument('--baseline',required=True)
a=p.parse_args()
candidate=Path(__file__).resolve().parent.parent
baseline=Path(a.baseline).resolve()
out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def serve(root):
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
    thr=Thread(target=srv.serve_forever,daemon=True);thr.start()
    return srv,f'http://127.0.0.1:{srv.server_port}/'
s0,u0=serve(baseline);s1,u1=serve(candidate)
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,headless=True,chromium_sandbox=True,ignore_default_args=['--disable-client-side-phishing-detection','--disable-popup-blocking','--unsafely-disable-devtools-self-xss-warnings','--enable-unsafe-swiftshader','--disable-component-update'])
    print('Chromium',browser.version,flush=True)
    for name,w,h in [('1080p',1920,1080),('desktop',1363,936),('mobile',390,844),('small-mobile',320,720)]:
        for mode,url in [('baseline',u0),('quantum',u1)]:
            page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',device_scale_factor=1)
            errors=[];bad=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
            begin=time.perf_counter()
            assert page.goto(url,wait_until='load').ok
            page.evaluate('document.fonts.ready')
            load_ms=round((time.perf_counter()-begin)*1000,2)
            metrics=page.evaluate("""()=>{const qs=s=>document.querySelector(s),r=e=>e.getBoundingClientRect();
              const head=[...document.querySelectorAll('h1,h2,h3,h4,.button,.motion-button,nav a,.wordmark,.hero-specs strong,.evidence-strip strong,.reactor-panel strong,.stage-label,.eyebrow,.tag,.form-list strong,.steps strong,summary')];
              const overflow=head.filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.clientWidth>0).map(e=>({text:e.textContent,width:e.clientWidth,scroll:e.scrollWidth}));
              // Range boxes catch individual lines that cannot fit their containing card/control.
              const outOfViewport=head.flatMap(e=>{const rr=document.createRange();rr.selectNodeContents(e);return [...rr.getClientRects()].filter(x=>x.left< -1||x.right>document.documentElement.clientWidth+1).map(x=>({text:e.textContent,rect:[x.left,x.right]}))});
              let canvas=document.createElement('canvas'),c=canvas.getContext('2d');
              c.font='400 40px "CINEX Quantum"';const digits='0123456789'.split('').map(x=>c.measureText(x).width);
              const face=[...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status}));
              return {documentWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,viewport:[innerWidth,innerHeight],navHeight:r(qs('.nav-shell')).height,scrollPaddingTop:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),heroHeight:r(qs('.hero')).height,h1Font:getComputedStyle(qs('h1')).fontFamily,h1Weight:getComputedStyle(qs('h1')).fontWeight,bodyFont:getComputedStyle(qs('p.lead')).fontFamily,fonts:face,digits,overflow,outOfViewport,wallpaper:qs('#wallpaper-status').textContent,renderer:qs('#pure-wallpaper').dataset.renderer,motion:qs('#motion').textContent,animation:getComputedStyle(qs('.reactor-core')).animationName}
            }""")
            assert metrics['documentWidth']<=w, (name,mode,metrics)
            assert metrics['motion']=='Play motion' and metrics['animation']=='none', (name,mode)
            if mode=='quantum':
                assert not metrics['overflow'] and not metrics['outOfViewport'],(name,metrics)
                assert 'CINEX Quantum' in metrics['h1Font'] and metrics['h1Weight']=='300'
                assert 'CINEX Quantum' not in metrics['bodyFont']
                assert len(metrics['fonts'])==3 and all(f['status']=='loaded' for f in metrics['fonts']),metrics['fonts']
                assert max(metrics['digits'])-min(metrics['digits'])<0.01,metrics['digits']
            controls=page.locator('input[name=reactor]')
            for state in ('base','gold','lightning','god','blue'):
                page.locator(f'input[value="{state}"]').check()
                assert page.locator('#reactor-stage').get_attribute('data-state')==state
            page.locator('input[value="base"]').check()
            page.evaluate('window.scrollTo(0,0)')
            page.screenshot(path=str(out/f'{name}-{mode}.png'),animations='disabled')
            assert not errors and not bad,(name,mode,errors,bad)
            results.append({'name':name,'mode':mode,'load_and_fonts_ready_ms':load_ms,**metrics})
 
            if name=='1080p' and mode=='quantum':
                # Verify explicit opt-in and pause from reduced-motion baseline, including wallpaper.
                page.locator('#motion').click()
                assert page.locator('#motion').inner_text()=='Pause motion'
                page.wait_for_function("document.querySelector('#wallpaper-status').textContent.includes('Live wallpaper')")
                page.locator('#motion').click()
                assert page.locator('#motion').inner_text()=='Play motion'
                assert page.locator('.reactor-core').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
            page.close()
            print(name,mode,'width',metrics['documentWidth'],'nav',metrics['navHeight'],'hero',metrics['heroHeight'],'fontfaces',metrics['fonts'],'overflow',metrics['overflow'],flush=True)
    browser.close()
s0.shutdown();s1.shutdown()
(out/'qualification.json').write_text(json.dumps(results,indent=2)+'\n')
