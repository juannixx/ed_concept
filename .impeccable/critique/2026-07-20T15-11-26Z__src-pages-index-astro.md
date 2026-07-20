---
target: site EDLAINE (pós-melhorias PR2/PR3)
total_score: 26
p0_count: 0
p1_count: 2
timestamp: 2026-07-20T15-11-26Z
slug: src-pages-index-astro
---
Method: dual-agent (A: abc5324e4c4067e50 · B: a6bfa281f5980c74a)

## Design Health Score

| # | Heurística | Nota | Questão principal |
|---|-----------|-------|-----------|
| 1 | Visibilidade do status | 3/4 | aria-current, preço atualiza; falta feedback de seleção além do preço |
| 2 | Mundo real | 3/4 | PT-BR natural; adjetivos genéricos nos pilares |
| 3 | Controle e liberdade | 3/4 | Breadcrumb, dialog fecha por Esc/backdrop/×; lightbox sem próximo/anterior |
| 4 | Consistência | 3/4 | Tokens consistentes; colunas mobile divergem entre páginas; rótulo de preço misto |
| 5 | Prevenção de erro | 3/4 | Link do WhatsApp pré-preenchido reduz erro |
| 6 | Reconhecer vs lembrar | 2/4 | Seletor da marmorizada com 40 linhas quase iguais; cores não são amostras |
| 7 | Flexibilidade | 2/4 | Sem busca, filtro ou ordenação por preço |
| 8 | Estético e minimalista | 3/4 | Limpo e on-brand; CTAs redundantes e tagline repetida |
| 9 | Recuperação de erros | 2/4 | 404 bom; canal único (WhatsApp), sem telefone/e-mail de fallback |
| 10 | Ajuda e documentação | 2/4 | Caixa de confiança ajuda; falta FAQ, guia de cuidado |
| **Total** | | **26/40** | **Aceitável (faixa típica 20-32)** |

## Veredito de anti-padrões

**Design director (A):** NÃO é slop. Passa no teste de primeira ordem com folga (fotografia real, tipografia de marca, paleta sóbria sem clichês SaaS). O hero dividido é elegante e "de boutique". Na segunda ordem, dois sinais fracos de preenchimento: os quatro pilares usam adjetivos de luxo vagos e intercambiáveis, e a tagline "Design que inspira. Ambientes que encantam." aparece três vezes mais duas faixas de CTA de largura total. Fica claramente do lado autêntico.

**Scan determinístico (B):** detect.mjs, exit 2, 2 achados. (1) `flat-type-hierarchy` em /colecao (13,6/14,4/18,4px) — VERDADEIRO mas menor, é chrome secundário e escolha editorial plausível. (2) `broken-image` na PDP (`lightbox-img src=""`) — FALSO POSITIVO, placeholder do `<dialog>` populado por JS.

**Onde A e B concordam:** coleção no mobile em coluna única e muito longa; contraste fraco do copyright do rodapé; inconsistência de tratamento fotográfico em Ambientes (mistura lifestyle real com recortes de estúdio). B pegou dois concretos que A não citou: o **botão flutuante de WhatsApp sobrepõe o canto do 2º card de produto no mobile** da coleção, e a faixa de categorias corta "BANDEJAS LAQUEADA..." sem pista de rolagem (fade/seta). B também confirmou que o hero agora é nítido (foto contida) e que os fundamentos de a11y estão sólidos (:focus-visible, prefers-reduced-motion, sticky, tap targets 44px salvo a CategoryNav em 40px).

## Impressão geral

Progresso real desde a última rodada: o handoff de WhatsApp ganhou a caixa de confiança, o header ficou sticky com botão flutuante, o foco e o reduced-motion entraram, as grades e o enquadramento das imagens foram normalizados, e o hero ficou nítido. A nota seguiu 26/40 porque o segundo olhar, mais fundo, expôs problemas de EXPERIÊNCIA DE PRODUTO que sempre estiveram lá e agora ficam evidentes: a peça-assinatura (marmorizada) reduz a sua unicidade a um dropdown cinza de 40 linhas, e a foto não corresponde à cor escolhida. É aí que está a maior oportunidade agora.

## O que está funcionando

1. **Handoff de WhatsApp com contexto** (`src/lib/whatsapp.ts` + caixa de confiança): a mensagem já leva peça, tamanho, cor e preço, e a reassurance fica ancorada sob o botão. Excelente para reduzir fricção no único ponto de conversão.
2. **Restrição genuína com identidade preservada:** fotografia real e fontes de marca sem cair em template; o hero dividido é elegante e nítido.
3. **Fundamentos de acessibilidade acima da média para um estático de boutique:** `:focus-visible` on-brand, `prefers-reduced-motion`, alvos de 44px, `aria-current`, breadcrumb, `lang="pt-BR"`, alt text, hierarquia semântica.

