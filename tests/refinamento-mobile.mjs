import assert from 'node:assert/strict';
import { chromium } from 'playwright';

process.env.RENDER_ONLY = '1';
const { globals, renderPage } = await import('./fixture-server.mjs');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:8179';
const baseContext = globals('product');
const product = structuredClone(baseContext.product);
Object.assign(product, {
  title: 'Cabernet Sauvignon de uma seleção especial com um título de catálogo longo',
  price_varies: false,
  has_only_default_variant: true,
  variants: [product.variants[0]]
});
Object.assign(product.metafields.custom, {
  preco_pix: { value: 59 },
  region: { value: 'Vale Central e encostas da Cordilheira dos Andes' }
});
const standard = structuredClone(product);
standard.id = 999;
standard.title = 'Merlot';
delete standard.metafields.custom.preco_pix;
delete standard.metafields.custom.region;
const collection = { ...baseContext.collection, products: [product, standard], products_count: 2 };
const productHtml = await renderPage('product', { product });
const collectionHtml = await renderPage('collection', { collection, collections: { all: collection } });
assert.match(productHtml, /class="vm-pix-price"/);
assert.match(productHtml, /9% OFF/);
for (const bad of [0, 65, 70, null]) {
  product.metafields.custom.preco_pix.value = bad;
  assert.doesNotMatch(await renderPage('product', { product }), /class="vm-pix-price"/);
}
product.metafields.custom.preco_pix.value = 59;
product.price_varies = true;
assert.doesNotMatch(await renderPage('product', { product }), /class="vm-pix-price"/);

const browser = await chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE || '/usr/bin/chromium',
  args: ['--no-sandbox']
});
try {
  for (const width of [320, 375, 390, 430, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => sessionStorage.setItem('videira-age-session-v1', '1'));
    await page.route('**/collections/test-refinamento', route => route.fulfill({
      contentType: 'text/html', body: collectionHtml
    }));
    await page.route('**/products/test-refinamento', route => route.fulfill({
      contentType: 'text/html', body: productHtml
    }));

    await page.goto(base + '/collections/test-refinamento');
    await page.locator('[data-discovery-results] .vm-pix-price').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const cards = await page.locator('[data-discovery-results] .vm-product-card').evaluateAll(items => items.map(card => {
      const box = selector => card.querySelector(selector).getBoundingClientRect();
      return {
        top: card.getBoundingClientRect().top,
        factsEnd: box('.vm-card-facts').bottom,
        priceStart: box('.sf-wine-price').top,
        regularPriceTop: box('.sf-wine-price > strong').top,
        pixEnd: card.querySelector('.vm-pix-price')?.getBoundingClientRect().bottom,
        priceEnd: box('.sf-wine-price').bottom,
        action: box('.vm-cart-add').top,
        actionHeight: box('.vm-cart-add').height,
        actionWidth: box('.vm-cart-add').width
      };
    }));
    assert.equal(cards.length, 2);
    assert.ok(cards[0].pixEnd <= cards[0].priceEnd + 1, `${width}: Pix cortado pelo bloco de preços`);
    for (const card of cards) {
      assert.ok(card.factsEnd <= card.priceStart + 1, `${width}: dados sobre o preço`);
      assert.ok(card.priceEnd <= card.action + 1, `${width}: preço sobre o botão`);
      assert.ok(card.actionHeight >= 43, `${width}: botão abaixo de 44px`);
    }
    if (cards[0].top === cards[1].top) {
      assert.ok(Math.abs(cards[0].regularPriceTop - cards[1].regularPriceTop) <= 1, `${width}: preços desalinhados ${JSON.stringify(cards)}`);
      assert.ok(Math.abs(cards[0].actionWidth - cards[1].actionWidth) <= 1, `${width}: botões de larguras diferentes`);
      assert.ok(Math.abs(cards[0].action - cards[1].action) <= 1, `${width}: botões desalinhados`);
    }
    if (process.env.VIDEIRA_SCREENSHOTS) {
      await page.locator('[data-discovery-results]').screenshot({ path: `${process.env.VIDEIRA_SCREENSHOTS}/catalogo-${width}.png` });
    }

    for (const path of ['/', '/products/test-refinamento', '/search?q=Cabernet&type=product', '/cart']) {
      await page.goto(base + path);
      assert.equal(await page.locator('main h1').count(), 1, path);
      if (path === '/') {
        assert.match(await page.locator('main h1').evaluate(el => getComputedStyle(el).fontFamily), /Boston Angel/);
        assert.equal(await page.locator('main img[src*="mistral-"]').count(), 0);
        const toggle = page.locator('[data-menu-toggle]');
        if (await toggle.isVisible()) {
          await toggle.click();
          await page.locator('#vn-mobile').waitFor();
          await page.keyboard.press('Escape');
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        }
        if (process.env.VIDEIRA_SCREENSHOTS) {
          await page.screenshot({ path: `${process.env.VIDEIRA_SCREENSHOTS}/home-${width}.png` });
        }
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}: rolagem horizontal em ${path}`);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS ${width}px: home, catálogo, busca, produto, carrinho e cards com Pix`);
  }
} finally {
  await browser.close();
}
