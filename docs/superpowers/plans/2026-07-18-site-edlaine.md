# Site EDLAINE Concept Decor: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site estático de catálogo para a EDLAINE Concept Decor com pedido via WhatsApp, a partir do spec `docs/superpowers/specs/2026-07-18-edlaine-site-design.md`.

**Architecture:** Astro 5 estático na raiz do repositório. Catálogo em Content Collections (Markdown + schema Zod), gerado por script a partir dos dados do catálogo do fornecedor. Única ilha JS: seletor de variações na página de produto. Helpers puros (preço, WhatsApp) testados com Vitest; smoke tests com Playwright.

**Tech Stack:** Astro ^5, TypeScript strict, Vitest, @playwright/test, @fontsource (Cormorant Garamond, Jost, Great Vibes), sharp.

## Global Constraints

- Todo texto do site em português brasileiro. NUNCA usar travessão em nenhum texto. Datas no formato DD/MM/AAAA.
- Preço de venda: menor inteiro maior ou igual a `custo × 2,5` terminado em 9. Exibição: `R$ 109` (inteiro, pt-BR). O custo NUNCA aparece em HTML renderizado.
- Zero requests externos em runtime (fontes self-hosted via @fontsource).
- Commits sempre na branch `feature/site-edlaine`. Nunca commitar na main.
- WhatsApp e Instagram são pendências do usuário: usar os placeholders de `src/site.config.ts` marcados com `PENDENTE`, nunca inventar números reais.
- A pasta `inspiracoes/` é material-fonte, está no .gitignore e não deve ser commitada.
- Node 22+. Rodar tudo a partir de `/Users/juan/orca/projects/ed_concept`.

---

### Task 1: Branch e scaffold do Astro

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro` (provisório), `src/env.d.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: projeto Astro que builda; scripts npm `dev`, `build`, `preview`, `check`, `test`, `test:e2e`.

- [ ] **Step 1: Criar a branch**

```bash
cd /Users/juan/orca/projects/ed_concept
git checkout -b feature/site-edlaine
```

- [ ] **Step 2: Escrever package.json**

```json
{
  "name": "edlaine-concept-decor",
  "type": "module",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "astro check",
    "test": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "@fontsource/cormorant-garamond": "^5.2.5",
    "@fontsource/great-vibes": "^5.2.5",
    "@fontsource/jost": "^5.2.5",
    "astro": "^5.12.0",
    "sharp": "^0.34.2"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.4",
    "@playwright/test": "^1.54.0",
    "typescript": "^5.8.3",
    "vitest": "^3.2.4"
  }
}
```

- [ ] **Step 3: Escrever astro.config.mjs e tsconfig.json**

`astro.config.mjs`:
```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  // PENDENTE: trocar pelo domínio real antes do lançamento
  site: 'https://edlaine-concept-decor.example.com',
});
```

`tsconfig.json`:
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "src/**/*", "tests/**/*", "tools/**/*.mjs"],
  "exclude": ["dist"]
}
```

`src/env.d.ts`:
```ts
/// <reference types="astro/client" />
```

- [ ] **Step 4: Página provisória e .gitignore**

`src/pages/index.astro`:
```astro
---
---
<html lang="pt-BR"><head><meta charset="utf-8" /><title>EDLAINE Concept Decor</title></head>
<body><h1>EDLAINE Concept Decor</h1></body></html>
```

Acrescentar ao `.gitignore` (manter as linhas existentes):
```
.venv/
test-results/
playwright-report/
package-lock.json.bak
```

- [ ] **Step 5: Instalar e verificar**

```bash
npm install
npm run check
npm run build
```
Esperado: `astro check` sem erros; build gera `dist/index.html`.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json src .gitignore
git commit -m "feat: scaffold Astro do site EDLAINE"
```

---

### Task 2: Config do site e helpers de preço e WhatsApp (TDD)

**Files:**
- Create: `src/site.config.ts`, `src/lib/preco.ts`, `src/lib/whatsapp.ts`, `vitest.config.ts`
- Test: `tests/unit/preco.test.ts`, `tests/unit/whatsapp.test.ts`

**Interfaces:**
- Produces:
  - `SITE: { nome, tagline, descricao, regiao, whatsappNumero, instagramUrl }`
  - `precoSugerido(custo: number): number`
  - `formatarPreco(valor: number): string` (ex.: `R$ 109`)
  - `menorPreco(variantes: { preco: number }[]): number`
  - `mensagemPedido({ titulo, tamanho?, cor?, preco }): string`
  - `linkWhatsApp(mensagem: string): string`

- [ ] **Step 1: Escrever site.config.ts e vitest.config.ts**

`src/site.config.ts`:
```ts
export const SITE = {
  nome: 'EDLAINE Concept Decor',
  tagline: 'Detalhes que transformam seu lar em inspiração.',
  descricao:
    'Bandejas, espelhos e objetos decorativos que unem sofisticação, bom gosto e exclusividade para valorizar cada ambiente. Atendimento próximo no Vale do Itajaí.',
  regiao: 'Vale do Itajaí, SC',
  whatsappNumero: '5500000000000', // PENDENTE: número comercial real antes do lançamento
  instagramUrl: 'https://instagram.com/', // PENDENTE: perfil real
} as const;
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/unit/**/*.test.ts'] } });
```

- [ ] **Step 2: Escrever os testes que devem falhar**

`tests/unit/preco.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { formatarPreco, menorPreco, precoSugerido } from '../../src/lib/preco';

describe('precoSugerido', () => {
  it('multiplica por 2,5 e arredonda para cima até terminar em 9', () => {
    expect(precoSugerido(43.6)).toBe(109); // 109 já termina em 9
    expect(precoSugerido(14.9)).toBe(39); // 37,25 sobe para 39
    expect(precoSugerido(88.6)).toBe(229); // 221,50 sobe para 229
    expect(precoSugerido(189.2)).toBe(479); // 473 sobe para 479
    expect(precoSugerido(19.9)).toBe(59); // 49,75 passa do 49, vai a 59
  });
});

describe('formatarPreco', () => {
  it('formata inteiro em pt-BR com prefixo R$', () => {
    expect(formatarPreco(109)).toBe('R$ 109');
    expect(formatarPreco(1099)).toBe('R$ 1.099');
  });
});

describe('menorPreco', () => {
  it('retorna o menor preço entre as variantes', () => {
    expect(menorPreco([{ preco: 369 }, { preco: 69 }, { preco: 159 }])).toBe(69);
  });
});
```

`tests/unit/whatsapp.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { linkWhatsApp, mensagemPedido } from '../../src/lib/whatsapp';

describe('mensagemPedido', () => {
  it('monta a mensagem com título, variação e preço', () => {
    expect(
      mensagemPedido({ titulo: 'Bandeja Laqueada', tamanho: '30x20x3 cm', cor: 'Preto', preco: 'R$ 159' }),
    ).toBe('Olá! Tenho interesse na peça Bandeja Laqueada (30x20x3 cm, Preto) por R$ 159. Ela está disponível?');
  });
  it('omite parênteses quando não há variação', () => {
    expect(mensagemPedido({ titulo: 'Bandeja Quadrada', preco: 'R$ 49' })).toBe(
      'Olá! Tenho interesse na peça Bandeja Quadrada por R$ 49. Ela está disponível?',
    );
  });
});

describe('linkWhatsApp', () => {
  it('gera link wa.me com texto url-encoded', () => {
    const link = linkWhatsApp('Olá! Teste');
    expect(link).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(link).toContain(encodeURIComponent('Olá! Teste'));
  });
});
```

- [ ] **Step 3: Rodar e ver falhar**

```bash
npm test
```
Esperado: FAIL, módulos `src/lib/preco` e `src/lib/whatsapp` não existem.

- [ ] **Step 4: Implementar os helpers**

`src/lib/preco.ts`:
```ts
export function precoSugerido(custo: number): number {
  let valor = Math.ceil(custo * 2.5);
  while (valor % 10 !== 9) valor += 1;
  return valor;
}

export function formatarPreco(valor: number): string {
  return `R$ ${valor.toLocaleString('pt-BR')}`;
}

export function menorPreco(variantes: { preco: number }[]): number {
  return Math.min(...variantes.map((v) => v.preco));
}
```

`src/lib/whatsapp.ts`:
```ts
import { SITE } from '../site.config';

export function mensagemPedido(pedido: {
  titulo: string;
  tamanho?: string;
  cor?: string;
  preco: string;
}): string {
  const detalhes = [pedido.tamanho, pedido.cor].filter(Boolean).join(', ');
  const sufixo = detalhes ? ` (${detalhes})` : '';
  return `Olá! Tenho interesse na peça ${pedido.titulo}${sufixo} por ${pedido.preco}. Ela está disponível?`;
}

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${SITE.whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
}
```

- [ ] **Step 5: Rodar e ver passar**

```bash
npm test
```
Esperado: PASS (7 testes).

- [ ] **Step 6: Commit**

```bash
git add src/site.config.ts src/lib vitest.config.ts tests/unit
git commit -m "feat: helpers de preço e WhatsApp com testes"
```

---

### Task 3: Extração e curadoria das imagens

**Files:**
- Create: `tools/extrair-imagens-pdf.py`, `src/assets/products/<slug>/*.png|jpg`, `src/assets/ambientes/*.jpg`

**Interfaces:**
- Produces: pelo menos 1 imagem por slug de produto em `src/assets/products/<slug>/` (nomes `1.png`, `2.png`, ...); fotos de ambiente em `src/assets/ambientes/`. Os slugs válidos são os 27 da constante `CATALOGO` da Task 4 (lista na tabela abaixo).

- [ ] **Step 1: Script de extração**

