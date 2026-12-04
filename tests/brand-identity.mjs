import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE||'playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8179';
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
const font=async(page,selector,family,weight)=>{
 const value=await page.locator(selector).first().evaluate(e=>({family:getComputedStyle(e).fontFamily,weight:getComputedStyle(e).fontWeight}));
 assert.ok(value.family.includes(family),selector+': '+value.family);assert.equal(value.weight,String(weight),selector);
};
try{
 for(const width of [320,390,820,1440]){
  const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>sessionStorage.setItem('videira-age-session-v1','1'));
  await p.goto(base,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  await p.locator('[data-banner-slider]').dispatchEvent('videira:pause-banner');
  await font(p,'body','Poppins',300);
  await font(p,'.vm-section-heading h2','Boston Angel',400);
  await font(p,'.vm-section-heading>p','Poppins',400);
  await font(p,'.vm-product-card h3','Poppins',400);
  await font(p,'.vm-footer-signature','Boston Angel',400);
  await font(p,'.vm-footer-description','Poppins',300);
  await font(p,'.vm-case-banner h2>span','Boston Angel',400);
  await font(p,'.sf-wine-price>strong','Poppins',400);
  assert.ok(await p.evaluate(()=>[...document.fonts].some(f=>f.family==='Boston Angel'&&f.status==='loaded')),'real Boston Angel file must load');
  assert.equal(await p.locator('link[rel="icon"]').count(),4);
  assert.equal(await p.locator('link[rel="apple-touch-icon"]').getAttribute('sizes'),'180x180');
  const icon=await p.evaluate(async()=>{const image=new Image();image.src=document.querySelector('link[rel="icon"][sizes="32x32"]').href;await image.decode();return [image.naturalWidth,image.naturalHeight];});
  assert.deepEqual(icon,[32,32]);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  for(let i=0;i<3;i++){
   await p.locator('[data-banner-dot="'+i+'"]').click();const slide=p.locator('[data-banner-slide]').nth(i),box=await slide.boundingBox(),cta=await slide.locator('.vm-campaign-cta').boundingBox();
   assert.ok(cta.x>=box.x&&cta.x+cta.width<=box.x+box.width&&cta.y>=box.y&&cta.y+cta.height<=box.y+box.height,'campaign action fits '+width+' / '+i);
  }
  await p.goto(base+'/products/origem',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  await font(p,'.pd-summary h1','Boston Angel',400);
  await font(p,'.pd-identity h2','Poppins',400);
  await font(p,'.pd-technical-row h3','Poppins',400);
  await font(p,'.pd-technical-row p','Poppins',300);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  for(const route of ['/collections/all','/cart','/search?q=Cabernet','/collections/all?view=informacoes']){
   await p.goto(base+route,{waitUntil:'load'});await font(p,'#conteudo h1','Boston Angel',400);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,route+' / '+width);
  }
  assert.deepEqual(errors,[]);await p.close();
  console.log('PASS identity '+width+': actual Boston Angel loaded, Poppins 300/400 across store pages, supplied favicon, banners fit, no horizontal overflow');
 }
 const key='videira-age-choice-v2',lifetime=30*24*60*60*1000;
 let context=await browser.newContext(),page=await context.newPage();
 await page.goto(base,{waitUntil:'load'});assert.ok(await page.locator('[data-age-gate]').evaluate(e=>e.open));
 await page.keyboard.press('Escape');assert.ok(await page.locator('[data-age-gate]').evaluate(e=>e.open));
 await page.locator('[data-age-confirm]').click();
 const choice=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(choice.answer,'adult');assert.ok(Math.abs(choice.expiresAt-Date.now()-lifetime)<10000);
 await page.reload({waitUntil:'load'});assert.equal(await page.locator('[data-age-gate]').evaluate(e=>e.open),false);
 const tab=await context.newPage();await tab.goto(base+'/collections/all',{waitUntil:'load'});assert.equal(await tab.locator('[data-age-gate]').evaluate(e=>e.open),false);
 assert.equal(await tab.evaluate(k=>JSON.parse(localStorage.getItem(k)).expiresAt,key),choice.expiresAt,'visits must not renew the expiry');
 const state=await context.storageState();await context.close();
 context=await browser.newContext({storageState:state});page=await context.newPage();await page.goto(base,{waitUntil:'load'});assert.equal(await page.locator('[data-age-gate]').evaluate(e=>e.open),false,'remember after browser context restart');await context.close();
 context=await browser.newContext();page=await context.newPage();
 await page.addInitScript(k=>localStorage.setItem(k,JSON.stringify({answer:'adult',expiresAt:Date.now()-1})),key);
 await page.goto(base,{waitUntil:'load'});assert.ok(await page.locator('[data-age-gate]').evaluate(e=>e.open),'ask after expiry');
 await page.locator('[data-age-deny]').click();assert.ok(await page.locator('[data-age-denied]').isVisible());assert.ok(await page.locator('.age-actions').isHidden());
 const deniedTab=await context.newPage();await deniedTab.goto(base,{waitUntil:'load'});assert.ok(await deniedTab.locator('[data-age-gate]').evaluate(e=>e.open));assert.ok(await deniedTab.locator('[data-age-denied]').isVisible());await context.close();
 context=await browser.newContext();page=await context.newPage();
 await page.addInitScript(()=>{for(const name of ['localStorage','sessionStorage'])Object.defineProperty(window,name,{get(){throw new DOMException('Denied','SecurityError');}});});
 await page.goto(base,{waitUntil:'load'});await page.locator('[data-age-confirm]').click();assert.equal(await page.locator('[data-age-gate]').evaluate(e=>e.open),false);await context.close();
 context=await browser.newContext();page=await context.newPage();
 await page.addInitScript(k=>localStorage.setItem(k,'broken JSON'),key);await page.goto(base,{waitUntil:'load'});assert.ok(await page.locator('[data-age-gate]').evaluate(e=>e.open));await context.close();
 context=await browser.newContext();page=await context.newPage();const second=await context.newPage();
 await page.goto(base,{waitUntil:'load'});await second.goto(base,{waitUntil:'load'});await page.locator('[data-age-confirm]').click();await second.waitForFunction(()=>!document.querySelector('[data-age-gate]').open);await context.close();
 context=await browser.newContext();page=await context.newPage();await page.addInitScript(()=>{window.Shopify={designMode:true};});await page.goto(base,{waitUntil:'load'});assert.equal(await page.locator('[data-age-gate]').evaluate(e=>e.open),false);await context.close();
 console.log('PASS age: fresh question, 30-day persistence after tabs/restart, no silent renewal, expiry, denied decision, blocked storage, corrupt data, cross-tab sync and theme editor');
}finally{await browser.close();}
