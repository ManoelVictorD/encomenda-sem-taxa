# Produto - Encomenda Sem Taxa

Verificação guiada e 100% local do golpe da encomenda retida: domínio correios.com.br, canal da cobrança, contagem regressiva, Pix para pessoa física, beneficiário e código de rastreio viram veredito na etiqueta, roteiro oficial e o que fazer se já pagou. PWA offline, tudo local, ferramenta educativa.

## Persona
Quem recebeu mensagem, anúncio ou ligação cobrando taxa para liberar encomenda e precisa decidir em minutos, sob pressão, se paga ou não. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo sem necessidade declarada (ver PRIVACY.md).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST)

- **Resultado:** quem recebeu cobrança de taxa de encomenda decide em
  minutos, sob pressão, se paga ou não, sem clicar de novo no link e sem
  entregar dado nenhum.
- **North Star (registrada nesta passada, sem telemetria afirmada):**
  conferências concluídas com veredito por sinal antes de qualquer
  pagamento. É definição registrada a partir da métrica de sucesso
  acima; nenhum valor é afirmado sem medição correspondente.
- **Oportunidades (dor real):**
  1. Contagem regressiva e ameaça de devolução empurram o pagamento
     antes da conferência.
  2. Site falso imita os Correios bem o bastante para passar no olhar
     rápido.
  3. Pix para pessoa física é o sinal mais forte do golpe e o menos
     percebido sob pressão.
  4. Quem já pagou não sabe a ordem certa entre banco, boletim e senhas.
- **Soluções comparadas:**
  | Solução | Decisão | Motivo |
  |---|---|---|
  | Conferência guiada dos sinais, 100% local e offline | Adotada | Decide sem clicar no link e sem expor dado |
  | Veredito em etiqueta com cada sinal explicado e fonte datada | Adotada | A pessoa entende o porquê e consegue mostrar para a família |
  | Acessar o endereço suspeito para analisar a página | Descartada | Expõe o aparelho e pode confirmar o alvo para o golpista |
  | Consulta automática ao rastreio oficial dentro do app | Adiada | Mistura verificação de golpe com rastreador e exige rede e código real |
- **Teste de suposição:** hipótese de que explicar sinal por sinal faz a
  pessoa recusar o pagamento mesmo com contagem regressiva na tela.
  Limiar declarado como hipótese antes de medir: pelo menos 8 em cada 10
  participantes de teste com mensagem simulada do golpe escolhem não
  pagar e apontam o beneficiário pessoa física como motivo.

## Classificação de Kano

Origem: hipótese fundamentada no uso documentado neste repositório, sem
amostra de usuários. Nenhum coeficiente é afirmado; coeficiente só entra
com o par de perguntas funcional e disfuncional aplicado a amostra real.
Regra: funcionalidade Obrigatória incompleta reprova o lançamento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Nunca pedir senha, CPF ou cartão | Obrigatória | Pedir dado sensível repetiria o próprio golpe |
| Domínio conferido só como texto local, sem acessar o endereço | Obrigatória | Clicar para conferir expõe quem está sendo protegido |
| Veredito claro entre parar, conferir e sinais do canal oficial | Obrigatória | Sem decisão legível sob pressão, a conferência não protege |
| Cada sinal explicado com fonte e data da regra | Unidimensional | Quanto mais claro o motivo, maior a confiança para não pagar |
| Roteiro oficial passo a passo digitando o endereço à mão | Unidimensional | Caminho seguro concreto vale mais que conselho genérico |
| Seção do que fazer se já pagou, com MED e boletim na ordem | Atrativa | Acolhe quem caiu sem vergonha e com ordem prática inesperada |
| Resumo copiável e impressão da conferência | Atrativa | Mostrar para pai, mãe ou vizinho multiplica a proteção |
| Conferências salvas só no aparelho com exportação JSON | Indiferente | Útil para registro, não muda a decisão do momento |
| Validade de frescor das regras com falha após o vencimento | Indiferente | Protege a atualidade sem aparecer para quem confere |
| Botão para abrir o link suspeito e ver a página | Reversa | Leva a pessoa de volta para dentro do golpe |