`tools/extrair-imagens-pdf.py`:
```python
"""Extrai as imagens embutidas do catálogo do fornecedor, por página."""
from pathlib import Path
from pypdf import PdfReader

PDF = Path('inspiracoes/CATÁLOGO PEÇAS 2026.pdf')
OUT = Path('inspiracoes/extraidas')
OUT.mkdir(exist_ok=True)

reader = PdfReader(PDF)
for num, page in enumerate(reader.pages, start=1):
    for idx, img in enumerate(page.images):
        ext = Path(img.name).suffix or '.png'
        destino = OUT / f'pag{num:02d}-{idx:02d}{ext}'
        destino.write_bytes(img.data)
        print(destino)
```

- [ ] **Step 2: Rodar a extração**

```bash
python3 -m venv .venv && .venv/bin/pip install -q pypdf pillow
.venv/bin/python tools/extrair-imagens-pdf.py | tail -5
ls inspiracoes/extraidas | head
```
Esperado: dezenas de arquivos `pagNN-MM.png/jpg`. As páginas seguem a ordem do PDF (pág. 2 e 3: bandejas de vidro; pág. 4: alças e moldura; pág. 5: laqueadas; pág. 6: marmorizadas; pág. 7: ferro; pág. 8 e 9: fibras; pág. 10 e 16: madeira; pág. 11: espelhos orgânicos; pág. 12 e 13: orgânicas de fibra; pág. 14 e 15: orgânicas de couro; pág. 17 e 18: madeira rústica e alças de couro).

- [ ] **Step 3: Curadoria por produto**

Para cada um dos 27 slugs da Task 4: visualizar as imagens extraídas da página correspondente, escolher de 1 a 3 imagens nítidas do produto (fundo neutro, produto inteiro), copiar para `src/assets/products/<slug>/` renomeando para `1.png`, `2.png`, `3.png`. Critério de qualidade: mínimo 600 px no lado maior (verificar com `sips -g pixelWidth -g pixelHeight <arquivo>`); abaixo disso, registrar o slug numa lista de "foto nova necessária" no commit message.

- [ ] **Step 4: Fotos reais**

As 21 fotos `PHOTO-*.jpg` de `inspiracoes/` são fotos reais. Visualizar todas e distribuir:
- Fotos de produto em ambiente ou fundo neutro que correspondam a um produto do catálogo: copiar também para `src/assets/products/<slug>/` (entram antes das imagens de PDF na numeração, por serem melhores).
- Fotos de composição de ambiente: copiar para `src/assets/ambientes/` com nomes descritivos em kebab-case (ex.: `bandeja-preta-com-tacas.jpg`).
- A foto do cachepot espelhado bronze não tem produto no catálogo: copiar só para `ambientes/` e registrar a pendência "categoria Vasos e Cachepots" no relatório final da Task 11.

- [ ] **Step 5: Verificar cobertura e commitar**

```bash
for d in src/assets/products/*/; do ls "$d" >/dev/null || echo "VAZIO: $d"; done
ls src/assets/products | wc -l
```
Esperado: 27 pastas, nenhuma vazia.

```bash
git add tools/extrair-imagens-pdf.py src/assets
git commit -m "feat: imagens de produto e ambientes curadas do catálogo e fotos reais"
```

---

### Task 4: Categorias, schema do catálogo e gerador de produtos

**Files:**
- Create: `src/lib/categorias.ts`, `src/content.config.ts`, `tools/gerar-catalogo.mjs`, `src/content/products/*.md` (gerados), `docs/tabela-precos.md` (gerado)

**Interfaces:**
- Consumes: `precoSugerido` (mesma regra, reimplementada no .mjs por ser script standalone), imagens da Task 3.
- Produces:
  - `CATEGORIAS: { slug, nome, descricao }[]` em `src/lib/categorias.ts`
  - Collection `products` com frontmatter `{ title, category, description, featured, sortOrder, images[{src,alt}], variants[{sku,size,color?,cost,price}] }`
  - 27 arquivos `src/content/products/<slug>.md`

- [ ] **Step 1: Escrever categorias.ts**

```ts
export const CATEGORIAS = [
  { slug: 'bandejas-de-vidro', nome: 'Bandejas de Vidro', descricao: 'Espelhadas, coloridas e com strass, para bancadas e aparadores.' },
  { slug: 'bandejas-laqueadas', nome: 'Bandejas Laqueadas', descricao: 'Laca acetinada em tons neutros, do vanilla ao preto.' },
  { slug: 'bandejas-marmorizadas', nome: 'Bandejas Marmorizadas', descricao: 'Padrões marmorizados com veios dourados, prata e rosê.' },
  { slug: 'bandejas-de-ferro', nome: 'Bandejas de Ferro e Espelho', descricao: 'Estrutura metálica com base espelhada, presença e leveza.' },
  { slug: 'bandejas-em-fibras', nome: 'Bandejas em Fibras Naturais', descricao: 'Croco, rattan e palha para ambientes acolhedores.' },
  { slug: 'bandejas-de-madeira', nome: 'Bandejas de Madeira', descricao: 'Madeira maciça com espelho, strass ou alças de couro.' },
  { slug: 'bandejas-organicas', nome: 'Bandejas Orgânicas', descricao: 'Formas fluidas em fibra natural, couro e metal.' },
  { slug: 'espelhos', nome: 'Espelhos Orgânicos', descricao: 'Espelhos de parede com moldura de madeira em formas orgânicas.' },
] as const;

export type CategoriaSlug = (typeof CATEGORIAS)[number]['slug'];
```

- [ ] **Step 2: Escrever content.config.ts**

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORIAS } from './lib/categorias';

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(3),
      category: z.enum(CATEGORIAS.map((c) => c.slug) as [string, ...string[]]),
      description: z.string().min(40),
      featured: z.boolean().default(false),
      sortOrder: z.number().int().default(999),
      images: z.array(z.object({ src: image(), alt: z.string().min(3) })).min(1),
      variants: z
        .array(
          z.object({
            sku: z.string().min(2),
            size: z.string().min(2),
            color: z.string().optional(),
            cost: z.number().positive(), // nunca renderizado
            price: z.number().int().positive(),
          }),
        )
        .min(1),
    }),
});

export const collections = { products };
```

- [ ] **Step 3: Escrever o gerador com o catálogo completo**

`tools/gerar-catalogo.mjs`. Os dados abaixo vêm do PDF do fornecedor (custos) e cobrem os 200+ códigos agrupados em 27 produtos. O gerador calcula o preço pela regra 2,5x, descobre as imagens existentes em `src/assets/products/<slug>/` e escreve os .md.

```js
// Gera src/content/products/*.md e docs/tabela-precos.md a partir dos dados do catálogo do fornecedor.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Mesma regra de src/lib/preco.ts (duplicada aqui porque este script roda fora do build).
const precoSugerido = (custo) => {
  let v = Math.ceil(custo * 2.5);
  while (v % 10 !== 9) v += 1;
  return v;
};
const v = (sku, tamanho, cor, custo) => ({ sku, tamanho, cor, custo });
const porCores = (tam, custo, cores) => Object.entries(cores).map(([cor, sku]) => v(sku, tam, cor, custo));

const MARM_PADROES = [
  ['Preto com dourado', 2100], ['Preto com prata', 2105], ['Branco com rosê', 2110],
  ['Branco com dourado', 2115], ['Branco com prata', 2120], ['Bege com dourado', 2125],
  ['Rosê com dourado', 2130], ['Rosê com rosê', 2135],
];
const MARM_TAM = [
  ['20x10x3 cm', 30.6], ['25x10x3 cm', 43.2], ['25x15x3 cm', 54.0], ['30x20x3 cm', 81.0], ['40x25x4 cm', 153.0],
];

