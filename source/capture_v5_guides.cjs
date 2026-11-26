// Registered background-only guides from the game's actual orthographic cameras.
const fs=require('fs'),path=require('path');
async function main(){
 const target=(await(await fetch('http://127.0.0.1:9236/json')).json()).find(x=>x.type==='page');const ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let serial=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1856,height:850,deviceScaleFactor:1,mobile:false});
 const nav=await send('Page.navigate',{url:'http://127.0.0.1:4176/preview.html?inspect&guide=v5'});if(nav.errorText)throw Error(nav.errorText);
 let ready=false;for(let i=0;i<300;i++){if(await ev('!!window.__day01')){ready=true;break;}await new Promise(r=>setTimeout(r,100));}if(!ready)throw Error('Game did not initialize');
 await ev(`document.querySelectorAll('header,#hint,#status,#ink').forEach(e=>e.style.display='none');
 const baseRender=window.YanjingArtRenderer.prototype.render;
 window.YanjingArtRenderer.prototype.render=function(vp,state){const saved=this.placements;this.placements=saved.filter(p=>p.id==='ENV_DISTANT_CITY');baseRender.call(this,vp,state);this.placements=saved;};
 document.querySelector('#view').getContext('webgl').drawArrays=()=>{};`);
 const directory=path.join(__dirname,'../art_v5/guides');const landmarks=[];
 for(let camera=0;camera<3;camera++){
  await ev('document.querySelector(\'[data-cam="'+camera+'"]\').click()');await new Promise(r=>setTimeout(r,300));
  const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(directory,'cam0'+(camera+1)+'_geometry.png'),Buffer.from(r.data,'base64'));
  landmarks.push(await ev(`({camera:${camera},landmarks:[['IVORY_GATE_A',[-20,6.8,21]],['IVORY_GATE_B',[-20,6.1,48]],['ARCH_BRIDGE',[-20,6.4,34.5]],['TERRACE_EAST',[-12,-1,74]]].map(([id,p])=>({id,world:p,screen:window.__day01.screen(p)}))})`));
 }
 fs.writeFileSync(path.join(directory,'shared_landmarks.json'),JSON.stringify({referenceSize:[1856,850],cameras:await ev('window.YANJING_ART_LAYOUT.cameras'),views:landmarks},null,2));
 console.log('V5_REGISTERED_GUIDES_READY');ws.close();
}
main().catch(e=>{console.error(e);process.exitCode=1;setTimeout(()=>process.exit(1),50);});
