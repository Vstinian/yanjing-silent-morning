// Regression of the merged Day3 player flow using a real offline file and real browser input.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const target=(await(await fetch('http://127.0.0.1:9236/json')).json()).find(x=>x.type==='page');const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let serial=0;const pending=new Map(),errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const wait=async expression=>{for(let i=0;i<600;i++){if(await ev(expression))return;await delay(100);}throw Error('Timeout '+expression);};
const key=async(k,down=true)=>send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:k,code:k==='Tab'?'Tab':k==='Escape'?'Escape':'Key'+k.toUpperCase(),windowsVirtualKeyCode:k==='Tab'?9:k==='Escape'?27:k.toUpperCase().charCodeAt(0)});
const tap=async k=>{await key(k);await key(k,false);await delay(80);};
const click=async text=>{const p=await ev(`(()=>{const b=[...document.querySelectorAll('#day3 button')].find(b=>b.textContent===${JSON.stringify(text)});if(!b)throw Error('Missing button');const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);for(const type of['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',buttons:type==='mousePressed'?1:0,clickCount:1});await delay(100);};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'../playable/Day3/神笔绘燕京.html')).href});
await wait('!!window.__day01 && window.__day01.getArtStatus().backgroundReady');assert.equal(await ev('window.YANJING_ART_LAYOUT.version'),'v6-flat-mountain-city');assert(await ev('window.YANJING_BACKDROPS.frames.every(f=>f.src.startsWith("data:image/png"))'));
await click('开始');await tap('h');assert.match(await ev('document.querySelector("#message").textContent'),/墨点/);await tap('Tab');assert.equal(await ev('document.querySelectorAll("#day3 article span").length'),3);
const before=await ev('window.__day01.getState().player');await key('w');await delay(350);await key('w',false);assert.deepEqual(await ev('window.__day01.getState().player'),before);
await tap('Tab');await tap('Escape');await click('重新开始');await click('取消');await click('继续');
await send('Emulation.setDeviceMetricsOverride',{width:1856,height:850,deviceScaleFactor:1,mobile:false});
await ev('document.querySelector(\'[data-cam="1"]\').click()');await delay(300);await tap('p');
async function stroke(points){let p=points[0];await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p[0],y:p[1],button:'left',buttons:1,clickCount:1});for(p of points.slice(1))await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p[0],y:p[1],button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p[0],y:p[1],button:'left',buttons:0,clickCount:1});}
for(const world of[[-6,2.8,22],[6,2.1,23]]){const c=await ev('window.__day01.screen('+JSON.stringify(world)+')');await stroke(Array.from({length:41},(_,i)=>[c[0]+42*Math.cos(i*Math.PI/20),c[1]+42*Math.sin(i*Math.PI/20)]));}
await wait('window.__day01.getState().wind && window.__day01.getState().bell && window.__day01.getState().stopSeen');await delay(2500);await tap('Tab');await wait('[...document.querySelectorAll("#day3 img")].filter(i=>i.naturalWidth>0).length===3');
await tap('Tab');await tap('Escape');await click('重新开始');await click('重新开始');await click('开始');await tap('Tab');assert.equal(await ev('document.querySelectorAll("#day3 article span").length'),3);await tap('Tab');
assert(await ev('window.__day01.getArtStatus().shadowReady'));assert.equal(await ev('document.querySelector("#view").getContext("webgl").getError()'),0);assert.deepEqual(errors,[]);
const screenshot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(__dirname,'../validation/merged-offline.png'),Buffer.from(screenshot.data,'base64'));
const report={date:'2026-11-27',passed:12,checks:['Offline single-file build loads V6 palette and all three embedded backgrounds','Title starts with actual mouse input','H opens first contextual hint','Tab opens unseen journal cards','Journal pauses player movement','Restart confirmation can be cancelled','Two viewport sizes work','Real circle input wakes wind and bell','All three observed cards load offline','Confirmed restart clears observations','Actual cast-shadow pass ready','No JavaScript or WebGL errors']};fs.writeFileSync(path.join(__dirname,'../docs/merged_offline_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));ws.close();
})().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});

