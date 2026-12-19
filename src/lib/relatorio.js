// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const NIVEL = { grave: 'SINAL DE GOLPE', atencao: 'CONFERIR', ok: 'OK' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'ENCOMENDA SEM TAXA - resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Site conferido: ${entrada.dominio || '(domínio não informado)'}`,
    `Como chegou: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `Urgência: ${ROTULOS_OPCAO.urgencia[entrada.urgencia]}`,
    `Cobrança: ${ROTULOS_OPCAO.cobranca[entrada.cobranca]}`,
    `Beneficiário: ${ROTULOS_OPCAO.beneficiario[entrada.beneficiario]}`,
    `Código de rastreio: ${ROTULOS_OPCAO.rastreio[entrada.rastreio]}`,
  ];
  if (entrada.valor !== null && entrada.valor !== undefined) {
    linhas.push(`Valor cobrado: ${moeda(entrada.valor)}`);
  }
  linhas.push('', 'Sinais conferidos:');
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${s.dataFonte}]`);
  }
  linhas.push('', 'Roteiro oficial:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.seJaPagou) {
    linhas.push('', 'Se já pagou:');
    for (const p of resultado.seJaPagou) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com os Correios. Regras conferidas em ${FRESCOR.atualizadoEm}; confirme sempre no canal oficial (correios.com.br digitado à mão) antes de pagar.`,
  );
  return linhas.join('\n');
}
