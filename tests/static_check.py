"""Static HTML/link/asset/accessibility-contract checks; not a browser rendering benchmark."""
from pathlib import Path
import json,re,sys
from lxml import html
root=Path('.')
r={}
for n in ('index.html','legacy/index.html'):
    p=root/n; doc=html.fromstring(p.read_bytes())
    ids=doc.xpath('//@id'); assert len(ids)==len(set(ids)),n
    assert doc.xpath('//html/@lang')==['en']
    assert len(doc.xpath('//h1'))==1 and len(doc.xpath('//main'))==1
    assert all(img.get('alt') is not None for img in doc.xpath('//img'))
    assert all(a.text_content().strip() or a.get('aria-label') for a in doc.xpath('//a[@href]'))
    for href in doc.xpath('//a/@href'):
        if href.startswith('#'):assert href[1:] in ids,(n,href)
        elif not href.startswith(('https://','mailto:')):
            assert (p.parent/href).exists(),(n,href)
    for v in doc.xpath('//img/@src|//link/@href|//script/@src'):
        if not v.startswith('https://'):assert (p.parent/v.split("?",1)[0]).is_file(),(n,v)
    r[n]={'anchors':len(doc.xpath('//a[@href]')),'unique_ids':len(ids),'images_have_alt':True,'local_targets_exist':True,'semantic_main':True}
doc=html.fromstring((root/'index.html').read_bytes())
assert len(doc.xpath('//input[@type="radio" and @name="reactor"]'))==5
assert doc.xpath('//section[@id="journey"]') and doc.xpath('//article[@id="bulma"]')
assert (root/'prism-worker.js').is_file()
assert 'TWO entire dumpling stores' in doc.text_content() and 'not official character art' in doc.text_content()
assert len(doc.xpath('//fieldset/legend'))==1
assert doc.xpath('//button[@id="motion" and @aria-pressed]')
assert {'experience','uses','hardware','allkernel','development'}.issubset(set(doc.xpath('//@id')))
css=(root/'pure.css').read_text()
assert '@media(prefers-reduced-motion:reduce)' in css and 'animation:none!important' in css
assert 'IntersectionObserver' in (root/'allprism.js').read_text() and 'data-reactor-off' in css and css.count('{')==css.count('}')
def luminance(v):
    c=[int(v[i:i+2],16)/255 for i in (0,2,4)]
    return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for w,x in zip((.2126,.7152,.0722),c))
pairs=[('f6f8ff','080e1a'),('b8c6e0','19263e'),('b3d9ff','111d31'),('c5eacb','19263e'),('f8d4a0','19263e'),('b3d1ff','19263e'),('101d31','e3efff')]
contrast=[round((max(luminance(a),luminance(b))+.05)/(min(luminance(a),luminance(b))+.05),2) for a,b in pairs]
assert min(contrast)>=4.5
r['main_static_asset_bytes']=sum((root/x).stat().st_size for x in ['index.html','pure.js','pure.css','allprism.js','prism-worker.js','assets/pure-mark.svg','assets/aurora-ultra.webp','assets/allprism-dec22.webp'])
r['tested_color_contrasts']=contrast
r['limitations']='Static contract checks only; computed layout, render timing, and actual assistive technology/browser checks pending.'
print(json.dumps(r,indent=2))
