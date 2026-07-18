# Mapeamento do concorrente: Chairish.com

Data do levantamento: 18/07/2026. Método: navegação automatizada com Playwright (Chromium headless, viewport 1440x900), extração de DOM, dados estruturados e screenshots. Capturas em `docs/screenshots-chairish/`.

## 1. O que é o Chairish

Marketplace de móveis, decoração, arte e joias vintage/de luxo. Posicionamento: "The Art of Vintage. The Luxury of Home." Modelo C2C/B2C curado: vendedores listam peças, a plataforma cura, intermedeia pagamento e logística. Pertence ao Auction Technology Group. Público forte de designers de interiores (programa Trade dedicado).

## 2. Arquitetura do site (sitemap observado)

### Navegação principal (header)
| Item | Rota |
|---|---|
| New Arrivals | /collection/new-arrivals |
| Furniture | /collection/furniture |
| Art | /collection/art |
| Lighting | /collection/lighting |
| Decor | /collection/decor |
| Tabletop + Bar | /collection/... |
| Bed + Bath | /collection/... |
| Rugs | /collection/rugs |
| Outdoor | /collection/... |
| Jewelry | /collection/jewelry |
| Auctions (NEW!) | chairishauctions.com (site separado) |
| Sale | /collection/markdowns |
| Read (blog) | /blog/ |

Cada item de menu abre mega-menu com subcategorias em 3 níveis (ex.: Furniture > Seating > Accent Chairs). Só em Furniture há mais de 40 subcategorias diretamente linkadas.

### Rotas secundárias importantes
- `/product/<id>/<slug>`: página de produto
- `/search?q=...`: busca com os mesmos filtros da coleção
- `/product/create`: fluxo de venda (Consign With Us, 3 passos: Basics, Details, Logistics)
- `/trade`: programa para designers de interiores
- `/style/list`, `/maker/list`, `/room/list`, `/shop/list/by-region`: hubs de SEO (por estilo, marca, ambiente e região)
- `/pinkbook`: guia de precificação próprio (Pink Book)
- `/resale-report`: relatório anual de revenda (conteúdo de autoridade)
- `/pages/consign-with-us`, `/pages/about-us`, `/pages/reviews`
- Blog editorial em `/blog/`

## 3. Templates de página e seus componentes

### 3.1 Header global (todas as páginas)
1. Barra promocional preta no topo (banner de campanha clicável)
2. Logo manuscrito (identidade forte) + busca central ("Search products, brands, and shops") + ações: Log In, notificações, ofertas, favoritos (coração), carrinho
3. Menu de categorias com mega-menu
4. Sub-barra cinza segmentada: à esquerda CTA para designers (trade program), à direita Designer Directory

### 3.2 Homepage
Sequência de seções (capturada com scroll completo):
1. Hero carrossel editorial (5 slides, colagem de fotos + campanha do mês "The July Edit" + CTA Shop Now)
2. New Arrivals (carrossel de produtos)
3. Featured Collections (coleções temáticas curadas: The Art Edit, Greatest Hits, Tabletop Showcase, Tariff Free, marcas como Ralph Lauren)
4. Bloco editorial "On Location: Antiquing in Paris" (conteúdo de storytelling)
5. Captura de e-mail: "Sign up to take $20 off your first order" (incentivo financeiro)
6. Follow These Tastemakers (curadores/influenciadores)
7. Banner Trade Only (recrutamento de designers)
8. Shop by Category (grade de ícones: Desks, Chairs, Sofas, Tables, Storage, Art, Lighting, Rugs, Decor, Pillows, Tabletop, Patio, joias, relógios, bolsas)
9. Featured Professionals (escritórios de arquitetura/design com shops próprios)
10. Staff Picks e Sustainably Chic (curadoria + apelo de sustentabilidade)
11. Bloco de app mobile ("The Best App for Furniture & Decor")
12. Footer

Padrão perceptível: alternância entre comércio (carrosséis de produto) e conteúdo (editorial, curadores, profissionais). A homepage vende o ecossistema, não só produtos.

