// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { montarResultado, montarVazio, montarErro, montarSalvos, montarCarregando } from '../src/ui.js';
import { avaliar } from '../src/lib/regras.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const golpe = {
  dominio: 'correios-encomenda-retida.exemplo', canal: 'link-mensagem',
  urgencia: 'contagem', cobranca: 'pix-pessoa-fisica', beneficiario: 'outro',
  rastreio: 'codigo-desconhecido', valor: 12.9, usaMarca: true,
  pedeDados: false, prometeLiberacao: true, dadosConversa: false, jaPagou: 'sim',
};
const oficial = {
  dominio: 'correios.com.br', canal: 'eu-entrei', urgencia: 'sem-pressao',
  cobranca: 'canal-oficial', beneficiario: 'oficial', rastreio: 'meu-codigo',
  valor: 45.2, usaMarca: false, pedeDados: false, prometeLiberacao: false,
  dadosConversa: false, jaPagou: 'nao',
};

describe('estados da interface (A95)', () => {
  it('sucesso golpe: etiqueta PARE, sinais, já-pagou e roteiro', () => {
    const node = montarResultado(document, golpe, avaliar(golpe));
    expect(node.dataset.estado).toBe('sucesso');
    expect(node.querySelector('.etiqueta-pare')).not.toBeNull();
    expect(node.textContent).toContain('PARE - sinais de golpe');
    expect(node.querySelectorAll('.sinal-grave').length).toBeGreaterThanOrEqual(5);
    expect(node.textContent).toContain('Você já pagou: o que fazer agora');
    expect(node.textContent).toContain('Roteiro oficial, passo a passo');
  });

  it('sucesso oficial: etiqueta confere, sem bloco já-pagou', () => {
    const node = montarResultado(document, oficial, avaliar(oficial));
    expect(node.querySelector('.etiqueta-confere')).not.toBeNull();
    expect(node.textContent).toContain('SINAIS CONFEREM COM O CANAL OFICIAL');
    expect(node.querySelector('.ja-pagou')).toBeNull();
  });

  it('sucesso confira: etiqueta de atenção sem bloco já-pagou', () => {
    const entrada = { ...oficial, dominio: '', beneficiario: 'nao-conferi' };
    const node = montarResultado(document, entrada, avaliar(entrada));
    expect(node.querySelector('.etiqueta-confira')).not.toBeNull();
    expect(node.textContent).toContain('CONFIRA ANTES DE PAGAR');
    expect(node.querySelector('.ja-pagou')).toBeNull();
  });

  it('carregando: skeleton com aria-busy e role status, sem salto', () => {
    const node = montarCarregando(document, 'Carregando conferências importadas…');
    expect(node.dataset.estado).toBe('carregando');
    expect(node.getAttribute('aria-busy')).toBe('true');
    expect(node.getAttribute('role')).toBe('status');
    expect(node.querySelector('.skeleton-etiqueta')).not.toBeNull();
    expect(node.textContent).toContain('Carregando');
  });

  it('vazio e erro têm estado próprio e próxima ação', () => {
    expect(montarVazio(document).dataset.estado).toBe('vazio');
    const erro = montarErro(document, ['Conte como a cobrança foi feita.']);
    expect(erro.dataset.estado).toBe('erro');
    expect(erro.getAttribute('role')).toBe('alert');
    expect(erro.textContent).toContain('cobrança');
  });

  it('salvos: vazio, lista longa e texto extremo sem quebrar', () => {
    expect(montarSalvos(document, []).dataset.estado).toBe('vazio');
    const casos = Array.from({ length: 20 }, (_, i) => ({
      id: `c${i}`,
      rotulo: 'X'.repeat(80),
      entrada: oficial,
    }));
    const lista = montarSalvos(document, casos, { onAbrir: vi.fn(), onApagar: vi.fn() });
    expect(lista.querySelectorAll('.salvo')).toHaveLength(20);
  });

  it('payload de XSS em rótulo salvo vira texto, nunca elemento', () => {
    const payload = '<img src=x onerror=alert(1)>';
    const lista = montarSalvos(document, [{ id: 'x', rotulo: payload, entrada: oficial }]);
    expect(lista.querySelector('img')).toBeNull();
    expect(lista.textContent).toContain(payload);
  });

  it('botões do resultado chamam os callbacks', () => {
    const onSalvar = vi.fn();
    const onCopiar = vi.fn();
    const onImprimir = vi.fn();
    const node = montarResultado(document, oficial, avaliar(oficial), { onSalvar, onCopiar, onImprimir });
    const botoes = [...node.querySelectorAll('button')];
    botoes.find((b) => b.textContent.includes('Salvar')).click();
    botoes.find((b) => b.textContent.includes('Copiar')).click();
    botoes.find((b) => b.textContent.includes('Imprimir')).click();
    expect(onSalvar).toHaveBeenCalledOnce();
    expect(onCopiar).toHaveBeenCalledOnce();
    expect(onImprimir).toHaveBeenCalledOnce();
  });

  it('botões dos salvos chamam abrir/apagar com o caso', () => {
    const onAbrir = vi.fn();
    const onApagar = vi.fn();
    const caso = { id: 'c1', rotulo: 'Oficial', entrada: oficial };
    const lista = montarSalvos(document, [caso], { onAbrir, onApagar });
    const botoes = [...lista.querySelectorAll('button')];
    botoes.find((b) => b.textContent === 'Abrir').click();
    botoes.find((b) => b.textContent === 'Apagar').click();
    expect(onAbrir).toHaveBeenCalledWith(caso);
    expect(onApagar).toHaveBeenCalledWith(caso);
  });
});

