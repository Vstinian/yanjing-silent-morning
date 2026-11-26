const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({
    channel: 'chrome', headless:true, args:['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(__dirname,'../playable/Day3/神笔绘燕京.html')).href);
    await page.getByRole('button',{name:'开始',exact:true}).click();
    await page.waitForFunction(()=>window.__day01.getArtStatus().backgroundReady && window.__day01.getArtStatus().rockReady);
    await page.keyboard.press('h');
    assert.match(await page.locator('#message').innerText(),/墨点/);
    await page.keyboard.press('Tab');
    assert.equal(await page.getByText('尚未观察',{exact:true}).count(),3);
    const position = await page.evaluate(()=>window.__day01.getState().player);
    await page.keyboard.down('w');
    await page.waitForTimeout(240);
    await page.keyboard.up('w');
    assert.deepEqual(await page.evaluate(()=>window.__day01.getState().player),position);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await page.locator('#day3').getByRole('button',{name:'重新开始'}).click();
    await page.getByRole('button',{name:'取消'}).click();
    await page.getByRole('button',{name:'继续'}).click();
    await page.setViewportSize({width:1920,height:1080});
    await page.keyboard.press('Tab');
    assert(await page.getByRole('heading',{name:'符号手札'}).isVisible());
    await page.keyboard.press('Tab');
    // Jump into the courtyard via the art inspection control, then draw using real pointer events.
    await page.evaluate(()=>document.querySelector('[data-cam="1"]').click());
    await page.keyboard.press('p');
    for (const world of [[-6,2.8,22],[6,2.1,23]]) {
      const c = await page.evaluate(w=>window.__day01.screen(w),world);
      await page.mouse.move(c[0]+42,c[1]);
      await page.mouse.down();
      for(let i=1;i<=32;i++) await page.mouse.move(c[0]+42*Math.cos(i*Math.PI/16),c[1]+42*Math.sin(i*Math.PI/16));
      await page.mouse.up();
    }
    await page.waitForFunction(()=>window.__day01.getState().stopSeen && window.__day01.getState().bell && window.__day01.getState().wind,null,{timeout:60000});
    await page.keyboard.press('Tab');
    await page.waitForFunction(()=>[...document.querySelectorAll('#day3 img')].filter(i=>i.naturalWidth>0).length===3);
    await page.keyboard.press('Tab');
    await page.keyboard.press('r');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#day3 img').count(),3);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await page.locator('#day3').getByRole('button',{name:'重新开始'}).click();
    await page.locator('#day3').getByRole('button',{name:'重新开始'}).click();
    await page.getByRole('button',{name:'开始',exact:true}).click();
    await page.keyboard.press('Tab');
    assert.equal(await page.getByText('尚未观察',{exact:true}).count(),3);
    assert.deepEqual(errors,[]);
    console.log('Offline build: title, textures, first hint, journal pause/resume, restart cancellation, two viewport sizes; no page exceptions.');
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});