### 3.3 Página de coleção/categoria (PLP)
- Breadcrumb (Home / Furniture)
- Título + subtítulo descritivo + contagem ("10,000+ items")
- Carrossel de subcategorias com ilustração (thumbnail de produto real por subcategoria)
- Botão "+ Follow This Search" (busca salva com alerta, grande motor de retenção)
- Sidebar de filtros com faceta rica: Featured (New Arrivals, A-List), Category, Item Type, Price, Sales & Promotions, Availability, Shipping & Delivery, Item Location (CEP), Color, Style, Number of Seats, Table Shape, Sets/Pieces, Bed Size, Dimensions (largura/altura/profundidade)
- Sort By: Curated (default), mais opções no dropdown
- Grade de cards de produto: foto em fundo neutro, coração de favoritar, dimensões no hover, variações de cor, título, preço (com preço riscado quando em promoção, "/item" quando por unidade)
- Paginação numerada
- JSON-LD de Product em todos os cards (48 por página): SEO estruturado agressivo

### 3.4 Página de produto (PDP)
- Breadcrumb completo de 5 níveis
- Galeria à esquerda: thumbnails verticais, imagem grande com setas, contador de favoritos sobreposto (prova social: "32")
- Coluna de compra à direita:
  - Título + link para o vendedor
  - Preço + estimativa de chegada com origem ("Est. Arrival from West Palm Beach, FL: Jul 25 - Aug 1")
  - CTA vermelho "ADD TO CART"
  - Módulo "Make an Offer": três ofertas pré-calculadas (5%, 10%, 15% off) + campo de oferta livre + "How offers work". Negociação estruturada nativa, componente diferenciador central
  - Card do vendedor (nome, cidade, "Since 2018", avatar) + botão "Message Seller"
- Abaixo: Details (accordion), Dimensions, Styles (tags linkadas), calculadora de frete por CEP, política de devolução por accordion
- Carrosséis de recomendação: "You May Also Like", "More Like This", "Featured Promoted Listings" (monetização por anúncio de vendedores)
- JSON-LD Product completo

### 3.5 Busca
Mesmo template da PLP com "Results for X" + botão Follow em vendedores no resultado. Busca salva com alerta por e-mail.

### 3.6 Fluxo de venda (Consign With Us)
- Header reduzido com stepper de progresso (1 Basics, 2 Details, 3 Logistics)
- Login obrigatório antes de listar (e-mail/senha, Facebook, Apple, Google)
- Formulário em etapas visíveis mesmo antes do login (transparência do processo)

### 3.7 Trade Program (/trade)
Landing dedicada: "Enjoy net pricing, extended returns, and trade rewards", seções To the Trade, Trade-Only Benefits, What Sets Chairish Apart?, FAQ e formulário de cadastro com reCAPTCHA.

### 3.8 Footer
4 grupos: Suporte (Help Center, Return/Shipping Policy, Pink Book, Accessibility), Vender (Trade, Consign, FAQs), Descobrir (by Style, by Brand, by Region, by Room: hubs de SEO), Empresa (About, Press, Resale Report, Scholarship). Mais: nota de avaliação agregada (4.41 de 33.168 reviews), blog, apps iOS/Android, newsletter.

## 4. Mecânicas de conversão e retenção observadas

| Mecânica | Implementação |
|---|---|
| Captura de e-mail | Modal "Insider Access" no primeiro acesso + $20 off + newsletter no footer |
| Busca salva | "Follow This Search" em toda PLP/busca, com alertas |
| Favoritos | Coração em todos os cards + contador público na PDP |
| Negociação | Make an Offer com descontos pré-sugeridos |
| Urgência | Campanha mensal com fim ("final day"), banner promocional no topo |
| Prova social | Contador de favoritos, reviews agregados, "Since 2018" do vendedor |
| Segmento B2B | Trade Program com pricing exclusivo (designers respondem por grande parte do GMV) |
| Recomendação | 3 carrosséis na PDP, incluindo listings promovidos (receita de ads) |
| Conteúdo | Blog, Resale Report, Pink Book (autoridade + SEO) |

## 5. Stack e infraestrutura (sinais observados)

- Backend: Django/Python (formulários com `csrfmiddlewaretoken`)
- Sem framework SPA aparente; páginas renderizadas no servidor com JS progressivo (bom para SEO)
- SEO técnico: JSON-LD (WebSite + Product), meta descriptions cuidadas, hubs de listagem por estilo/marca/região/ambiente, slugs limpos
- Analytics/marketing: GTM, Facebook Pixel, Pinterest, Microsoft Clarity, Reddit Ads, Bing Ads, Criteo (retargeting), Attentive (SMS)
- Login social: Google, Facebook, Apple
- Suporte: Zendesk (support.chairish.com) + widget de chat
- Auctions roda em domínio separado (chairishauctions.com)

