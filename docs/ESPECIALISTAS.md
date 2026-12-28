# Especialistas por disciplina - encomenda-sem-taxa (A110/F93)

Camada adicional aos 9 auditores AUD-01 a 09 e à auditoria mecânica: nenhum substitui o outro, ambos crescem, nada diminui. Achado de especialista que vira critério geral entra também no auditor/detector correspondente na mesma passada.

**Amarração:** vereditos sobre a árvore do commit de nascimento do lote 19/12/2026; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78).
**Evidência local desta passada:** 86 testes verdes, coverage linhas 100 / branches 97,34 / funções 100 / statements 100, lint, typecheck checkJs, fuzz 4000 iterações, build, console zero, axe 0 critical/serious nos 3 viewports, regressão visual com baselines olhadas, performance dentro do budget, canário A49 plantado.
Referência (arsenal/skill da disciplina + baseline) para decisão para evidência em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência, decisão e evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Dor real dez/2026 (ESET: golpe da encomenda retida com Pix para pessoa física e contagem regressiva) para verificação guiada da cobrança com veredito na etiqueta, roteiro oficial e bloco se-já-pagou |
| ESP-02 | Arquitetura de software | PASSA | Núcleo puro `src/lib` (regras/validadores/relatório) + UI DOM textContent + PWA; domínio conferido nunca acessado |
| ESP-03 | UX/UI/design system | PASSA | Identidade etiqueta kraft com tokens versionados, estados completos, relatório copiável coerente com a UI |
| ESP-04 | Front-end | PASSA | JS com typecheck checkJs, sem innerHTML/fetch, console zero, coverage incluindo a UI |
| ESP-05 | Back-end/API | N/A | Sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | Regra com fonte nomeada/data/validade e workflow agendado de frescor diário que falha quando vence |
| ESP-07 | Mobile | PASSA | PWA instalável responsiva 390px, SW shell network-first versionado, toque de 44px ou mais |
| ESP-08 | Desktop | N/A | Sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | Sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages + CI com ZAP/CodeQL/Semgrep/Trivy/SBOM/uptime; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | Domínio imitador, canal/urgência de golpe, XSS em salvo, importação gigante e URL forjada atacados em teste (`docs/TESTE-ADVERSARIO.md`) |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP restritiva, frame-buster, actions pinadas por SHA + actions.lock, canário A49 plantado com trava |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | Dados só no aparelho; importação/exportação locais com teto e revalidação; nunca pede senha, CPF ou cartão |
| ESP-14 | QA/testes todas camadas | PASSA | Fuzz, mutação com break, coverage ratchet, regressão visual, axe, matriz por camada (`docs/MATRIZ-TESTES.md`) |
| ESP-15 | Performance | PASSA | Budget medido (JS+CSS gzip 11,4 KB/teto 15 KB, CLS 0,0146) e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical/serious, foco visível, rótulos/legend, reduced-motion |
| ESP-17 | Código limpo/higiene | PASSA | Lint + typecheck checkJs reais, UI até 500 linhas, sem código morto do modelo (grep de resíduo limpo, só lista de proibidos) |
| ESP-18 | Documentação/DX | PASSA | README, DESIGN, arquitetura, matriz, teste adversário, auditoria de nascimento/especializada, arsenal |
| ESP-19 | Release/supply chain | PASSA | Lock com integrity, SBOM CycloneDX, actions pinadas + actions.lock, Dependabot com cooldown |
| ESP-20 | Observabilidade/incidente | PASSA | Uptime horário com issue, canário A49, plano de incidentes; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | Sem modelo/ML/IA própria: superfície inexistente; veredito determinístico auditável |

Canário A49: plantado em 19/12/2026, presente em README.md e THREAT-MODEL.md, conferido por leitura de arquivo; URL nunca acessada.

## Passada ESP-08 a ESP-14 de 2026-12-27 (baseline A183)

Base conferida: 1931303. A conferência da cobrança de encomenda retida
acontece inteira no aparelho de quem recebeu a mensagem, e é dessa
arquitetura que saem os vereditos abaixo.

- ESP-08 desktop: N/A. Não há aplicativo desktop nem Electron; a
  entrega é uma PWA estática com service worker, e o molde em
  docs/DESKTOP.md não cria superfície de binário entregue.
- ESP-09 IoT: N/A. Nenhum firmware, sensor ou aparelho conectado faz
  parte do produto; a entrada é o relato digitado pela pessoa.
- ESP-10 limitação adaptativa no cliente: N/A nomeado. A página não
  chama serviço externo nenhum, com ou sem cota: o domínio digitado
  nunca é acessado e a decisão com os números está em docs/SLO.md.
- ESP-11 WebSocket com origem estranha: N/A. Não existe WebSocket
  autenticado nem servidor próprio; o transporte é arquivo estático
  servido por HTTPS e cache local do service worker.
- ESP-12 teste do código executável decidido antes da entrega
  (SSDF PW.8): PASSA. Antes desta entrega foram escolhidos os tipos
  que a revisão de texto não alcança: partição de equivalência do
  classificador de domínio, suíte vitest com cobertura travada,
  fuzz do validador de entrada, mutação com Stryker e varredura
  estática do CI. Execução documentada nesta seção; achado triado:
  nenhum defeito novo no classificador, e a fronteira do sufixo
  parecido com o oficial ficou provada por teste.
- ESP-13 governança em privacidade (LGPD, art. 50): PASSA, programa
  registrado em PRIVACY.md a partir do fluxo real das conferências
  salvas no navegador.
- ESP-14 partição de equivalência (ISTQB 4.2.1): PASSA, teste novo
  tests/particao-dominio-a183.test.js com 7 de 7 partições do
  analisarDominio, incluindo entrada não textual e host malformado.

## ESP-15 a ESP-21 (2026-12-28)

Matriz conferida no código e aplicada nesta passada. ESP-15 N/A:
veredito em texto e etiqueta de cor; ícones e capturas do manifesto não são imagem de conteúdo, sem srcset a declarar. ESP-16 PASSA: página única de conferência da taxa, título descritivo já no index.html, sem vista separada. ESP-17 PASSA:
varredura sem captura vazia restante; o check-links passou a declarar o arquivo ilegível que pula e os blocos existentes já traziam motivo. ESP-18 PASSA: .env.example novo com APP_URL, CHROMIUM_EXECUTABLE e CI, e proteção de .env no .gitignore preservando o exemplo. ESP-19 PASSA: O job de dependency review do ci.yml roda só em pull request e bloqueia severidade alta, ação fixada por SHA completo. ESP-20 PASSA: No docs/SLO.md ficou o critério de chamado humano, que pede urgência, ação possível e impacto visível juntos. ESP-21 N/A:
critério determinístico sobre a taxa cobrada, sem modelo treinado nem serviço de inferência.

Fechamento por prática: imagem responsiva N/A; título da página PASSA; exceção tratada PASSA; ambiente documentado PASSA; dependência revisada no PR PASSA; alerta acionável PASSA; esquema de modelo N/A.
