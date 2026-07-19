import { describe, expect, it } from 'vitest';
import { rota } from '../../src/lib/rota';

// Em ambiente de teste import.meta.env.BASE_URL é "/", então rota espelha o caminho.
// O comportamento com base "/ed_concept" é verificado no build de produção (CI).
describe('rota (base "/")', () => {
  it('mantém caminho com barra inicial', () => {
    expect(rota('/colecao')).toBe('/colecao');
  });
  it('adiciona barra inicial quando ausente', () => {
    expect(rota('colecao')).toBe('/colecao');
  });
  it('resolve a raiz', () => {
    expect(rota('/')).toBe('/');
  });
  it('preserva caminhos aninhados', () => {
    expect(rota('/produto/bandeja-laqueada')).toBe('/produto/bandeja-laqueada');
  });
});