describe('regressão: toast vazio invisível (ESP-14)', () => {
  // A caixa vazia do
  // toast (fora da tela por transform) vazava em captura de página
  // inteira. Este teste aplica as regras reais de #toast do
  // styles.css e confere o estilo computado - no CSS anterior (sem
  // visibility) ele reprova.
  function montarToast() {
    const css = readFileSync(join(process.cwd(), 'src/styles.css'), 'utf8');
    const regras = css.match(/#toast(?:\.visivel)?\s*\{[^}]*\}/g) ?? [];
    expect(regras.length).toBeGreaterThanOrEqual(2);
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    const estilo = document.createElement('style');
    estilo.textContent = regras.join('\n');
    document.head.appendChild(estilo);
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
    return toast;
  }

  it('vazio e sem .visivel: visibility hidden (não vaza em captura)', () => {
    const toast = montarToast();
    expect(toast.textContent).toBe('');
    expect(getComputedStyle(toast).visibility).toBe('hidden');
  });

  it('com texto e .visivel: visibility visible', () => {
    const toast = montarToast();
    toast.textContent = 'Conferência salva neste aparelho.';
    toast.classList.add('visivel');
    expect(getComputedStyle(toast).visibility).toBe('visible');
  });

  it('ao esconder de novo (remove .visivel), volta a hidden', () => {
    const toast = montarToast();
    toast.textContent = 'Resumo copiado.';
    toast.classList.add('visivel');
    expect(getComputedStyle(toast).visibility).toBe('visible');
    toast.classList.remove('visivel');
    expect(getComputedStyle(toast).visibility).toBe('hidden');
  });
});

describe('toast (regressao ESP-14)', () => {
  it('toast vazio fica oculto e com texto fica visivel', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles.css'), 'utf8');
    const bloco = css.match(/#toast \{[^}]*\}/)?.[0] ?? '';
    expect(bloco).toContain('visibility: hidden');
    expect(css).toContain('#toast.visivel');
    expect(css.match(/#toast\.visivel \{[^}]*\}/)?.[0] ?? '').toContain('visibility: visible');
    const main = readFileSync(join(process.cwd(), 'src/main.js'), 'utf8');
    expect(main).toMatch(/function toast\(mensagem\)/);
    expect(main).toContain("classList.add('visivel')");
  });
});
