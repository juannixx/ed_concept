---
target: site EDLAINE (home, coleção, produto, sobre, ambientes)
total_score: 26
p0_count: 0
p1_count: 2
timestamp: 2026-07-19T16-19-26Z
slug: src-pages-index-astro
---
Method: dual-agent (A: af11c6a73891e7c15 · B: a66f357ad635594f0)

## Design Health Score

| # | Heurística | Nota | Questão principal |
|---|-----------|-------|-----------|
| 1 | Visibilidade do status | 3/4 | Seletor de variação atualiza preço/link ao vivo; falta estado :active e confirmação ao abrir WhatsApp |
| 2 | Correspondência com o mundo real | 3/4 | PT-BR natural; nomes "Croco"/"Luma" opacos para leigos |
| 3 | Controle e liberdade | 3/4 | Migalhas e lightbox com Esc; sem ordenação nem limpar filtro além de "Tudo" |
| 4 | Consistência e padrões | 2/4 | Tratamento de imagem inconsistente; select nativo destoa; dois rótulos p/ mesma ação |
| 5 | Prevenção de erros | 3/4 | Mensagem pré-preenchida reduz engano no pedido |
| 6 | Reconhecer em vez de lembrar | 3/4 | WhatsApp já carrega título, variação e preço |
| 7 | Flexibilidade e eficiência | 2/4 | Sem busca, ordenação ou filtro por material/preço |
| 8 | Estética e minimalismo | 3/4 | Limpo e legível; fileira de pilares e CTAs repetidos somam ruído |
| 9 | Recuperação de erros | 2/4 | 404 on-brand bom; sem plano B se wa.me falhar (sem telefone/e-mail) |
| 10 | Ajuda e documentação | 2/4 | Sem FAQ, prazo/custo de entrega ou formas de pagamento |
| **Total** | | **26/40** | **Aceitável (faixa típica 20-32)** |

## Veredito de anti-padrões

**Avaliação do design director (A):** Sim, alguém diria "IA fez isto" em segundos, e o motivo não é a paleta (creme+ouro+serifa vêm do flyer da cliente, identidade legítima). É o LAYOUT: herói genérico, fileira de quatro pilares abstratos (Sofisticação/Exclusividade/Qualidade/Vale do Itajaí), sobrancelhas centralizadas em caixa-alta, o script Great Vibes repetido três vezes (herói, faixa sobre, CTA final), e a sequência canônica herói to pilares to categorias to destaques to sobre to ambientes to CTA to rodapé. Cai na pista de segunda ordem "decor-boutique-creme, a resposta óbvia". O que mais denuncia "gerado, não curado" é a fotografia: recortes em fundo branco, peças flutuando com sombra fake e fotos de sala real misturadas, para uma marca que vende "curadoria" e "exclusividade".

**Scan determinístico (B):** detect.mjs, exit 2, 2 achados. (1) `flat-type-hierarchy` em /colecao (13,6px / 14,4px / 18,4px, ratio 1,4:1) — VERDADEIRO, porém menor: é chrome secundário (migalhas, preço, título do card); a hierarquia principal da página é carregada pelo h1 "Coleção" (28-40px), fora desse cluster. (2) `broken-image` na PDP (`<img id="lightbox-img" src="">`) — FALSO POSITIVO: é o placeholder do lightbox dentro de um `<dialog>` fechado, populado por JS só ao clicar; não é imagem de conteúdo faltando. Nenhum achado sobre paleta/fonte (nada a defender por identidade neste passe).

**Overlays visuais:** não injetei overlay no browser neste passe; não há overlay clicável. A evidência visual veio de screenshots atuais (pós-correção) e do build local.

Onde A e B concordam: fotografia inconsistente (A P1 = tonalidade divergente observada por B na fileira de Ambientes), header mobile fraco e tap targets pequenos (A Casey = B: links de nav sem padding/min-height), e a CategoryNav de 9 itens quebrando em muitas linhas no mobile. B ainda achou o que A não citou: ausência total de `prefers-reduced-motion` (há `scroll-behavior: smooth` + transições de 0,4s não protegidas) e assimetria de última linha nas grades (8 categorias em 6 colunas, 6 destaques em 4 colunas, deixando colunas vazias à direita).

## Impressão geral

Tecnicamente sólido e visivelmente limpo, com um detalhe de produto genuinamente bom (a mensagem de WhatsApp pré-preenchida). Mas o site parece um template de boutique com a identidade da marca aplicada por cima, e falha exatamente onde deveria fechar a venda: o handoff para o WhatsApp não oferece nenhuma prova de que há uma pessoa, um prazo, um frete ou um pagamento do outro lado. A maior oportunidade única é transformar esse handoff de um beco sem saída em um momento de confiança.

## O que está funcionando

1. **Mensagem de WhatsApp pré-preenchida** (`src/lib/whatsapp.ts`): injeta título, tamanho, cor e preço e fecha com "Ela está disponível?". Reduz atrito e memória no único momento de conversão, e chega ao atendente já qualificada. É o melhor detalhe do produto.
2. **Sistema de tokens enxuto e ritmo coerente** (`src/styles/global.css`): escala com clamp(), moldura de card padronizada (marfim com fio dourado a 20%) e hover discreto (scale 1.04). Dá unidade de vitrine apesar da fotografia irregular.
3. **Higiene técnica que sustenta UX real:** Image responsivo (widths/sizes), JSON-LD de Product com AggregateOffer, migalhas na PDP, aria-current, lang pt-BR, viewport correto em todas as páginas, e um 404 on-brand. Contrastes verificados: corpo marrom sobre creme folgado; dourado-escuro em preços ~5,8:1 (ok); dourado claro só em bordas e sobre fundo escuro (uso correto).

