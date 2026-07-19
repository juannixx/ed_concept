// Monta um caminho interno respeitando o base do site.
// Local (base "/") retorna o caminho igual; em produção no GitHub Pages
// (base "/ed_concept") prefixa o subdiretório. Robusto a base com ou sem
// barra final: garante exatamente uma barra entre o base e o caminho.
export function rota(caminho: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const path = caminho.startsWith('/') ? caminho : `/${caminho}`;
  return `${base}${path}` || '/';
}
