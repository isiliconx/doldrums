'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict'), {createHash}=require('node:crypto');
const path=require('node:path'),fs=require('node:fs');
const output=path.resolve('verification');fs.mkdirSync(output,{recursive:true});
const captures=[],errs=[],capturesDir=process.env.CAPTURES||output;
const url='file://'+path.resolve('The-Doldrums.html');
const hash=x=>createHash('sha256').update(x).digest('hex');
async function setup(b,options,query,scaled=false){
 const p=await b.newPage(options);
 p.on('console',x=>{if(x.type()==='error')errs.push(x.text())});
 p.on('pageerror',x=>errs.push(x.message));
 p.on('request',r=>{if(!r.url().startsWith('file:'))errs.push('unexpected external request:'+r.url())});
 await p.goto(url+query,{waitUntil:'load',timeout:40000});
 await p.waitForFunction(()=>!!window.__doldrums,{timeout:20000});
 return p;
}
(async()=>{
 const args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args});
 try{
 const d=await setup(browser,{viewport:{width:1280,height:800},deviceScaleFactor:1},'?qa&clean');
 for(const [name,t,opts] of [
  ['The-Doldrums-Strike.png',4.80,{az:-.32,el:.339,r:11.11,cy:1.22}],
  ['The-Doldrums-Quiet.png',12.5,{az:-.32,el:.339,r:11.11,cy:1.22}],
  ['The-Doldrums-Bottle.png',12.5,{az:-.56,el:.25,r:7.62,cy:1.45}],
  ['The-Doldrums-Reverse.png',29.4,{az:2.85}],
  ['The-Doldrums-Cork.png',37.75,{az:1.07,el:.408}],
 ]){
  await d.evaluate(([t,o])=>window.__doldrums.renderAt(t,o),[t,opts]);
  await d.screenshot({path:path.join(capturesDir,name),timeout:55000});captures.push(name);
 }
 const pixels=await setup(browser,{viewport:{width:700,height:440},deviceScaleFactor:1},'?qa&clean&low');
 const loop=await pixels.evaluate(()=>{
   const f=(t,o={})=>{window.__doldrums.renderAt(t,o);return document.getElementById('stage').toDataURL();}
   return [f(0),f(48),f(4.8),f(52.8),f(0,{glass:false}),f(0,{az:Math.PI}),f(0,{az:Math.PI+.44})];
 });
 const hashes=loop.map(hash);
 assert.equal(hashes[0],hashes[1],'quiet loop wraps pixel-identically');
 assert.equal(hashes[2],hashes[3],'lightning loop wraps pixel-identically');
 assert.notEqual(hashes[0],hashes[4],'glass modifies rendered pixels');
 assert.notEqual(hashes[0],hashes[5],'opposite side differs');
 assert.notEqual(hashes[5],hashes[6],'reverse angles stay navigable');
 const states=await pixels.evaluate(()=>{
  const a=[];for(let t=0;t<48;t+=3){
   __doldrums.renderAt(t,{az:t/48*Math.PI*2});
   const s=__doldrums.state();
   a.push({t,ship:s.ship,power:s.power});
  }return a;
 });
 assert.equal(states.length,16);assert(states.every(n=>Object.values(n.ship).every(Number.isFinite)));
 assert(new Set(states.map(n=>n.ship.roll.toFixed(2))).size>10);
 await pixels.mouse.move(600,190);await pixels.mouse.down();await pixels.mouse.move(40,230,{steps:5});await pixels.mouse.up();
 await pixels.mouse.move(600,205);await pixels.mouse.down();await pixels.mouse.move(35,209,{steps:5});await pixels.mouse.up();
 let q=await pixels.evaluate(()=>__doldrums.state());
 assert(q.current.azTo-q.current.az>Math.PI*2,'mouse input covers 360°');
 const beforeRadius=q.current.rTo;
 await pixels.mouse.wheel(0,-160);await pixels.waitForTimeout(60);
 q=await pixels.evaluate(()=>__doldrums.state());
 assert(q.current.rTo<beforeRadius,'scroll zooms');
 await pixels.evaluate(()=>__doldrums.run());await pixels.waitForTimeout(5400);
 q=await pixels.evaluate(()=>__doldrums.state());
 assert(q.angleSpeed>0.006,'idle orbit restarts');
 await pixels.evaluate(()=>__doldrums.renderAt(12.5));await pixels.keyboard.press('Space');q=await pixels.evaluate(()=>__doldrums.state());assert.equal(q.paused,true);
 const m=await setup(browser,{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true},'?qa&low');
 const cdp=await m.context().newCDPSession(m);
 let state=await m.evaluate(()=>__doldrums.state());
 const send=async(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 await send('touchStart',[{x:185,y:420,id:1}]);
 await send('touchMove',[{x:258,y:451,id:1}]);
 await send('touchEnd',[]);
 let after=await m.evaluate(()=>__doldrums.state());
 assert(after.current.azTo<state.current.azTo-.30,'touch drag rotates');
 await send('touchStart',[{x:151,y:420,id:1},{x:231,y:420,id:2}]);
 await send('touchMove',[{x:105,y:420,id:1},{x:275,y:420,id:2}]);
 await send('touchEnd',[]);
 let pinch=await m.evaluate(()=>__doldrums.state());
 assert(pinch.current.rTo<after.current.rTo-3,'touch pinch zooms');
 await m.evaluate(()=>__doldrums.renderAt(4.8));await m.screenshot({path:path.join(capturesDir,'The-Doldrums-Mobile.png')});
 captures.push('The-Doldrums-Mobile.png');
 let r=await setup(browser,{viewport:{width:760,height:470},deviceScaleFactor:1,reducedMotion:'reduce'},'?low');
 const reduced=await r.evaluate(()=>__doldrums.state());assert.equal(reduced.paused,true);
 await r.close();
 assert.equal(errs.length,0,errs.join('\n'));
 const report={captures,renderChecks:{quietBoundary:hashes[0],strikeBoundary:hashes[2],glassDifference:true,reverseAngleDifference:true,phasesAcrossTheCycle:states.length},controls:{mouse360:true,wheelZoom:true,idleOrbit:true,spacePause:true,mobileTouchDrag:true,mobilePinchZoom:true,reducedMotion:true},renderBackend:'Chromium WebGL 2 via ANGLE SwiftShader',viewports:['1280x800 desktop','700x440 desktop','390x844 mobile emulation'],browserErrors:errs,externalRequests:0};
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
