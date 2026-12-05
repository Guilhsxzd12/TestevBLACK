import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE||'playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8179';
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [320,390,600,760,761,820,1440,1920]){
  const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>sessionStorage.setItem('videira-age-session-v1','1'));
  await p.goto(base,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  await p.locator('[data-banner-slider]').dispatchEvent('videira:pause-banner');
  assert.equal(await p.locator('[data-banner-slide]').count(),3);
  for(let i=0;i<3;i++){
   await p.locator(`[data-banner-dot="${i}"]`).click();
   const slide=p.locator('[data-banner-slide]').nth(i);
   await slide.locator('img').evaluateAll(es=>Promise.all(es.map(e=>e.decode())));
   const state=await slide.evaluate(e=>{
    const banner=e.querySelector('.vm-campaign').getBoundingClientRect(),copy=e.querySelector('.vm-campaign-copy').getBoundingClientRect(),cta=e.querySelector('.vm-campaign-cta')?.getBoundingClientRect();
    const images=[...e.querySelectorAll('.vm-campaign-bottle img')].map(im=>({src:im.getAttribute('src'),natural:[im.naturalWidth,im.naturalHeight],size:[im.getBoundingClientRect().width,im.getBoundingClientRect().height],drag:im.draggable,fit:getComputedStyle(im).objectFit}));
    return {height:banner.height,copyTop:copy.top-banner.top,copyBottom:copy.bottom-banner.bottom,ctaLeft:cta?cta.left-banner.left:null,ctaRight:cta?cta.right-banner.right:null,ctaBottom:cta?cta.bottom-banner.bottom:null,families:[...e.querySelectorAll('.vm-campaign-copy *')].map(el=>getComputedStyle(el).fontFamily),background:e.querySelector('.vm-campaign-backdrop img').currentSrc,images,overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.equal(state.height,width<=760?280:360);
   assert.ok(state.copyTop>=-1&&state.copyBottom<=1,'copy fits '+width+'/'+i+' '+JSON.stringify(state));
   if(i!==2)assert.ok(state.ctaLeft>=0&&state.ctaRight<=0&&state.ctaBottom<=-20,'CTA fits and clears navigation dots '+width+'/'+i);
   if(i===2){
    assert.equal(await slide.locator('h2').innerText(),'FIM DE ANO');assert.equal(await slide.locator('.vm-campaign-bottle').count(),0,'default year-end uses one integrated product scene');assert.equal(await slide.locator('.vm-campaign--integrated').count(),1);
    const centered=await slide.evaluate(e=>{const a=e.querySelector('.vm-campaign').getBoundingClientRect(),h=e.querySelector('h2').getBoundingClientRect(),b=e.querySelector('.vm-campaign-backdrop img').getBoundingClientRect();const cap=innerWidth<=760?.25:.189;return {bottle:(b.left+b.right)/2-(a.left+a.right)/2,title:(h.left+h.right)/2-(a.left+a.right)/2,gap:b.top+b.height*cap-h.bottom};});
    assert.ok(Math.abs(centered.bottle)<1);assert.ok(Math.abs(centered.title)<1);assert.ok(centered.gap>=0,'headline must clear the bottle');
    const photo=await slide.locator('.vm-campaign-backdrop img').evaluate(im=>({src:im.currentSrc,fit:getComputedStyle(im).objectFit,ratio:im.getBoundingClientRect().width/im.getBoundingClientRect().height,natural:im.naturalWidth/im.naturalHeight}));assert.ok(photo.src.includes('festive-scene'));assert.equal(photo.fit,'contain');assert.ok(Math.abs(photo.ratio-photo.natural)<.01,'integrated bottle scene must keep its proportions');
   }
   assert.ok(state.families.every(f=>f.includes('Boston Angel')),'all campaign typography uses site title font');
   assert.ok(state.background.includes(width<=760?'-mobile.webp':'-desktop.webp'));
   assert.equal(state.overflow,false);
   for(const image of state.images){
    assert.ok(image.src.includes('videira-campaign-'));assert.equal(image.drag,false);assert.equal(image.fit,'contain');
    if(image.size[1])assert.ok(Math.abs(image.size[0]/image.size[1]-image.natural[0]/image.natural[1])<.01,'real photo proportions preserved');
   }
  }
  await p.locator('[data-banner-dot="0"]').click();
  assert.equal(await p.locator('.vm-case-banner').getAttribute('href'),'/collections/all');
  assert.match(await p.locator('.vm-case-banner').innerText(),/5% OFF/);assert.match(await p.locator('.vm-case-banner').innerText(),/Pix ou crédito à vista/);
  await p.locator('[data-banner-dot="1"]').click();assert.ok((await p.locator('.vm-arrivals-banner').getAttribute('href')).includes('sort_by=created-descending'));
  await p.locator('[data-banner-dot="2"]').click();const festive=new URL(await p.locator('.vm-festive-banner').getAttribute('href'),base);assert.deepEqual(festive.searchParams.getAll('tipo'),['Espumante','Frisante']);
  assert.equal(await p.locator('[data-menu-toggle]').isVisible(),width<1024);
  assert.deepEqual(errors,[]);console.log('PASS campaign '+width+': original responsive backgrounds, real undistorted bottles, Boston Angel, short height, unclipped copy/CTA, correct destinations');
  await p.close();
 }
 // Shopify editor fields can replace the art or individual bottles without flattening the text.
 process.env.RENDER_ONLY='1';const {renderSection,globals}=await import('./fixture-server.mjs');
 const source=await readFile(new URL('../sections/videira-home-hero.liquid',import.meta.url),'utf8');
 const schema=JSON.parse(source.match(/{% schema %}([\s\S]*?){% endschema %}/)[1]);
 assert.equal(schema.blocks[0].settings.filter(s=>s.type==='product').length,3);
 const product={title:'Rótulo escolhido no editor',featured_image:{src:'/merchant-product.png'}};
 const customized=await renderSection('videira-home-hero',globals('index'),{},[{type:'banner',settings:{style:'arrivals',product_one:product,headline:'Título escolhido no editor',button_label:'Botão personalizado',link:'/collections/minha-selecao'}}]);
 assert.ok(customized.includes('/merchant-product.png'));assert.ok(customized.includes('Rótulo escolhido no editor'));assert.ok(customized.includes('Título'));assert.ok(customized.includes('Botão personalizado'));assert.ok(customized.includes('href="/collections/minha-selecao"'));
 const artwork=await renderSection('videira-home-hero',globals('index'),{},[{type:'banner',settings:{style:'festive',image:{src:'/merchant-desktop.png'},mobile_image:{src:'/merchant-mobile.png'}}}]);
 assert.ok(artwork.includes('/merchant-desktop.png'));assert.ok(artwork.includes('/merchant-mobile.png'));assert.equal(artwork.includes('class="vm-campaign-art"'),false);
 const alternate=await renderSection('videira-home-hero',globals('index'),{},[{type:'banner',settings:{style:'festive',product_one:product}}]);assert.ok(alternate.includes('/merchant-product.png'));assert.equal(alternate.includes('vm-campaign--integrated'),false);assert.ok(alternate.includes('class="vm-campaign-art"'));
 console.log('PASS editor: independent product picks, artwork, text and link overrides');
}finally{await browser.close()}
