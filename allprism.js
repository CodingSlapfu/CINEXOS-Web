'use strict';
/* CINEX PURE: actual recovered ALLPHOENIX Aura geometry and ALLPRISM palette patch.
   The only presentation adaptation is the WebGL host, optional browser frame cap,
   viewport covering and no-motion/offscreen policy. Android source isn't a web runtime. */
const CINEX_PRISM=Object.freeze({vertex:"attribute vec2 a; varying highp vec2 uv; varying highp vec4 vx; varying highp vec4 ribbons; varying highp vec2 particles; uniform highp float t; uniform highp vec3 waves; void main(){uv=a*.5+.5;particles=uv*vec2(26.,15.)+vec2(t*.07,-t*.11);float x=uv.x;vx=vec4(.42+.215*sin(5.3*x-2.86+waves.x)+.055*sin(10.*x+t*.24),.25+.19*sin(4.7*x-1.8+waves.y),.095*cos(6.*x-.19*t),smoothstep(.04,.84,x));vec4 k=vec4(0.,1.,2.,3.);ribbons=.018*k+.036*sin(vec4(5.*x+.27*t)+k*.44);gl_Position=vec4(a,0.,1.);}",fragment:"precision highp float; varying highp vec2 uv; varying highp vec4 vx; varying highp vec4 ribbons; varying highp vec2 particles; uniform float t; uniform vec3 waves; uniform vec3 palette[10];float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 p=uv; float x=p.x,y=p.y; float h=vx.x;float b=vx.y; float d=y-h; float r=length((p-vec2(.78,.53+waves.z))*vec2(1.18,1.));vec3 c=mix(palette[0],palette[1],y); c+=palette[2]*exp(-5.*r);float mask=vx.w;c+=palette[3]*mask*exp(-9.*abs(d));c+=palette[4]*mask*exp(-195.*abs(d));vec4 a4=vec4(d)+ribbons;float waveSum=dot(exp(-230.*abs(a4)),vec4(1.));c+=palette[5]*mask*waveSum;float g=y-b-vx.z; c+=palette[6]*exp(-10.*abs(g)); c+=palette[7]*exp(-134.*abs(g));c+=palette[8]*exp(-6.*length(p-vec2(.35,.21)));vec2 z=particles; vec2 id=floor(z); float seed=hash(id); vec2 f=fract(z)-.22-.56*vec2(seed,hash(id+4.));c+=palette[9]*smoothstep(.72,1.,seed)*(.42+.3*sin(1.1*t+seed*60.))*exp(-700.*dot(f,f));c*=.68+.32*smoothstep(.02,.5,x); c+=(hash(gl_FragCoord.xy)-.5)*.009; gl_FragColor=vec4(c,1.);}",months:[[1321808,4558791,12446463,15596287],[3544137,9124788,13916824,16762079],[473904,1477206,6539384,12119981],[6836877,11967709,15837643,16769769],[1194787,3767870,9554253,14085265],[477541,36251,3594184,10876396],[9181216,15553312,16755490,16769674],[7418188,13591617,16758348,16768926],[1121618,2641072,5406688,11651839],[4987171,10829078,15563040,16761182],[3744539,8737586,12880709,15452564],[1059648,1604216,6674093,14022655]],roles:[0,0,1,1,2,1,1,2,0,3],gains:[.24,.65,.42,.62,.85,.24,.46,.78,.36,1],holidays:{"0-1":[0x292f45,0xbca16a,0xffdf92,0xfff7e1],"1-14":[0x42152b,0xb82050,0xe88d9c,0xffd9c5],"9-31":[0x291044,0x7539bb,0xff6818,0xffcc7b],"11-25":[0x103c28,0x16865a,0xd32d3b,0xffd36b],"11-31":[0x101b45,0x3659a8,0xffcf52,0xfff4cf]}});
function prismPalette(date){
 const m=date.getMonth(),d=date.getDate(),colors=CINEX_PRISM.holidays[m+'-'+d]||CINEX_PRISM.months[m];
 const result=new Float32Array(30),shift=(d-16)*.004;
 for(let i=0;i<10;i++){const c=colors[CINEX_PRISM.roles[i]];for(let j=0;j<3;j++){const v=((c>>(16-j*8))&255)/255;
  result[i*3+j]=Math.max(0,Math.min(1,v*CINEX_PRISM.gains[i]*(1+shift*(j===0?1:j===2?-1:.3))));
 }}return result;
}
// Software port of the same Aura equations and seasonal palette. Sample at a
// lower resolution and cap cadence to keep systems without WebGL responsive.
function createPrismCPU(canvas,top=0,fullHeight=canvas.height){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return null;
 const W=canvas.width,H=canvas.height,img=ctx.createImageData(W,H),p=img.data;
 const fract=x=>x-Math.floor(x),hash=(x,y)=>fract(52.982*fract(x*.06711056+y*.00583715));
 const smooth=(a,b,x)=>{let v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)};
 // 1/256 sampling with interpolation: the worst absolute error in exp(-x)
 // is below 2e-6; values after 16 contribute less than one RGB byte.
 const lut=Float64Array.from({length:4097},(_,i)=>Math.exp(-i/256));
 const decay=x=>{if(x>=16)return 0;const f=x*256,i=f|0;return lut[i]+(lut[i+1]-lut[i])*(f-i)};
 const staticGlow=new Float32Array(W*H),noise=new Float32Array(W*H),
       xs=new Float64Array(W),ys=new Float64Array(H),shade=new Float64Array(W),mask=new Float64Array(W),
       h=new Float64Array(W),b=new Float64Array(W),rr=new Float64Array(W),
       r0=new Float64Array(W),r1=new Float64Array(W),r2=new Float64Array(W),r3=new Float64Array(W),
       xp=new Float64Array(W),yp=new Float64Array(H),xi=new Int32Array(W),yi=new Int32Array(H),
       cellX=new Float64Array(28*17),cellY=new Float64Array(28*17),cellPower=new Float64Array(28*17);
 for(let i=0;i<W;i++){const x=xs[i]=(i+.5)/W;shade[i]=.68+.32*smooth(.02,.5,x);mask[i]=smooth(.04,.84,x);rr[i]=((x-.78)*1.18)**2}
 for(let j=0;j<H;j++){const y=ys[j]=1-(top+j+.5)/fullHeight;for(let i=0;i<W;i++){const x=xs[i],k=j*W+i;staticGlow[k]=Math.exp(-6*Math.sqrt((x-.35)**2+(y-.21)**2));noise[k]=(hash(i+.5,fullHeight-top-j-.5)-.5)*.009}}
 return function(t,P){
  const wx=.17*Math.sin(.37*t),wy=.16*Math.cos(.39*t),wz=.04*Math.sin(.32*t);
  const left=Math.floor(t*.07),bottom=Math.floor(-t*.11);
  // Particle seed and twinkle depend on the cell, not each fragment.
  for(let j=0;j<17;j++)for(let i=0;i<28;i++){const k=j*28+i,ix=i+left,iy=j+bottom,seed=hash(ix,iy);cellX[k]=.22+.56*seed;cellY[k]=.22+.56*hash(ix+4,iy+4);cellPower[k]=smooth(.72,1,seed)*(.42+.3*Math.sin(1.1*t+seed*60))}
  for(let i=0;i<W;i++){const x=xs[i],px=x*26+t*.07;h[i]=.42+.215*Math.sin(5.3*x-2.86+wx)+.055*Math.sin(10*x+t*.24);b[i]=.25+.19*Math.sin(4.7*x-1.8+wy)+.095*Math.cos(6*x-.19*t);r0[i]=.036*Math.sin(5*x+.27*t);r1[i]=.018+.036*Math.sin(5*x+.27*t+.44);r2[i]=.036+.036*Math.sin(5*x+.27*t+.88);r3[i]=.054+.036*Math.sin(5*x+.27*t+1.32);xi[i]=Math.floor(px)-left;xp[i]=fract(px)}
  for(let j=0;j<H;j++){const py=ys[j]*15-t*.11;yi[j]=(Math.floor(py)-bottom)*28;yp[j]=fract(py)}
  for(let j=0;j<H;j++){
   const y=ys[j],dy=(y-.53-wz)**2;
   const baseR=P[0]*(1-y)+P[3]*y,baseG=P[1]*(1-y)+P[4]*y,baseB=P[2]*(1-y)+P[5]*y;
   for(let i=0;i<W;i++){
    const d=y-h[i],g=y-b[i],k=j*W+i,idx=4*k,cell=yi[j]+xi[i],fx=xp[i]-cellX[cell],fy=yp[j]-cellY[cell];
    const a2=decay(5*Math.sqrt(rr[i]+dy)),a3=mask[i]*decay(9*Math.abs(d)),a4=mask[i]*decay(195*Math.abs(d)),a5=mask[i]*(decay(230*Math.abs(d+r0[i]))+decay(230*Math.abs(d+r1[i]))+decay(230*Math.abs(d+r2[i]))+decay(230*Math.abs(d+r3[i]))),a6=decay(10*Math.abs(g)),a7=decay(134*Math.abs(g)),a8=staticGlow[k],a9=cellPower[cell]*decay(700*(fx*fx+fy*fy)),s=shade[i],n=noise[k];
    p[idx]=255*((baseR+P[6]*a2+P[9]*a3+P[12]*a4+P[15]*a5+P[18]*a6+P[21]*a7+P[24]*a8+P[27]*a9)*s+n);
    p[idx+1]=255*((baseG+P[7]*a2+P[10]*a3+P[13]*a4+P[16]*a5+P[19]*a6+P[22]*a7+P[25]*a8+P[28]*a9)*s+n);
    p[idx+2]=255*((baseB+P[8]*a2+P[11]*a3+P[14]*a4+P[17]*a5+P[20]*a6+P[23]*a7+P[26]*a8+P[29]*a9)*s+n);
    p[idx+3]=255;
   }
  }
  ctx.putImageData(img,0,0);
 }
}

