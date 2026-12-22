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
function setupPrism(){
 const canvas=document.getElementById('pure-wallpaper');
 if(!canvas)return;
 let gl=null,program=null,buffer=null,clock,waves,palette;
 let frame=0,last=0,time=0,visible=true,disposed=false,active=prismPalette(new Date()),origin=null,destination=null,transitionStart=0,midnight=0;
 let glReady=false;
 const motion=()=>!document.hidden&&!document.body.classList.contains('motion-off')&&visible;
 function shader(type,source){const x=gl.createShader(type);gl.shaderSource(x,source);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x)||'Shader compilation failed');return x}
 function init(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl){canvas.dataset.renderer='static';return false}
  try{
   const vs=shader(gl.VERTEX_SHADER,CINEX_PRISM.vertex),fs=shader(gl.FRAGMENT_SHADER,CINEX_PRISM.fragment);
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.bindAttribLocation(program,0,'a');gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Program link failed');
   gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);buffer=gl.createBuffer();
   const tri=new Float32Array(1604);for(let i=0;i<=400;i++){const x=-1+2*i/400;tri.set([x,-1,x,1],4*i)}
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,tri,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   clock=gl.getUniformLocation(program,'t');waves=gl.getUniformLocation(program,'waves');palette=gl.getUniformLocation(program,'palette[0]');gl.viewport(0,0,800,450);
   glReady=true;canvas.dataset.renderer='webgl';gl.uniform3fv(palette,active);draw(0);canvas.classList.add('ready');return true;
  }catch(err){canvas.dataset.renderer='static';console.warn('CINEX PURE wallpaper using source-derived static fallback:',err.message);return false;}
 }
 function draw(t){if(!glReady)return;gl.uniform1f(clock,t);gl.uniform3f(waves,.17*Math.sin(.37*t),.16*Math.cos(.39*t),.04*Math.sin(.32*t));gl.drawArrays(gl.TRIANGLE_STRIP,0,802)}
 function stop(){if(frame){cancelAnimationFrame(frame);frame=0}last=0}
 function colorAt(now){if(!destination)return;const t=motion()?Math.min(1,(now-transitionStart)/8000):1,s=t*t*(3-2*t);for(let i=0;i<30;i++)active[i]=origin[i]+(destination[i]-origin[i])*s;gl.uniform3fv(palette,active);if(t>=1){origin=null;destination=null}}
 function loop(now){
  frame=0;if(!glReady||!motion()||disposed)return;
  // Browser-only cap: the original GPU surface and actual shader stay intact.
  // Use at most 30 FPS for the showcase; advance phase by time, not frame count.
  if(!last||now-last>=32){if(last)time+=Math.min(now-last,1000)*.0015;last=now;colorAt(now);draw(time);}
  frame=requestAnimationFrame(loop);
 }
 function sync(){if(!glReady||disposed)return;if(motion()){if(!frame)frame=requestAnimationFrame(loop)}else{stop();colorAt(performance.now());draw(time)}}
 function updateDay(){if(disposed)return;const now=new Date(),wanted=prismPalette(now);if(wanted.some((v,i)=>v!==active[i])){origin=new Float32Array(active);destination=wanted;transitionStart=performance.now();if(glReady&&!motion()){colorAt(transitionStart);draw(time)}};clearTimeout(midnight);const next=new Date(now);next.setHours(24,0,0,0);midnight=setTimeout(updateDay,Math.max(500,next-now+50));sync()}
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();glReady=false;stop();canvas.classList.remove('ready');canvas.dataset.renderer='static'});
 canvas.addEventListener('webglcontextrestored',()=>{if(init())sync()});
 document.getElementById('motion').addEventListener('click',sync);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateDay();sync()});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',sync);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.01}).observe(canvas);
 window.addEventListener('pagehide',()=>{disposed=true;stop();clearTimeout(midnight);});
 window.addEventListener('pageshow',e=>{if(e.persisted){disposed=false;updateDay();}});
 if(init()){updateDay();sync()}
}
if(typeof document!=='undefined')setupPrism();
if(typeof module!=='undefined')module.exports={CINEX_PRISM,prismPalette};

