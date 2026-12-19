// dados.js - sinais, fontes e validade do Encomenda Sem Taxa.
//
// Cada regra carrega fonte e data (conferidas em 19/12/2026). O campo
// `validoAte` é a marca de frescor: o teste de frescor FALHA quando a
// data passa, obrigando reconferir as fontes antes de qualquer nova
// publicação. Dado vencido nunca é exibido como atual.

export const FRESCOR = {
  atualizadoEm: '2026-12-19',
  // Janela curta de propósito: o golpe muda de roupa rápido (domínio,
  // canal e valor variam); em 90 dias as fontes são reconferidas.
  validoAte: '2027-03-19',
};

export const REGRAS = {
  golpeRetida: {
    fonte: 'ESET (alerta de dez/2026) - golpe da encomenda retida: mensagem ou anúncio leva a site falso que imita os Correios, com contagem regressiva e cobrança de taxa por Pix para beneficiário pessoa física',
    dataFonte: '2026-12-19',
  },
  canalOficial: {
    fonte: 'Correios (alertas de fraude) - rastreio e qualquer pagamento legítimo acontecem nos canais oficiais dos Correios (site e aplicativo oficiais), acessados digitando o endereço à mão, nunca pelo link recebido em mensagem ou anúncio',
    dataFonte: '2026-12-19',
  },
  dominioOficial: {
    fonte: 'Correios - o endereço oficial termina em correios.com.br; site com nome parecido, mas fora desse domínio, não é o canal oficial, mesmo com logo e cores copiados',
    dataFonte: '2026-12-19',
  },
  tributoImportacao: {
    fonte: 'Correios / Minhas Importações - tributo de compra internacional, quando existe, aparece dentro do canal oficial dos Correios após a consulta com o seu código de rastreio; encomenda nacional retida não gera taxa de liberação cobrada por link',
    dataFonte: '2026-12-19',
  },
  beneficiario: {
    fonte: 'Correios / ESET (dez/2026) - pagamento legítimo nunca tem como beneficiário uma pessoa física ou empresa desconhecida indicada em mensagem; confira o beneficiário na tela do banco antes de confirmar',
    dataFonte: '2026-12-19',
  },
  dadosPessoais: {
    fonte: 'Correios (alertas de fraude) - os Correios não pedem senha, CPF, número de cartão ou código de confirmação por mensagem, ligação ou site de taxa para liberar encomenda',
    dataFonte: '2026-12-19',
  },
  med: {
    fonte: 'Banco Central - Mecanismo Especial de Devolução (MED): quem pagou Pix em golpe pode pedir a devolução pelo próprio banco, o quanto antes',
    dataFonte: '2026-12-19',
  },
  boletim: {
    fonte: 'Polícia Civil - boletim de ocorrência (inclusive na delegacia virtual da UF) registra o golpe e sustenta os pedidos ao banco e aos canais oficiais',
    dataFonte: '2026-12-19',
  },
};

// Opções fechadas do formulário (valores estáveis; o rótulo que a
// pessoa lê vive no index.html e no relatório).
export const OPCOES = {
  canal: ['link-mensagem', 'anuncio', 'ligacao', 'eu-entrei', 'nao-sei'],
  urgencia: ['contagem', 'ameaca-devolucao', 'sem-pressao', 'nao-sei'],
  cobranca: ['canal-oficial', 'pix-pessoa-fisica', 'pix-empresa', 'boleto-cartao-site', 'ainda-nao'],
  beneficiario: ['oficial', 'outro', 'nao-conferi'],
  rastreio: ['meu-codigo', 'codigo-desconhecido', 'nao-comprei', 'nao-sei'],
  jaPagou: ['nao', 'sim'],
};

export const ROTULOS_OPCAO = {
  canal: {
    'link-mensagem': 'Link chegou por SMS, WhatsApp ou e-mail',
    anuncio: 'Anúncio em rede social ou busca',
    ligacao: 'Ligação cobrando a taxa',
    'eu-entrei': 'Eu mesmo entrei no site ou aplicativo oficial',
    'nao-sei': 'Não sei / não lembro',
  },
  urgencia: {
    contagem: 'Contagem regressiva ou prazo de minutos/horas',
    'ameaca-devolucao': 'Ameaça de devolver ou descartar a encomenda',
    'sem-pressao': 'Sem pressão nem prazo curto',
    'nao-sei': 'Não sei / não reparei',
  },
  cobranca: {
    'canal-oficial': 'Dentro do site ou aplicativo oficial dos Correios',
    'pix-pessoa-fisica': 'Pix para pessoa física',
    'pix-empresa': 'Pix para empresa que não conheço',
    'boleto-cartao-site': 'Boleto ou cartão no site do link',
    'ainda-nao': 'Ainda não cobrou nada',
  },
  beneficiario: {
    oficial: 'Correios ou órgão oficial identificado',
    outro: 'Pessoa física ou empresa desconhecida',
    'nao-conferi': 'Não conferi o beneficiário',
  },
  rastreio: {
    'meu-codigo': 'Usou o código de rastreio da minha compra',
    'codigo-desconhecido': 'Código que eu não reconheço',
    'nao-comprei': 'Não comprei nada / não espero encomenda',
    'nao-sei': 'Não sei / não reparei',
  },
  jaPagou: {
    nao: 'Ainda não paguei',
    sim: 'Já paguei',
  },
};
