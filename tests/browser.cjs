const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try {
 for(const viewport of [{width:1280,height:800},{width:834,height:1112},{width:390,height:844}]){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8000');
 assert.equal(await page.locator('article').count(),20);
 assert.equal(await page.locator('.quiz').count(),20);
 assert.equal(await page.locator('canvas').count(),10);
 assert.equal(await page.locator('#total').textContent(),'20');
 const quiz=page.locator('.quiz').first();
 await quiz.locator('button').nth(0).click();
 assert.match(await quiz.locator('p').textContent(),/Non proprio/);
 await quiz.locator('button').nth(1).click();
 assert.equal(await page.locator('#score').textContent(),'1');
 assert.match(await quiz.locator('p').textContent(),/Esatto/);
 await page.reload();
 assert.equal(await page.locator('#score').textContent(),'1');
 for(const lab of await page.locator('.lab').all()){
 const slider=lab.locator('input');const output=lab.locator('output');
 const before=await output.textContent();
 await slider.evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.notEqual(await output.textContent(),before);
 }
 await page.locator('a[href="#gas"]').first().click();
 assert.equal(new URL(page.url()).hash,'#gas');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'overflow orizzontale');
 await page.locator('#reset-progress').click();await page.waitForLoadState('domcontentloaded');
 assert.equal(await page.locator('#score').textContent(),'0');
 assert.deepEqual(errors,[]);
 console.log(engine.name(),viewport.width,'OK');
 await page.close();
 }
 }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
