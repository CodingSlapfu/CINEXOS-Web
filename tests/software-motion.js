'use strict';
const {createPrismCPU,prismPalette}=require('../allprism.js');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const width=800,height=450;
let output;
const canvas={width,height,getContext(k){assert.equal(k,'2d');return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(img){output=Buffer.from(img.data)}}}};
const run=createPrismCPU(canvas);
const palette=prismPalette(new Date(2026,11,22));
const digest=()=>crypto.createHash('sha256').update(output).digest('hex');
run(0,palette);const first=digest(),original=Buffer.from(output);run(0,palette);assert.equal(digest(),first);
run(1.5,palette);assert.notEqual(digest(),first);let changed=0,delta=0;
for(let i=0;i<output.length;i+=4){let d=0;for(let c=0;c<3;c++)d+=Math.abs(output[i+c]-original[i+c]);if(d>0)changed++;delta+=d;assert.equal(output[i+3],255)}
assert.ok(changed>width*height/2);assert.ok(delta>10000);
let times=[];for(let i=0;i<24;i++){const t=performance.now();run(i*.1,palette);times.push(performance.now()-t)}times.sort((a,b)=>a-b);
const december=digest();run(2.3,prismPalette(new Date(2026,11,25)));assert.notEqual(digest(),december);
console.log(JSON.stringify({pixels:width*height,changed:changed,meanRGBDelta:delta/(width*height*3),identicalAtSamePhase:true,seasonalChange:true,hostMedianMs:times[12],hostP95Ms:times[22],note:'Host JS computation with mock canvas copy, not GPU, A7, or browser FPS.'},null,2));
