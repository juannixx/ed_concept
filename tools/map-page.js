// Mapeia a estrutura de uma página: seções, componentes, navegação, metadados
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const url = process.argv[2];
const name = process.argv[3] || 'page';
const outDir = path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
  });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(6000);
    // fecha modais/newsletter se houver
    try { await page.keyboard.press('Escape'); } catch (e) {}
    for (const sel of ['[aria-label="Close"]', '.modal-close', 'button.close', '[data-testid="close"]', '.js-modal-close', 'svg[class*="close"]']) {
      try { await page.locator(sel).first().click({ timeout: 1200 }); } catch (e) {}
    }
    // aceita cookies
    try { await page.getByRole('button', { name: /^OK$/i }).first().click({ timeout: 1500 }); } catch (e) {}
    try { await page.keyboard.press('Escape'); } catch (e) {}
    await page.waitForTimeout(1000);

    const data = await page.evaluate(() => {
      const clean = (s) => (s || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      const result = {
        url: location.href,
        title: document.title,
        metaDescription: document.querySelector('meta[name="description"]')?.content || null,
        h1: [...document.querySelectorAll('h1')].map(h => clean(h.textContent)),
        h2: [...document.querySelectorAll('h2')].map(h => clean(h.textContent)).slice(0, 40),
        navTop: [...document.querySelectorAll('header a, nav a')].map(a => ({ text: clean(a.textContent), href: a.getAttribute('href') })).filter(a => a.text).slice(0, 80),
        footerLinks: [...document.querySelectorAll('footer a')].map(a => ({ text: clean(a.textContent), href: a.getAttribute('href') })).filter(a => a.text).slice(0, 80),
        sections: [...document.querySelectorAll('main section, main > div, body > div > section')].slice(0, 40).map(s => ({
          tag: s.tagName.toLowerCase(),
          cls: clean(s.className && s.className.toString()),
          heading: clean(s.querySelector('h1,h2,h3')?.textContent),
          links: s.querySelectorAll('a').length,
          imgs: s.querySelectorAll('img').length,
        })),
        forms: [...document.querySelectorAll('form')].map(f => ({
          action: f.getAttribute('action'),
          inputs: [...f.querySelectorAll('input,select')].map(i => i.getAttribute('placeholder') || i.getAttribute('name') || i.type).slice(0, 8),
        })).slice(0, 10),
        buttons: [...document.querySelectorAll('button, a.button, [class*="btn"]')].map(b => clean(b.textContent)).filter(Boolean).slice(0, 40),
        imgCount: document.querySelectorAll('img').length,
        scripts: [...document.querySelectorAll('script[src]')].map(s => s.src).filter(s => !s.includes('chairish')).map(s => new URL(s).hostname),
        jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { const j = JSON.parse(s.textContent); return j['@type'] || (Array.isArray(j) ? j.map(x => x['@type']) : 'unknown'); } catch (e) { return 'parse-error'; } }),
      };
      result.scripts = [...new Set(result.scripts)];
      return result;
    });

    fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(data, null, 2));
    await page.screenshot({ path: path.join(outDir, `${name}-top.png`) });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, `${name}-mid.png`) });
    console.log(`OK ${name}: title="${data.title}" h1=${JSON.stringify(data.h1)} sections=${data.sections.length}`);
  } catch (err) {
    console.error(`ERRO ${name}:`, err.message);
  } finally {
    await browser.close();
  }
})();
