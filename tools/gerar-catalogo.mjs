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