## Problemas prioritários

**[P1] Lacuna de confiança no handoff do WhatsApp.** O único ponto de conversão do site sai para um chat sem nome, rosto, prazo de resposta, forma de pagamento, custo ou área de frete, nem prova social. "Entrega e retirada combinadas no Vale do Itajaí" é vago no momento decisivo. **Fix:** bloco curto junto ao botão com "responde normalmente em X", nome/foto de quem atende, formas de pagamento e uma linha clara de frete/retirada; uma ou duas provas sociais. **Comando:** /impeccable harden (depois /impeccable clarify na copy).

**[P1] Fotografia de produto e ambiente inconsistente.** Recortes em fundo branco, peças flutuando com sombra e fotos de sala real convivem no mesmo mosaico; em /ambientes, sob "inspirações reais", metade são renders em fundo branco. Contradiz "curadoria" e "exclusividade". **Fix:** normalizar tratamento (mesmo fundo/padding/sombra) e, em Ambientes, separar "ambientes reais" de "peças em detalhe". Parte é ativo de foto (fora do código), parte é layout. **Comando:** /impeccable layout (separação em Ambientes) + nova fotografia pela cliente.

**[P2] Header mobile fraco e tap targets pequenos.** O header empilha wordmark + 3 links de texto sem padding + botão WhatsApp, não é sticky e não tem hamburguer; os links de nav e da CategoryNav não têm padding/min-height (área de toque abaixo de ~44px). Em Coleção (27 itens) o CTA fica lá no topo. Público majoritariamente mobile. **Fix:** header slim sticky ou botão flutuante de WhatsApp fixo; aumentar área de toque. **Comando:** /impeccable adapt.

**[P2] Estados de foco ausentes e motion sem `prefers-reduced-motion`.** Zero `:focus-visible` em qualquer lugar; o foco depende do outline default do navegador (não suprimido, o que ajuda, mas não há tratamento on-brand). Nenhum `prefers-reduced-motion` protege o `scroll-behavior: smooth` e as transições de 0,4s. **Fix:** anel de foco visível com token dourado em botões, links e cards; bloco `@media (prefers-reduced-motion: reduce)`. **Comando:** /impeccable audit (a11y).

**[P3] Layout genérico e falta de filtro/ordenação.** Pilares abstratos, sobrancelhas em caixa-alta, script triplicado, e assimetria de última linha nas grades. Em Coleção, só abas de categoria: sem ordenar, sem filtrar por material/preço, sem contagem de resultados. **Fix:** trocar os pilares por um módulo de assinatura própria (o marmorizado feito à mão, o ateliê, a Edlaine), reduzir o script a um único momento, corrigir a última linha das grades (centralizar ou justificar), e adicionar filtro por material/preço com contagem. **Comando:** /impeccable bolder (personalidade) + /impeccable layout (grades).

## Red flags por persona

**Casey (mobile, público de WhatsApp):** header sem hamburguer com nav e botão quebrando em linhas empilhadas no topo, sem sticky; em /colecao (2 colunas, 27 itens) só dá para pedir rolando tudo de volta. A CategoryNav de 9 itens ocupa ~300-350px de rolagem antes do primeiro produto. Em /ambientes o mosaico colapsa em 1 coluna e alinha render branco flutuante logo abaixo de foto de sala real, com aparência de quebrado.

**Jordan (primeira visita, avaliando confiança):** "Entrega e retirada combinadas no Vale do Itajaí" não diz custo, prazo nem se entrega fora da região. Nenhuma prova de que há alguém no WhatsApp, apesar do discurso de "atendimento próximo". O título do herói é puro clima; só o parágrafo abaixo revela que se vendem bandejas e espelhos.

**Riley (casos de borda):** se o JS do seletor falhar, preço exibido e link do WhatsApp ficam presos na primeira variante mesmo trocando a opção (handoff com preço errado, silencioso). Alt text de Ambientes derivado do nome do arquivo (ruim para leitor de tela). Sem plano B se wa.me estiver bloqueado (sem telefone/e-mail alternativo): beco sem saída.

## Observações menores

- Dois rótulos para a mesma ação: "Pedir pelo WhatsApp" (produto) vs "Falar no WhatsApp" (home/sobre). Padronizar.
- Comentário "RASCUNHO: validar este texto" ainda no fonte de sobre.astro.
- Lightbox: o × é o único fechamento; o backdrop não fecha ao clicar fora. Adicionar clique no backdrop.
- Nomes de produto pouco descritivos ("Croco", "Luma", "Box Espelhada") sem legenda de material.
- `flat-type-hierarchy` (B): considerar leve diferenciação entre migalha, preço e título do card em /colecao.

## Perguntas para considerar

1. Se a conversão inteira é uma conversa de WhatsApp, por que nada na página prova que existe um humano que responde? Onde estão o rosto, o nome e o "responde em minutos" da Edlaine?
2. A paleta veio do flyer, mas o layout (pilares, sobrancelhas, script triplicado) é template. Qual é a única assinatura visual impossível de copiar que tornaria este site inconfundível?
3. As fotos de catálogo discordam entre si (branco vs sala vs flutuante). O cliente sente que é uma boutique ou um feed de revenda com serifa por cima?
