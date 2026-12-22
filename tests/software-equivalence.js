'use strict';
const assert=require('node:assert/strict'),n=require('../allprism.js');
// Direct software equations before optimization, for numerical regression only.
function referenceCPU(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return null;
 const W=canvas.width,H=canvas.height,img=ctx.createImageData(W,H),p=img.data;
 const fract=x=>x-Math.floor(x),hash=(x,y)=>fract(52.982*fract(x*.06711056+y*.00583715));
 const smooth=(a,b,x)=>{let v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
 const staticGlow=new Float32Array(W*H),noise=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/W,y=1-(j+.5)/H,k=j*W+i;staticGlow[k]=Math.exp(-6*Math.hypot(x-.35,y-.21));noise[k]=(hash(i+.5,H-j-.5)-.5)*.009}
 return function(t,P){
  const wx=.17*Math.sin(.37*t),wy=.16*Math.cos(.39*t),wz=.04*Math.sin(.32*t);
  for(let i=0;i<W;i++){
   const x=(i+.5)/W,h=.42+.215*Math.sin(5.3*x-2.86+wx)+.055*Math.sin(10*x+t*.24),b=.25+.19*Math.sin(4.7*x-1.8+wy)+.095*Math.cos(6*x-.19*t),mask=smooth(.04,.84,x),shade=.68+.32*smooth(.02,.5,x),r0=.036*Math.sin(5*x+.27*t),r1=.018+.036*Math.sin(5*x+.27*t+.44),r2=.036+.036*Math.sin(5*x+.27*t+.88),r3=.054+.036*Math.sin(5*x+.27*t+1.32),px=x*26+t*.07,ix=Math.floor(px),xr=(x-.78)*1.18;
   for(let j=0;j<H;j++){
    const y=1-(j+.5)/H,d=y-h,g=y-b,k=j*W+i,py=y*15-t*.11,iy=Math.floor(py),seed=hash(ix,iy),fx=fract(px)-.22-.56*seed,fy=fract(py)-.22-.56*hash(ix+4,iy+4);
    const a2=Math.exp(-5*Math.hypot(xr,y-.53-wz)),a3=mask*Math.exp(-9*Math.abs(d)),a4=mask*Math.exp(-195*Math.abs(d)),a5=mask*(Math.exp(-230*Math.abs(d+r0))+Math.exp(-230*Math.abs(d+r1))+Math.exp(-230*Math.abs(d+r2))+Math.exp(-230*Math.abs(d+r3))),a6=Math.exp(-10*Math.abs(g)),a7=Math.exp(-134*Math.abs(g)),a8=staticGlow[k],a9=smooth(.72,1,seed)*(.42+.3*Math.sin(1.1*t+seed*60))*Math.exp(-700*(fx*fx+fy*fy));
    for(let c=0;c<3;c++)p[k*4+c]=255*((P[c]*(1-y)+P[3+c]*y+P[6+c]*a2+P[9+c]*a3+P[12+c]*a4+P[15+c]*a5+P[18+c]*a6+P[21+c]*a7+P[24+c]*a8+P[27+c]*a9)*shade+noise[k]);
    p[k*4+3]=255;
   }
  }
  ctx.putImageData(img,0,0);
 }
}


let max=0,count=0,total=0;
function mk(renderer,w,h){let output;const c={width:w,height:h,getContext(){return{createImageData(w,h){return{data:new Uint8ClampedArray(w*h*4)}},putImageData(a){output=new Uint8ClampedArray(a.data)}}}};const draw=renderer(c);return(t,p)=>{draw(t,p);return output}}
const a=mk(referenceCPU,800,450),b=mk(n.createPrismCPU,800,450);
for(let m=0;m<12;m++)for(let t of [0,1.57,23.3]){let p=n.prismPalette(new Date(2026,m,22)),x=a(t,p),y=b(t,p);for(let i=0;i<x.length;i++){let d=Math.abs(x[i]-y[i]);if(d>max)max=d;if(d)count++;total++}}
assert.ok(max<=1);console.log(JSON.stringify({comparedChannels:total,changed:count,maxRGBByteDifference:max}));
