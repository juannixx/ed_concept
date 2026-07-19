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
