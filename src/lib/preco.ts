export function precoSugerido(custo: number): number {
  let valor = Math.ceil(custo * 2.5);
  while (valor % 10 !== 9) valor += 1;
  return valor;
}

export function formatarPreco(valor: number): string {
  return `R$ ${valor.toLocaleString('pt-BR')}`;
}

export function menorPreco(variantes: { price: number }[]): number {
  return Math.min(...variantes.map((v) => v.price));
}
