import { describe, it, expect } from 'vitest';
import { avaliar, analisarDominio, extrairHost, validarEntrada, roteiroOficial, passosSeJaPagou, ROTULOS_VEREDITO } from '../src/lib/regras.js';

const oficial = {
  dominio: 'correios.com.br', canal: 'eu-entrei', urgencia: 'sem-pressao',
  cobranca: 'canal-oficial', beneficiario: 'oficial', rastreio: 'meu-codigo',
  valor: 45.2, usaMarca: false, pedeDados: false, prometeLiberacao: false,
  dadosConversa: false, jaPagou: 'nao',
};
const golpe = {
  dominio: 'correios-encomenda-retida.exemplo', canal: 'link-mensagem',
  urgencia: 'contagem', cobranca: 'pix-pessoa-fisica', beneficiario: 'outro',
  rastreio: 'codigo-desconhecido', valor: 12.9, usaMarca: true,
  pedeDados: false, prometeLiberacao: true, dadosConversa: false, jaPagou: 'nao',
};

describe('extrairHost', () => {
  it('extrai host de URL completa, domínio solto e maiúsculas', () => {
    expect(extrairHost('https://correios.com.br/rastreio?x=1')).toBe('correios.com.br');
    expect(extrairHost('  CORREIOS.COM.BR ')).toBe('correios.com.br');
    expect(extrairHost('www.correios.com.br')).toBe('www.correios.com.br');
  });
  it('descarta usuário, porta e caminho', () => {
    expect(extrairHost('https://correios.com.br@evil.exemplo:8080/x')).toBe('evil.exemplo');
  });
  it('lixo vira vazio, nunca lança', () => {
    for (const v of ['', '   ', null, undefined, 42, {}, 'sem-ponto', 'http://']) {
      expect(extrairHost(v)).toBe('');
    }
  });
  it('trunca entrada gigante', () => {
    expect(extrairHost('a'.repeat(5000))).toBe('');
  });
});

describe('analisarDominio', () => {
  it('correios.com.br e subdomínio são oficiais', () => {
    expect(analisarDominio('correios.com.br').classe).toBe('oficial');
    expect(analisarDominio('www.correios.com.br').classe).toBe('oficial');
    expect(analisarDominio('rastreamento.correios.com.br').classe).toBe('oficial');
  });
  it('imitador é imitação, inclusive sufixo disfarçado', () => {
    expect(analisarDominio('correios-encomenda-retida.exemplo').classe).toBe('imitacao');
    expect(analisarDominio('correios.com.br.evil.exemplo').classe).toBe('imitacao');
    expect(analisarDominio('rastreio-taxa.exemplo').classe).toBe('imitacao');
    expect(analisarDominio('sedex-liberacao.exemplo').classe).toBe('imitacao');
  });
  it('fora sem imitar é outro; vazio é vazio', () => {
    expect(analisarDominio('loja-qualquer.com').classe).toBe('outro');
    expect(analisarDominio('').classe).toBe('vazio');
    expect(analisarDominio(null).classe).toBe('vazio');
  });
  it('homógrafo unicode não vira oficial', () => {
    expect(analisarDominio('correios.com.br').classe).toBe('oficial');
    expect(analisarDominio('cоrreios.com.br').classe).not.toBe('oficial');
  });
});

describe('validarEntrada', () => {
  it('entrada oficial completa não tem erro', () => {
    expect(validarEntrada(oficial)).toEqual([]);
  });
  it('cada campo fechado inválido gera um erro legível', () => {
    for (const campo of ['canal', 'urgencia', 'cobranca', 'beneficiario', 'rastreio', 'jaPagou']) {
      expect(validarEntrada({ ...oficial, [campo]: 'x' })).toHaveLength(1);
      expect(validarEntrada({ ...oficial, [campo]: '' })).toHaveLength(1);
    }
  });
  it('valor inválido gera erro; valor vazio é aceito', () => {
    for (const valor of ['12', NaN, Infinity, -1, 100001]) {
      expect(validarEntrada({ ...oficial, valor })).toHaveLength(1);
    }
    for (const valor of [null, undefined, '', 0, 12.9]) {
      expect(validarEntrada({ ...oficial, valor })).toEqual([]);
    }
  });
  it('entrada que não é objeto gera erro único', () => {
    expect(validarEntrada(null)).toHaveLength(1);
    expect(validarEntrada('x')).toHaveLength(1);
    expect(validarEntrada(undefined)).toHaveLength(1);
  });
});