const CATALOGO = [
  {
    slug: 'bandeja-redonda-vidro', titulo: 'Bandeja Redonda de Vidro', categoria: 'bandejas-de-vidro',
    descricao: 'Base redonda em vidro sobre pés de acrílico, disponível espelhada ou em cores suaves. Um clássico para perfumes e pequenos objetos.',
    variantes: [
      v('EL442', '15 cm', 'Espelhada', 14.9), v('EL443', '20 cm', 'Espelhada', 16.7),
      v('EL469D', '15 cm', 'Capuccino', 18.4), v('EL443CA', '20 cm', 'Capuccino', 21.2),
      v('EL468D', '15 cm', 'Preta', 18.4), v('EL443PT', '20 cm', 'Preta', 21.2),
      v('EL467D', '15 cm', 'Branca', 18.4), v('EL443BR', '20 cm', 'Branca', 21.2),
    ],
  },
  {
    slug: 'bandeja-quadrada-espelhada', titulo: 'Bandeja Quadrada Espelhada', categoria: 'bandejas-de-vidro',
    descricao: 'Quadrada e espelhada, com pés de acrílico. Compacta, valoriza cantos de bancada e lavabos.',
    variantes: [v('EL421', '15x15 cm', 'Espelhada', 16.1)],
  },
  {
    slug: 'bandeja-barca-vidro', titulo: 'Bandeja Barca de Vidro', categoria: 'bandejas-de-vidro',
    descricao: 'Formato de barca com bordas lapidadas e pé central discreto. Leveza para aparadores e mesas de apoio.',
    variantes: [
      v('EL431', '12x22x1,5 cm', 'Espelhada', 18.5), v('EL424', '12x22x1,5 cm', 'Capuccino', 21.3),
      v('EL432', '12x22x1,5 cm', 'Preta', 21.3), v('EL433', '12x22x1,5 cm', 'Branca', 21.3),
      v('EL427', '12x22x1,5 cm', 'Fumê', 21.3), v('EL425', '12x22x1,5 cm', 'Champanhe', 21.3),
    ],
  },
  {
    slug: 'bandeja-retangular-vidro', titulo: 'Bandeja Retangular de Vidro', categoria: 'bandejas-de-vidro',
    descricao: 'Retangular em vidro com pés de acrílico, em seis acabamentos. A base certa para compor kits de banheiro e quarto.',
    variantes: [
      v('EL450', '12x22x2 cm', 'Espelhada', 16.1),
      ...porCores('12x22x2 cm', 18.4, { Branca: 'EL467', Preta: 'EL468', Capuccino: 'EL469', Champanhe: 'EL471', 'Fumê': 'EL472' }),
    ],
  },
  {
    slug: 'bandeja-strass-vidro', titulo: 'Bandeja de Vidro com Strass', categoria: 'bandejas-de-vidro',
    descricao: 'Borda cravejada de strass dourado ou prata sobre base de vidro. Brilho pontual para ocasiões especiais.',
    variantes: [
      v('EL460D', '12x22x2 cm', 'Espelhada, strass dourado', 26.1), v('EL460P', '12x22x2 cm', 'Espelhada, strass prata', 26.1),
      v('EL462D', '12x22x2 cm', 'Branca, strass dourado', 26.1), v('EL462P', '12x22x2 cm', 'Branca, strass prata', 26.1),
      v('EL463D', '12x22x2 cm', 'Capuccino, strass dourado', 26.1), v('EL463P', '12x22x2 cm', 'Capuccino, strass prata', 26.1),
      v('EL465D', '12x22x2 cm', 'Preta, strass dourado', 26.1), v('EL465P', '12x22x2 cm', 'Preta, strass prata', 26.1),
    ],
  },
  {
    slug: 'bandeja-pes-classicos', titulo: 'Bandeja com Pés Clássicos', categoria: 'bandejas-de-vidro', destaque: true,
    descricao: 'Base de vidro sobre pés metálicos ornamentados, em quatro acabamentos de metal. Presença clássica para o centro da mesa.',
    variantes: [
      ...porCores('12x22x2 cm', 43.6, {
        'Espelhada, pés dourados': 'EL600', 'Espelhada, pés prata': 'EL601', 'Espelhada, pés rosê': 'EL618', 'Espelhada, pés cobre': 'EL610',
        'Preta, pés dourados': 'EL605', 'Preta, pés prata': 'EL604', 'Preta, pés rosê': 'EL620', 'Preta, pés cobre': 'EL612',
        'Bege, pés dourados': 'EL607', 'Bege, pés prata': 'EL613', 'Bege, pés rosê': 'EL617', 'Bege, pés cobre': 'EL606',
        'Branca, pés dourados': 'EL609', 'Branca, pés prata': 'EL608', 'Branca, pés rosê': 'EL615', 'Branca, pés cobre': 'EL611',
      }),
    ],
  },
  {
    slug: 'bandeja-alcas-metal', titulo: 'Bandeja de Vidro com Alças', categoria: 'bandejas-de-vidro',
    descricao: 'Vidro com alças metálicas retas em dourado, prata, rosê ou cobre. Feita para servir com elegância.',
    variantes: [
      ...porCores('14x22x5 cm', 41.6, {
        'Branca, alças douradas': 'EL911', 'Branca, alças prata': 'EL910', 'Branca, alças rosê': 'EL912', 'Branca, alças cobre': 'EL913',
        'Preta, alças douradas': 'EL916', 'Preta, alças prata': 'EL915', 'Preta, alças rosê': 'EL925', 'Preta, alças cobre': 'EL926',
        'Capuccino, alças douradas': 'EL917', 'Capuccino, alças prata': 'EL927', 'Capuccino, alças rosê': 'EL918', 'Capuccino, alças cobre': 'EL919',
        'Espelhada, alças douradas': 'EL909', 'Espelhada, alças prata': 'EL907', 'Espelhada, alças rosê': 'EL923', 'Espelhada, alças cobre': 'EL906',
      }),
    ],
  },
  {
    slug: 'bandeja-moldura', titulo: 'Bandeja Moldura', categoria: 'bandejas-de-vidro',
    descricao: 'Borda em moldura elevada e pés de acrílico. Estrutura firme com estética de porta-retrato.',
    variantes: porCores('12x22x2,3 cm', 31.45, { Espelhada: 'EL3000', Capuccino: 'EL3001', Preta: 'EL3003', Branca: 'EL3004' }),
  },
  {
    slug: 'bandeja-dobrada', titulo: 'Bandeja Dobrada de Vidro', categoria: 'bandejas-de-vidro',
    descricao: 'Peça única de vidro dobrado em U, sem emendas aparentes. Minimalismo funcional para bancadas.',
    variantes: porCores('12x22x2,5 cm', 19.9, { Espelhada: 'EL4000', Preta: 'EL4001', Branca: 'EL4002', Capuccino: 'EL4003' }),
  },
  {
    slug: 'bandeja-laqueada', titulo: 'Bandeja Laqueada', categoria: 'bandejas-laqueadas',
    descricao: 'Caixa laqueada de bordas altas em cinco tons neutros e cinco tamanhos. A linha mais versátil da coleção.',
    variantes: [
      ...porCores('20x10x3 cm', 27.0, { Vanilla: 'AN1102', Preto: 'AN1103', 'Off-white': 'AN1101', Branco: 'AN1104', Cinza: 'AN1105' }),
      ...porCores('25x10x3 cm', 37.8, { Vanilla: 'AN1108', Preto: 'AN1109', 'Off-white': 'AN1107', Branco: 'AN1110', Cinza: 'AN1111' }),
      ...porCores('25x15x3 cm', 46.8, { Vanilla: 'AN1116', Preto: 'AN1113', 'Off-white': 'AN1115', Branco: 'AN1114', Cinza: 'AN1117' }),
      ...porCores('30x20x3 cm', 63.0, { Vanilla: 'AN1122', Preto: 'AN1119', 'Off-white': 'AN1121', Branco: 'AN1120', Cinza: 'AN1123' }),
      ...porCores('40x25x4 cm', 144.0, { Vanilla: 'AN1128', Preto: 'AN1125', 'Off-white': 'AN1127', Branco: 'AN1126', Cinza: 'AN1129' }),
    ],
  },
  {
    slug: 'bandeja-box-espelhada', titulo: 'Bandeja Box Espelhada', categoria: 'bandejas-laqueadas',
    descricao: 'Bordas altas totalmente espelhadas, do tamanho de apoio ao formato de centro de mesa.',
    variantes: [
      v('AN1100', '20x10x3 cm', 'Espelho', 23.4), v('AN1106', '25x10x3 cm', 'Espelho', 28.8),
      v('AN1112', '25x15x3 cm', 'Espelho', 39.6), v('AN1118', '30x20x3 cm', 'Espelho', 54.0),
      v('AN1124', '40x25x4 cm', 'Espelho', 117.0),
    ],
  },
  {
    slug: 'bandeja-marmorizada', titulo: 'Bandeja Marmorizada', categoria: 'bandejas-marmorizadas', destaque: true,
    descricao: 'Acabamento marmorizado feito à mão com veios metálicos, em oito combinações de cor. Cada peça sai única.',
    variantes: MARM_PADROES.flatMap(([cor, base]) => MARM_TAM.map(([tam, custo], i) => v(`AN${base + i}`, tam, cor, custo))),
  },
  {
    slug: 'bandeja-ferro-espelho', titulo: 'Bandeja de Ferro com Espelho', categoria: 'bandejas-de-ferro',
    descricao: 'Estrutura vazada de ferro com base espelhada, do tamanho compacto ao formato bar. Dourado, prata ou preto.',
    variantes: [
      ...porCores('12x22x6 cm', 52.0, { Dourado: 'F1095', Prata: 'F3095', Preto: 'F5095' }),
      ...porCores('12x30x6 cm', 59.9, { Dourado: 'F1096', Prata: 'F3096', Preto: 'F5096' }),
      ...porCores('20x30x6 cm', 69.9, { Dourado: 'F1097', Prata: 'F3097', Preto: 'F5097' }),
      ...porCores('25x45x7 cm', 99.9, { Dourado: 'F1098', Prata: 'F3098', Preto: 'F5098' }),
      ...porCores('30x50x7 cm', 119.9, { Dourado: 'F1099', Prata: 'F3099', Preto: 'F5099' }),
    ],
  },
  {
    slug: 'bandeja-organica-metal', titulo: 'Bandeja Orgânica de Metal', categoria: 'bandejas-organicas',
    descricao: 'Contorno orgânico em metal com base espelhada e pés esféricos. Escultural e funcional.',
    variantes: porCores('16x27,5x4,5 cm', 49.95, { Dourado: 'F1119', Prata: 'F3119', Cobre: 'F4119', Preta: 'F5119' }),
  },
  {
    slug: 'bandeja-croco', titulo: 'Bandeja Croco', categoria: 'bandejas-em-fibras',
    descricao: 'Revestimento em textura croco com espelho interno e pés metálicos. Preto, tabaco ou marfin.',
    variantes: [
      ...porCores('12x23x3,5 cm', 50.4, { 'Croco preto': 'RB1000', 'Croco tabaco': 'RB1001', 'Croco marfin': 'RB1002' }),
      ...porCores('12x28x3,5 cm', 57.6, { 'Croco preto': 'RB1010', 'Croco tabaco': 'RB1011', 'Croco marfin': 'RB1012' }),
      ...porCores('15x30x3,5 cm', 64.8, { 'Croco preto': 'RB1020', 'Croco tabaco': 'RB1021', 'Croco marfin': 'RB1022' }),
    ],
  },
  {
    slug: 'bandeja-luma', titulo: 'Bandeja Luma', categoria: 'bandejas-em-fibras',
    descricao: 'Fibra trançada com espelho interno, do branco pérola ao rattan. Textura e aconchego no mesmo gesto.',
    variantes: [
      ...porCores('12x23x3,5 cm', 50.4, { 'Branco pérola': 'RB1003', Rattan: 'RB1004', Palha: 'RB1005' }),
      ...porCores('12x28x3,5 cm', 57.6, { 'Branco pérola': 'RB1013', Rattan: 'RB1014', Palha: 'RB1015' }),
      ...porCores('15x30x3,5 cm', 64.8, { 'Branco pérola': 'RB1023', Rattan: 'RB1024', Palha: 'RB1025' }),
    ],
  },
  {
    slug: 'bandeja-oval-fibra', titulo: 'Bandeja Oval em Fibra', categoria: 'bandejas-em-fibras', destaque: true,
    descricao: 'Oval de cantos contínuos em fibra natural com base espelhada. Três tamanhos que se sobrepõem em composição.',
    variantes: [
      ...porCores('12x28x3,5 cm', 57.6, { 'Branco pérola': 'RB2000', Palha: 'RB2003', Rattan: 'RB2006' }),
      ...porCores('14x32x3,5 cm', 66.6, { 'Branco pérola': 'RB2001', Palha: 'RB2004', Rattan: 'RB2007' }),
      ...porCores('16x37x3,5 cm', 77.4, { 'Branco pérola': 'RB2002', Palha: 'RB2005', Rattan: 'RB2008' }),
    ],
  },
  {
    slug: 'bandeja-madeira-pes', titulo: 'Bandeja de Madeira com Pés', categoria: 'bandejas-de-madeira',
    descricao: 'Madeira maciça sobre pés torneados, com opções de friso ou fundo espelhado. Rusticidade bem acabada.',
    variantes: [
      v('MD110', '15x15x3 cm', 'Rústica', 28.9), v('MD111', '15x15x3 cm', 'Friso espelhado', 32.35), v('MD112', '15x15x3 cm', 'Fundo espelhado', 28.9),
      v('MD113', '12x22x3 cm', 'Rústica', 31.35), v('MD114', '12x22x3 cm', 'Friso espelhado', 35.35), v('MD115', '12x22x3 cm', 'Fundo espelhado', 31.35),
      v('MD116', '12x30x3 cm', 'Rústica', 34.5), v('MD117', '12x30x3 cm', 'Friso espelhado', 39.35), v('MD118', '12x30x3 cm', 'Fundo espelhado', 34.5),
      v('MD119', '20x30x3 cm', 'Rústica', 44.1), v('MD120', '20x30x3 cm', 'Friso espelhado', 49.35), v('MD121', '20x30x3 cm', 'Fundo espelhado', 44.1),
    ],
  },
  {
    slug: 'bandeja-madeira-strass', titulo: 'Bandeja de Madeira com Strass', categoria: 'bandejas-de-madeira',
    descricao: 'Madeira com faixa de strass e pés metálicos ornamentados. O encontro do rústico com o brilho.',
    variantes: [
      ...porCores('15x20x3 cm', 51.25, { 'Strass dourado, pé ouro': 'MD141', 'Strass dourado, pé cobre velho': 'MD161', 'Strass prata, pé prata': 'MD147' }),
      ...porCores('15x25x3 cm', 56.0, { 'Strass dourado, pé ouro': 'MD142', 'Strass dourado, pé cobre velho': 'MD162', 'Strass prata, pé prata': 'MD148' }),
      ...porCores('15x30x3 cm', 62.5, { 'Strass dourado, pé ouro': 'MD143', 'Strass dourado, pé cobre velho': 'MD163', 'Strass prata, pé prata': 'MD149' }),
      ...porCores('22x32x3 cm', 72.4, { 'Strass dourado, pé ouro': 'MD144', 'Strass dourado, pé cobre velho': 'MD164', 'Strass prata, pé prata': 'MD150' }),
      ...porCores('25x40x3 cm', 85.05, { 'Strass dourado, pé ouro': 'MD145', 'Strass dourado, pé cobre velho': 'MD165', 'Strass prata, pé prata': 'MD151' }),
    ],
  },
  {
    slug: 'bandeja-rustica-vidro', titulo: 'Bandeja Rústica com Tampo de Vidro', categoria: 'bandejas-de-madeira',
    descricao: 'Laterais de madeira maciça e tampo de vidro em quatro acabamentos. Simples, honesta, durável.',
    variantes: [
      ...porCores('14x21x3 cm', 24.3, { Espelhado: 'RU1000', Capuccino: 'RU1012', Preto: 'RU1006', Branco: 'RU1009' }),
      ...porCores('14x26x3 cm', 29.7, { Espelhado: 'RU1001', Capuccino: 'RU1013', Preto: 'RU1007', Branco: 'RU1010' }),
      ...porCores('14x31x3 cm', 32.7, { Espelhado: 'RU1002', Capuccino: 'RU1014', Preto: 'RU1008', Branco: 'RU1011' }),
    ],
  },
  {
    slug: 'tabua-rustica-alcas', titulo: 'Tábua Rústica com Alças de Metal', categoria: 'bandejas-de-madeira',
    descricao: 'Prancha de madeira maciça com alças metálicas em quatro acabamentos. Para servir ou compor.',
    variantes: [
      ...porCores('12x22x1,7 cm', 32.4, { Dourada: 'RU1059', Prata: 'RU1060', Cobre: 'RU1061', 'Rosê': 'RU1062' }),
      ...porCores('12x30x1,7 cm', 36.9, { Dourada: 'RU1053', Prata: 'RU1054', Cobre: 'RU1055', 'Rosê': 'RU1057' }),
    ],
  },
  {
    slug: 'bandeja-classica-madeira', titulo: 'Bandeja Clássica de Madeira', categoria: 'bandejas-de-madeira',
    descricao: 'Madeira com cantoneiras e alças metálicas envelhecidas, nos tamanhos de centro e de cama.',
    variantes: [
      ...porCores('25x40x5 cm', 115.2, { 'Cobre velho': 'MD220', 'Ouro velho': 'MD230' }),
      ...porCores('30x45x5 cm', 123.2, { 'Cobre velho': 'MD221', 'Ouro velho': 'MD231' }),
      ...porCores('34x54x5 cm', 140.15, { 'Cobre velho': 'MD222', 'Ouro velho': 'MD232' }),
    ],
  },
  {
    slug: 'bandeja-alcas-couro', titulo: 'Bandeja com Alças de Couro', categoria: 'bandejas-de-madeira',
    descricao: 'Madeira de encaixes aparentes, cantoneiras metálicas e alças de couro. Feita para envelhecer bem.',
    variantes: [
      ...porCores('15x30x6 cm', 58.2, { 'Pé ouro velho, alça bege': 'MD401', 'Pé cobre velho, alça caramelo': 'MD402', 'Pé cobre velho, alça marrom': 'MD403' }),
      ...porCores('30x40x6 cm', 86.95, { 'Pé ouro velho, alça bege': 'MD404', 'Pé cobre velho, alça caramelo': 'MD405', 'Pé cobre velho, alça marrom': 'MD406' }),
      ...porCores('30x45x6 cm', 92.0, { 'Pé ouro velho, alça bege': 'MD407', 'Pé cobre velho, alça caramelo': 'MD408', 'Pé cobre velho, alça marrom': 'MD409' }),
      ...porCores('30x50x6 cm', 97.0, { 'Pé ouro velho, alça bege': 'MD410', 'Pé cobre velho, alça caramelo': 'MD411', 'Pé cobre velho, alça marrom': 'MD412' }),
    ],
  },
  {
    slug: 'bandeja-rustica-metal', titulo: 'Bandeja Rústica com Detalhe de Metal', categoria: 'bandejas-de-madeira',
    descricao: 'Madeira avermelhada com friso metálico trabalhado na lateral. Peça única da linha rústica.',
    variantes: [v('MD400', '14x25x4 cm', undefined, 39.9)],
  },
  {
    slug: 'bandeja-organica-fibra', titulo: 'Bandeja Orgânica em Fibra Natural', categoria: 'bandejas-organicas', destaque: true,
    descricao: 'Formas fluidas de inspiração orgânica em fibra natural com base espelhada. Sete formatos exclusivos.',
    variantes: [
      v('MD501', '23x36x4 cm', 'Formato gota', 88.6), v('MD502', '35x52x4 cm', 'Formato onda', 145.6),
      v('MD503', '40x40x4 cm', 'Formato pétala', 125.0), v('MD504', '35x53x4 cm', 'Formato oval alongado', 136.2),
      v('MD505', '38x53x4 cm', 'Formato nuvem', 155.8), v('MD506', '38x54x4 cm', 'Formato feijão', 145.6),
      v('MD507', '24x42x4 cm', 'Formato pedra', 97.0),
    ],
  },
  {
    slug: 'bandeja-organica-couro', titulo: 'Bandeja Orgânica em Couro', categoria: 'bandejas-organicas', destaque: true,
    descricao: 'Borda de couro em curvas orgânicas com base espelhada. Preta, bege ou caramelo, em três modelos e três tamanhos.',
    variantes: [['Preta', 1101], ['Bege', 1107], ['Caramelo', 1113]].flatMap(([cor, base]) =>
      [['Modelo 2', 0], ['Modelo 4', 2], ['Modelo 6', 4]].flatMap(([modelo, off]) =>
        [['12x25 cm', 40.8, 0], ['15x30 cm', 44.2, 100], ['30x40 cm', 93.5, 200]].map(([tam, custo, cent]) =>
          v(`OR${base + off + cent}`, tam, `${cor}, ${modelo.toLowerCase()}`, custo),
        ),
      ),
    ),
  },
  {
    slug: 'espelho-organico', titulo: 'Espelho Orgânico de Parede', categoria: 'espelhos', destaque: true,
    descricao: 'Espelho de parede com moldura de madeira em contorno orgânico. Três desenhos, dois tamanhos.',
    variantes: [
      v('MD503PG', '70x47x3 cm', 'Desenho 1', 189.2), v('MD503PM', '49x34x3 cm', 'Desenho 1', 129.0),
      v('MD505PG', '70x47x3 cm', 'Desenho 2', 189.2), v('MD505PM', '49x34x3 cm', 'Desenho 2', 129.0),
      v('MD507PG', '70x47x3 cm', 'Desenho 3', 189.2), v('MD507PM', '49x34x3 cm', 'Desenho 3', 129.0),
    ],
  },
];

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR_MD = path.join(RAIZ, 'src/content/products');
mkdirSync(DIR_MD, { recursive: true });

