const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

async function main() {
  const [file, channel='chrome', width='1280', height='720', capture] = process.argv.slice(2);
  const browser = await chromium.launch({channel, args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:+width,height:+height},offline:true});
    const errors = [], network = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url())) network.push(r.url());});
    await page.goto(pathToFileURL(path.resolve(file)).href);
    let cdp, images=0;
    if(capture){
      fs.mkdirSync(capture,{recursive:true});
      cdp=await page.context().newCDPSession(page);
      cdp.on('Page.screencastFrame', frame=>{
        fs.writeFileSync(path.join(capture,String(images++).padStart(5,'0')+'.jpg'),Buffer.from(frame.data,'base64'));
        cdp.send('Page.screencastFrameAck',{sessionId:frame.sessionId}).catch(()=>{});
      });
      await cdp.send('Page.startScreencast',{format:'jpeg',quality:80,maxWidth:1280,maxHeight:720,everyNthFrame:2});
    }
    const wait = fn=>page.waitForFunction(fn,null,{timeout:120000});
    const key = k=>page.keyboard.press(k);
    const check = async fn=>assert(await page.evaluate(fn));
    const draw = async (world,end)=>{
      const center = await page.evaluate(w=>window.__day01.screen(w),world);
      const points = end ? [center,await page.evaluate(w=>window.__day01.screen(w),end)] :
        Array.from({length:33},(_,i)=>[center[0]+32*Math.cos(i*Math.PI/16),center[1]+32*Math.sin(i*Math.PI/16)]);
      await page.mouse.move(...points[0]);await page.mouse.down();
      for(const point of points.slice(1))await page.mouse.move(...point);
      await page.mouse.up();
    };
    // Steer toward waypoints with ordinary WASD events using the current camera basis.
    async function walk(x,z) {
      await page.evaluate(async ([x,z])=>{
        const held=new Set();
        function press(keys){
          for(const k of [...held])if(!keys.includes(k)){window.dispatchEvent(new KeyboardEvent('keyup',{key:k}));held.delete(k);}
          for(const k of keys)if(!held.has(k)){window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));held.add(k);}
        }
        const start=performance.now();
        try {
          while(true){
            const game=window.__day01;
            const s=game.getState(), dx=x-s.player[0], dz=z-s.player[2];
            if(Math.hypot(dx,dz)<.33 || document.body.classList.contains('dawn'))break;
            if(performance.now()-start>100000)throw Error('Walk blocked at '+s.player+' toward '+[x,z]);
            const c=game.layout.cameras[s.camIndex], fx=c.target[0]-c.position[0],fz=c.target[2]-c.position[2];
            const f=dx*fx+dz*fz,r=dx*fz-dz*fx,keys=[];
            if(Math.abs(f)>.414*Math.abs(r))keys.push(f>0?'w':'s');
            if(Math.abs(r)>.414*Math.abs(f))keys.push(r>0?'d':'a');
            press(keys);
            await new Promise(requestAnimationFrame);
          }
        } finally {press([]);}
      },[x,z]);
    }
    await page.getByRole('button',{name:'开始',exact:true}).click();
    await wait(()=>window.__day01.getArtStatus().backgroundReady && window.__day01.getArtStatus().rockReady);
    await key('p');await draw([0,.15,3.85],[0,.15,7.15]);await check(()=>window.__day01.getState().bridge01);await key('p');
    await walk(0,16);console.log(channel,'courtyard');
    await key('p');await draw([6,2.1,23]);await draw([-6,2.8,22]);await key('p');
    await wait(()=>{const s=window.__day01.getState();return s.wind&&s.bell&&s.stopSeen;});
    await key('Tab'); await page.waitForFunction(()=>document.querySelectorAll('#day3 img').length===3);
    await key('Tab');await walk(0,34); console.log(channel,'bell court');
    if(capture)await page.screenshot({path:path.join(capture,'钟庭.png')});
    await key('p');await draw([0,.15,41.6],[0,.15,44.4]);await draw([0,1.2,36.5]);await key('p');
    await wait(()=>window.__day01.getState().completed);
    await key('r');await check(()=>window.__day01.getState().route==='ring');
    await walk(1.3,36.5);await walk(0,39);await walk(0,50.5);
    await page.getByText('游玩完成',{exact:true}).waitFor();
    await page.waitForTimeout(1500);
    if(cdp)await cdp.send('Page.stopScreencast');
    await page.getByRole('button',{name:'返回标题'}).click();
    await page.getByRole('button',{name:'开始',exact:true}).click();
    await check(()=>{const s=window.__day01.getState();return !s.completed&&!s.bridge01&&!s.route&&s.camIndex===0;});
    await key('Tab');assert.equal(await page.getByText('尚未观察',{exact:true}).count(),3);
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    console.log(channel,browser.version(),width+'x'+height,'offline normal route, ending, title and new game passed. Captured frames:',images);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
