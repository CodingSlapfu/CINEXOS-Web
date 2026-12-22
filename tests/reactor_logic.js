'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let handlers={},media={},button={attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){handlers[k]=f}};
const mediaQuery={matches:false,addEventListener(k,f){media[k]=f}};
let classes=new Set(),attrs=new Map(),rootClasses=new Set();
const body={classList:{toggle(k,v){v?classes.add(k):classes.delete(k)},contains(k){return classes.has(k)}},toggleAttribute(k,v){attrs.set(k,v)}};
const stage={dataset:{state:'base'},id:'reactor-stage'},status={},hero={id:'top'};
const radios=['base','gold','lightning','god','blue'].map(value=>({value,checked:false,addEventListener(k,f){this.change=f}}));
let observeCb;
const doc={body,documentElement:{classList:{toggle(k,v){v?rootClasses.add(k):rootClasses.delete(k)}}},hidden:false,getElementById(id){return {motion:button,'reactor-stage':stage,'reactor-status':status,top:hero}[id]},querySelectorAll(){return radios},addEventListener(k,f){handlers[k]=f},dispatchEvent(){}};
class IO{constructor(cb){observeCb=cb}observe(){}}
const kv=new Map(),session=new Map();
const storage=m=>({getItem:k=>m.get(k)||null,setItem(k,v){m.set(k,v)},removeItem(k){m.delete(k)}});
const run=()=>vm.runInNewContext(fs.readFileSync('pure.js','utf8'),{document:doc,window:{matchMedia:()=>mediaQuery,IntersectionObserver:IO},IntersectionObserver:IO,Event:class{},localStorage:storage(kv),sessionStorage:storage(session)});
run();
assert.equal(button.attrs['aria-pressed'],'false');
handlers.click();assert.ok(classes.has('motion-off'));assert.ok(rootClasses.has('motion-off'));assert.equal(button.attrs['aria-pressed'],'true');
handlers.click();assert.equal(button.attrs['aria-pressed'],'false');
for(const r of radios){r.checked=true;r.change();assert.equal(stage.dataset.state,r.value);assert.ok(status.textContent.length>5);r.checked=false}
mediaQuery.matches=true;media.change();assert.equal(button.textContent,'Play motion');assert.ok(classes.has('motion-off'));handlers.click();assert.ok(!classes.has('motion-off'));assert.ok(rootClasses.has('motion-opt-in'));assert.equal(kv.get('cinex-motion'),'play');run();assert.equal(button.textContent,'Pause motion');
mediaQuery.matches=false;media.change();assert.equal(button.textContent,'Pause motion');
doc.hidden=true;handlers.visibilitychange();assert.equal(attrs.get('data-hidden'),true);
observeCb([{target:hero,isIntersecting:false},{target:stage,isIntersecting:true}]);assert.equal(attrs.get('data-hero-off'),true);assert.equal(attrs.get('data-reactor-off'),false);
kv.clear();session.set('cinex-motion','play');mediaQuery.matches=true;run();assert.equal(button.textContent,'Pause motion');assert.equal(kv.get('cinex-motion'),'play');
console.log('PASS: persistence/migration, pause/resume, five state choices, reduced motion, visibility/offscreen pause logic (mock DOM; not rendering)');
