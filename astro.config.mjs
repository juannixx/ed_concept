import { defineConfig } from 'astro/config';

// Em produção no GitHub Pages o site fica em juannixx.github.io/ed_concept.
// Localmente (dev, testes, preview) BASE_PATH fica vazio e tudo roda na raiz "/".
const base = process.env.PUBLIC_BASE_PATH || '/';

export default defineConfig({
  // PENDENTE: trocar pelo domínio real quando houver domínio próprio.
  site: process.env.PUBLIC_SITE_URL || 'https://juannixx.github.io',
  base,
});