## 6. Fraquezas observadas (oportunidades para nós)

1. Modal de e-mail agressivo no primeiro acesso, antes de qualquer valor entregue. Atrito alto para primeira visita
2. Design datado em partes: tipografia serifada pesada, layout denso, pouco uso de vídeo e imersão
3. Site 100% em inglês, preços em dólar, frete internacional caro. Zero adaptação para Brasil
4. Filtros ricos mas escondidos em sidebar longa; em mobile a experiência de filtragem é pior
5. Homepage muito longa (12+ seções); mensagem principal se dilui
6. Sem parcelamento, sem PIX, sem qualquer mecânica de pagamento local
7. Fluxo de venda exige login antes de mostrar valor ao vendedor
8. Busca sem recursos visuais (sem busca por imagem, sem "compre o look")

## 7. Como montar algo melhor para o público brasileiro

### 7.1 Estrutura recomendada (aproveitar o que funciona)
Manter do Chairish:
- Arquitetura de categorias com mega-menu e hubs de SEO (por estilo, ambiente, região, designer)
- PLP com filtros por dimensão, cor, estilo e localização do item (essencial em móveis)
- PDP com galeria grande, card do vendedor, chat e recomendação
- Busca salva com alertas (retenção barata e eficaz)
- Make an Offer (negociar é comportamento natural do consumidor brasileiro; formalizar isso no produto é vantagem direta)
- Mix de comércio + conteúdo editorial na home

### 7.2 Diferenciais para o Brasil
Pagamento e confiança (maior alavanca):
- PIX com desconto, parcelamento em até 12x, boleto como fallback
- Custódia de pagamento (escrow): liberar ao vendedor só após entrega confirmada. Resolve a maior objeção de comprar móvel usado de desconhecido no Brasil
- Selo de verificação de vendedor e autenticação de peças de design (réplicas de clássicos são problema real no mercado brasileiro)

Logística (o calcanhar de aquiles de móveis no Brasil):
- Frete calculado por CEP na PDP (como o Chairish) mas com transportadoras locais e opção de retirada em mãos
- Filtro "perto de mim" em destaque, não escondido: comprador de móvel usado prefere ver/retirar
- Parceria com transportadoras de móveis (Latitude, motoristas de app de frete) com preço pré-negociado

Produto e UX:
- Mobile-first de verdade: tráfego brasileiro é majoritariamente mobile; filtros em bottom-sheet, feed infinito, WhatsApp como canal de contato com vendedor
- Visual mais leve e contemporâneo que o Chairish (que parece revista impressa): fotos grandes, vídeo curto na PDP, menos densidade
- Busca por imagem ("achei uma poltrona parecida, encontre similar")
- Modal de e-mail só depois de engajamento (ex.: ao favoritar), não na entrada

Posicionamento local:
- Curadoria de design brasileiro (Sergio Rodrigues, Jean Gillon, Zanine, Tenreiro, Lina Bo Bardi, móveis modernistas): categoria própria com storytelling. O Chairish não tem nada equivalente e há demanda internacional crescente
- Conteúdo editorial em português: guias de identificação, precificação (nosso "Pink Book" local), tours de casas brasileiras
- Programa Trade para arquitetos e designers brasileiros (CAU/ABD como validação de cadastro)

### 7.3 Escopo sugerido de MVP (a validar quando vierem os detalhes do projeto)
1. Home enxuta: hero + categorias + novidades + curadoria brasileira + captura de e-mail discreta
2. PLP com filtros essenciais: categoria, preço, estado de conservação, dimensões, cor, estilo, localização
3. PDP completa: galeria, frete por CEP, oferta/negociação, chat, card do vendedor
4. Fluxo de venda em etapas sem login antecipado (login só ao publicar)
5. Checkout com PIX + cartão parcelado + escrow
6. Busca com autocomplete + busca salva

## 8. Arquivos do levantamento

- Screenshots: `docs/screenshots-chairish/` (home, coleção, produto, busca, venda, trade)
- Dados brutos (JSON por página): scratchpad da sessão, regenerável com o script `map-page.js` (Playwright)
