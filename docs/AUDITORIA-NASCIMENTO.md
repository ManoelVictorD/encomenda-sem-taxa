# Auditoria de nascimento - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 19/12/2026 (aprovado em 18/12/2026, row 3829). Vereditos sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Auditor que reprova corrige e re-verifica na mesma passada.

## AUD-01 Design/personalidade - PASSA

Identidade atribuída: etiqueta de postagem em papelão kraft, fundo `#f3e9d2`, tinta marrom `#4a2f1b`, laranja queimado `#c2511f`, verde selo `#2e6b34`, código de barras decorativo, campos como etiqueta de envio, faixa FRÁGIL rotacionada. Folha de contato contra os vizinhos recentes: o modelo de engenharia tinha documento oficial com selo circular e campos numerados em azul de repartição; aqui a página é uma caixa de papelão com etiqueta de envio colada, picote tracejado e código de barras. Diferenciação estrutural, não troca de cor: sem selo circular, sem faixa azul, sem grade de cards, sem gradiente. Paleta Armadaine ausente por trava em teste; nenhum logo ou marca dos Correios imitado. Resíduo do modelo conferido por grep: só a lista de termos proibidos do teste estático cita o modelo.

## AUD-02 Layout visual - PASSA

Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (inicial + resultado do exemplo de golpe; baselines em `tests/visual/`) **olhados** um a um: zero sobreposição, zero corte de texto/botão, zero overflow horizontal (reprovado por script), etiqueta do veredito legível nos três, selos de sinal sem encostar no título, código de barras sem invadir o texto. Português conferido no render, sem travessão em nenhum material.

## AUD-03 UX/navegação/responsivo - PASSA

Tarefa principal executada: contar o que viu (domínio, canal, urgência, cobrança, beneficiário, rastreio, valor, promessas, já pagou) até a etiqueta do veredito, sinal por sinal, roteiro oficial e salvar/abrir salvo (console-check percorre exemplo, salvar, abrir). Exemplo de golpe em um toque. Erro de preenchimento volta com lista legível, sem beco sem saída. Mobile não é desktop encolhido: cabeçalho etiqueta empilha, botão ocupa a largura, alvos de 44px ou mais.

## AUD-04 Acessibilidade/performance visual - PASSA

Axe-core no Chromium real, 3 viewports x tela inicial e resultado, zero violação critical/serious e nenhuma regra desligada (contraste incluído). Rótulos/`fieldset`+`legend` em todos os campos, `aria-live` no resultado, foco visível, toque de 44px ou mais, `prefers-reduced-motion` respeitado (sem rotação da etiqueta). Performance medida: JS+CSS gzip 11,4 KB (teto 15 KB), HTML gzip 3,8 KB (teto 6 KB), CLS 0,0146 (teto 0,1), carregamento local dentro do teto de 3 s, `scripts/performance-budget.mjs`.

## AUD-05 Front-end - PASSA

Estado derivado do núcleo puro `avaliar()`; salvos relidos do storage a cada renderização. Zero `innerHTML` (trava + teste), zero `fetch` (o domínio conferido nunca é acessado, travado em teste), zero mensagem de console no fluxo completo (A39), arquivos de UI abaixo de 500 linhas. Erro de storage/clipboard/importação degrada com mensagem, sem tela branca. 86 testes verdes, coverage linhas 100 / branches 97,34 / funções 100 / statements 100 com thresholds ratchet.

## AUD-06 Back-end - N/A por superfície inexistente

Sem servidor, API, banco, login ou pagamento: PWA estático 100% local. A validação que existiria no servidor vive no núcleo puro com testes adversariais e fuzz de 4000 iterações.

## AUD-07 Full-stack - N/A por superfície inexistente

Sem integração cliente-servidor. O contrato interno (JSON de exportação) é validado na importação com round-trip testado e descarte de campo estranho.

## AUD-08 Arsenal/referências - PASSA

Cadeia referência, decisão e evidência em `docs/ARSENAL-2026-12-19.md`: etiqueta de postagem para a identidade; tokens para `:root`; axe/Playwright/Stryker para os gates; ESET/Correios/Banco Central para regras com fonte+data. Sem bolha temática: o produto é antifraude de encomenda para pessoa comum, fora do eixo IA/LGPD/Cybersecurity como vitrine.

## AUD-09 Cético independente - PASSA

Refutação tentada sobre a evidência bruta: jornada oficial completa não etiqueta PARE; cada cobrança, canal e urgência de golpe sozinhos etiquetam PARE; domínio `correios.com.br.evil.exemplo` e `correios.com.br@evil.exemplo` não passam como oficial; homógrafo Unicode não vira oficial; valor fora do canal oficial é grave e dentro é ok; XSS em rótulo salvo vira texto; importação gigante recusada antes de ler; parâmetro de URL forjado ignorado; canário A49 plantado em 19/12/2026 e conferido por leitura de arquivo (URL nunca acessada). Nenhuma ressalva restante no nascimento.
