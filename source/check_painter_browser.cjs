// Actual WebGL character and real keyboard regression through isolated Edge DevTools.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const base=process.env.YANJING_TEST_URL||'http://127.0.0.1:4177',out=path.resolve(__dirname,'../characters/painter/renders');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const targets=await(await fetch('http://127.0.0.1:9236/json')).json(),page=targets.find(t=>t.type==='page');
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map(),errors=[],checks=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<300;i++){if(await ev(expression))return;await delay(100);}throw Error('Timeout '+expression);};
 const navigate=async url=>{await send('Page.navigate',{url:base+url});};
 const shot=async name=>{await delay(120);const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 const key=async(k,down)=>send('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',key:k,code:k==='Tab'?'Tab':'Key'+k.toUpperCase(),windowsVirtualKeyCode:k==='Tab'?9:k.toUpperCase().charCodeAt(0)});
 const tap=async k=>{await key(k,true);await key(k,false);};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
 await navigate('/characters/painter/index.html');await wait('window.__painter?.ready');
 assert.equal((await ev('window.__painter.groups')).filter(g=>g.startsWith('Painter_')).length,16);checks.push('Real GLB has all sixteen hierarchical joints');
 await shot('MODEL_THREE_QUARTER');
 for(const [yaw,name]of[['0','FRONT'],['1.5707963','SIDE'],['3.1415926','BACK']]){await ev(`document.querySelector('[data-yaw="${yaw}"]').click()`);await shot('MODEL_'+name);}
 checks.push('Front, side and back render from the same 3D model');
 await ev('document.querySelector("#motion").value="walk";document.querySelector("#motion").dispatchEvent(new Event("change"))');await delay(350);
 assert((await ev('window.__painter.pose.walk'))>.9);const phase=await ev('window.__painter.pose.phase');await delay(150);assert((await ev('window.__painter.pose.phase'))>phase);checks.push('Walking advances real limb pivots');
 await ev('document.querySelector("#motion").value="draw";document.querySelector("#motion").dispatchEvent(new Event("change"))');await delay(500);assert((await ev('window.__painter.pose.groups.Painter_Arm_R.x'))>.5);await shot('MODEL_DRAW');checks.push('Drawing lifts brush arm without cloth simulation');
 await navigate('/preview.html?inspect');await wait('window.__day01?.getCharacterStatus().id==="CHR_PAINTER" && window.__day01.getArtStatus().backgroundReady');checks.push('Actual game replaces cylinder/sphere placeholder with painter');
 const before=await ev('window.__day01.getState().player');await key('d',true);await delay(400);
 const after=await ev('window.__day01.getState().player');assert(Math.hypot(after[0]-before[0],after[2]-before[2])>.1);assert((await ev('window.__day01.getCharacterStatus().pose.walk'))>.5);await key('d',false);checks.push('Real D input moves character and drives walk pose');
 await delay(650);assert((await ev('window.__day01.getCharacterStatus().pose.walk'))<.03);checks.push('Stopping returns limbs smoothly to idle');
 await tap('p');await delay(500);assert((await ev('window.__day01.getCharacterStatus().pose.drawing'))>.95);await shot('GAME_DRAW');checks.push('Actual P input switches to raised brush pose');await tap('p');
 for(let i=0;i<3;i++){await ev(`document.querySelector('[data-cam="${i}"]').click()`);await delay(220);assert.equal(await ev('window.__day01.getCharacterStatus().id'),'CHR_PAINTER');await shot('GAME_CAM0'+(i+1));}checks.push('Painter remains loaded in all three puzzle cameras');
 await navigate('/preview.html');await wait('window.__day01?.getCharacterStatus().id==="CHR_PAINTER"');await ev('[...document.querySelectorAll("#day3 button")].find(b=>b.textContent==="开始").click()');await tap('Tab');await delay(100);
 const paused=await ev('window.__day01.getState().player');await key('w',true);await delay(250);await key('w',false);assert.deepEqual(await ev('window.__day01.getState().player'),paused);await tap('Tab');checks.push('Day3 journal still pauses movement');
 assert.equal(await ev('document.querySelector("#view").getContext("webgl").getError()'),0);assert.deepEqual(errors,[]);checks.push('No JavaScript exceptions or WebGL errors');
 const report={date:new Date().toISOString(),passed:checks.length,checks};fs.writeFileSync(path.resolve(__dirname,'../characters/painter/docs/browser_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));ws.close();
})().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});