const yamlStr = (s) => `"${String(s).replaceAll('"', '\\"')}"`;
const linhasTabela = ['# Tabela de preços para validação', '', 'Gerada por tools/gerar-catalogo.mjs. Preço = custo x 2,5 arredondado para cima até terminar em 9.', '', '| Produto | SKU | Variação | Custo (R$) | Preço (R$) |', '|---|---|---|---|---|'];
const semImagem = [];

CATALOGO.forEach((p, idx) => {
  const dirImgs = path.join(RAIZ, 'src/assets/products', p.slug);
  let imagens = [];
  try {
    imagens = readdirSync(dirImgs).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  } catch { /* pasta ausente */ }
  if (imagens.length === 0) { semImagem.push(p.slug); return; }

  const fm = [
    '---',
    `title: ${yamlStr(p.titulo)}`,
    `category: ${p.categoria}`,
    `description: ${yamlStr(p.descricao)}`,
    `featured: ${Boolean(p.destaque)}`,
    `sortOrder: ${(idx + 1) * 10}`,
    'images:',
    ...imagens.flatMap((f, i) => [
      `  - src: ../../assets/products/${p.slug}/${f}`,
      `    alt: ${yamlStr(`${p.titulo}, vista ${i + 1}`)}`,
    ]),
    'variants:',
    ...p.variantes.flatMap((va) => {
      const preco = precoSugerido(va.custo);
      linhasTabela.push(`| ${p.titulo} | ${va.sku} | ${[va.tamanho, va.cor].filter(Boolean).join(', ')} | ${va.custo.toFixed(2).replace('.', ',')} | ${preco} |`);
      return [
        `  - sku: ${yamlStr(va.sku)}`,
        `    size: ${yamlStr(va.tamanho)}`,
        ...(va.cor ? [`    color: ${yamlStr(va.cor)}`] : []),
        `    cost: ${va.custo}`,
        `    price: ${preco}`,
      ];
    }),
    '---',
    '',
  ].join('\n');
  writeFileSync(path.join(DIR_MD, `${p.slug}.md`), fm);
});

