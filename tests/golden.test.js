// golden.test.js - textos exatos de sinais, erros, roteiro, passos e
// relatório. Golden de propósito: mudar qualquer frase do veredito
// exige revisar este arquivo, e mutante de string literal morre aqui.
import { describe, it, expect } from 'vitest';
import { avaliar, validarEntrada, roteiroOficial, passosSeJaPagou } from '../src/lib/regras.js';
import { montarRelatorio } from '../src/lib/relatorio.js';

const oficial = {
  dominio: 'correios.com.br', canal: 'eu-entrei', urgencia: 'sem-pressao',
  cobranca: 'canal-oficial', beneficiario: 'oficial', rastreio: 'meu-codigo',
  valor: 45.2, usaMarca: false, pedeDados: false, prometeLiberacao: false,
  dadosConversa: false, jaPagou: 'nao',
};
const cenarios = [
  oficial,
  { ...oficial, dominio: 'correios-retida.exemplo', canal: 'link-mensagem', urgencia: 'contagem', cobranca: 'pix-pessoa-fisica', beneficiario: 'outro', rastreio: 'codigo-desconhecido', valor: 12.9, usaMarca: true, pedeDados: true, prometeLiberacao: true, dadosConversa: true, jaPagou: 'sim' },
  { ...oficial, dominio: 'loja.com', canal: 'anuncio', urgencia: 'ameaca-devolucao', cobranca: 'pix-empresa', rastreio: 'nao-comprei' },
  { ...oficial, dominio: '', canal: 'ligacao', urgencia: 'nao-sei', cobranca: 'boleto-cartao-site', beneficiario: 'nao-conferi', rastreio: 'nao-sei', valor: null },
  { ...oficial, canal: 'nao-sei', cobranca: 'ainda-nao', valor: 99 },
];

