import { expect, test } from '@playwright/test';

test('home renderiza com a marca e o hero', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/EDLAINE Concept Decor/);
  await expect(page.locator('h1')).toContainText('seu lar em inspiração');
});

test('coleção lista produtos e navega por categoria', async ({ page }) => {
  await page.goto('/colecao');
  const cards = page.locator('a[href^="/produto/"]');
  await expect(cards.first()).toBeVisible();
  await page.goto('/colecao/bandejas-marmorizadas');
  await expect(page.locator('h1')).toContainText('Marmorizadas');
  await expect(page.locator('a[href^="/produto/"]').first()).toBeVisible();
});

test('variação (cor + tamanho em pílulas) atualiza preço e link do WhatsApp', async ({ page }) => {
  await page.goto('/produto/bandeja-laqueada');
  await expect(page.locator('#preco-atual')).toHaveText('R$ 69');
  // cor e tamanho são controles separados agora
  await expect(page.locator('.pill-cor').first()).toBeVisible();
  await page.locator('.pill-tam[data-tam="40x25x4 cm"]').click();
  await expect(page.locator('#preco-atual')).toHaveText('R$ 369');
  const href = await page.locator('#btn-whatsapp').getAttribute('href');
  expect(href).toContain('wa.me');
  expect(href).toContain(encodeURIComponent('Bandeja Laqueada'));
  expect(href).toContain(encodeURIComponent('R$ 369'));
});

test('custo do fornecedor não vaza no HTML', async ({ page }) => {
  const resposta = await page.goto('/produto/bandeja-laqueada');
  const html = (await resposta!.text()).replace(/<script type="application\/ld\+json">.*?<\/script>/s, '');
  // custos da bandeja laqueada: 27,00 / 37,80 / 46,80 / 63,00 / 144,00
  for (const custo of ['37,8', '46,8', '"cost"', 'cost:']) {
    expect(html).not.toContain(custo);
  }
});

test('PDP publica JSON-LD de Product', async ({ page }) => {
  await page.goto('/produto/espelho-organico');
  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(jsonLd!)['@type']).toBe('Product');
});
