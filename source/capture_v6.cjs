const fs=require('fs'),path=require('path');
async function main(){
 const target=(await(await fetch('http://127.0.0.1:9236/json')).json()).find(x=>x.type==='page');const ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')console.error(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Runtime.enable');
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1856,height:850,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:(process.env.YANJING_TEST_URL||'http://127.0.0.1:4176')+"/preview.html?inspect&v=flat-city"});
 for(let i=0;i<200;i++){if(await ev('!!window.__day01'))break;await new Promise(r=>setTimeout(r,100));}
 for(let i=0;i<200;i++){if(await ev('window.__day01?.getArtStatus().backgroundReady && window.__day01?.getArtStatus().rockReady'))break;await new Promise(r=>setTimeout(r,100));}
 const folder=path.join(__dirname,'../art_v6/renders');fs.mkdirSync(folder,{recursive:true});
 for(let camera=0;camera<4;camera++){
  await ev('document.querySelector(\'[data-cam="'+camera+'"]\').click()');await new Promise(r=>setTimeout(r,500));
  const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(folder,'GAME_CAM0'+(camera+1)+'.png'),Buffer.from(r.data,'base64'));
 }
 console.log('V6_CAMERAS_CAPTURED',await ev('({version:window.YANJING_ART_LAYOUT.version,glError:document.querySelector("#view").getContext("webgl").getError()})'));ws.close();
}
main().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});