describe('avaliar', () => {
  it('jornada oficial completa confere, zero grave e zero atenção', () => {
    const r = avaliar(oficial);
    expect(r.ok).toBe(true);
    expect(r.veredito).toBe('confere');
    expect(r.rotulo).toBe(ROTULOS_VEREDITO.confere);
    expect(r.graves).toBe(0);
    expect(r.atencoes).toBe(0);
    expect(r.seJaPagou).toBeNull();
  });
  it('golpe típico completo para, com vários graves', () => {
    const r = avaliar(golpe);
    expect(r.veredito).toBe('pare');
    expect(r.graves).toBeGreaterThanOrEqual(6);
    expect(r.rotulo).toContain('PARE');
  });
  it('entrada inválida devolve erros, sem veredito', () => {
    const r = avaliar({ ...oficial, canal: '' });
    expect(r.ok).toBe(false);
    expect(r.erros.length).toBeGreaterThan(0);
  });
  it('cada cobrança de golpe sozinha para, mesmo com resto oficial', () => {
    for (const cobranca of ['pix-pessoa-fisica', 'pix-empresa', 'boleto-cartao-site']) {
      expect(avaliar({ ...oficial, cobranca }).veredito).toBe('pare');
    }
  });
  it('cada canal de golpe sozinho para', () => {
    for (const canal of ['link-mensagem', 'anuncio', 'ligacao']) {
      expect(avaliar({ ...oficial, canal }).veredito).toBe('pare');
    }
  });
  it('contagem regressiva e ameaça sozinhas param', () => {
    expect(avaliar({ ...oficial, urgencia: 'contagem' }).veredito).toBe('pare');
    expect(avaliar({ ...oficial, urgencia: 'ameaca-devolucao' }).veredito).toBe('pare');
  });
  it('beneficiário outro e rastreio desconhecido param', () => {
    expect(avaliar({ ...oficial, beneficiario: 'outro' }).veredito).toBe('pare');
    expect(avaliar({ ...oficial, rastreio: 'codigo-desconhecido' }).veredito).toBe('pare');
    expect(avaliar({ ...oficial, rastreio: 'nao-comprei' }).veredito).toBe('pare');
  });
  it('promessas graves param; marca e conversa só pedem conferir', () => {
    expect(avaliar({ ...oficial, pedeDados: true }).veredito).toBe('pare');
    expect(avaliar({ ...oficial, prometeLiberacao: true }).veredito).toBe('pare');
    expect(avaliar({ ...oficial, usaMarca: true }).veredito).toBe('confira');
    expect(avaliar({ ...oficial, dadosConversa: true }).veredito).toBe('confira');
  });
  it('só atenção vira confira, nunca confere', () => {
    const r = avaliar({ ...oficial, dominio: '', beneficiario: 'nao-conferi', canal: 'nao-sei' });
    expect(r.veredito).toBe('confira');
    expect(r.graves).toBe(0);
    expect(r.atencoes).toBeGreaterThanOrEqual(3);
  });
  it('domínio fora sem imitar também é grave', () => {
    const r = avaliar({ ...oficial, dominio: 'loja-qualquer.com' });
    expect(r.veredito).toBe('pare');
    expect(r.sinais.find((s) => s.id === 'dominio').titulo).toContain('Fora do correios.com.br');
  });
  it('valor: oficial ok, sem cobrança atenção, fora grave, ausente sem sinal', () => {
    const sinalValor = (entrada) => avaliar(entrada).sinais.find((s) => s.id === 'valor');
    expect(sinalValor(oficial).nivel).toBe('ok');
    expect(sinalValor({ ...oficial, cobranca: 'ainda-nao' }).nivel).toBe('atencao');
    expect(sinalValor({ ...oficial, cobranca: 'pix-empresa' }).nivel).toBe('grave');
    expect(sinalValor({ ...oficial, valor: null })).toBeUndefined();
    expect(sinalValor({ ...oficial, valor: '' })).toBeUndefined();
  });
  it('todo sinal carrega fonte e data', () => {
    for (const s of avaliar(golpe).sinais) {
      expect(s.fonte.length).toBeGreaterThan(10);
      expect(s.dataFonte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.titulo.length).toBeGreaterThan(3);
      expect(s.detalhe.length).toBeGreaterThan(10);
    }
  });
  it('já pagou traz passos com MED e boletim', () => {
    const r = avaliar({ ...golpe, jaPagou: 'sim' });
    expect(r.seJaPagou.length).toBeGreaterThanOrEqual(4);
    const titulos = r.seJaPagou.map((p) => p.titulo).join(' ');
    expect(titulos).toContain('MED');
    expect(titulos).toContain('boletim');
  });
  it('não sei em canal, urgência e rastreio pede conferir', () => {
    const r = avaliar({ ...oficial, canal: 'nao-sei', urgencia: 'nao-sei', rastreio: 'nao-sei', cobranca: 'ainda-nao', valor: null });
    expect(r.veredito).toBe('confira');
    expect(r.sinais.filter((s) => s.nivel === 'atencao').length).toBeGreaterThanOrEqual(4);
  });
  it('alertas sempre presentes e sem pedir senha', () => {
    const r = avaliar(oficial);
    expect(r.alertas.length).toBeGreaterThanOrEqual(3);
    expect(r.alertas.join(' ')).toContain('nunca pede senha');
  });
});

describe('roteiro e passos', () => {
  it('roteiro manda digitar o endereço oficial à mão', () => {
    const roteiro = roteiroOficial();
    expect(roteiro.length).toBeGreaterThanOrEqual(6);
    expect(roteiro.join(' ')).toContain('correios.com.br');
    expect(roteiro.join(' ')).toContain('à mão');
    expect(roteiro.join(' ')).toContain('Minhas Importações');
  });
  it('passos de quem já pagou têm fonte e data', () => {
    for (const p of passosSeJaPagou()) {
      expect(p.fonte.length).toBeGreaterThan(10);
      expect(p.dataFonte).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
