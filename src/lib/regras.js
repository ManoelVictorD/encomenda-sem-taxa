// regras.js - o motor de conferência do Encomenda Sem Taxa.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa viu
// (domínio digitado, canal, urgência, cobrança, beneficiário, código
// de rastreio, valor, promessas) e a saída é o veredito na etiqueta,
// com cada sinal explicado e a fonte de cada regra. O endereço
// digitado NUNCA é acessado: ele é só texto analisado localmente.

import { REGRAS, OPCOES } from './dados.js';

export const ROTULOS_VEREDITO = {
  pare: 'PARE - sinais de golpe',
  confira: 'CONFIRA ANTES DE PAGAR',
  confere: 'SINAIS CONFEREM COM O CANAL OFICIAL',
};

// Extrai o host de um texto qualquer (URL colada, domínio solto, texto
// com caminho). Retorna '' quando não há host reconhecível. Nunca lança.
export function extrairHost(texto) {
  if (typeof texto !== 'string') return '';
  const limpo = texto.trim().toLowerCase().slice(0, 300);
  if (!limpo) return '';
  const semEsquema = limpo.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  const host = semEsquema.split(/[/?#\s]/)[0].split('@').pop().split(':')[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : '';
}

// Classifica o domínio: 'oficial' (correios.com.br), 'imitacao'
// (parece oficial mas não é), 'outro' (fora sem imitar) ou 'vazio'.
export function analisarDominio(texto) {
  const host = extrairHost(texto);
  if (!host) return { host: '', classe: 'vazio' };
  if (host === 'correios.com.br' || host.endsWith('.correios.com.br')) {
    return { host, classe: 'oficial' };
  }
  const imita = /(correio|rastreio|rastrear|encomenda|entrega|taxa|alfandega|liberacao|retida|sedex|pacote)/.test(host);
  return { host, classe: imita ? 'imitacao' : 'outro' };
}

export function validarEntrada(entrada) {
  const erros = [];
  if (!entrada || typeof entrada !== 'object') return ['Preencha a conferência para ver o veredito.'];
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte como a cobrança chegou até você.');
  if (!OPCOES.urgencia.includes(entrada.urgencia)) erros.push('Conte se houve contagem regressiva, ameaça ou pressão.');
  if (!OPCOES.cobranca.includes(entrada.cobranca)) erros.push('Conte como a cobrança foi (ou seria) feita.');
  if (!OPCOES.beneficiario.includes(entrada.beneficiario)) erros.push('Conte quem aparece como beneficiário do pagamento.');
  if (!OPCOES.rastreio.includes(entrada.rastreio)) erros.push('Conte o que aconteceu com o código de rastreio.');
  if (!OPCOES.jaPagou.includes(entrada.jaPagou)) erros.push('Conte se você já pagou alguma coisa.');
  const valor = entrada.valor;
  if (valor !== null && valor !== undefined && valor !== '') {
    if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 100000) {
      erros.push('O valor cobrado precisa ser um número válido (ou deixe em branco).');
    }
  }
  return erros;
}

function sinal(id, nivel, titulo, detalhe, regra) {
  return { id, nivel, titulo, detalhe, fonte: regra.fonte, dataFonte: regra.dataFonte };
}

// Avalia a cobrança conferida. Níveis: 'grave' (golpe), 'atencao'
// (conferir), 'ok' (sinal do canal oficial). Veredito: qualquer grave
// vira 'pare'; senão qualquer atenção vira 'confira'; senão 'confere'.
export function avaliar(entrada) {
  const erros = validarEntrada(entrada);
  if (erros.length) return { ok: false, erros };

  const sinais = [];
  const dominio = analisarDominio(entrada.dominio);

  if (dominio.classe === 'oficial') {
    sinais.push(sinal('dominio', 'ok', `Domínio oficial: ${dominio.host}`,
      'O endereço termina em correios.com.br, como o canal oficial dos Correios.', REGRAS.dominioOficial));
  } else if (dominio.classe === 'imitacao') {
    sinais.push(sinal('dominio', 'grave', `Domínio que imita o oficial: ${dominio.host}`,
      'O endereço parece dos Correios, mas NÃO termina em correios.com.br. O site falso do golpe vive exatamente dessa imitação: não pague nada nele.', REGRAS.dominioOficial));
  } else if (dominio.classe === 'outro') {
    sinais.push(sinal('dominio', 'grave', `Fora do correios.com.br: ${dominio.host}`,
      'Rastreio e pagamento legítimo vivem no canal oficial dos Correios. Cobrança fora dele não é taxa dos Correios.', REGRAS.dominioOficial));
  } else {
    sinais.push(sinal('dominio', 'atencao', 'Domínio não conferido',
      'Você não informou o endereço do site. Antes de pagar, confira se ele termina em correios.com.br.', REGRAS.dominioOficial));
  }

  if (entrada.canal === 'eu-entrei') {
    sinais.push(sinal('canal', 'ok', 'Você entrou pelo canal oficial',
      'É o caminho seguro: digitar o endereço oficial à mão ou abrir o aplicativo oficial, sem seguir link recebido.', REGRAS.canalOficial));
  } else if (entrada.canal === 'link-mensagem') {
    sinais.push(sinal('canal', 'grave', 'Link chegou por mensagem',
      'SMS, WhatsApp ou e-mail com link para pagar taxa de encomenda é o canal clássico do golpe da encomenda retida. Não pague pelo link.', REGRAS.golpeRetida));
  } else if (entrada.canal === 'anuncio') {
    sinais.push(sinal('canal', 'grave', 'Cobrança vinda de anúncio',
      'Anúncio em rede social ou busca levando a site de taxa de encomenda é isca conhecida do golpe. O canal oficial não cobra assim.', REGRAS.golpeRetida));
  } else if (entrada.canal === 'ligacao') {
    sinais.push(sinal('canal', 'grave', 'Cobrança por ligação',
      'Os Correios não ligam cobrando taxa de liberação por Pix. Desligue e consulte o rastreio só no canal oficial digitado à mão.', REGRAS.canalOficial));
  } else {
    sinais.push(sinal('canal', 'atencao', 'Canal não lembrado',
      'Se o link chegou por mensagem ou anúncio, trate como golpe. Na dúvida, feche tudo e entre no canal oficial digitando o endereço à mão.', REGRAS.canalOficial));
  }

  if (entrada.urgencia === 'sem-pressao') {
    sinais.push(sinal('urgencia', 'ok', 'Sem pressão nem prazo curto',
      'Cobrança legítima não precisa de contagem regressiva para você pagar sem conferir.', REGRAS.golpeRetida));
  } else if (entrada.urgencia === 'contagem') {
    sinais.push(sinal('urgencia', 'grave', 'Contagem regressiva na cobrança',
      'Relógio correndo na tela é técnica do golpe para você pagar antes de pensar. Feche a página: encomenda de verdade não some em minutos.', REGRAS.golpeRetida));
  } else if (entrada.urgencia === 'ameaca-devolucao') {
    sinais.push(sinal('urgencia', 'grave', 'Ameaça de devolver ou descartar',
      'Ameaçar devolver ou descartar a encomenda se você não pagar na hora é pressão fabricada do golpe, não procedimento oficial.', REGRAS.golpeRetida));
  } else {
    sinais.push(sinal('urgencia', 'atencao', 'Pressão não reparada',
      'Repare se há contagem regressiva ou ameaça de devolução: os dois são sinais fortes do golpe da encomenda retida.', REGRAS.golpeRetida));
  }

  if (entrada.cobranca === 'canal-oficial') {
    sinais.push(sinal('cobranca', 'ok', 'Cobrança dentro do canal oficial',
      'Tributo legítimo, quando existe, aparece dentro do site ou aplicativo oficial dos Correios, após a consulta do seu rastreio.', REGRAS.tributoImportacao));
  } else if (entrada.cobranca === 'pix-pessoa-fisica') {
    sinais.push(sinal('cobranca', 'grave', 'Pix para pessoa física',
      'Taxa de encomenda nunca é Pix para uma pessoa. Isso é o golpe clássico da encomenda retida.', REGRAS.beneficiario));
  } else if (entrada.cobranca === 'pix-empresa') {
    sinais.push(sinal('cobranca', 'grave', 'Pix para empresa desconhecida',
      'Pagamento legítimo não vai para empresa desconhecida indicada por mensagem ou site do link.', REGRAS.beneficiario));
  } else if (entrada.cobranca === 'boleto-cartao-site') {
    sinais.push(sinal('cobranca', 'grave', 'Boleto ou cartão no site do link',
      'Fora do canal oficial, boleto ou cartão em site de taxa de encomenda não paga taxa nenhuma: paga o golpista.', REGRAS.canalOficial));
  } else {
    sinais.push(sinal('cobranca', 'atencao', 'Cobrança ainda não apareceu',
      'Quando aparecer, ela tem que estar dentro do canal oficial, com beneficiário oficial. Qualquer outra forma: pare.', REGRAS.tributoImportacao));
  }

  if (entrada.beneficiario === 'oficial') {
    sinais.push(sinal('beneficiario', 'ok', 'Beneficiário oficial identificado',
      'O recebedor é os Correios ou órgão oficial identificado na tela do banco, como tem que ser.', REGRAS.beneficiario));
  } else if (entrada.beneficiario === 'outro') {
    sinais.push(sinal('beneficiario', 'grave', 'Beneficiário pessoa física ou desconhecido',
      'Se o beneficiário não é os Correios ou órgão oficial, o dinheiro não está pagando taxa nenhuma.', REGRAS.beneficiario));
  } else {
    sinais.push(sinal('beneficiario', 'atencao', 'Beneficiário não conferido',
      'Antes de confirmar, leia o beneficiário na tela do banco: pessoa física ou empresa desconhecida significa pare.', REGRAS.beneficiario));
  }

  if (entrada.rastreio === 'meu-codigo') {
    sinais.push(sinal('rastreio', 'ok', 'Código de rastreio é o da sua compra',
      'A consulta usa o código que você já tinha da sua compra, como no canal oficial.', REGRAS.canalOficial));
  } else if (entrada.rastreio === 'codigo-desconhecido') {
    sinais.push(sinal('rastreio', 'grave', 'Código de rastreio que você não reconhece',
      'Código inventado ou de outra pessoa é a isca do golpe: ele faz a encomenda parecer real sem ser a sua.', REGRAS.golpeRetida));
  } else if (entrada.rastreio === 'nao-comprei') {
    sinais.push(sinal('rastreio', 'grave', 'Você não espera encomenda nenhuma',
      'Taxa de encomenda que você não comprou é golpe por definição. Não pague e não clique de novo no link.', REGRAS.golpeRetida));
  } else {
    sinais.push(sinal('rastreio', 'atencao', 'Código de rastreio não reparado',
      'Confira se o código é exatamente o da sua compra. Se não reconhece o código, não pague nada.', REGRAS.canalOficial));
  }

  const valor = entrada.valor === '' || entrada.valor === undefined ? null : entrada.valor;
  if (valor !== null) {
    if (entrada.cobranca === 'canal-oficial') {
      sinais.push(sinal('valor', 'ok', 'Valor apresentado dentro do canal oficial',
        'Valor sozinho não prova nada: o que vale é ele ter aparecido dentro do canal oficial, com beneficiário oficial.', REGRAS.tributoImportacao));
    } else if (entrada.cobranca === 'ainda-nao') {
      sinais.push(sinal('valor', 'atencao', 'Valor de taxa fora do canal oficial',
        'Valor de taxa de liberação apresentado fora do canal oficial não deve ser pago. Consulte o rastreio no canal oficial e veja se existe cobrança de verdade.', REGRAS.tributoImportacao));
    } else {
      sinais.push(sinal('valor', 'grave', 'Valor cobrado fora do canal oficial',
        'Qualquer valor de taxa de liberação cobrado por link, mensagem ou site falso é dinheiro para o golpista, seja pequeno ou grande.', REGRAS.golpeRetida));
    }
  }

  if (entrada.usaMarca) {
    sinais.push(sinal('marca', 'atencao', 'Usa logo e nome dos Correios',
      'Logo, cor e nome são copiados em minutos. Marca bonita não prova nada: o que prova é o domínio correios.com.br digitado por você.', REGRAS.dominioOficial));
  }
  if (entrada.pedeDados) {
    sinais.push(sinal('dados', 'grave', 'Pede senha, CPF ou cartão',
      'Os Correios não pedem senha, CPF, número de cartão ou código de confirmação para liberar encomenda. Quem pede quer seus dados, não a taxa.', REGRAS.dadosPessoais));
  }
  if (entrada.prometeLiberacao) {
    sinais.push(sinal('promessa', 'grave', 'Promete liberar na hora após pagar',
      'Promessa de liberação imediata ou entrega hoje após o Pix é o fecho do golpe: depois do pagamento, a encomenda continua não existindo.', REGRAS.golpeRetida));
  }
  if (entrada.dadosConversa) {
    sinais.push(sinal('conversa', 'atencao', 'Pede dados ou documentos por conversa',
      'Consulta oficial de rastreio é no site ou aplicativo oficial, não por conversa em aplicativo de mensagem.', REGRAS.canalOficial));
  }

  const graves = sinais.filter((s) => s.nivel === 'grave').length;
  const atencoes = sinais.filter((s) => s.nivel === 'atencao').length;
  const veredito = graves > 0 ? 'pare' : atencoes > 0 ? 'confira' : 'confere';

  return {
    ok: true,
    veredito,
    rotulo: ROTULOS_VEREDITO[veredito],
    graves,
    atencoes,
    sinais,
    roteiro: roteiroOficial(),
    seJaPagou: entrada.jaPagou === 'sim' ? passosSeJaPagou() : null,
    alertas: [
      'Nunca pague taxa de encomenda pelo link que chegou por mensagem ou anúncio.',
      'Confira o beneficiário na tela do banco antes de confirmar: pessoa física ou empresa desconhecida significa pare.',
      'Esta página nunca pede senha, CPF ou cartão, e nunca acessa o endereço que você digitou.',
    ],
  };
}

export function roteiroOficial() {
  return [
    'Não clique de novo no link recebido e não pague nada por ele.',
    'Digite você mesmo, à mão, o endereço oficial dos Correios (correios.com.br) no navegador, ou abra o aplicativo oficial dos Correios já instalado.',
    'Consulte o rastreio com o código da sua compra, o mesmo que a loja te passou.',
    'Se for compra internacional e houver tributo, ele aparece dentro do canal oficial (Minhas Importações), ligado ao seu código de rastreio.',
    'Antes de confirmar qualquer pagamento no banco, confira o beneficiário: tem que ser os Correios ou órgão oficial identificado.',
    'Se o rastreio oficial não mostra cobrança nenhuma, não existe taxa para pagar: era golpe.',
    'Guarde prints da mensagem, do site e do beneficiário, e denuncie a mensagem como fraude no aplicativo onde ela chegou.',
  ];
}

export function passosSeJaPagou() {
  return [
    { titulo: 'Peça o MED no seu banco agora', detalhe: 'Se pagou por Pix, abra o aplicativo do seu banco e peça a devolução pelo Mecanismo Especial de Devolução (MED), contando que foi golpe. Quanto antes, maior a chance de o valor ainda estar na conta de destino.', fonte: REGRAS.med.fonte, dataFonte: REGRAS.med.dataFonte },
    { titulo: 'Registre o boletim de ocorrência', detalhe: 'Faça o boletim de ocorrência na delegacia virtual da sua UF (ou presencialmente), guardando comprovantes, prints da mensagem e do site, e a chave Pix ou os dados do beneficiário.', fonte: REGRAS.boletim.fonte, dataFonte: REGRAS.boletim.dataFonte },
    { titulo: 'Avise o banco e guarde tudo', detalhe: 'Guarde comprovante, horário, valor e beneficiário. Se o banco pedir, apresente o boletim de ocorrência: ele sustenta o pedido de devolução.', fonte: REGRAS.med.fonte, dataFonte: REGRAS.med.dataFonte },
    { titulo: 'Troque senhas se você informou dados', detalhe: 'Se digitou senha, CPF ou dados de cartão no site falso, troque as senhas afetadas pelos canais oficiais, avise o banco do cartão e ative a verificação em duas etapas onde der.', fonte: REGRAS.dadosPessoais.fonte, dataFonte: REGRAS.dadosPessoais.dataFonte },
    { titulo: 'Consulte a encomenda só pelo canal oficial', detalhe: 'O pagamento ao golpista não libera encomenda nenhuma. Consulte o rastreio digitando correios.com.br à mão e veja a situação real da sua compra.', fonte: REGRAS.canalOficial.fonte, dataFonte: REGRAS.canalOficial.dataFonte },
  ];
}
