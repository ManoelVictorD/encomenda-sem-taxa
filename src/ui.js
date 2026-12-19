// ui.js - construção do DOM do resultado e dos salvos.
// Só createElement + textContent: nenhum innerHTML, nenhum dado do
// usuário vira marcação (baseline A9; payload <img onerror> é texto).

const CLASSE_VEREDITO = {
  pare: 'etiqueta-pare',
  confira: 'etiqueta-confira',
  confere: 'etiqueta-confere',
};

const ROTULO_NIVEL = { grave: 'Sinal de golpe', atencao: 'Confira', ok: 'Confere' };

function el(doc, tag, classe, texto) {
  const node = doc.createElement(tag);
  if (classe) node.className = classe;
  if (texto != null) node.textContent = texto;
  return node;
}

function fonteTexto(item) {
  return `${item.fonte} · conferido em ${item.dataFonte.split('-').reverse().join('/')}`;
}

export function montarResultado(doc, entrada, resultado, callbacks = {}) {
  const raiz = el(doc, 'div', 'resultado');
  raiz.dataset.estado = 'sucesso';

  // A etiqueta de retenção: o veredito como etiqueta colada na caixa.
  const etiqueta = el(doc, 'div', `etiqueta-veredito ${CLASSE_VEREDITO[resultado.veredito]}`);
  etiqueta.append(el(doc, 'p', 'etiqueta-kicker', 'Conferência local · nenhum dado saiu do aparelho'));
  etiqueta.append(el(doc, 'h3', 'veredito-titulo', resultado.rotulo));
  const detalhe = resultado.veredito === 'pare'
    ? `${resultado.graves} sinal(is) de golpe nesta cobrança. Não pague nada por este link, mensagem ou site: consulte o rastreio só no canal oficial dos Correios, digitando correios.com.br à mão.`
    : resultado.veredito === 'confira'
      ? 'Nenhum sinal grave, mas há ponto(s) sem conferir. Resolva os itens marcados "Confira" e consulte o canal oficial antes de pagar qualquer valor.'
      : 'Domínio, canal, cobrança, beneficiário e rastreio conferem com o canal oficial. Mesmo assim, confira o beneficiário na tela do banco antes de concluir qualquer pagamento.';
  etiqueta.append(el(doc, 'p', 'veredito-detalhe', detalhe));
  const barras = el(doc, 'div', 'codigo-barras', 'ENCOMENDA SEM TAXA · CONFERIDO NO APARELHO');
  barras.setAttribute('aria-hidden', 'true');
  etiqueta.append(barras);
  raiz.append(etiqueta);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Sinal por sinal'));
  const lista = el(doc, 'ul', 'sinais');
  for (const s of resultado.sinais) {
    const item = el(doc, 'li', `sinal sinal-${s.nivel}`);
    const cabeca = el(doc, 'p', 'sinal-cabeca');
    cabeca.append(el(doc, 'span', `selo selo-${s.nivel}`, ROTULO_NIVEL[s.nivel]), el(doc, 'strong', null, s.titulo));
    item.append(cabeca, el(doc, 'p', null, s.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(s)));
    lista.append(item);
  }
  raiz.append(lista);

  if (resultado.seJaPagou) {
    const caixa = el(doc, 'div', 'ja-pagou');
    caixa.append(el(doc, 'h3', 'subtitulo', 'Você já pagou: o que fazer agora'));
    const passos = el(doc, 'ol', 'passos');
    for (const p of resultado.seJaPagou) {
      const item = el(doc, 'li', 'passo');
      item.append(el(doc, 'strong', null, p.titulo), el(doc, 'p', null, p.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(p)));
      passos.append(item);
    }
    caixa.append(passos);
    raiz.append(caixa);
  }

  raiz.append(el(doc, 'h3', 'subtitulo', 'Roteiro oficial, passo a passo'));
  const roteiro = el(doc, 'ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el(doc, 'li', null, passo));
  raiz.append(roteiro);

  const alertas = el(doc, 'div', 'alertas');
  alertas.append(el(doc, 'h3', 'subtitulo', 'Antes de pagar qualquer coisa'));
  const listaAlertas = el(doc, 'ul', null);
  for (const alerta of resultado.alertas) listaAlertas.append(el(doc, 'li', null, alerta));
  alertas.append(listaAlertas);
  raiz.append(alertas);

  const acoes = el(doc, 'div', 'acoes-resultado');
  const btnSalvar = el(doc, 'button', 'botao-secundario', 'Salvar esta conferência');
  btnSalvar.type = 'button';
  btnSalvar.addEventListener('click', () => callbacks.onSalvar?.());
  const btnCopiar = el(doc, 'button', 'botao-secundario', 'Copiar resumo');
  btnCopiar.type = 'button';
  btnCopiar.addEventListener('click', () => callbacks.onCopiar?.());
  const btnImprimir = el(doc, 'button', 'botao-secundario', 'Imprimir / PDF');
  btnImprimir.type = 'button';
  btnImprimir.addEventListener('click', () => callbacks.onImprimir?.());
  acoes.append(btnSalvar, btnCopiar, btnImprimir);
  raiz.append(acoes);
  return raiz;
}

export function montarCarregando(doc, mensagem = 'Carregando…') {
  const caixa = el(doc, 'div', 'estado-carregando');
  caixa.dataset.estado = 'carregando';
  caixa.setAttribute('aria-busy', 'true');
  caixa.setAttribute('role', 'status');
  const barra = el(doc, 'div', 'skeleton skeleton-etiqueta');
  barra.setAttribute('aria-hidden', 'true');
  caixa.append(barra, el(doc, 'p', null, mensagem));
  return caixa;
}

export function montarVazio(doc) {
  const caixa = el(doc, 'div', 'estado-vazio');
  caixa.dataset.estado = 'vazio';
  caixa.append(
    el(doc, 'p', null, 'Nenhuma conferência ainda. Conte o que a mensagem, o anúncio ou o site mostrou (domínio, canal, urgência, cobrança, beneficiário e rastreio) e o veredito aparece aqui, sinal por sinal.'),
  );
  return caixa;
}

export function montarErro(doc, mensagens) {
  const caixa = el(doc, 'div', 'estado-erro');
  caixa.dataset.estado = 'erro';
  caixa.setAttribute('role', 'alert');
  caixa.append(el(doc, 'p', null, 'Confira o preenchimento:'));
  const lista = el(doc, 'ul', null);
  for (const m of mensagens) lista.append(el(doc, 'li', null, m));
  caixa.append(lista);
  return caixa;
}

export function montarSalvos(doc, casos, callbacks = {}) {
  if (!casos.length) {
    const vazio = el(doc, 'p', 'estado-vazio', 'Nada salvo ainda. Faça uma conferência e toque em "Salvar esta conferência".');
    vazio.dataset.estado = 'vazio';
    return vazio;
  }
  const lista = el(doc, 'ul', 'salvos');
  for (const caso of casos) {
    const item = el(doc, 'li', 'salvo');
    const texto = el(doc, 'span', 'salvo-texto', caso.rotulo);
    const btnAbrir = el(doc, 'button', 'botao-secundario', 'Abrir');
    btnAbrir.type = 'button';
    btnAbrir.addEventListener('click', () => callbacks.onAbrir?.(caso));
    const btnApagar = el(doc, 'button', 'botao-secundario', 'Apagar');
    btnApagar.type = 'button';
    btnApagar.addEventListener('click', () => callbacks.onApagar?.(caso));
    item.append(texto, btnAbrir, btnApagar);
    lista.append(item);
  }
  return lista;
}