// Website-specific quality tiers; preserve the Android shader and palette.
function prismRenderWidth(width){return width>=1100?1920:width>=760?1440:width>=420?1280:960}
function lowerPrismWidth(width){return width>1440?1440:width>1280?1280:width>960?960:width>800?800:width>640?640:480}
function createPrismPool(url,width,count){
 const height=width*9/16,workers=[],pending=new Map();let disposed=false,serial=0;
 const stop=()=>{disposed=true;for(const worker of workers)worker.terminate();for(const call of pending.values())call.fail(new Error('Renderer stopped'));pending.clear()};
 try{for(let n=0;n<count;n++){
  const top=Math.floor(height*n/count),end=Math.floor(height*(n+1)/count);
  const worker=new Worker(url);workers.push(worker);
  worker.postMessage({type:'init',width,fullHeight:height,top,rows:end-top});
  worker.onerror=e=>{for(const call of pending.values())call.fail(new Error(e.message||'Wallpaper worker failed'));pending.clear();stop()};
 }}catch(error){stop();throw error}
 function render(t,palette){if(disposed)return Promise.reject(new Error('Renderer stopped'));return new Promise((resolve,reject)=>{
  const id=++serial,rgba=new Uint8ClampedArray(width*height*4),seen=new Set();
  const timeout=setTimeout(()=>fail(new Error('Wallpaper renderer timed out')),5000);
  function cleanup(){clearTimeout(timeout);pending.delete(id);for(const worker of workers)worker.onmessage=null}
  function fail(error){cleanup();reject(error)}
  pending.set(id,{fail});
  workers.forEach((worker,n)=>{worker.onmessage=event=>{
   const data=event.data;if(data.id!==id)return;if(data.error){fail(new Error(data.error));return}
   const top=Math.floor(height*n/count),rows=Math.floor(height*(n+1)/count)-top;
   if(seen.has(n)||data.top!==top||data.buffer.byteLength!==width*rows*4){fail(new Error('Invalid wallpaper tile'));return}
   seen.add(n);rgba.set(new Uint8ClampedArray(data.buffer),top*width*4);
   if(seen.size===count){cleanup();resolve(rgba)}
  };worker.postMessage({type:'frame',id,t,palette})})
 })}
 return {width,height,render,stop}
}

