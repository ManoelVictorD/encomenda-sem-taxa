import { describe, it, expect } from 'vitest';
import { textoSeguro, normalizarEntrada, lerParametros } from '../src/lib/validators.js';
import { CHAVE, lerCasos, salvarCaso, apagarCaso, exportarCasos, importarCasos } from '../src/lib/store.js';
import { avaliar } from '../src/lib/regras.js';
import { moeda, montarRelatorio } from '../src/lib/relatorio.js';

const entrada = {
  dominio: 'correios.com.br', canal: 'eu-entrei', urgencia: 'sem-pressao',
  cobranca: 'canal-oficial', beneficiario: 'oficial', rastreio: 'meu-codigo',
  valor: 45.2, usaMarca: false, pedeDados: false, prometeLiberacao: false,
  dadosConversa: false, jaPagou: 'nao',
};

function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    mapa,
  };
}

describe('textoSeguro', () => {
  it('remove controle, apara e trunca', () => {
    expect(textoSeguro('  a\u0001b\u007fc  ')).toBe('abc');
    expect(textoSeguro('x'.repeat(200))).toHaveLength(120);
    expect(textoSeguro('x'.repeat(200), 10)).toHaveLength(10);
  });
  it('não-texto vira vazio', () => {
    for (const v of [null, undefined, 42, {}, []]) expect(textoSeguro(v)).toBe('');
  });
});

describe('normalizarEntrada', () => {
  it('aceita entrada válida e descarta chave extra', () => {
    const n = normalizarEntrada({ ...entrada, extra: 'x', dominio: '  correios.com.br ' });
    expect(n.dominio).toBe('correios.com.br');
    expect(n.extra).toBeUndefined();
    expect(n.valor).toBe(45.2);
  });
  it('força tipos: booleanos estritos e valor numérico de texto', () => {
    const n = normalizarEntrada({ ...entrada, usaMarca: 'sim', valor: '45.20' });
    expect(n.usaMarca).toBe(false);
    expect(n.valor).toBe(45.2);
  });
  it('valor vazio vira null', () => {
    expect(normalizarEntrada({ ...entrada, valor: '' }).valor).toBeNull();
    expect(normalizarEntrada({ ...entrada, valor: null }).valor).toBeNull();
    expect(normalizarEntrada({ ...entrada, valor: undefined }).valor).toBeNull();
  });
  it('forma irrecuperável vira null', () => {
    expect(normalizarEntrada(null)).toBeNull();
    expect(normalizarEntrada([])).toBeNull();
    expect(normalizarEntrada('x')).toBeNull();
    expect(normalizarEntrada({ ...entrada, canal: 'invalido' })).toBeNull();
    expect(normalizarEntrada({ ...entrada, valor: 'lixo' })).toBeNull();
  });
});

describe('normalizarEntrada: bordas', () => {
  it('domínio não-texto vira vazio e booleanos verdadeiros são mantidos', () => {
    const n = normalizarEntrada({ ...entrada, dominio: 42, usaMarca: true, pedeDados: true, prometeLiberacao: true, dadosConversa: true });
    expect(n.dominio).toBe('');
    expect(n.usaMarca).toBe(true);
    expect(n.pedeDados).toBe(true);
  });
  it('salvar sem id e sem rótulo usa padrões legíveis', () => {
    const st = storageFalso();
    const r = salvarCaso(st, { entrada });
    expect(r.ok).toBe(true);
    expect(r.casos[0].id).toContain('caso-');
    expect(r.casos[0].rotulo).toBe('Conferência salva');
  });
  it('importação sem id e sem rótulo usa padrões legíveis', () => {
    const r = importarCasos(JSON.stringify({ app: 'encomenda-sem-taxa', casos: [{ entrada }] }));
    expect(r.casos[0].id).toBe('caso');
    expect(r.casos[0].rotulo).toBe('Conferência salva');
  });
});

describe('lerParametros', () => {
  it('só exemplo=1 é aceito', () => {
    expect(lerParametros('?exemplo=1')).toEqual({ exemplo: true });
    expect(lerParametros('?exemplo=0')).toEqual({ exemplo: false });
    expect(lerParametros('')).toEqual({ exemplo: false });
    expect(lerParametros(null)).toEqual({ exemplo: false });
  });
  it('parâmetro forjado não muda nada', () => {
    expect(lerParametros('?veredito=confere&valor=1')).toEqual({ exemplo: false });
  });
});