## Problemas prioritários

**[P1] Seletor de variação plano com 40 opções na peça-assinatura.** Na marmorizada, cor e tamanho colapsam num único `<select>` de 40 linhas quase idênticas. Viola reconhecer-em-vez-de-lembrar e esconde o principal argumento da marca (as 8 cores viram linha de formulário). **Fix:** separar em dois controles, cor como amostras visuais e tamanho como segmented control ou select curto; atualizar preço (e idealmente a imagem) ao trocar a cor; no mínimo agrupar por `<optgroup>`. **Comando:** /impeccable craft (rework do VariantSelector).

**[P1] As fotos não cobrem as variações de cor.** A marmorizada tem 8 cores e 3 fotos, todas preto/dourado; quem escolhe "Rosê com rosê" continua vendo preto/dourado. Gap de expectativa no momento mais emocional. **Fix:** ao menos uma foto representativa por cor com troca da imagem na seleção, ou aviso explícito "foto ilustrativa; enviamos a foto real da cor pelo WhatsApp". Depende de novas fotos da cliente. **Comando:** /impeccable clarify (aviso) + fotos.

**[P2] Botão flutuante de WhatsApp sobrepõe conteúdo no mobile.** Na coleção mobile, o botão fixo cobre o canto inferior direito do 2º card. **Fix:** deslocar o grid/últimos cards com padding-bottom, ou recuar o botão, ou escondê-lo quando o rodapé/CTA estiver visível. **Comando:** /impeccable adapt.

**[P2] Coleção no mobile em coluna única e muito longa (27 itens).** O grid `minmax(15rem,1fr)` força 1 coluna a 390px enquanto a home usa 2. Inconsistente e cansativo, sem ordenação por preço. **Fix:** 2 colunas no mobile e ordenação por preço/novidade. **Comando:** /impeccable adapt + /impeccable layout.

**[P2] Cópia comercial provisória publicada ao vivo.** Pagamento ("cartão em até 12x"), entrega e prazo estão marcados como PROVISÓRIO em `site.config.ts` mas renderizam em toda PDP. O usuário aceitou conteúdo genérico para lançar; ainda assim, condições comerciais não confirmadas (parcelamento, frete) devem ser validadas antes do lançamento definitivo. **Comando:** /impeccable clarify (após dados reais).

## Red flags por persona

**Casey (mobile):** coleção é rolagem de 1 coluna com 27 itens; o botão flutuante cobre um card; na marmorizada precisa percorrer um `<select>` de 40 linhas e, ao escolher a cor, a foto continua preto/dourado.
**Jordan (primeira vez):** "R$ 79" é só o menor tamanho; o dropdown mistura tamanho e cor, confundindo a lógica do "a partir de"; não fica claro qual cor a foto representa.
**Riley (quer segurança):** a caixa de confiança ajuda, mas os termos são provisórios e não há telefone nem e-mail de fallback para quem não quer entregar o WhatsApp de imediato.

## Observações menores

- Custo/margem (`cost:`) vive no markdown de conteúdo; hoje não vaza no HTML, mas está a uma edição de vazar. Considerar mover para fora do conteúdo publicado (confidencialidade).
- Copyright do rodapé: creme a 60% sobre grafite (~2,5:1), abaixo de AA. Aumentar.
- CategoryNav com tap target de 40px vs 44px no resto; padronizar.
- Faixa de categorias no mobile sem pista de rolagem (fade/seta) além do texto cortado.
- Ambientes: alt text idêntico em "Peças em detalhe"; e a fileira mistura lifestyle com recorte de estúdio.
- "Bandeja Rústica com Detalhe de Metal" mostra "R$ 109" fixo (variante única) enquanto vizinhos usam "a partir de"; confirmar se intencional.

## Perguntas para considerar

1. Se a promessa é "cada peça é feita à mão, única", por que a escolha de cor/acabamento é um dropdown cinza e não o centro visual da página de produto?
2. A operação depende 100% do WhatsApp, sem telefone ou e-mail alternativo. Quem não quer entregar o número é perdido em silêncio?
3. A home diz inspira/transforma/encanta várias vezes, mas nunca mostra um preço ou um mais-vendido. Ela está levando à conversa ou só se admirando?