writeFileSync(path.join(RAIZ, 'docs/tabela-precos.md'), linhasTabela.join('\n') + '\n');
if (semImagem.length) {
  console.error(`ERRO: produtos sem imagem em src/assets/products/: ${semImagem.join(', ')}`);
  process.exit(1);
}
console.log(`OK: ${CATALOGO.length} produtos gerados.`);
```

- [ ] **Step 4: Rodar o gerador e o build**

```bash
node tools/gerar-catalogo.mjs
ls src/content/products | wc -l
npm run check && npm run build
```
Esperado: `OK: 27 produtos gerados.`; 27 arquivos; build sem erros (o schema valida cada produto). Se o gerador apontar produto sem imagem, voltar à Task 3.

- [ ] **Step 5: Commit**

```bash
git add src/lib/categorias.ts src/content.config.ts tools/gerar-catalogo.mjs src/content/products docs/tabela-precos.md
git commit -m "feat: catálogo completo com 27 produtos, schema e gerador"
```

---

### Task 5: Design tokens, layout base, Header, Footer e SEO

**Files:**
- Create: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/SEO.astro`

**Interfaces:**
- Consumes: `SITE` de `src/site.config.ts`, `linkWhatsApp`/`mensagemPedido`, `CATEGORIAS`.
- Produces: `<Base titulo="..." descricao="..." jsonLd={objeto?}>` com slot; tokens CSS `--creme`, `--marfim`, `--dourado`, `--dourado-escuro`, `--marrom`, `--grafite`; classes utilitárias `.container`, `.btn`, `.btn-ouro`, `.titulo-secao`.

- [ ] **Step 1: Escrever global.css**

```css
:root {
  --creme: #f6f1e7;
  --marfim: #fcfaf5;
  --dourado: #a6884c;
  --dourado-escuro: #6f5a2e;
  --marrom: #3d3126;
  --grafite: #211b14;
  --fonte-titulo: 'Cormorant Garamond', Georgia, serif;
  --fonte-corpo: 'Jost', 'Helvetica Neue', sans-serif;
  --fonte-script: 'Great Vibes', cursive;
}
* { box-sizing: border-box; margin: 0; }
html { scroll-behavior: smooth; }
body { background: var(--creme); color: var(--marrom); font-family: var(--fonte-corpo); font-size: 1.0625rem; line-height: 1.6; }
img { max-width: 100%; height: auto; display: block; }
a { color: inherit; }
h1, h2, h3 { font-family: var(--fonte-titulo); font-weight: 600; line-height: 1.15; color: var(--grafite); }
.container { max-width: 72rem; margin-inline: auto; padding-inline: 1.25rem; }
.titulo-secao { font-size: clamp(1.75rem, 4vw, 2.5rem); text-align: center; margin-bottom: 0.5rem; }
.subtitulo-secao { text-align: center; color: var(--dourado-escuro); letter-spacing: 0.12em; text-transform: uppercase; font-size: 0.8rem; margin-bottom: 2rem; }
.btn { display: inline-block; padding: 0.8rem 2rem; border: 1px solid var(--grafite); color: var(--grafite); text-decoration: none; letter-spacing: 0.1em; text-transform: uppercase; font-size: 0.85rem; transition: all 0.2s ease; }
.btn:hover { background: var(--grafite); color: var(--marfim); }
.btn-ouro { background: var(--grafite); color: var(--marfim); border-color: var(--grafite); }
.btn-ouro:hover { background: var(--dourado-escuro); border-color: var(--dourado-escuro); }
.script { font-family: var(--fonte-script); color: var(--dourado-escuro); font-weight: 400; }
```

- [ ] **Step 2: Escrever SEO.astro**

```astro
---
import { SITE } from '../site.config';
interface Props { titulo?: string; descricao?: string; jsonLd?: object }
const { titulo, descricao = SITE.descricao, jsonLd } = Astro.props;
const tituloCompleto = titulo ? `${titulo} | ${SITE.nome}` : `${SITE.nome} | ${SITE.tagline}`;
---
<title>{tituloCompleto}</title>
<meta name="description" content={descricao} />
<meta property="og:title" content={tituloCompleto} />
<meta property="og:description" content={descricao} />
<meta property="og:type" content="website" />
<meta property="og:locale" content="pt_BR" />
{jsonLd && <script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />}
```

- [ ] **Step 3: Escrever Header.astro e Footer.astro**

`Header.astro`:
```astro
---
import { SITE } from '../site.config';
import { linkWhatsApp } from '../lib/whatsapp';
const links = [
  { href: '/colecao', rotulo: 'Coleção' },
  { href: '/ambientes', rotulo: 'Ambientes' },
  { href: '/sobre', rotulo: 'Sobre' },
];
const atual = Astro.url.pathname;
---
<header class="topo">
  <div class="container barra">
    <a href="/" class="marca" aria-label={SITE.nome}>
      <span class="marca-nome">EDLAINE</span>
      <span class="marca-sub">Concept Decor</span>
    </a>
    <nav aria-label="Navegação principal">
      {links.map((l) => (
        <a href={l.href} aria-current={atual.startsWith(l.href) ? 'page' : undefined}>{l.rotulo}</a>
      ))}
      <a class="btn btn-ouro btn-topo" href={linkWhatsApp('Olá! Vim pelo site da EDLAINE Concept Decor.')} target="_blank" rel="noopener">WhatsApp</a>
    </nav>
  </div>
</header>
<style>
  .topo { background: var(--marfim); border-bottom: 1px solid color-mix(in srgb, var(--dourado) 35%, transparent); }
  .barra { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding-block: 1rem; }
  .marca { text-decoration: none; display: grid; line-height: 1.1; }
  .marca-nome { font-family: var(--fonte-titulo); font-size: 1.6rem; letter-spacing: 0.35em; color: var(--grafite); }
  .marca-sub { font-size: 0.62rem; letter-spacing: 0.5em; text-transform: uppercase; color: var(--dourado-escuro); }
  nav { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; }
  nav a:not(.btn) { text-decoration: none; font-size: 0.9rem; letter-spacing: 0.08em; text-transform: uppercase; }
  nav a[aria-current='page'] { color: var(--dourado-escuro); }
  .btn-topo { padding: 0.5rem 1.2rem; }
</style>
```

`Footer.astro`:
```astro
---
import { SITE } from '../site.config';
import { linkWhatsApp } from '../lib/whatsapp';
const ano = new Date().getFullYear();
---
<footer class="rodape">
  <div class="container grade">
    <div>
      <p class="marca-nome">EDLAINE</p>
      <p class="marca-sub">Concept Decor</p>
      <p class="frase script">Design que inspira. Ambientes que encantam.</p>
    </div>
    <nav aria-label="Rodapé">
      <a href="/colecao">Coleção</a>
      <a href="/ambientes">Ambientes</a>
      <a href="/sobre">Sobre</a>
    </nav>
    <div>
      <p><a href={linkWhatsApp('Olá! Vim pelo site da EDLAINE Concept Decor.')} target="_blank" rel="noopener">WhatsApp</a></p>
      <p><a href={SITE.instagramUrl} target="_blank" rel="noopener">Instagram</a></p>
      <p>{SITE.regiao}</p>
    </div>
  </div>
  <p class="container credito">© {ano} {SITE.nome}. Todos os direitos reservados.</p>
</footer>
<style>
  .rodape { background: var(--grafite); color: var(--creme); margin-top: 4rem; padding-block: 3rem 1.5rem; }
  .grade { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
  .marca-nome { font-family: var(--fonte-titulo); font-size: 1.4rem; letter-spacing: 0.35em; }
  .marca-sub { font-size: 0.6rem; letter-spacing: 0.5em; text-transform: uppercase; color: var(--dourado); }
  .frase { font-size: 1.4rem; margin-top: 0.75rem; color: var(--dourado); }
  nav { display: grid; gap: 0.5rem; align-content: start; }
  a { color: var(--creme); text-decoration: none; }
  a:hover { color: var(--dourado); }
  .credito { margin-top: 2.5rem; font-size: 0.8rem; color: color-mix(in srgb, var(--creme) 60%, transparent); }
</style>
```

