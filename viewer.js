const params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(params.has('clean'))document.body.classList.add('clean');
const tilt0=.338,yaw0=-.24;
let width=1,height=1,viewRadius=10.75,viewY=1.28, mobile=false, paused=reduced.matches&&!params.has('qa');
const C={az:yaw0,el:tilt0,r:10.75,cy:1.28,azTo:yaw0,elTo:tilt0,rTo:10.75,yTo:1.28};
let lastTouch=-Infinity,angleSpeed=0,time=11.86,prev=performance.now(),qaStatic=params.has('qa'),dragged=false,mode='wide';
const hands=new Map();
const pauseButton=document.getElementById('pause'),wideButton=document.getElementById('wide'),nearButton=document.getElementById('near');
function pause(v){paused=v;pauseButton.setAttribute('aria-pressed',String(v));pauseButton.textContent=v?'Play':'Pause';}
pause(paused);
reduced.addEventListener('change',e=>pause(e.matches));
function size(){
 width=innerWidth;height=innerHeight;mobile=width/height<.95;
 camera.aspect=width/height;
 camera.fov=mobile?54:34;
 camera.updateProjectionMatrix();
 const dpr=min(devicePixelRatio||1,softGPU?.82:mobile?1.4:1.5,1800/max(width,height));
 R.setPixelRatio(dpr);R.setSize(width,height,false);R.getDrawingBufferSize(viewport);surface.setSize(viewport.x,viewport.y);
 weatherU.pixel.value=viewport.y;
 viewRadius=mobile?max(13.25,4.4/(Math.tan(camera.fov*PI/360)*camera.aspect)):11.04;
 if(!dragged){look(mode,true);C.r=C.rTo;C.cy=C.yTo;C.el=C.elTo;}
}
function look(m,quiet=false){
 mode=m;dragged=false;
 if(m==='wide'){C.rTo=viewRadius;C.yTo=mobile?1.31:1.23;C.elTo=mobile?.29:tilt0;}
 else{C.rTo=mobile?viewRadius*.81:7.28;C.yTo=1.54;C.elTo=.21;}
 wideButton.setAttribute('aria-pressed',String(m==='wide'));nearButton.setAttribute('aria-pressed',String(m==='near'));
 if(!quiet)lastTouch=performance.now();
}
addEventListener('resize',size,{passive:true});size();
wideButton.addEventListener('click',()=>look('wide'));
nearButton.addEventListener('click',()=>look('near'));
pauseButton.addEventListener('click',()=>pause(!paused));
function pointer(e){
 lastTouch=performance.now();dragged=true;
 if(e.type==='pointerdown'){try{canvas.setPointerCapture(e.pointerId);}catch{}hands.set(e.pointerId,[e.clientX,e.clientY]);return;}
 if(e.type!=='pointermove'){hands.delete(e.pointerId);return;}
 if(!hands.has(e.pointerId))return;
 const a=hands.get(e.pointerId),b=[e.clientX,e.clientY];
 if(hands.size===1){
  C.azTo-=(b[0]-a[0])*.0063;C.elTo=clamp(C.elTo+(b[1]-a[1])*.0044,.055,1.16);
 }else{
  const other=Array.from(hands.entries()).find(([id])=>id!==e.pointerId)?.[1];
  if(other){const d1=Math.hypot(other[0]-a[0],other[1]-a[1]),d2=Math.hypot(other[0]-b[0],other[1]-b[1]);if(d1>5&&d2>5)C.rTo=clamp(C.rTo*d1/d2,4.4,mobile?23:19.5);}
 }
 hands.set(e.pointerId,b);
}
for(const e of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,evt=>{if(e==='pointermove'&&!hands.has(evt.pointerId))return;pointer(evt);});
canvas.addEventListener('wheel',e=>{e.preventDefault();lastTouch=performance.now();dragged=true;C.rTo=clamp(C.rTo*Math.exp(clamp(e.deltaY,-426,426)*.0012),4.4,mobile?23:19.5);},{passive:false});
addEventListener('keydown',e=>{
 if(/INPUT|BUTTON|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(e.code==='Space'){e.preventDefault();return pause(!paused);}
 if(e.key.toLowerCase()==='h'){document.body.classList.toggle('clean');return;}
 const dirs={'ArrowLeft':[-.13,0,0],'ArrowRight':[.13,0,0],'ArrowUp':[0,.072,0],'ArrowDown':[0,-.072,0],'+':[0,0,-.71],'=':[0,0,-.71],'-':[0,0,.71]};
 const d=dirs[e.key];if(d){e.preventDefault();lastTouch=performance.now();dragged=true;C.azTo+=d[0];C.elTo=clamp(C.elTo+d[1],.055,1.16);C.rTo=clamp(C.rTo+d[2],4.4,21);}
});
function render(sec,options={}){
 const q=TAU*(((sec%48)+48)%48)/48;
 updateShip(q);const power=updateStorm(((sec%48)+48)%48,q);updateDesk(q,power);
 const {az=C.az,el=C.el,r=C.r,cy=C.cy}=options;
 camera.position.set(.08+r*sin(az)*cos(el),cy+r*sin(el),r*cos(az)*cos(el));
 camera.lookAt(.08,cy,0);copyShader.uniforms.focus.value=r;winGroup.visible=camera.position.z>-7.66;
 R.setRenderTarget(surface);R.clear(true,true,true);R.render(scene,camera);
 R.setRenderTarget(null);R.clear(true,true,true);R.render(postScene,camera);
 if(options.glass!==false)R.render(glassScene,camera);
}
window.__doldrums={
 renderAt(sec,options){qaStatic=true;render(sec,options);},
 run(){qaStatic=false;},
 state(){return {current:{...C},time,angleSpeed,lastTouch,paused,dragged,w:viewport.x,h:viewport.y,ship:{x:ship.position.x,y:ship.position.y,z:ship.position.z,roll:ship.rotation.x,pitch:ship.rotation.z},power:glassUniform.power.value,draws:R.info.render.calls,drops:dropsN,rain:rainN};},
};
function frame(now){
 const elapsed=clamp((now-prev)/1000,0,1.5),dt=min(elapsed,.12);prev=now;
 if(!qaStatic){
  const goal=(!paused&&hands.size===0&&now-lastTouch>3900)?TAU/96:0;
  angleSpeed=lerp(angleSpeed,goal,1-Math.exp(-dt*2.65));
  C.azTo+=angleSpeed*dt;
  const rate=1-Math.exp(-dt*10);
  C.az=lerp(C.az,C.azTo,rate);C.el=lerp(C.el,C.elTo,rate);
  C.r=lerp(C.r,C.rTo,rate);C.cy=lerp(C.cy,C.yTo,rate);
  if(!paused)time+=elapsed;render(time);
 }
 requestAnimationFrame(frame);
}
render(time);requestAnimationFrame(frame);
