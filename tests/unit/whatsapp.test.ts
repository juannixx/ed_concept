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