- [ ] **Step 4: Escrever Base.astro e trocar a index provisória**

`src/layouts/Base.astro`:
```astro
---
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/great-vibes/400.css';
import '../styles/global.css';
import Footer from '../components/Footer.astro';
import Header from '../components/Header.astro';
import SEO from '../components/SEO.astro';
interface Props { titulo?: string; descricao?: string; jsonLd?: object }
---
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <SEO {...Astro.props} />
  </head>
  <body>
    <Header />
    <main><slot /></main>
    <Footer />
  </body>
</html>
```

Atualizar `src/pages/index.astro` para usar o layout (conteúdo real vem na Task 8):
```astro
---
import Base from '../layouts/Base.astro';
---
<Base>
  <section class="container" style="padding-block: 4rem;">
    <h1>EDLAINE Concept Decor</h1>
  </section>
</Base>
```

- [ ] **Step 5: Verificar e commitar**

```bash
npm run check && npm run build
```
Esperado: sem erros.

```bash
git add src/styles src/layouts src/components/Header.astro src/components/Footer.astro src/components/SEO.astro src/pages/index.astro
git commit -m "feat: layout base, header, footer e SEO com identidade da marca"
```

---

### Task 6: Cards de produto e páginas de coleção

**Files:**
- Create: `src/components/ProductCard.astro`, `src/components/CategoryNav.astro`, `src/pages/colecao/index.astro`, `src/pages/colecao/[categoria].astro`

**Interfaces:**
- Consumes: collection `products`, `CATEGORIAS`, `menorPreco`, `formatarPreco`.
- Produces: `<ProductCard produto={CollectionEntry<'products'>} />`; rotas `/colecao` e `/colecao/<slug-da-categoria>`.

- [ ] **Step 1: Escrever ProductCard.astro**

```astro
---
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import { formatarPreco, menorPreco } from '../lib/preco';
interface Props { produto: CollectionEntry<'products'> }
const { produto } = Astro.props;
const capa = produto.data.images[0];
const preco = formatarPreco(menorPreco(produto.data.variants));
const unico = produto.data.variants.length === 1;
---
<a class="card" href={`/produto/${produto.id}`}>
  <div class="moldura"><Image src={capa.src} alt={capa.alt} width={640} widths={[320, 640]} sizes="(max-width: 640px) 50vw, 300px" /></div>
  <h3>{produto.data.title}</h3>
  <p class="preco">{unico ? preco : `a partir de ${preco}`}</p>
</a>
<style>
  .card { text-decoration: none; display: grid; gap: 0.5rem; }
  .moldura { background: var(--marfim); aspect-ratio: 1; display: grid; place-items: center; padding: 1.25rem; border: 1px solid color-mix(in srgb, var(--dourado) 20%, transparent); transition: border-color 0.2s ease; }
  .card:hover .moldura { border-color: var(--dourado); }
  .moldura :global(img) { object-fit: contain; max-height: 100%; }
  h3 { font-size: 1.15rem; font-weight: 500; }
  .preco { color: var(--dourado-escuro); font-size: 0.9rem; letter-spacing: 0.04em; }
</style>
```

- [ ] **Step 2: Escrever CategoryNav.astro**

```astro
---
import { CATEGORIAS } from '../lib/categorias';
interface Props { ativa?: string }
const { ativa } = Astro.props;
---
<nav class="cats" aria-label="Categorias">
  <a href="/colecao" aria-current={!ativa ? 'page' : undefined}>Tudo</a>
  {CATEGORIAS.map((c) => (
    <a href={`/colecao/${c.slug}`} aria-current={ativa === c.slug ? 'page' : undefined}>{c.nome}</a>
  ))}
</nav>
<style>
  .cats { display: flex; gap: 0.5rem 1.5rem; flex-wrap: wrap; justify-content: center; margin-block: 1.5rem 2.5rem; }
  a { text-decoration: none; font-size: 0.85rem; letter-spacing: 0.08em; text-transform: uppercase; padding-bottom: 0.2rem; border-bottom: 1px solid transparent; }
  a[aria-current='page'] { color: var(--dourado-escuro); border-color: var(--dourado); }
</style>
```

- [ ] **Step 3: Escrever as páginas de coleção**

`src/pages/colecao/index.astro`:
```astro
---
import { getCollection } from 'astro:content';
import CategoryNav from '../../components/CategoryNav.astro';
import ProductCard from '../../components/ProductCard.astro';
import Base from '../../layouts/Base.astro';
const produtos = (await getCollection('products')).sort((a, b) => a.data.sortOrder - b.data.sortOrder);
---
<Base titulo="Coleção" descricao="Todas as peças da EDLAINE Concept Decor: bandejas, espelhos e objetos decorativos.">
  <section class="container" style="padding-block: 3rem;">
    <h1 class="titulo-secao">Coleção</h1>
    <p class="subtitulo-secao">Peças selecionadas com curadoria especial</p>
    <CategoryNav />
    <div class="grade">{produtos.map((p) => <ProductCard produto={p} />)}</div>
  </section>
</Base>
<style>
  .grade { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); }
</style>
```

`src/pages/colecao/[categoria].astro`:
```astro
---
import { getCollection } from 'astro:content';
import CategoryNav from '../../components/CategoryNav.astro';
import ProductCard from '../../components/ProductCard.astro';
import { CATEGORIAS } from '../../lib/categorias';
import Base from '../../layouts/Base.astro';

export async function getStaticPaths() {
  return CATEGORIAS.map((c) => ({ params: { categoria: c.slug }, props: { info: c } }));
}
const { info } = Astro.props;
const produtos = (await getCollection('products', (p) => p.data.category === info.slug))
  .sort((a, b) => a.data.sortOrder - b.data.sortOrder);
---
<Base titulo={info.nome} descricao={info.descricao}>
  <section class="container" style="padding-block: 3rem;">
    <h1 class="titulo-secao">{info.nome}</h1>
    <p class="subtitulo-secao">{info.descricao}</p>
    <CategoryNav ativa={info.slug} />
    <div class="grade">{produtos.map((p) => <ProductCard produto={p} />)}</div>
  </section>
</Base>
<style>
  .grade { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); }
</style>
```

- [ ] **Step 4: Verificar e commitar**

```bash
npm run check && npm run build
ls dist/colecao
```
Esperado: build ok; `dist/colecao/` contém `index.html` e uma pasta por categoria (8).

```bash
git add src/components/ProductCard.astro src/components/CategoryNav.astro src/pages/colecao
git commit -m "feat: páginas de coleção com navegação por categoria"
```

---

### Task 7: Página de produto com seletor de variações e WhatsApp

**Files:**
- Create: `src/pages/produto/[slug].astro`, `src/components/VariantSelector.astro`, `src/components/Lightbox.astro`

**Interfaces:**
- Consumes: collection `products`, `formatarPreco`, `mensagemPedido`, `linkWhatsApp`, `ProductCard`.
- Produces: rota `/produto/<slug>`. Contrato do DOM para os testes e2e: `#preco-atual` (texto do preço), `#btn-whatsapp` (link do pedido), `#seletor-variacao` (select), `data-variantes` (JSON serializado no select).

- [ ] **Step 1: Escrever VariantSelector.astro**

```astro
---
import { formatarPreco } from '../lib/preco';
import { linkWhatsApp, mensagemPedido } from '../lib/whatsapp';
import { SITE } from '../site.config';
interface Variante { sku: string; size: string; color?: string; price: number }
interface Props { titulo: string; variantes: Variante[] }
const { titulo, variantes } = Astro.props;
const inicial = variantes[0];
const dados = variantes.map((va) => ({
  sku: va.sku,
  rotulo: [va.size, va.color].filter(Boolean).join(', '),
  preco: va.price,
  precoFmt: formatarPreco(va.price),
  link: linkWhatsApp(mensagemPedido({ titulo, tamanho: va.size, cor: va.color, preco: formatarPreco(va.price) })),
}));
---
<div class="compra">
  <p class="preco" id="preco-atual">{dados[0].precoFmt}</p>
  {variantes.length > 1 && (
    <label>
      Variação
      <select id="seletor-variacao" data-variantes={JSON.stringify(dados)}>
        {dados.map((d, i) => <option value={i}>{`${d.rotulo} (${d.precoFmt})`}</option>)}
      </select>
    </label>
  )}
  {variantes.length === 1 && <p class="unica">{dados[0].rotulo}</p>}
  <a class="btn btn-ouro" id="btn-whatsapp" href={dados[0].link} target="_blank" rel="noopener">Pedir pelo WhatsApp</a>
  <p class="nota">Atendimento direto pelo WhatsApp. Entrega e retirada combinadas no {SITE.regiao}.</p>
</div>
<script>
  const seletor = document.getElementById('seletor-variacao') as HTMLSelectElement | null;
  if (seletor) {
    const dados = JSON.parse(seletor.dataset.variantes!) as { precoFmt: string; link: string }[];
    seletor.addEventListener('change', () => {
      const d = dados[Number(seletor.value)];
      document.getElementById('preco-atual')!.textContent = d.precoFmt;
      (document.getElementById('btn-whatsapp') as HTMLAnchorElement).href = d.link;
    });
  }
</script>
<style>
  .compra { display: grid; gap: 1rem; align-content: start; }
  .preco { font-family: var(--fonte-titulo); font-size: 2rem; color: var(--grafite); }
  label { display: grid; gap: 0.35rem; font-size: 0.85rem; letter-spacing: 0.06em; text-transform: uppercase; }
  select { padding: 0.7rem; border: 1px solid var(--dourado); background: var(--marfim); font: inherit; color: var(--marrom); }
  .unica { color: var(--dourado-escuro); }
  .nota { font-size: 0.85rem; color: color-mix(in srgb, var(--marrom) 75%, transparent); }
</style>
```

