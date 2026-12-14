import assert from 'node:assert/strict';
import { chromium } from 'playwright';

process.env.RENDER_ONLY = '1';
const { globals, renderPage, renderSection } = await import('./fixture-server.mjs');
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:8186';
const context = globals('collection');
const product = (id, title, type, facts, taxonomy = {}) => ({
  ...context.product, id, title, type, url: '/products/wine-' + id,
  has_only_default_variant: true,
  metafields: { custom: Object.fromEntries(Object.entries(facts).map(([key, value]) => [key, { value }])), shopify: taxonomy },
});
const catalog = [
  product(1, 'Origem Elegance Cabernet Sauvignon', 'Tinto', { sweetness: 'Seco', palate: 'Final suave com fruta doce', pairing: 'Combina com doces' }),
  product(2, 'Chardonnay Reserva', 'Branco', { sweetness: 'Dry', aromas: 'Notas de frutas e flores.', palate: 'Longo e fresco.' }),
  product(3, 'Arte Brut 375ml', 'Espumante', {}),
  product(4, 'Celebration Moscatel', '', { grape: 'Moscatel' }, {
    'wine-variety': { type: 'list.metaobject_reference', value: [{ label: { value: 'Espumante' } }] },
  }),
  product(5, 'Ponto Nero Live Zero', 'Espumante', { alcohol: '0,0%' }),
  product(6, 'Branco Meio Seco', 'Branco', { sweetness: 'Meio Seco' }),
];
const collection = { ...context.collection, products: catalog, products_count: catalog.length };
const results = await renderPage('collection.descobrir', { collection, collections: { all: collection } });
const shelf = await renderSection('videira-home-shelf', { ...context, collection, collections: { all: collection } }, {
  title: 'Espumantes', wine_filter: "{{ metaobjects['shopify--wine-variety'].espumante.label.value }}",
});
assert.match(shelf, /Celebration Moscatel/);
assert.match(shelf, /tipo=Espumante/i);
assert.doesNotMatch(shelf, /Chardonnay Reserva/);
const pdp = await renderPage('product', { product: catalog[1] });
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
try {
  for (const width of [320, 375, 390, 430, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.addInitScript(() => sessionStorage.setItem('videira-age-session-v1', '1'));
    await page.route('**/collections/all?*', route => route.fulfill({ body: results, contentType: 'text/html' }));
    await page.route('**/products/wine-2', route => route.fulfill({ body: pdp, contentType: 'text/html' }));
    for (const [query, expected] of [
      ['vinho branco seco', ['Chardonnay Reserva']],
      ['dry white wine', ['Chardonnay Reserva']],
      ['meia garrafa', ['Arte Brut 375ml']],
      ['half-bottle wine', ['Arte Brut 375ml']],
      ['espumante moscato', ['Celebration Moscatel']],
      ['espumante sem álcool', ['Ponto Nero Live Zero']],
      ['non-alcoholic sparkling', ['Ponto Nero Live Zero']],
      ['doce', ['Celebration Moscatel']],
      ['inexistente', []],
    ]) {
      await page.goto(base + '/collections/all?view=descobrir&q=' + encodeURIComponent(query));
      const status = page.locator('[data-discovery-status][data-complete="true"]');
      await status.waitFor();
      const titles = await page.locator('[data-discovery-results] .vm-card-title h3').allTextContents();
      assert.deepEqual(titles, expected, query);
      if (!expected.length) {
        assert.equal(await status.innerText(), 'Produto não encontrado');
        assert.equal(await page.locator('[data-discovery-empty]').isVisible(), false);
      }
    }
    await page.goto(base + '/collections/all?view=descobrir&q=Chardonnay');
    await page.locator('[data-discovery-results] [data-quantity-step="1"]').click();
    assert.equal(await page.locator('[data-discovery-results] [name=quantity]').inputValue(), '2');
    await page.locator('[data-discovery-results] .vm-card-vendor').click();
    await page.waitForURL('**/products/wine-2');
    assert.equal(await page.locator('.ux-mobile-buybar').count(), 0);
    assert.equal(await page.locator('.pd-breadcrumb [aria-current]').evaluate(el => getComputedStyle(el).color), 'rgb(101, 18, 66)');
    await page.locator('#ficha-tecnica summary').click();
    assert.ok(await page.locator('.pd-technical-row--wide').first().isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.close();
    console.log('PASS search, cards and product at ' + width + 'px');
  }
} finally {
  await browser.close();
}
