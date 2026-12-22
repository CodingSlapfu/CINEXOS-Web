'use strict';
const assert=require('node:assert/strict'),p=require('../allprism.js'),crypto=require('node:crypto');
const {Worker:NodeWorker}=require('node:worker_threads'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..');
global.Worker=class{
 constructor(url){
  this.w=new NodeWorker(`
   const {parentPort,workerData}=require('node:worker_threads'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
   global.self={postMessage:(value,transfer)=>parentPort.postMessage(value,transfer)};
   global.importScripts=name=>vm.runInThisContext(fs.readFileSync(path.join(workerData,name.split('?')[0]),'utf8'));
   vm.runInThisContext(fs.readFileSync(path.join(workerData,'prism-worker.js'),'utf8'));
   parentPort.on('message',data=>self.onmessage({data}));`,{eval:true,workerData:root});
  this.w.on('message',data=>{if(this.onmessage)this.onmessage({data})});this.w.on('error',e=>{if(this.onerror)this.onerror(e)});
 }
 postMessage(v){this.w.postMessage(v)}
 terminate(){this.w.terminate()}
};
function direct(w,h){let output;let c={width:w,height:h,getContext(){return{createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4)}},putImageData(image){output=Buffer.from(image.data)}}}};const draw=p.createPrismCPU(c);return(t,palette)=>{draw(t,palette);return output}}
(async()=>{
 assert.equal(p.prismRenderWidth(1920),1920);assert.equal(p.prismRenderWidth(390),960);assert.equal(p.lowerPrismWidth(1920),1440);assert.equal(p.lowerPrismWidth(960),800);
 const width=1920,height=1080,reference=direct(width,height),pool=p.createPrismPool('test',width,4);let times=[],checks=0,changed=false,prior;
 try{
  for(let i=0;i<6;i++){const time=i*.51,season=p.prismPalette(new Date(2026,i*2,22)),begin=performance.now(),output=await pool.render(time,season);times.push(performance.now()-begin);const expected=reference(time,season);assert.equal(Buffer.compare(Buffer.from(output),expected),0,'Tiles differ from full-frame equations');const hash=crypto.createHash('sha256').update(output).digest('hex');if(prior&&prior!==hash)changed=true;prior=hash;checks+=output.length}
  times.sort((a,b)=>a-b);assert.ok(changed);
  console.log(JSON.stringify({width,height,workers:4,frames:6,byteComparisons:checks,allByteIdentical:true,hostMedianMs:times[3],coldOrWorstMs:times[5],note:'Actual Node worker thread compilation and pixel transfer; browser/H618 qualification separate.'},null,2))
 }finally{pool.stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