- [ ] **Step 2: Escrever Lightbox.astro**

```astro
---
import { Image } from 'astro:assets';
import type { ImageMetadata } from 'astro';
interface Props { imagens: { src: ImageMetadata; alt: string }[] }
const { imagens } = Astro.props;
---
<div class="galeria">
  <button class="principal" data-abre-lightbox aria-label="Ampliar imagem">
    <Image src={imagens[0].src} alt={imagens[0].alt} width={900} widths={[450, 900]} sizes="(max-width: 800px) 90vw, 600px" id="img-principal" />
  </button>
  {imagens.length > 1 && (
    <div class="thumbs">
      {imagens.map((img, i) => (
        <button data-thumb={i} aria-label={`Ver imagem ${i + 1}`}>
          <Image src={img.src} alt={img.alt} width={160} />
        </button>
      ))}
    </div>
  )}
</div>
<dialog id="lightbox">
  <button id="fechar-lightbox" aria-label="Fechar">×</button>
  <img id="lightbox-img" src="" alt="" />
</dialog>
<script>
  const principal = document.getElementById('img-principal') as HTMLImageElement;
  document.querySelectorAll<HTMLButtonElement>('[data-thumb]').forEach((b) => {
    b.addEventListener('click', () => {
      const img = b.querySelector('img')!;
      principal.src = img.src;
      principal.alt = img.alt;
    });
  });
  const caixa = document.getElementById('lightbox') as HTMLDialogElement;
  document.querySelector('[data-abre-lightbox]')?.addEventListener('click', () => {
    (document.getElementById('lightbox-img') as HTMLImageElement).src = principal.src;
    caixa.showModal();
  });
  document.getElementById('fechar-lightbox')?.addEventListener('click', () => caixa.close());
</script>
<style>
  .galeria { display: grid; gap: 0.75rem; }
  .principal { border: 1px solid color-mix(in srgb, var(--dourado) 25%, transparent); background: var(--marfim); padding: 1.5rem; cursor: zoom-in; display: grid; place-items: center; aspect-ratio: 1; }
  .principal :global(img) { object-fit: contain; max-height: 100%; }
  .thumbs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .thumbs button { border: 1px solid color-mix(in srgb, var(--dourado) 25%, transparent); background: var(--marfim); padding: 0.4rem; cursor: pointer; width: 5rem; }
  dialog { border: none; background: var(--grafite); padding: 1rem; max-width: min(92vw, 60rem); }
  dialog::backdrop { background: rgb(0 0 0 / 0.7); }
  #fechar-lightbox { position: absolute; top: 0.5rem; right: 0.75rem; background: none; border: none; color: var(--creme); font-size: 2rem; cursor: pointer; }
  #lightbox-img { max-height: 80vh; margin-inline: auto; object-fit: contain; }
</style>
```

- [ ] **Step 3: Escrever a página de produto**

`src/pages/produto/[slug].astro`:
```astro
---
import { getCollection } from 'astro:content';
import Lightbox from '../../components/Lightbox.astro';
import ProductCard from '../../components/ProductCard.astro';
import VariantSelector from '../../components/VariantSelector.astro';
import { CATEGORIAS } from '../../lib/categorias';
import { menorPreco } from '../../lib/preco';
import Base from '../../layouts/Base.astro';
import { SITE } from '../../site.config';

export async function getStaticPaths() {
  const produtos = await getCollection('products');
  return produtos.map((p) => ({ params: { slug: p.id }, props: { produto: p } }));
}
const { produto } = Astro.props;
const d = produto.data;
const categoria = CATEGORIAS.find((c) => c.slug === d.category)!;
const relacionados = (await getCollection('products', (p) => p.data.category === d.category && p.id !== produto.id))
  .sort((a, b) => a.data.sortOrder - b.data.sortOrder)
  .slice(0, 4);
const precos = d.variants.map((v) => v.price);
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: d.title,
  description: d.description,
  brand: { '@type': 'Brand', name: SITE.nome },
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'BRL',
    lowPrice: menorPreco(d.variants),
    highPrice: Math.max(...precos),
    offerCount: d.variants.length,
  },
};
---
<Base titulo={d.title} descricao={d.description} jsonLd={jsonLd}>
  <article class="container produto">
    <nav class="migalhas" aria-label="Você está em">
      <a href="/colecao">Coleção</a> / <a href={`/colecao/${categoria.slug}`}>{categoria.nome}</a> / <span>{d.title}</span>
    </nav>
    <div class="colunas">
      <Lightbox imagens={d.images} />
      <div>
        <h1>{d.title}</h1>
        <p class="descricao">{d.description}</p>
        <VariantSelector titulo={d.title} variantes={d.variants} />
      </div>
    </div>
    {relacionados.length > 0 && (
      <section class="relacionados">
        <h2 class="titulo-secao">Você também pode gostar</h2>
        <div class="grade">{relacionados.map((p) => <ProductCard produto={p} />)}</div>
      </section>
    )}
  </article>
</Base>
<style>
  .produto { padding-block: 2.5rem; }
  .migalhas { font-size: 0.85rem; margin-bottom: 1.5rem; color: var(--dourado-escuro); }
  .migalhas a { text-decoration: none; }
  .colunas { display: grid; gap: 2.5rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); align-items: start; }
  h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); margin-bottom: 0.75rem; }
  .descricao { margin-bottom: 1.5rem; }
  .relacionados { margin-top: 4rem; }
  .grade { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); }
</style>
```

- [ ] **Step 4: Verificar e commitar**

```bash
npm run check && npm run build
ls dist/produto | wc -l
grep -L 'application/ld+json' dist/produto/*/index.html | head
```
Esperado: build ok; 27 pastas em `dist/produto`; grep sem saída (todas as PDPs têm JSON-LD).

```bash
git add src/pages/produto src/components/VariantSelector.astro src/components/Lightbox.astro
git commit -m "feat: página de produto com variações, WhatsApp e lightbox"
```

---

### Task 8: Home

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: collection `products` (featured), `CATEGORIAS`, `ProductCard`, fotos de `src/assets/ambientes/`.

- [ ] **Step 1: Reescrever index.astro**

```astro
---
import { Image } from 'astro:assets';
import { getCollection } from 'astro:content';
import ProductCard from '../components/ProductCard.astro';
import { CATEGORIAS } from '../lib/categorias';
import { linkWhatsApp } from '../lib/whatsapp';
import Base from '../layouts/Base.astro';
import { SITE } from '../site.config';

const produtos = (await getCollection('products')).sort((a, b) => a.data.sortOrder - b.data.sortOrder);
const destaques = produtos.filter((p) => p.data.featured).slice(0, 6);
const capaDaCategoria = (slug: string) => produtos.find((p) => p.data.category === slug)?.data.images[0];
const ambientes = Object.values(
  import.meta.glob<{ default: ImageMetadata }>('../assets/ambientes/*.{jpg,jpeg,png}', { eager: true }),
).slice(0, 3);
const pilares = [
  { titulo: 'Sofisticação', texto: 'Peças que elevam a beleza do seu ambiente.' },
  { titulo: 'Exclusividade', texto: 'Produtos selecionados com curadoria especial.' },
  { titulo: 'Qualidade', texto: 'Materiais de alto padrão e acabamento impecável.' },
  { titulo: 'Vale do Itajaí', texto: 'Atendimento próximo e dedicado à nossa região.' },
];
const jsonLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.nome, description: SITE.descricao };
---
<Base jsonLd={jsonLd}>
  <section class="hero">
    {ambientes[0] && <Image class="hero-foto" src={ambientes[0].default} alt="Ambiente decorado com peças EDLAINE" width={1600} widths={[800, 1600]} sizes="100vw" loading="eager" />}
    <div class="hero-veu"></div>
    <div class="hero-conteudo container">
      <p class="hero-chapeu">Detalhes que transformam</p>
      <h1 class="script hero-titulo">seu lar em inspiração.</h1>
      <p class="hero-texto">{SITE.descricao}</p>
      <a class="btn btn-ouro" href="/colecao">Conhecer a coleção</a>
    </div>
  </section>

  <section class="container pilares">
    {pilares.map((p) => (
      <div class="pilar"><h2>{p.titulo}</h2><p>{p.texto}</p></div>
    ))}
  </section>

  <section class="container">
    <h2 class="titulo-secao">Navegue por categoria</h2>
    <p class="subtitulo-secao">Da bandeja clássica ao espelho orgânico</p>
    <div class="grade-cats">
      {CATEGORIAS.map((c) => {
        const capa = capaDaCategoria(c.slug);
        return (
          <a class="cat" href={`/colecao/${c.slug}`}>
            {capa && <Image src={capa.src} alt={capa.alt} width={480} />}
            <span>{c.nome}</span>
          </a>
        );
      })}
    </div>
  </section>

  <section class="container">
    <h2 class="titulo-secao">Destaques</h2>
    <p class="subtitulo-secao">As peças mais desejadas da coleção</p>
    <div class="grade">{destaques.map((p) => <ProductCard produto={p} />)}</div>
  </section>

  <section class="faixa-sobre">
    <div class="container">
      <h2 class="titulo-secao">Design que inspira. Ambientes que encantam.</h2>
      <p>Cada peça foi escolhida para transformar sua casa em um espaço mais bonito, acolhedor e cheio de personalidade.</p>
      <a class="btn" href="/sobre">Conheça a EDLAINE</a>
    </div>
  </section>

  {ambientes.length > 1 && (
    <section class="container">
      <h2 class="titulo-secao">Ambientes</h2>
      <p class="subtitulo-secao">Composições reais com as nossas peças</p>
      <div class="grade-amb">
        {ambientes.map((a) => <Image src={a.default} alt="Composição de ambiente com peças EDLAINE" width={640} />)}
      </div>
      <p class="centro"><a class="btn" href="/ambientes">Ver galeria completa</a></p>
    </section>
  )}

  <section class="container cta-final">
    <p class="script frase-final">Vamos decorar juntos?</p>
    <a class="btn btn-ouro" href={linkWhatsApp('Olá! Vim pelo site e quero conhecer as peças da EDLAINE.')} target="_blank" rel="noopener">Falar no WhatsApp</a>
  </section>
</Base>
<style>
  .hero { position: relative; min-height: 70vh; display: grid; align-items: center; overflow: hidden; }
  .hero-foto { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .hero-veu { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(33 27 20 / 0.75), rgb(33 27 20 / 0.25)); }
  .hero-conteudo { position: relative; color: var(--creme); padding-block: 5rem; max-width: 72rem; }
  .hero-chapeu { font-family: var(--fonte-titulo); font-size: clamp(1.6rem, 4vw, 2.6rem); color: var(--creme); }
  .hero-titulo { font-size: clamp(2.4rem, 7vw, 4.5rem); color: var(--dourado); margin-bottom: 1rem; }
  .hero-texto { max-width: 34rem; margin-bottom: 2rem; }
  .pilares { display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); padding-block: 3.5rem; text-align: center; }
  .pilar h2 { font-size: 1.2rem; color: var(--dourado-escuro); margin-bottom: 0.3rem; }
  .pilar p { font-size: 0.92rem; }
  .grade-cats { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr)); margin-bottom: 3.5rem; }
  .cat { display: grid; gap: 0.5rem; text-decoration: none; text-align: center; background: var(--marfim); padding: 1rem; border: 1px solid color-mix(in srgb, var(--dourado) 20%, transparent); }
  .cat:hover { border-color: var(--dourado); }
  .cat :global(img) { aspect-ratio: 1; object-fit: contain; }
  .cat span { font-size: 0.85rem; letter-spacing: 0.06em; text-transform: uppercase; }
  .grade { display: grid; gap: 2rem 1.5rem; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); margin-bottom: 3.5rem; }
  .faixa-sobre { background: var(--marfim); border-block: 1px solid color-mix(in srgb, var(--dourado) 30%, transparent); padding-block: 3.5rem; text-align: center; margin-bottom: 3.5rem; }
  .faixa-sobre p { max-width: 38rem; margin: 0 auto 1.5rem; }
  .grade-amb { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); margin-bottom: 1.5rem; }
  .grade-amb :global(img) { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
  .centro { text-align: center; }
  .cta-final { text-align: center; padding-block: 4rem 1rem; }
  .frase-final { font-size: clamp(2rem, 5vw, 3rem); margin-bottom: 1.5rem; }
</style>
```

