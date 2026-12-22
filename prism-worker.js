'use strict';
// Same CPU equations as the main-thread fallback; workers render disjoint full-resolution rows.
importScripts('allprism.js?v=4');
let draw=null,top=0,output=null;
self.onmessage=event=>{
 const m=event.data;
 try{
  if(m.type==='init'){
   top=m.top;
   const canvas={width:m.width,height:m.rows,getContext(){return {
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
    putImageData(image){output=image.data}
   }}};
   draw=createPrismCPU(canvas,top,m.fullHeight);return;
  }
  if(m.type!=='frame'||!draw)throw new Error('Uninitialized wallpaper worker');
  draw(m.t,m.palette);const buffer=output.slice().buffer;
  self.postMessage({id:m.id,top,buffer},[buffer]);
 }catch(error){self.postMessage({id:m.id,error:String(error)})}
};
