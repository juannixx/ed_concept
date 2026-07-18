# Spec: Site EDLAINE Concept Decor

Data: 18/07/2026. Status: aprovado pelo usuário em conversa.

## 1. Contexto

EDLAINE Concept Decor é uma marca de bandejas, vasos e objetos decorativos de alto padrão com atendimento no Vale do Itajaí (SC). Posicionamento: sofisticação, exclusividade, qualidade e proximidade regional. Tagline: "Detalhes que transformam seu lar em inspiração."

O projeto nasceu de um mapeamento do concorrente Chairish.com (ver `docs/mapeamento-chairish.md`). Diferença estrutural: o Chairish é marketplace; a EDLAINE é marca única, boutique. Aproveitamos do Chairish os padrões de PLP/PDP, SEO estruturado e recomendação, em escala reduzida.

### Material disponível
- Flyer da marca com identidade visual (creme, dourado, marrom escuro, serifada + caligráfica, monograma E).
- `inspiracoes/CATÁLOGO PEÇAS 2026.pdf`: catálogo do fornecedor "Arte em Pérolas", 19 páginas, 200+ códigos de bandejas e espelhos com preços de custo (atacado).
- 21 fotos reais (produtos e ambientes) em `inspiracoes/`.

## 2. Decisões de produto (validadas com o usuário)

| Decisão | Escolha |
|---|---|
| Tipo de site | Catálogo + pedido via WhatsApp. Sem checkout. |
| Gestão do catálogo | Arquivos de dados no repositório, editados pelo dev. |
| Preços | Visíveis no site. |
| Origem dos preços | PDF traz custo do fornecedor. Preço de venda = custo × 2,5, arredondado para cima até o próximo valor terminado em 9 (ex.: R$43,60 vira R$109; R$14,90 vira R$39). Ajustável produto a produto. Custo fica registrado no arquivo do produto e nunca é exibido. |
| Curadoria | Agrupar os 200+ códigos em ~35-40 produtos com variações de tamanho/cor. |
| Escopo adicional | Página Sobre + Galeria de Ambientes. Sem depoimentos e sem blog no lançamento. |
| Fotos | Fotos reais do usuário para hero/ambientes; imagens de produto extraídas do PDF do catálogo. |
| Stack | Astro, site 100% estático (Opção A aprovada). |

## 3. Direção visual

- Paleta do flyer: fundo creme/off-white, dourado envelhecido como acento, marrom escuro para texto, preto suave em detalhes.
- Tipografia em três camadas: serifada elegante para títulos (família tipo Cormorant/Playfair), sans-serif limpa para corpo e UI, caligráfica apenas em frases de efeito.
- Fotos grandes, fundo neutro, muito respiro. Sem poluição visual, sem promoções agressivas.
- Mobile-first: público chega por Instagram e WhatsApp.
- A skill impeccable orienta a execução visual na implementação.

## 4. Arquitetura de páginas

| Rota | Conteúdo |
|---|---|
| `/` | Hero (foto de ambiente + tagline + CTA catálogo); faixa dos 4 pilares (Sofisticação, Exclusividade, Qualidade, Vale do Itajaí); vitrine de categorias; destaques curados (`featured`); bloco Sobre resumido; prévia da galeria de ambientes; CTA WhatsApp. |
| `/colecao` | Grade de todos os produtos. |
| `/colecao/<categoria>` | Grade filtrada. Filtro por links estáticos (sem JS). |
| `/produto/<slug>` | Galeria de fotos com lightbox; seletor de variação (tamanho/cor) com preço dinâmico; descrição; dimensões; botão "Pedir pelo WhatsApp" com mensagem pré-preenchida (nome da peça + variação + preço); peças relacionadas da mesma categoria. |
| `/sobre` | História da marca, valores, atendimento no Vale do Itajaí. |
| `/ambientes` | Galeria editorial com fotos reais de composição. |
| `/404` | Página personalizada com link para o catálogo. |

Header global: logo, navegação (Coleção, categorias principais, Sobre, Ambientes), CTA WhatsApp. Footer global: WhatsApp, Instagram, região de atendimento, assinatura da marca.

## 5. Categorias

Derivadas das linhas do catálogo do fornecedor:

