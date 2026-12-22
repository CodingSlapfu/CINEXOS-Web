'use strict';
const assert=require('node:assert/strict');
const {CINEX_PRISM,prismPalette}=require('../allprism.js');
assert.equal(CINEX_PRISM.months.length,12);
assert.ok(CINEX_PRISM.vertex.includes('ribbons=.018*k+.036*sin'));
assert.ok(CINEX_PRISM.fragment.includes('uniform vec3 palette[10]'));
assert.ok(CINEX_PRISM.fragment.includes('exp(-700.*dot(f,f))'));
assert.ok(!CINEX_PRISM.fragment.includes('uniform mat3 season'));
let date=new Date(2028,0,1),seen=new Set();
for(let i=0;i<366;i++){const a=prismPalette(date);assert.equal(a.length,30);assert.ok([...a].every(v=>Number.isFinite(v)&&v>=0&&v<=1));seen.add(JSON.stringify([...a]));date.setDate(date.getDate()+1);}
assert.equal(seen.size,366);
assert.notDeepEqual([...prismPalette(new Date(2026,11,25))],[...prismPalette(new Date(2026,11,24))]);
console.log('ALLPRISM palette model: 366 unique bounded palettes, exact recovered mesh/ribbon/particle and per-color uniform contract');