const SINAIS_ESPERADOS = [
  [
    "dominio",
    "ok",
    "Domínio oficial: correios.com.br",
    "O endereço termina em correios.com.br, como o canal oficial dos Correios."
  ],
  [
    "canal",
    "ok",
    "Você entrou pelo canal oficial",
    "É o caminho seguro: digitar o endereço oficial à mão ou abrir o aplicativo oficial, sem seguir link recebido."
  ],
  [
    "urgencia",
    "ok",
    "Sem pressão nem prazo curto",
    "Cobrança legítima não precisa de contagem regressiva para você pagar sem conferir."
  ],
  [
    "cobranca",
    "ok",
    "Cobrança dentro do canal oficial",
    "Tributo legítimo, quando existe, aparece dentro do site ou aplicativo oficial dos Correios, após a consulta do seu rastreio."
  ],
  [
    "beneficiario",
    "ok",
    "Beneficiário oficial identificado",
    "O recebedor é os Correios ou órgão oficial identificado na tela do banco, como tem que ser."
  ],
  [
    "rastreio",
    "ok",
    "Código de rastreio é o da sua compra",
    "A consulta usa o código que você já tinha da sua compra, como no canal oficial."
  ],
  [
    "valor",
    "ok",
    "Valor apresentado dentro do canal oficial",
    "Valor sozinho não prova nada: o que vale é ele ter aparecido dentro do canal oficial, com beneficiário oficial."
  ],
  [
    "dominio",
    "grave",
    "Domínio que imita o oficial: correios-retida.exemplo",
    "O endereço parece dos Correios, mas NÃO termina em correios.com.br. O site falso do golpe vive exatamente dessa imitação: não pague nada nele."
  ],
  [
    "canal",
    "grave",
    "Link chegou por mensagem",
    "SMS, WhatsApp ou e-mail com link para pagar taxa de encomenda é o canal clássico do golpe da encomenda retida. Não pague pelo link."
  ],
  [
    "urgencia",
    "grave",
    "Contagem regressiva na cobrança",
    "Relógio correndo na tela é técnica do golpe para você pagar antes de pensar. Feche a página: encomenda de verdade não some em minutos."
  ],
  [
    "cobranca",
    "grave",
    "Pix para pessoa física",
    "Taxa de encomenda nunca é Pix para uma pessoa. Isso é o golpe clássico da encomenda retida."
  ],
  [
    "beneficiario",
    "grave",
    "Beneficiário pessoa física ou desconhecido",
    "Se o beneficiário não é os Correios ou órgão oficial, o dinheiro não está pagando taxa nenhuma."
  ],
  [
    "rastreio",
    "grave",
    "Código de rastreio que você não reconhece",
    "Código inventado ou de outra pessoa é a isca do golpe: ele faz a encomenda parecer real sem ser a sua."
  ],
  [
    "valor",
    "grave",
    "Valor cobrado fora do canal oficial",
    "Qualquer valor de taxa de liberação cobrado por link, mensagem ou site falso é dinheiro para o golpista, seja pequeno ou grande."
  ],
  [
    "marca",
    "atencao",
    "Usa logo e nome dos Correios",
    "Logo, cor e nome são copiados em minutos. Marca bonita não prova nada: o que prova é o domínio correios.com.br digitado por você."
  ],
  [
    "dados",
    "grave",
    "Pede senha, CPF ou cartão",
    "Os Correios não pedem senha, CPF, número de cartão ou código de confirmação para liberar encomenda. Quem pede quer seus dados, não a taxa."
  ],
  [
    "promessa",
    "grave",
    "Promete liberar na hora após pagar",
    "Promessa de liberação imediata ou entrega hoje após o Pix é o fecho do golpe: depois do pagamento, a encomenda continua não existindo."
  ],
  [
    "conversa",
    "atencao",
    "Pede dados ou documentos por conversa",
    "Consulta oficial de rastreio é no site ou aplicativo oficial, não por conversa em aplicativo de mensagem."
  ],
  [
    "dominio",
    "grave",
    "Fora do correios.com.br: loja.com",
    "Rastreio e pagamento legítimo vivem no canal oficial dos Correios. Cobrança fora dele não é taxa dos Correios."
  ],
  [
    "canal",
    "grave",
    "Cobrança vinda de anúncio",
    "Anúncio em rede social ou busca levando a site de taxa de encomenda é isca conhecida do golpe. O canal oficial não cobra assim."
  ],
  [
    "urgencia",
    "grave",
    "Ameaça de devolver ou descartar",
    "Ameaçar devolver ou descartar a encomenda se você não pagar na hora é pressão fabricada do golpe, não procedimento oficial."
  ],
  [
    "cobranca",
    "grave",
    "Pix para empresa desconhecida",
    "Pagamento legítimo não vai para empresa desconhecida indicada por mensagem ou site do link."
  ],
  [
    "beneficiario",
    "ok",
    "Beneficiário oficial identificado",
    "O recebedor é os Correios ou órgão oficial identificado na tela do banco, como tem que ser."
  ],
  [
    "rastreio",
    "grave",
    "Você não espera encomenda nenhuma",
    "Taxa de encomenda que você não comprou é golpe por definição. Não pague e não clique de novo no link."
  ],
  [
    "valor",
    "grave",
    "Valor cobrado fora do canal oficial",
    "Qualquer valor de taxa de liberação cobrado por link, mensagem ou site falso é dinheiro para o golpista, seja pequeno ou grande."
  ],
  [
    "dominio",
    "atencao",
    "Domínio não conferido",
    "Você não informou o endereço do site. Antes de pagar, confira se ele termina em correios.com.br."
  ],
  [
    "canal",
    "grave",
    "Cobrança por ligação",
    "Os Correios não ligam cobrando taxa de liberação por Pix. Desligue e consulte o rastreio só no canal oficial digitado à mão."
  ],
  [
    "urgencia",
    "atencao",
    "Pressão não reparada",
    "Repare se há contagem regressiva ou ameaça de devolução: os dois são sinais fortes do golpe da encomenda retida."
  ],
  [
    "cobranca",
    "grave",
    "Boleto ou cartão no site do link",
    "Fora do canal oficial, boleto ou cartão em site de taxa de encomenda não paga taxa nenhuma: paga o golpista."
  ],
  [
    "beneficiario",
    "atencao",
    "Beneficiário não conferido",
    "Antes de confirmar, leia o beneficiário na tela do banco: pessoa física ou empresa desconhecida significa pare."
  ],
  [
    "rastreio",
    "atencao",
    "Código de rastreio não reparado",
    "Confira se o código é exatamente o da sua compra. Se não reconhece o código, não pague nada."
  ],
  [
    "dominio",
    "ok",
    "Domínio oficial: correios.com.br",
    "O endereço termina em correios.com.br, como o canal oficial dos Correios."
  ],
  [
    "canal",
    "atencao",
    "Canal não lembrado",
    "Se o link chegou por mensagem ou anúncio, trate como golpe. Na dúvida, feche tudo e entre no canal oficial digitando o endereço à mão."
  ],
  [
    "urgencia",
    "ok",
    "Sem pressão nem prazo curto",
    "Cobrança legítima não precisa de contagem regressiva para você pagar sem conferir."
  ],
  [
    "cobranca",
    "atencao",
    "Cobrança ainda não apareceu",
    "Quando aparecer, ela tem que estar dentro do canal oficial, com beneficiário oficial. Qualquer outra forma: pare."
  ],
  [
    "beneficiario",
    "ok",
    "Beneficiário oficial identificado",
    "O recebedor é os Correios ou órgão oficial identificado na tela do banco, como tem que ser."
  ],
  [
    "rastreio",
    "ok",
    "Código de rastreio é o da sua compra",
    "A consulta usa o código que você já tinha da sua compra, como no canal oficial."
  ],
  [
    "valor",
    "atencao",
    "Valor de taxa fora do canal oficial",
    "Valor de taxa de liberação apresentado fora do canal oficial não deve ser pago. Consulte o rastreio no canal oficial e veja se existe cobrança de verdade."
  ]
];
const ERROS_ESPERADOS = [
  "Conte como a cobrança chegou até você.",
  "Conte se houve contagem regressiva, ameaça ou pressão.",
  "Conte como a cobrança foi (ou seria) feita.",
  "Conte quem aparece como beneficiário do pagamento.",
  "Conte o que aconteceu com o código de rastreio.",
  "Conte se você já pagou alguma coisa."
];
const ROTEIRO_ESPERADO = [
  "Não clique de novo no link recebido e não pague nada por ele.",
  "Digite você mesmo, à mão, o endereço oficial dos Correios (correios.com.br) no navegador, ou abra o aplicativo oficial dos Correios já instalado.",
  "Consulte o rastreio com o código da sua compra, o mesmo que a loja te passou.",
  "Se for compra internacional e houver tributo, ele aparece dentro do canal oficial (Minhas Importações), ligado ao seu código de rastreio.",
  "Antes de confirmar qualquer pagamento no banco, confira o beneficiário: tem que ser os Correios ou órgão oficial identificado.",
  "Se o rastreio oficial não mostra cobrança nenhuma, não existe taxa para pagar: era golpe.",
  "Guarde prints da mensagem, do site e do beneficiário, e denuncie a mensagem como fraude no aplicativo onde ela chegou."
];
const PASSOS_ESPERADOS = [
  [
    "Peça o MED no seu banco agora",
    "Se pagou por Pix, abra o aplicativo do seu banco e peça a devolução pelo Mecanismo Especial de Devolução (MED), contando que foi golpe. Quanto antes, maior a chance de o valor ainda estar na conta de destino."
  ],
  [
    "Registre o boletim de ocorrência",
    "Faça o boletim de ocorrência na delegacia virtual da sua UF (ou presencialmente), guardando comprovantes, prints da mensagem e do site, e a chave Pix ou os dados do beneficiário."
  ],
  [
    "Avise o banco e guarde tudo",
    "Guarde comprovante, horário, valor e beneficiário. Se o banco pedir, apresente o boletim de ocorrência: ele sustenta o pedido de devolução."
  ],
  [
    "Troque senhas se você informou dados",
    "Se digitou senha, CPF ou dados de cartão no site falso, troque as senhas afetadas pelos canais oficiais, avise o banco do cartão e ative a verificação em duas etapas onde der."
  ],
  [
    "Consulte a encomenda só pelo canal oficial",
    "O pagamento ao golpista não libera encomenda nenhuma. Consulte o rastreio digitando correios.com.br à mão e veja a situação real da sua compra."
  ]
];
const RELATORIO_ESPERADO = "ENCOMENDA SEM TAXA - resumo da conferência\nVeredito: SINAIS CONFEREM COM O CANAL OFICIAL\nSite conferido: correios.com.br\nComo chegou: Eu mesmo entrei no site ou aplicativo oficial\nUrgência: Sem pressão nem prazo curto\nCobrança: Dentro do site ou aplicativo oficial dos Correios\nBeneficiário: Correios ou órgão oficial identificado\nCódigo de rastreio: Usou o código de rastreio da minha compra\nValor cobrado: R$ 45,20\n\nSinais conferidos:\n- [OK] Domínio oficial: correios.com.br: O endereço termina em correios.com.br, como o canal oficial dos Correios. [Correios - o endereço oficial termina em correios.com.br; site com nome parecido, mas fora desse domínio, não é o canal oficial, mesmo com logo e cores copiados; conferido em 2026-12-19]\n- [OK] Você entrou pelo canal oficial: É o caminho seguro: digitar o endereço oficial à mão ou abrir o aplicativo oficial, sem seguir link recebido. [Correios (alertas de fraude) - rastreio e qualquer pagamento legítimo acontecem nos canais oficiais dos Correios (site e aplicativo oficiais), acessados digitando o endereço à mão, nunca pelo link recebido em mensagem ou anúncio; conferido em 2026-12-19]\n- [OK] Sem pressão nem prazo curto: Cobrança legítima não precisa de contagem regressiva para você pagar sem conferir. [ESET (alerta de dez/2026) - golpe da encomenda retida: mensagem ou anúncio leva a site falso que imita os Correios, com contagem regressiva e cobrança de taxa por Pix para beneficiário pessoa física; conferido em 2026-12-19]\n- [OK] Cobrança dentro do canal oficial: Tributo legítimo, quando existe, aparece dentro do site ou aplicativo oficial dos Correios, após a consulta do seu rastreio. [Correios / Minhas Importações - tributo de compra internacional, quando existe, aparece dentro do canal oficial dos Correios após a consulta com o seu código de rastreio; encomenda nacional retida não gera taxa de liberação cobrada por link; conferido em 2026-12-19]\n- [OK] Beneficiário oficial identificado: O recebedor é os Correios ou órgão oficial identificado na tela do banco, como tem que ser. [Correios / ESET (dez/2026) - pagamento legítimo nunca tem como beneficiário uma pessoa física ou empresa desconhecida indicada em mensagem; confira o beneficiário na tela do banco antes de confirmar; conferido em 2026-12-19]\n- [OK] Código de rastreio é o da sua compra: A consulta usa o código que você já tinha da sua compra, como no canal oficial. [Correios (alertas de fraude) - rastreio e qualquer pagamento legítimo acontecem nos canais oficiais dos Correios (site e aplicativo oficiais), acessados digitando o endereço à mão, nunca pelo link recebido em mensagem ou anúncio; conferido em 2026-12-19]\n- [OK] Valor apresentado dentro do canal oficial: Valor sozinho não prova nada: o que vale é ele ter aparecido dentro do canal oficial, com beneficiário oficial. [Correios / Minhas Importações - tributo de compra internacional, quando existe, aparece dentro do canal oficial dos Correios após a consulta com o seu código de rastreio; encomenda nacional retida não gera taxa de liberação cobrada por link; conferido em 2026-12-19]\n\nRoteiro oficial:\n1. Não clique de novo no link recebido e não pague nada por ele.\n2. Digite você mesmo, à mão, o endereço oficial dos Correios (correios.com.br) no navegador, ou abra o aplicativo oficial dos Correios já instalado.\n3. Consulte o rastreio com o código da sua compra, o mesmo que a loja te passou.\n4. Se for compra internacional e houver tributo, ele aparece dentro do canal oficial (Minhas Importações), ligado ao seu código de rastreio.\n5. Antes de confirmar qualquer pagamento no banco, confira o beneficiário: tem que ser os Correios ou órgão oficial identificado.\n6. Se o rastreio oficial não mostra cobrança nenhuma, não existe taxa para pagar: era golpe.\n7. Guarde prints da mensagem, do site e do beneficiário, e denuncie a mensagem como fraude no aplicativo onde ela chegou.\n\nAlertas:\n- Nunca pague taxa de encomenda pelo link que chegou por mensagem ou anúncio.\n- Confira o beneficiário na tela do banco antes de confirmar: pessoa física ou empresa desconhecida significa pare.\n- Esta página nunca pede senha, CPF ou cartão, e nunca acessa o endereço que você digitou.\n\nFerramenta educativa, sem vínculo com os Correios. Regras conferidas em 2026-12-19; confirme sempre no canal oficial (correios.com.br digitado à mão) antes de pagar.";

describe('golden de textos do veredito', () => {
  it('título e detalhe exatos de cada sinal em todos os ramos', () => {
    const sinais = cenarios.flatMap((c) => avaliar(c).sinais.map((s) => [s.id, s.nivel, s.titulo, s.detalhe]));
    expect(sinais).toEqual(SINAIS_ESPERADOS);
  });
  it('mensagens de erro exatas do preenchimento vazio', () => {
    expect(validarEntrada({})).toEqual(ERROS_ESPERADOS);
  });
  it('roteiro oficial exato, passo a passo', () => {
    expect(roteiroOficial()).toEqual(ROTEIRO_ESPERADO);
  });
  it('passos de quem já pagou exatos', () => {
    expect(passosSeJaPagou().map((p) => [p.titulo, p.detalhe])).toEqual(PASSOS_ESPERADOS);
  });
  it('relatório copiável exato da jornada oficial', () => {
    expect(montarRelatorio(oficial, avaliar(oficial))).toBe(RELATORIO_ESPERADO);
  });
});
