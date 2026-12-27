// Partição de equivalência (ISTQB CTFL 4.2.1, baseline A183, ESP-14)
// sobre analisarDominio, a regra que separa o canal oficial da imitação.
// Partições sem sobreposição, incluindo as inválidas:
// 1 oficial na raiz, 2 oficial em subdomínio, 3 imitação com palavra
// isca, 4 domínio comum sem isca, 5 texto vazio, 6 entrada não textual,
// 7 host malformado sem ponto. Cobertura declarada: 7 de 7 partições.
import { describe, expect, it } from 'vitest';
import { analisarDominio } from '../src/lib/regras.js';

describe('partição de equivalência do domínio (A183)', () => {
  it('partição 1: raiz oficial', () => {
    expect(analisarDominio('correios.com.br').classe).toBe('oficial');
    expect(analisarDominio('https://correios.com.br/rastreio').classe).toBe('oficial');
  });
  it('partição 2: subdomínio oficial', () => {
    expect(analisarDominio('rastreamento.correios.com.br').classe).toBe('oficial');
  });
  it('partição 3: imitação com palavra isca', () => {
    expect(analisarDominio('correios-taxa-retida.example.com').classe).toBe('imitacao');
    expect(analisarDominio('liberacao-encomenda.example.net').classe).toBe('imitacao');
  });
  it('partição 4: domínio comum sem isca', () => {
    expect(analisarDominio('padaria-da-esquina.example.com').classe).toBe('outro');
  });
  it('partição 5: texto vazio ou só espaços', () => {
    expect(analisarDominio('').classe).toBe('vazio');
    expect(analisarDominio('   ').classe).toBe('vazio');
  });
  it('partição 6: entrada não textual', () => {
    expect(analisarDominio(null).classe).toBe('vazio');
    expect(analisarDominio(42).classe).toBe('vazio');
    expect(analisarDominio(undefined).classe).toBe('vazio');
  });
  it('partição 7: host malformado sem ponto', () => {
    expect(analisarDominio('correios').classe).toBe('vazio');
    expect(analisarDominio('http://').classe).toBe('vazio');
  });
  it('fronteira: sufixo parecido não vira oficial', () => {
    expect(analisarDominio('correios.com.br.example.com').classe).toBe('imitacao');
    expect(analisarDominio('naocorreios.com.br').classe).toBe('imitacao');
  });
});
