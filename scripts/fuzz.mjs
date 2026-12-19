// fuzz.mjs - fuzzing das funções puras (baseline A46), seed fixo.
// Invariantes: entrada qualquer nunca lança exceção; veredito
// 'confere' nunca coexiste com sinal grave/atenção; Pix para pessoa
// física, beneficiário outro, link por mensagem ou contagem
// regressiva sempre reprovam ('pare'); domínio correios.com.br nunca
// é sinal grave de domínio; importação malformada nunca quebra.

import { avaliar, analisarDominio } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';

let seed = 20261219;
function aleatorio() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const escolher = (lista) => lista[Math.floor(aleatorio() * lista.length)];

const dominios = ['correios.com.br', 'www.correios.com.br', 'correios-retida.exemplo', 'site-qualquer.com', '', null, 42, 'https://correios.com.br/rastreio?a=1', 'correios.com.br.evil.exemplo'];
const ITERACOES = 4000;

for (let i = 0; i < ITERACOES; i++) {
  const entrada = {
    dominio: escolher(dominios),
    canal: escolher(['link-mensagem', 'anuncio', 'ligacao', 'eu-entrei', 'nao-sei', '', null]),
    urgencia: escolher(['contagem', 'ameaca-devolucao', 'sem-pressao', 'nao-sei', 'x']),
    cobranca: escolher(['canal-oficial', 'pix-pessoa-fisica', 'pix-empresa', 'boleto-cartao-site', 'ainda-nao', 'x']),
    beneficiario: escolher(['oficial', 'outro', 'nao-conferi', '']),
    rastreio: escolher(['meu-codigo', 'codigo-desconhecido', 'nao-comprei', 'nao-sei', '']),
    valor: escolher([12.9, 45.2, 0, null, NaN, -5, 'lixo']),
    usaMarca: aleatorio() > 0.7,
    pedeDados: aleatorio() > 0.8,
    prometeLiberacao: aleatorio() > 0.7,
    dadosConversa: aleatorio() > 0.5,
    jaPagou: escolher(['nao', 'sim', '']),
  };
  const r = avaliar(entrada);
  if (r.ok) {
    if (r.veredito === 'confere' && (r.graves > 0 || r.atencoes > 0)) {
      throw new Error(`invariante: confere com sinal pendente (${JSON.stringify(entrada)})`);
    }
    const golpeCerto = entrada.cobranca === 'pix-pessoa-fisica'
      || entrada.beneficiario === 'outro'
      || entrada.canal === 'link-mensagem'
      || entrada.urgencia === 'contagem'
      || entrada.pedeDados;
    if (golpeCerto && r.veredito !== 'pare') {
      throw new Error('invariante: sinal de golpe certo sem veredito pare');
    }
    if (r.graves > 0 && r.veredito !== 'pare') throw new Error('invariante: grave sem pare');
    const sinalDominio = r.sinais.find((s) => s.id === 'dominio');
    if (analisarDominio(entrada.dominio).classe === 'oficial' && sinalDominio.nivel !== 'ok') {
      throw new Error('invariante: domínio correios.com.br não reconhecido como oficial');
    }
    if (entrada.jaPagou === 'sim' && !r.seJaPagou) throw new Error('invariante: já pagou sem passos');
  }
  normalizarEntrada(entrada);
  importar(JSON.stringify({ app: 'encomenda-sem-taxa', casos: [{ entrada }] }));
  importar(escolher(['', 'lixo', '{}', '[]', null]));
}

console.log(`Fuzz OK: ${ITERACOES} iterações, invariantes mantidas.`);
