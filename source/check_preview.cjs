// Runs the real preview input/state code in a lightweight, non-rendering DOM.
// Browser screenshots separately verify visual output.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const data=JSON.parse(fs.readFileSync(__dirname+'/layout.json','utf8'));
const listeners={},canvasEvents={},elements={},buttons=[0,1,2,3].map(i=>({dataset:{cam:''+i},classList:{toggle(){}}}));let nextFrame,time=0;
const ctx=new Proxy({measureText:s=>({width:s.length*12})}, {get:(o,k)=>o[k]||(()=>{})});
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({})},{get:(o,k)=>o[k]||(()=>{})});
const canvas={width:1440,height:900,getContext:()=>gl,addEventListener:(k,fn)=>canvasEvents[k]=fn},ink={width:1440,height:900,getContext:()=>ctx};
const document={querySelector:s=>s==='#view'?canvas:s==='#ink'?ink:elements[s]||(elements[s]={style:{},textContent:'',classList:{toggle(){}}}),querySelectorAll:()=>buttons};
const sandbox={console,document,innerWidth:1440,innerHeight:900,devicePixelRatio:1,requestAnimationFrame:fn=>nextFrame=fn,Float32Array,Math};sandbox.window=sandbox;sandbox.YANJING=data;sandbox.addEventListener=(k,fn)=>listeners[k]=fn;
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(__dirname+'/preview.js','utf8'),sandbox);const game=sandbox.__day01;
function step(n=1){for(let i=0;i<n;i++){time+=16;nextFrame(time);}}
function key(k,down=true){listeners[down?'keydown':'keyup']({key:k,preventDefault(){}});}
function select(i){buttons[i].onclick();step();}
function stroke(points){canvasEvents.mousedown({button:2});canvasEvents.mousedown({button:0,offsetX:points[0][0],offsetY:points[0][1]});for(const p of points.slice(1))canvasEvents.mousemove({buttons:1,offsetX:p[0],offsetY:p[1]});listeners.mouseup({button:0});listeners.mouseup({button:2});step();}
function line(p,q){const a=game.screen(p),b=game.screen(q);stroke(Array.from({length:20},(_,i)=>[a[0]+(b[0]-a[0])*i/19,a[1]+(b[1]-a[1])*i/19]));}
function circle(p){let c=game.screen(p);stroke(Array.from({length:49},(_,i)=>[c[0]+45*Math.cos(i/48*Math.PI*2),c[1]+45*Math.sin(i/48*Math.PI*2)]));}
const checks=[];
for(let i=0;i<3;i++)for(const[k,axis,expected]of[['d',0,1],['a',0,-1],['w',1,-1],['s',1,1]]){select(i);let before=game.screen(game.getState().player);key(k);step(12);key(k,false);let after=game.screen(game.getState().player);assert((after[axis]-before[axis])*expected>0,`Camera ${i+1}: ${k} screen direction wrong`);checks.push(`CAM${i+1} ${k.toUpperCase()} screen direction OK`);}
select(0);line([0,.15,3.85],[0,.15,7.15]);assert(game.getState().bridge01);checks.push('P01 legal drawn bridge OK');
select(1);assert(elements['#message'].textContent.includes('唤醒风轮和小铜钟'));checks.push('P02 explains the two-object goal on entry OK');circle([-6,2.8,22]);circle([6,2.1,23]);assert(game.getState().wind&&game.getState().bell);checks.push('P02 circle wakes both objects OK');step(320);assert(game.getState().stopSeen);checks.push('P02 small beast demonstrates stopping OK');
select(2);line([-8,.15,41.6],[-8,.15,44.4]);circle([0,1.2,36.5]);step(900);assert.equal(game.getState().lionState,'sleep');assert(!game.getState().completed);checks.push('P03 wind route returns without completing OK');
line([8,.15,41.6],[8,.15,44.4]);circle([0,1.2,36.5]);step(30);key('r');key('r',false);assert.equal(game.getState().route,'');assert.equal(game.getState().lionState,'sleep');checks.push('P03 reset cancels moving lion OK');
line([0,.15,41.6],[0,.15,44.4]);circle([0,1.2,36.5]);step(600);assert(game.getState().completed);checks.push('P03 ring route opens final gate OK');
const result={date:'2026-11-24',method:'Node VM real-input-handler checks; not a replacement for browser screenshot review',passed:checks.length,checks};fs.writeFileSync(__dirname+'/../docs/verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
