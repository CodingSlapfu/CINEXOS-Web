"""Read-only browser qualification for the static site, isolated from hardware."""
import argparse,json,time,statistics
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--url',default='http://127.0.0.1:8765/');p.add_argument('--screens',required=True);p.add_argument('--chrome',help='Optional installed Chromium path');a=p.parse_args()
out=Path(a.screens);out.mkdir(parents=True,exist_ok=True)
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,headless=True,chromium_sandbox=True)
    for name,w,h,motion in [('desktop',1440,900,'no-preference'),('mobile',390,844,'no-preference'),('reduced',390,844,'reduce')]:
        page=browser.new_page(viewport={'width':w,'height':h},reduced_motion=motion,device_scale_factor=1)
        errors=[];failed=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:failed.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        start=time.monotonic();resp=page.goto(a.url,wait_until='networkidle'); elapsed=round((time.monotonic()-start)*1000)
        assert resp.ok and 'CINEX PURE' in page.title()
        assert page.locator('h1').count()==1 and page.locator('main').count()==1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'horizontal overflow {name}'
        ids=page.locator('[id]').evaluate_all('(els)=>els.map(e=>e.id)');assert len(ids)==len(set(ids))
        for link in page.locator('a[href^="#"]').all():
            ref=link.get_attribute('href');assert page.locator(ref).count()==1,ref
        for state in ['base','gold','lightning','god','blue']:
            page.locator(f'input[value="{state}"]').check()
            assert page.locator('#reactor-stage').get_attribute('data-state')==state
        if motion=='reduce':
            assert page.locator('#motion').is_disabled()
            assert page.locator('.reactor-core').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
        else:
            page.locator('#motion').click()
            assert page.locator('#motion').get_attribute('aria-pressed')=='true'
            assert page.locator('.reactor-core').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
            page.locator('#motion').click()
        page.locator('#top').scroll_into_view_if_needed()
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_timeout(300)
        frames=page.evaluate('''()=>new Promise(r=>{let s=[];function f(t){s.push(t);if(s.length<121)requestAnimationFrame(f);else r(s.slice(1).map((x,i)=>x-s[i]));}requestAnimationFrame(f);})''')
        nav=page.evaluate('performance.getEntriesByType("navigation")[0].toJSON()')
        page.screenshot(path=str(out/(name+'.png')),full_page=True,animations='disabled')
        assert not errors,errors
        assert not failed,failed
        assets=['pure.css','pure.js','allprism.js','assets/pure-mark.svg','assets/aurora-ultra.webp','assets/social-pure.jpg','assets/allprism-dec22.webp','legacy/']
        for path in assets:
            assert page.request.get(urljoin(a.url,path)).ok,path
        results.append({'view':name,'viewport':[w,h],'reduced_motion':motion,'navigation_network_idle_ms':elapsed,'dom_content_loaded_ms':round(nav['domContentLoadedEventEnd'],2),'raf_median_interval_ms':round(statistics.median(frames),2),'raf_p95_interval_ms':round(sorted(frames)[113],2),'samples_over_25ms':sum(f>25 for f in frames),'page_errors':errors,'failed_requests':failed,'anchors':len(page.locator('a[href^="#"]').all()),'layout_no_overflow':True})
        page.close()
    browser.close()
(out/'website-results.json').write_text(json.dumps(results,indent=2)+'\n')
print(json.dumps(results,indent=2))