describe('store local', () => {
  it('chave versionada do app', () => {
    expect(CHAVE).toBe('encomenda-sem-taxa:casos:v1');
  });
  it('salvar, ler e apagar no aparelho', () => {
    const st = storageFalso();
    const r = salvarCaso(st, { id: 'c1', rotulo: 'Oficial', salvoEm: '2026-12-19', entrada });
    expect(r.ok).toBe(true);
    expect(lerCasos(st)).toHaveLength(1);
    expect(lerCasos(st)[0].entrada.dominio).toBe('correios.com.br');
    expect(apagarCaso(st, 'c1').ok).toBe(true);
    expect(lerCasos(st)).toEqual([]);
  });
  it('salvar inválido é recusado com erro legível', () => {
    const st = storageFalso();
    expect(salvarCaso(st, { entrada: null }).ok).toBe(false);
    expect(salvarCaso(st, null).ok).toBe(false);
  });
  it('mesmo id substitui, teto de 20 casos', () => {
    const st = storageFalso();
    for (let i = 0; i < 25; i++) salvarCaso(st, { id: `c${i}`, rotulo: 'x', entrada });
    expect(lerCasos(st)).toHaveLength(20);
    salvarCaso(st, { id: 'c24', rotulo: 'novo', entrada });
    expect(lerCasos(st).filter((c) => c.id === 'c24')).toHaveLength(1);
  });
  it('storage corrompido vira lista vazia, sem lançar', () => {
    expect(lerCasos(storageFalso({ [CHAVE]: 'lixo{' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '{"a":1}' }))).toEqual([]);
    expect(lerCasos(storageFalso({ [CHAVE]: '[null, 42]' }))).toEqual([]);
    expect(lerCasos({ getItem: () => { throw new Error('x'); } })).toEqual([]);
  });
  it('storage indisponível degrada com erro, sem lançar', () => {
    const st = { getItem: () => null, setItem: () => { throw new Error('cheio'); } };
    expect(salvarCaso(st, { id: 'c1', entrada }).ok).toBe(false);
    expect(apagarCaso(st, 'c1').ok).toBe(false);
  });
  it('export/import faz round-trip', () => {
    const texto = exportarCasos([{ id: 'c1', rotulo: 'Oficial', salvoEm: '2026-12-19', entrada }]);
    const r = importarCasos(texto);
    expect(r.ok).toBe(true);
    expect(r.casos).toHaveLength(1);
    expect(r.casos[0].entrada.dominio).toBe('correios.com.br');
  });
  it('importação maliciosa é recusada ou saneada', () => {
    expect(importarCasos('lixo').ok).toBe(false);
    expect(importarCasos('{}').ok).toBe(false);
    expect(importarCasos(JSON.stringify({ app: 'outro', casos: [] })).ok).toBe(false);
    expect(importarCasos('x'.repeat(200001)).ok).toBe(false);
    expect(importarCasos(null).ok).toBe(false);
    const misto = importarCasos(JSON.stringify({
      app: 'encomenda-sem-taxa',
      casos: [{ entrada: null }, { id: 'y', entrada }],
    }));
    expect(misto.ok).toBe(true);
    expect(misto.casos).toHaveLength(1);
  });
});

describe('relatório', () => {
  it('moeda em pt-BR', () => {
    expect(moeda(12.9)).toContain('12,90');
  });
  it('resumo do golpe traz veredito, sinais, roteiro e já-pagou', () => {
    const golpe = {
      ...entrada, dominio: 'correios-retida.exemplo', canal: 'link-mensagem',
      urgencia: 'contagem', cobranca: 'pix-pessoa-fisica', beneficiario: 'outro',
      rastreio: 'nao-comprei', valor: 12.9, jaPagou: 'sim',
    };
    const texto = montarRelatorio(golpe, avaliar(golpe));
    expect(texto).toContain('ENCOMENDA SEM TAXA');
    expect(texto).toContain('PARE');
    expect(texto).toContain('SINAL DE GOLPE');
    expect(texto).toContain('Roteiro oficial');
    expect(texto).toContain('Se já pagou');
    expect(texto).toContain('sem vínculo com os Correios');
    expect(texto).not.toContain('\u2014');
  });
  it('resultado inválido gera resumo vazio', () => {
    expect(montarRelatorio(entrada, { ok: false })).toBe('');
    expect(montarRelatorio(entrada, null)).toBe('');
  });
  it('sem valor e sem domínio o resumo segue legível', () => {
    const e = { ...entrada, dominio: '', valor: null };
    const texto = montarRelatorio(e, avaliar(e));
    expect(texto).toContain('(domínio não informado)');
    expect(texto).not.toContain('Valor cobrado');
  });
});