1. Bandejas de Vidro (séries EL: espelhadas, coloridas, strass, com alças de metal)
2. Bandejas Laqueadas (série AN11xx: vanilla, preto, off-white, branco, cinza, espelho)
3. Bandejas Marmorizadas (série AN21xx)
4. Bandejas de Ferro e Espelho (séries F)
5. Bandejas em Fibras Naturais (séries RB: croco, rattan, palha, ovais)
6. Bandejas de Madeira (séries MD1xx/MD2xx/MD4xx e RU)
7. Bandejas Orgânicas (séries MD50x e OR)
8. Espelhos Orgânicos (série MD5xxPG/PM)

Categoria opcional "Vasos e Cachepots" se as fotos reais confirmarem produtos fora do catálogo de bandejas (ex.: cachepot espelhado bronze fotografado em ambiente). Confirmar com o usuário na implementação.

## 6. Modelo de dados

Astro Content Collections com schema Zod. Um arquivo Markdown por produto em `src/content/products/`:

```yaml
title: "Bandeja Orgânica em Rattan"
slug: bandeja-organica-rattan
category: bandejas-organicas
description: "..."
featured: true
sortOrder: 10
images:
  - src: ./bandeja-organica-rattan-1.jpg
    alt: "..."
variants:
  - sku: MD501
    size: "23x36x4 cm"
    color: Natural
    cost: 88.60      # nunca renderizado
    price: 229
```

- O build falha se um produto violar o schema (proteção contra erro de preço/campo).
- Categorias definidas em constante única (`src/lib/categories.ts`) com slug, nome e descrição.
- Config central `src/site.config.ts`: número do WhatsApp, Instagram, textos de contato, domínio.

## 7. Componentes

- `Header`, `Footer`
- `ProductCard` (foto, nome, "a partir de R$X")
- `ProductGrid`, `CategoryNav`
- `VariantSelector`: única ilha com JavaScript da página de produto; atualiza preço e o link do WhatsApp conforme a variação.
- `WhatsAppButton`: monta link `wa.me/<numero>?text=<mensagem>` com nome da peça, variação e preço.
- `Lightbox` simples na galeria de produto.
- `SEO`: meta tags + Open Graph + JSON-LD (`Product` com `offers` na PDP, `WebSite` na home), padrão mapeado do Chairish.

## 8. Qualidade e testes

- Sem backend: nenhum estado de erro de servidor.
- Imagens pelo pipeline do Astro (`astro:assets`): WebP, srcset, lazy loading.
- Verificação mínima antes de considerar pronto:
  1. `astro check` e build sem erros.
  2. Smoke tests Playwright: home renderiza; página de produto renderiza; seleção de variação atualiza preço; link do WhatsApp contém nome da peça e preço corretos; navegação por categoria filtra.
  3. Revisão visual guiada pela skill impeccable (desktop e mobile).
- Acessibilidade básica: contraste do dourado sobre creme validado, alt em todas as imagens, navegação por teclado no seletor de variações.

## 9. Fora do escopo (lançamento)

- Checkout, carrinho e pagamento online.
- Painel administrativo ou CMS.
- Blog e depoimentos.
- Busca interna (navegação por categoria cobre ~40 produtos; reavaliar se o catálogo crescer).
- Hospedagem e domínio: site sai pronto para qualquer host estático; decisão de deploy após aprovação do build.

## 10. Pendências e riscos

| Item | Situação |
|---|---|
| Número do WhatsApp comercial | Pendente com o usuário. Entra em `site.config.ts` antes do lançamento; placeholder claramente marcado até lá. |
| Instagram da marca | Pendente com o usuário. |
| Qualidade das imagens extraídas do PDF | Risco: resolução pode ser insuficiente em alguns produtos. Mitigação: priorizar os produtos com foto real; marcar produtos com imagem fraca para nova foto. |
| Preços finais | Regra 2,5x aplicada automaticamente gera tabela inicial; usuário valida a tabela completa antes do lançamento. |
| Textos institucionais (história da Edlaine) | Rascunho será escrito a partir do flyer e validado pelo usuário. |
| Categoria "Vasos e Cachepots" | Só existe se as fotos reais confirmarem produtos além de bandejas e espelhos. Confirmar com o usuário durante a montagem do catálogo. |
