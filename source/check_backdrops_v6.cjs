// Checks real texture loading, camera selection, height-preserving crop and GPU output.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
async function main(){
 const target=(await(await fetch('http://127.0.0.1:9236/json')).json()).find(x=>x.type==='page');const ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const delay=ms=>new Promise(r=>setTimeout(r,ms));const checks=[];
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1856,height:850,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:(process.env.YANJING_TEST_URL||'http://127.0.0.1:4176')+"/preview.html?inspect&validate=flat-city"});
 for(let i=0;i<300;i++){if(await ev('window.__day01?.getArtStatus().backgroundReady && window.__day01?.getArtStatus().rockReady'))break;await delay(100);}
 const ready=await ev('window.__day01.getArtStatus()');assert(ready.backgroundReady&&ready.rockReady);assert.equal(ready.backgroundCount,3);assert.deepEqual(ready.backgroundErrors,[]);checks.push('Three V6 blue-grey plates and flat mountain surfaces are ready');
 for(let camera=0;camera<3;camera++){
  await ev('document.querySelector(\'[data-cam="'+camera+'"]\').click()');await delay(300);
  assert.equal(await ev('window.__day01.getArtStatus().backgroundCamera'),camera);checks.push('Camera '+(camera+1)+' uses its registered authored plate');
 }
 await ev('document.querySelector(\'[data-cam="0"]\').click()');await delay(300);
 for(const [width,height]of[[1856,850],[1440,1000]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await delay(350);
  const sample=await ev(`(async()=>{const canvas=document.querySelector('#view'),gl=canvas.getContext('webgl'),image=new Image();image.src=window.YANJING_BACKDROPS.frames[0].src;await image.decode();const test=document.createElement('canvas');test.width=canvas.width;test.height=canvas.height;const c=test.getContext('2d'),h=canvas.height,w=h*image.naturalWidth/image.naturalHeight;c.drawImage(image,(canvas.width-w)/2,0,w,h);const x=18,y=Math.floor(h*.6),source=[...c.getImageData(x,y,1,1).data].slice(0,3).map(v=>v/255),luma=source[0]*.299+source[1]*.587+source[2]*.114,expected=source.map((v,k)=>((v*.94+luma*.06)*.975+[.65,.765,.812][k]*.025)*255);const pixel=new Uint8Array(4);gl.readPixels(x,canvas.height-1-y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);return{actual:[...pixel].slice(0,3),expected,glError:gl.getError()};})()`);
  assert.equal(sample.glError,0);assert(sample.actual.every((v,k)=>Math.abs(v-sample.expected[k])<18),JSON.stringify({width,height,sample}));checks.push('GPU background pixels match height-locked authored image at '+width+'x'+height);
 }
 const result={date:'2026-11-27',passed:checks.length,checks};fs.writeFileSync(path.join(__dirname,'../art_v6/docs/backdrop_validation.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));ws.close();
}
main().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});


