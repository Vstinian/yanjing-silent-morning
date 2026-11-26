// Isolated headless-browser acceptance of our localhost game, including actual WebGL shaders/input.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'validation/v6-browser');fs.mkdirSync(out,{recursive:true});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function main(){
 const pages=await(await fetch('http://127.0.0.1:9236/json')).json();
 const target=pages.find(t=>t.type==='page');assert(target,'Isolated test page');
 const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 let id=0;const pending=new Map(),errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){let p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{let n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text+': '+r.exceptionDetails.exception?.description);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<900;i++){if(await evaluate(expression))return;await delay(100);}throw Error('Timed out: '+expression);};
 const shot=async name=>{await delay(250);const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:(process.env.YANJING_TEST_URL||'http://127.0.0.1:4176')+"/preview.html?inspect"});await wait('!!window.__day01');await wait('window.__day01.getArtStatus().backgroundReady && window.__day01.getArtStatus().rockReady');assert.deepEqual(await evaluate('window.__day01.getArtStatus().backgroundErrors'),[]);await delay(500);
 assert(await evaluate('window.__day01.getArtStatus().shadowReady'),'Real shadow map rendered');assert.equal(await evaluate('window.__day01.getArtStatus().version'),'v6-flat-mountain-city');await shot('BROWSER_CAM01_ENTRY');
 async function stroke(points){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:points[0][0],y:points[0][1]});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:points[0][0],y:points[0][1],button:'left',buttons:1,clickCount:1});for(const p of points.slice(1))await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p[0],y:p[1],button:'left',buttons:1});let p=points.at(-1);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p[0],y:p[1],button:'left',buttons:0,clickCount:1});await delay(100);}
 const screen=async p=>evaluate(`window.__day01.screen(${JSON.stringify(p)})`);
 const line=async(a,b)=>{a=await screen(a);b=await screen(b);await stroke(Array.from({length:16},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/15)));};
 const circle=async p=>{let c=await screen(p);await stroke(Array.from({length:41},(_,i)=>[c[0]+42*Math.cos(i*Math.PI/20),c[1]+42*Math.sin(i*Math.PI/20)]));};
 await evaluate('document.querySelector("#brush").click()');await line([0,.15,3.85],[0,.15,7.15]);assert(await evaluate('window.__day01.getState().bridge01'),'Bridge actual drag');
 await evaluate('document.querySelector(\'[data-cam="1"]\').click()');await delay(200);assert.equal(await evaluate('window.__day01.getArtStatus().backgroundCamera'),1);await shot('BROWSER_CAM02_COURT');
 await circle([-6,2.8,22]);await circle([6,2.1,23]);assert(await evaluate('window.__day01.getState().wind && window.__day01.getState().bell'),'Wind and bell circles');
 await shot('BROWSER_CAM02_OPEN');
 await evaluate('document.querySelector(\'[data-cam="2"]\').click()');await delay(200);assert.equal(await evaluate('window.__day01.getArtStatus().backgroundCamera'),2);await shot('BROWSER_CAM03_BELL');
 await line([0,.15,41.6],[0,.15,44.4]);await circle([0,1.2,36.5]);await wait('window.__day01.getState().completed');await shot('BROWSER_COMPLETE');
 await evaluate('document.querySelector(\'[data-cam="3"]\').click()');await shot('BROWSER_OVERVIEW');
 assert.equal(await evaluate('document.querySelector("#view").getContext("webgl").getError()'),0,'No WebGL error');
 await send('Page.navigate',{url:(process.env.YANJING_TEST_URL||'http://127.0.0.1:4176')+"/art_v4/viewer.html"});await wait('document.querySelector("#meta")?.textContent.includes("ENV_GATE_5M")');await delay(500);await shot('BROWSER_MODEL_GATE');
 assert.equal(await evaluate('document.querySelector("#view").getContext("webgl").getError()'),0,'Model viewer GL error');
 assert.deepEqual(errors,[],'No browser exceptions');
 const report={date:'2026-11-27',passed:10,checks:['Three V6 blue-grey city plates and flat mountain load','Actual packed-depth shadow pass renders', 'Correct registered plate follows stage camera changes','Actual WebGL game shader compiles and renders','Bridge succeeds with real mouse-drag input','Wind and bell succeed with real circle input','Ring route completes in actual browser simulation','All four fixed cameras render','Model viewer decodes and renders detailed GLB','No browser exceptions or WebGL errors'],screenshots:fs.readdirSync(out).filter(x=>x.endsWith('.png'))};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));ws.close();
}
main().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});


