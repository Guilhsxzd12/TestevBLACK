import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE||'playwright');
process.env.RENDER_ONLY='1';const {globals,renderPage,renderSection}=await import('./fixture-server.mjs');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8179';
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [320,390,820,1024,1440]){
  const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>sessionStorage.setItem('videira-age-session-v1','1'));
  await p.goto(base,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('h1').count(),1);assert.equal((await p.locator('h1').innerText()).replace(/\s+/g,' '),'Bons vinhos. Todos os dias.');
  assert.equal(await p.locator('.vm-welcome-banner').getAttribute('href'),'/collections/all');
  assert.equal(await p.locator('.ux-benefits svg').count(),4);
  const ordered=await p.locator('#conteudo>.shopify-section').evaluateAll(es=>es.map(e=>e.id));
  assert.deepEqual(ordered,['banners','benefits','prices','selection','case_banner','categories','wine_types','sparkling','pairings','countries','producers','reviews'].map(s=>'shopify-section-'+s));
  assert.equal(await p.locator('#shopify-section-reviews .ux-review').count(),0);assert.equal(await p.locator('#bodegas .vm-producer-tile').count(),9);
  assert.equal(await p.locator('.vm-footer-links>details').count(),4);assert.equal(await p.locator('a[href*="facebook.com"]').count(),0);
  assert.equal(await p.locator('.vm-footer-bottom').innerText().then(s=>s.includes('69.423.008/0001-67')),true);
  assert.ok((await p.title()).includes('Bons vinhos. Todos os dias.'));assert.ok((await p.locator('meta[name=description]').getAttribute('content')).includes('cotidiano'));
  const org=await p.locator('script[type="application/ld+json"]').evaluateAll(es=>es.map(e=>JSON.parse(e.textContent)).find(x=>x['@type']==='Organization'));assert.equal(org.taxID,'69.423.008/0001-67');assert.ok(org.url.startsWith('https://'));assert.ok(org.logo.startsWith('https://'));assert.equal(org.address,undefined);
  if(width<1024){await p.locator('[data-menu-toggle]').click();assert.ok(await p.locator('.vm-menu-panel').isVisible());const prices=p.locator('.vm-menu-wines').filter({has:p.locator('summary',{hasText:'Por preço'})});await prices.locator('summary').click();assert.equal(await prices.locator('[data-price-range]').count(),4);await p.keyboard.press('Escape');}
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  for(const [query,min,max] of [['max=40',0,40],['max=60',0,60],['max=100',0,100],['min=100.01',100.01,Infinity]]){
   await p.goto(base+'/collections/all?view=descobrir&'+query,{waitUntil:'load'});await p.locator('[data-discovery-status][data-complete=true]').waitFor();
   const prices=await p.locator('[data-discovery-results] .sf-wine-price>strong').evaluateAll(es=>es.map(e=>Number(e.textContent.replace(/[^\d,]/g,'').replace(',','.'))));assert.ok(prices.every(v=>v>=min&&v<=max));
  }
  await p.goto(base+'/collections/all?view=descobrir&modo=montar-caixa',{waitUntil:'load'});await p.locator('[data-discovery-status][data-complete=true]').waitFor();assert.equal(await p.locator('[data-discovery-title]').innerText(),'Monte sua caixa');assert.ok(await p.locator('[data-builder-progress]').isVisible());
  await p.evaluate(()=>document.dispatchEvent(new CustomEvent('videira:cart-updated',{detail:{cart:{item_count:5,total_discount:0}}})));assert.match(await p.locator('[data-case-message]').innerText(),/Faltam 1 garrafa/);assert.equal(await p.locator('[data-case-saving]').isVisible(),false);
  await p.evaluate(()=>document.dispatchEvent(new CustomEvent('videira:cart-updated',{detail:{cart:{item_count:6,total_discount:0}}})));assert.equal(await p.locator('[data-case-saving]').isVisible(),false,'never simulate savings from quantity');
  await p.evaluate(()=>document.dispatchEvent(new CustomEvent('videira:cart-updated',{detail:{cart:{item_count:6,total_discount:1470}}})));assert.match(await p.locator('[data-case-saving]').innerText(),/14,70/);assert.equal(await p.locator('[data-case-meter]').getAttribute('value'),'6');
  await p.goto(base+'/products/origem',{waitUntil:'load'});assert.equal(await p.locator('h1').count(),1);assert.equal(await p.locator('.pd-wine-profile').count(),0);assert.equal(await p.locator('.ux-mobile-buybar').isVisible(),width<=760);
  const order=await p.evaluate(()=>{const selectors=['.pd-summary h1','.pd-price','#product-quantity','[data-product-submit]','[data-buy-now]','[data-shipping-quote]','.ux-dispatch','.pd-description','#ficha-tecnica','.ux-pairing-panel'];const nodes=selectors.map(s=>document.querySelector(s));return nodes.every(Boolean)&&nodes.every((n,i)=>!i||Boolean(nodes[i-1].compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING));});assert.ok(order,'product information/purchase order');
  await p.locator('#variant-select').selectOption('13');for(const button of await p.locator('[data-product-submit],[data-buy-now]').all())assert.ok(await button.isDisabled());
  await p.locator('#variant-select').selectOption('11');for(const button of await p.locator('[data-product-submit],[data-buy-now]').all())assert.ok(await button.isEnabled());
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);await p.close();console.log('PASS optimization '+width+': home order, real empty reviews, SEO, mobile navigation, price boundaries, authoritative progress, product order and stock-aware purchase controls');
 }
 // The customizer keeps scope, content and layout controls independent per section.
 const template=JSON.parse(await readFile(new URL('../templates/index.json',import.meta.url),'utf8'));
 for(const section of Object.values(template.sections)){
  const source=await readFile(new URL('../sections/'+section.type+'.liquid',import.meta.url),'utf8'),schema=JSON.parse(source.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/)[1]);
  for(const id of ['section_background','section_text','section_image','custom_spacing','padding_top','padding_bottom','mobile_padding_top','mobile_padding_bottom'])assert.ok(schema.settings.some(s=>s.id===id),section.type+' '+id);
 }
 const review=await renderSection('videira-reviews',globals('index'),{},[{type:'review',settings:{author:'Cliente do teste',text:'Depoimento de teste',rating:'none'}}]);assert.ok(review.includes('Depoimento de teste'));assert.equal(review.includes('★'),false);assert.equal(review.includes('Compra verificada'),false);
 const custom=await renderSection('videira-home-shelf',globals('index'),{title:'Vitrine personalizada',section_background:'#fff8f0',section_text:'#651242',custom_spacing:true,padding_top:24,padding_bottom:28,mobile_padding_top:12,mobile_padding_bottom:16});assert.ok(custom.includes('#videira-store #shopify-section-'));assert.ok(custom.includes('padding-top:24px!important'));assert.ok(custom.includes('padding-top:12px!important'));
 console.log('PASS editor: independent colours/images/spacing, native app reviews and no invented rating');
}finally{await browser.close()}
