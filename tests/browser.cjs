const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const server=http.createServer((req,res)=>{
  const file=req.url.replace(/^\/CINEXOS-Web\//,'').replace(/^(legacy\/|)$/,'$1index.html');
  if(!/^(index.html|legacy\/index.html|site.css|site.js|assets\/[\w./-]+|media\/[\w.-]+)$/.test(file)||file.includes('..')||!fs.existsSync(file))return res.writeHead(404).end();
  res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2',webp:'image/webp',mp4:'video/mp4',vtt:'text/vtt'})[file.split('.').pop()]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',async()=>{
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:true});
    const page=await browser.newPage({reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400) errors.push(r.url())});
    const base='http://127.0.0.1:'+server.address().port+'/CINEXOS-Web/';
    for(const width of [1440,390,320,768,901,1051]){
      await page.setViewportSize({width,height:900});
      await page.goto(base);
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForFunction(()=>document.querySelector('canvas').width>300);
      if(width===1440||width===390)await page.screenshot({path:'qa-'+width+'.jpg',quality:85});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      assert.equal(await page.locator('#motion').innerText(),'Play motion');
      await page.click('#motion');
      await page.getByRole('button',{name:'Pause motion'}).click();
      assert.equal(await page.isVisible('#menu'),width<=900);
      if(width<=900)await page.click('#menu');
      await page.click('nav a[href="#guardian"]');
      assert.equal(page.url(),base+'#guardian');
      assert(await page.evaluate(()=>[...document.links].every(a=>a.origin!==location.origin||document.getElementById(a.hash.slice(1)))));
      console.log(width,'passed');
    }
    await page.goto(base+'#media');
    const video=page.locator('#media video');
    assert(await video.isVisible());
    await video.evaluate(v=>{v.muted=true;v.preload='auto';v.load()});
    await page.waitForFunction(()=>{const v=document.querySelector('#media video');return v.readyState>=1&&v.videoWidth===1920&&v.videoHeight===1080&&v.duration>25&&v.duration<36});
    await video.evaluate(v=>v.play());
    await page.waitForFunction(()=>document.querySelector('#media video').currentTime>0.3);
    await video.evaluate(v=>v.pause());
    assert(await page.evaluate(()=>[...document.querySelectorAll('#media img')].every(i=>i.complete&&i.naturalWidth===1920)));
    console.log('Actual 1080p tour decoded and played');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(base);
    await page.getByRole('button',{name:'Pause motion'}).click();
    await page.click('.primary');
    await page.waitForURL(base+'#experience');
    await page.locator('summary').last().click();
    assert(await page.locator('details p').last().isVisible());
    await page.goto(base+'legacy/');
    await page.waitForURL(base+'#downloads');
    await page.goto(base+'#reactor');
    await page.waitForURL(base+'#experience');
    assert.deepEqual(errors,[]);
    console.log('Routes and resources passed');
  }finally{await browser?.close();server.close()}
});
