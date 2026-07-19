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
