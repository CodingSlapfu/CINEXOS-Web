from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image, ImageChops
import tempfile, json, time, sys, os
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
base=Path(__file__).resolve().parent.parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(base)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
results=[]
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.mkdtemp())
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(chromium_sandbox=True,executable_path=os.environ.get("CINEX_TEST_CHROME"),ignore_default_args=["--disable-client-side-phishing-detection","--disable-popup-blocking","--unsafely-disable-devtools-self-xss-warnings","--enable-unsafe-swiftshader","--disable-component-update"])
 for name,deny,reduced,mobile in [('normal',False,False,False),('no-webgl',True,False,False),('reduced',True,True,False),('mobile',True,False,True)]:
  page=browser.new_page(viewport={'width':390 if mobile else 1280,'height':844 if mobile else 800},reduced_motion='reduce' if reduced else 'no-preference')
  errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  if deny:page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){if(t.includes('webgl'))return null;return original.call(this,t,...a)};""")
  page.goto(url);page.wait_for_function("document.querySelector('#pure-wallpaper').dataset.renderer==='webgl'||document.querySelector('#pure-wallpaper').dataset.renderer==='software'")
  assert page.locator('#pure-wallpaper').get_attribute('data-renderer')==('software' if deny else 'webgl')
  target=page.locator('#prism-cpu' if deny else '#pure-wallpaper')
  assert page.locator('#motion').is_enabled()
  def snap(label):
   path=out/f'{name}-{label}.png';target.screenshot(path=str(path));return Image.open(path).convert('RGB')
  if reduced:
   a=snap('reduced1');page.wait_for_timeout(600);b=snap('reduced2');assert not ImageChops.difference(a,b).getbbox()
   assert page.locator('#motion').inner_text()=='Play motion'
   page.locator('#motion').click()
  a=snap('active1');page.wait_for_timeout(1100);b=snap('active2')
  assert ImageChops.difference(a,b).getbbox(), name+' no movement'
  page.locator('#motion').click();page.wait_for_timeout(150)
  a=snap('paused1');page.wait_for_timeout(650);b=snap('paused2')
  assert not ImageChops.difference(a,b).getbbox(),name+' motion when paused'
  if not mobile:
   page.locator('#motion').click()
   page.locator('#legacy').scroll_into_view_if_needed() if page.locator('#legacy').count() else page.evaluate("scrollTo(0,document.body.scrollHeight)")
   page.wait_for_timeout(600)
   assert 'paused' in page.locator('#wallpaper-status').inner_text()
  assert not errors,errors
  results.append({'case':name,'renderer':'software' if deny else 'webgl','animated_frames_differ':True,'pause_pixel_identical':True,'reduced_default_static':reduced,'errors':errors})
  page.close()
 browser.close()
print(json.dumps(results,indent=2));server.shutdown()