- [ ] **Step 2: Verificar e commitar**

```bash
npm run check && npm run build
```
Esperado: sem erros. Conferir visualmente com `npm run dev` (hero, pilares, categorias, destaques).

```bash
git add src/pages/index.astro
git commit -m "feat: home com hero, pilares, categorias e destaques"
```

---

### Task 9: Sobre, Ambientes e 404

**Files:**
- Create: `src/pages/sobre.astro`, `src/pages/ambientes.astro`, `src/pages/404.astro`

- [ ] **Step 1: Escrever sobre.astro**

```astro
---
import Base from '../layouts/Base.astro';
import { linkWhatsApp } from '../lib/whatsapp';
import { SITE } from '../site.config';
---
<Base titulo="Sobre" descricao={`Conheça a ${SITE.nome}: curadoria de peças decorativas com atendimento próximo no ${SITE.regiao}.`}>
  <article class="container sobre">
    <h1 class="titulo-secao">Sobre a EDLAINE</h1>
    <p class="subtitulo-secao">Concept Decor</p>
    <!-- RASCUNHO: validar este texto com o usuário antes do lançamento -->
    <p>A EDLAINE Concept Decor nasceu da paixão por transformar casas em lares com personalidade. Acreditamos que são os detalhes que definem um ambiente: a bandeja que organiza o aparador, o espelho que amplia a luz, o objeto que conta uma história.</p>
    <p>Cada peça do nosso catálogo passa por uma curadoria especial. Selecionamos produtos de materiais de alto padrão e acabamento impecável, que unem sofisticação, bom gosto e exclusividade.</p>
    <p>Atendemos o {SITE.regiao} com proximidade e dedicação. O pedido acontece por WhatsApp, com atenção de verdade em cada conversa, da escolha da peça à entrega.</p>
    <p class="script frase">Design que inspira. Ambientes que encantam.</p>
    <p class="centro"><a class="btn btn-ouro" href={linkWhatsApp('Olá! Quero conhecer as peças da EDLAINE.')} target="_blank" rel="noopener">Falar no WhatsApp</a></p>
  </article>
</Base>
<style>
  .sobre { max-width: 42rem; padding-block: 3rem; }
  .sobre p { margin-bottom: 1.25rem; }
  .frase { font-size: 2rem; text-align: center; margin-block: 2rem; }
  .centro { text-align: center; }
</style>
```

- [ ] **Step 2: Escrever ambientes.astro**

```astro
---
import { Image } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import Base from '../layouts/Base.astro';
const fotos = Object.entries(
  import.meta.glob<{ default: ImageMetadata }>('../assets/ambientes/*.{jpg,jpeg,png}', { eager: true }),
);
---
<Base titulo="Ambientes" descricao="Composições reais com as peças da EDLAINE Concept Decor.">
  <section class="container" style="padding-block: 3rem;">
    <h1 class="titulo-secao">Ambientes</h1>
    <p class="subtitulo-secao">Inspirações reais com as nossas peças</p>
    <div class="mosaico">
      {fotos.map(([caminho, m]) => (
        <Image src={m.default} alt={`Ambiente decorado: ${caminho.split('/').pop()?.replace(/\.(jpg|jpeg|png)$/i, '').replaceAll('-', ' ')}`} width={800} widths={[400, 800]} sizes="(max-width: 640px) 100vw, 400px" />
      ))}
    </div>
  </section>
</Base>
<style>
  .mosaico { columns: 3 16rem; gap: 1rem; }
  .mosaico :global(img) { margin-bottom: 1rem; width: 100%; }
</style>
```

- [ ] **Step 3: Escrever 404.astro**

```astro
---
import Base from '../layouts/Base.astro';
---
<Base titulo="Página não encontrada">
  <section class="container" style="padding-block: 6rem; text-align: center;">
    <h1 class="titulo-secao">Página não encontrada</h1>
    <p style="margin-bottom: 2rem;">A peça que você procura pode ter mudado de lugar.</p>
    <a class="btn btn-ouro" href="/colecao">Ver a coleção</a>
  </section>
</Base>
```

- [ ] **Step 4: Verificar e commitar**

```bash
npm run check && npm run build
```

```bash
git add src/pages/sobre.astro src/pages/ambientes.astro src/pages/404.astro
git commit -m "feat: páginas sobre, ambientes e 404"
```

---

### Task 10: Smoke tests end-to-end

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Consumes: contrato do DOM da Task 7 (`#preco-atual`, `#btn-whatsapp`, `#seletor-variacao`).

- [ ] **Step 1: Escrever playwright.config.ts**

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'npm run build && npm run preview',
    port: 4321,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
```

- [ ] **Step 2: Escrever os testes (devem falhar só se o site estiver quebrado; rodar para ver passar)**

`tests/e2e/smoke.spec.ts`:
```ts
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

test('variação atualiza preço e link do WhatsApp', async ({ page }) => {
  await page.goto('/produto/bandeja-laqueada');
  await expect(page.locator('#preco-atual')).toHaveText('R$ 69');
  const opcoes = page.locator('#seletor-variacao option');
  const total = await opcoes.count();
  await page.locator('#seletor-variacao').selectOption(String(total - 1)); // última: 40x25x4 Cinza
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
```

- [ ] **Step 3: Instalar navegador e rodar**

```bash
npx playwright install chromium
npm run test:e2e
```
Esperado: 5 testes PASS. Se `custo não vaza` falhar, o frontmatter `cost` está sendo serializado em algum componente: corrigir antes de seguir.

- [ ] **Step 4: Commit**

```bash
git add playwright.config.ts tests/e2e
git commit -m "test: smoke tests e2e do catálogo e do fluxo de WhatsApp"
```

---

### Task 11: Verificação final e revisão visual

**Files:**
- Modify: ajustes pontuais que saírem da revisão visual

- [ ] **Step 1: Bateria completa**

```bash
npm test && npm run check && npm run build && npm run test:e2e
```
Esperado: tudo verde.

- [ ] **Step 2: Revisão visual com a skill impeccable**

Invocar a skill `impeccable` e revisar no `npm run dev`, desktop (1440px) e mobile (390px): home, coleção, uma PDP com muitas variantes (`/produto/bandeja-marmorizada`), sobre e ambientes. Critérios mínimos: hierarquia clara no hero, contraste dourado sobre creme apenas em elementos grandes (nunca texto pequeno dourado sobre creme), grades alinhadas, imagens sem distorção, navegação usável com teclado. Aplicar os ajustes que a revisão apontar e commitar como `polish: ajustes da revisão visual`.

- [ ] **Step 3: Relatório de pendências para o usuário**

Apresentar ao usuário, na conversa (não criar arquivo):
1. `docs/tabela-precos.md` para validação da precificação (custo × 2,5).
2. Pendências de `site.config.ts`: número do WhatsApp e Instagram reais.
3. Lista de produtos com imagem fraca (se houver, da Task 3).
4. Pergunta da categoria "Vasos e Cachepots" (foto do cachepot espelhado existe, produto não está no catálogo do fornecedor).
5. Texto da página Sobre para validação.
6. Próximo passo sugerido: escolha de domínio e hospedagem.

- [ ] **Step 4: Encerramento da branch**

Seguir a skill superpowers:finishing-a-development-branch (opções de merge/PR com revisão humana, conforme a regra do usuário de nunca commitar na main).