function setupPrism(){
 const canvas=document.getElementById('pure-wallpaper');
 if(!canvas)return;
 const cpuCanvas=document.getElementById('prism-cpu'),status=document.getElementById('wallpaper-status');
 let cpuDraw=null,cpuPool=null,cpuBusy=false,renderer='static',cpuInterval=50,cpuSlow=0,cpuTarget=0,cpuGeneration=0,gpuSlow=0;
 const qualityWidth=prismRenderWidth(window.innerWidth);
 const script=document.currentScript;
 const workerURL=new URL('prism-worker.js?v=4',script&&script.src?script.src:document.baseURI);
 const workerCount=Math.min(4,Math.max(1,Math.floor((navigator.hardwareConcurrency||2)/2)));
 const cpuCtx=()=>cpuCanvas.getContext('2d',{alpha:false});
 function resetWorkers(){cpuGeneration++;cpuBusy=false;if(cpuPool){cpuPool.stop();cpuPool=null}}
 function initSoftware(width,useWorkers=true){resetWorkers();cpuDraw=null;cpuTarget=width;cpuSlow=0;
  try{if(useWorkers&&typeof Worker!=='undefined'&&cpuCtx()){cpuPool=createPrismPool(workerURL,width,workerCount);return true}}catch(_){}
  try{cpuTarget=Math.min(width,960);cpuCanvas.width=cpuTarget;cpuCanvas.height=cpuTarget*9/16;cpuDraw=createPrismCPU(cpuCanvas);return !!cpuDraw}catch(_){return false}
 }
 function showSoftware(){cpuCanvas.hidden=false;cpuCanvas.classList.add('ready');cpuCanvas.dataset.workers=cpuPool?String(workerCount):"0";cpuCanvas.dataset.frames=String(Number(cpuCanvas.dataset.frames||0)+1);state()}
 function softwareCost(cost){cpuInterval=Math.max(50,Math.min(1000,cost*(cpuPool?1.65:3)));
  if(cost>(cpuPool?150:52)&&cpuTarget>480){if(++cpuSlow>=5){
   const next=lowerPrismWidth(cpuTarget),parallel=!!cpuPool;if(!initSoftware(next,parallel)){renderer='static';canvas.dataset.renderer=renderer;state()}
  }}else cpuSlow=0;
 }
 function renderSoftware(t){
  if(cpuBusy)return;
  if(cpuPool){
   cpuBusy=true;const gen=cpuGeneration,pool=cpuPool,begin=performance.now(),wasMoving=motion();
   pool.render(t,new Float32Array(active)).then(pixels=>{
    if(gen!==cpuGeneration||renderer!=='software'||disposed)return;
    cpuBusy=false;
    if(wasMoving&&!motion()&&cpuCanvas.classList.contains('ready'))return;
    if(cpuCanvas.width!==pool.width||cpuCanvas.height!==pool.height){cpuCanvas.width=pool.width;cpuCanvas.height=pool.height}
    cpuCtx().putImageData(new ImageData(pixels,pool.width,pool.height),0,0);showSoftware();softwareCost(performance.now()-begin);
   }).catch(()=>{if(gen!==cpuGeneration||disposed)return;cpuBusy=false;if(initSoftware(Math.min(cpuTarget,960),false)){renderSoftware(t)}else{renderer='static';canvas.dataset.renderer=renderer;state()}});
  }else if(cpuDraw){const begin=performance.now();cpuDraw(t,active);showSoftware();softwareCost(performance.now()-begin)}
 }
 function state(){if(status){const value=renderer==='static'?'Static wallpaper (renderer unavailable).':(motion()?'Live wallpaper':'Wallpaper paused')+' · '+(renderer==='webgl'?'WebGL '+canvas.width+'×'+canvas.height:'software '+(cpuCanvas.classList.contains('ready')?cpuCanvas.width+'×'+cpuCanvas.height:'loading'))+'.';if(status.textContent!==value)status.textContent=value;}}
 function fallback(){glReady=false;canvas.classList.remove('ready');renderer=initSoftware(qualityWidth)?'software':'static';canvas.dataset.renderer=renderer;if(renderer==='software')renderSoftware(time);state();return renderer==='software';}
 let gl=null,program=null,buffer=null,clock,waves,palette;
 let frame=0,last=0,time=0,visible=true,disposed=false,active=prismPalette(new Date()),origin=null,destination=null,transitionStart=0,midnight=0;
 let glReady=false;
 const motion=()=>!document.hidden&&!document.body.classList.contains('motion-off')&&visible;
 function shader(type,source){const x=gl.createShader(type);gl.shaderSource(x,source);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x)||'Shader compilation failed');return x}
 function init(){
  try{gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'})}catch(_){gl=null}
  if(!gl)return fallback();
  try{
   const vs=shader(gl.VERTEX_SHADER,CINEX_PRISM.vertex),fs=shader(gl.FRAGMENT_SHADER,CINEX_PRISM.fragment);
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.bindAttribLocation(program,0,'a');gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Program link failed');
   gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);buffer=gl.createBuffer();
   const tri=new Float32Array(1604);for(let i=0;i<=400;i++){const x=-1+2*i/400;tri.set([x,-1,x,1],4*i)}
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,tri,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   clock=gl.getUniformLocation(program,'t');waves=gl.getUniformLocation(program,'waves');palette=gl.getUniformLocation(program,'palette[0]');canvas.width=qualityWidth;canvas.height=qualityWidth*9/16;gl.viewport(0,0,canvas.width,canvas.height);
   resetWorkers();glReady=true;renderer='webgl';canvas.dataset.renderer='webgl';cpuCanvas.hidden=true;cpuCanvas.classList.remove('ready');gl.uniform3fv(palette,active);draw(0);canvas.classList.add('ready');return true;
  }catch(err){console.warn('CINEX PURE wallpaper using software fallback:',err.message);return fallback();}
 }
 function draw(t){if(!glReady){if(renderer==='software')renderSoftware(t);return}gl.uniform1f(clock,t);gl.uniform3f(waves,.17*Math.sin(.37*t),.16*Math.cos(.39*t),.04*Math.sin(.32*t));gl.drawArrays(gl.TRIANGLE_STRIP,0,802)}
 function stop(){if(frame){cancelAnimationFrame(frame);frame=0}last=0}
 function colorAt(now){if(!destination)return;const t=motion()?Math.min(1,(now-transitionStart)/8000):1,s=t*t*(3-2*t);for(let i=0;i<30;i++)active[i]=origin[i]+(destination[i]-origin[i])*s;if(glReady)gl.uniform3fv(palette,active);if(t>=1){origin=null;destination=null}}
 function loop(now){
  frame=0;if(renderer==='static'||!motion()||disposed)return;
  // Browser-only cap: the original GPU surface and actual shader stay intact.
  // Use at most 30 FPS for the showcase; advance phase by time, not frame count.
  if(glReady&&last&&now-last>80&&canvas.width>800){if(++gpuSlow>=4){canvas.width=lowerPrismWidth(canvas.width);canvas.height=canvas.width*9/16;gl.viewport(0,0,canvas.width,canvas.height);gpuSlow=0;state()}}else if(glReady)gpuSlow=0;
  if(!cpuBusy&&(!last||now-last>=(glReady?32:cpuInterval))){if(last)time+=Math.min(now-last,1000)*.0015;last=now;colorAt(now);draw(time);}
  frame=requestAnimationFrame(loop);
 }
 function sync(){state();if(renderer==='static'||disposed)return;if(motion()){if(!frame)frame=requestAnimationFrame(loop)}else{stop();colorAt(performance.now());if(glReady||!cpuCanvas.classList.contains('ready'))draw(time)}}
 function updateDay(){if(disposed)return;const now=new Date(),wanted=prismPalette(now);if(wanted.some((v,i)=>v!==active[i])){origin=new Float32Array(active);destination=wanted;transitionStart=performance.now();if(renderer!=='static'&&!motion()){colorAt(transitionStart);draw(time)}};clearTimeout(midnight);const next=new Date(now);next.setHours(24,0,0,0);midnight=setTimeout(updateDay,Math.max(500,next-now+50));sync()}
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();fallback();sync()});
 canvas.addEventListener('webglcontextrestored',()=>{if(init())sync()});
 document.addEventListener('cinex-motion-change',sync);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDay();sync()});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.01}).observe(canvas);
 window.addEventListener('pagehide',()=>{disposed=true;stop();resetWorkers();clearTimeout(midnight);});
 window.addEventListener('pageshow',e=>{if(e.persisted){disposed=false;if(renderer==='software')fallback();updateDay();}});
 if(init()){updateDay();sync()}else state()
}
if(typeof document!=='undefined')setupPrism();
if(typeof module!=='undefined')module.exports={CINEX_PRISM,prismPalette,createPrismCPU,prismRenderWidth,lowerPrismWidth,createPrismPool};

