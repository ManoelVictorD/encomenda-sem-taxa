# Matriz de testes por camada (baseline A65 + piso A81-A110)

Cada camada com ferramenta real e comando, ou N/A justificado por superfície inexistente (nunca por improbabilidade). Menção não conta: só entra o que roda e reprova. PWA estático 100% local, sem backend, login ou pagamento.

| Camada | Ferramenta real / comando / N/A |
| --- | --- |
| Unidade | Vitest, `npm test` (`tests/regras.test.js`, `tests/store-validators.test.js`: domínio, canal, urgência, sinais, veredito, valor, adversarial). 86 testes no nascimento |
| Coverage com threshold (A81) | `npm run test:coverage`, Vitest + provider v8; medido no nascimento: linhas 100, branches 97,34, funções 100, statements 100; thresholds ratchet 99/97/99/99 em `vitest.config.js` (meta: manter o medido ou acima) |
| Mutação (A83) | StrykerJS, `npm run test:mutation`, `stryker.conf.json` com `break` 92 (medido no nascimento: 92,05%, 648 mortos, 51 sobreviventes, 5 sem cobertura); workflow agendado semanal + manual (`.github/workflows/mutacao.yml`) |
| Componente/estados (A95) | `tests/ui-estados.test.js` (jsdom): sucesso golpe/confira/oficial, carregando, vazio, erro, lista longa, texto extremo, payload XSS como texto, toast vazio invisível |
| Integração | `avaliar` + relatório + store juntos; export/import JSON round-trip testado |
| Contrato/API | N/A, não há API; contrato interno é o esquema JSON de exportação, validado em `importarCasos`/`normalizarEntrada` |
| Sistema | Build Vite + Pages conferido ao vivo (HTTP 200, título, bundle, CSP, security.txt) |
| E2E/UI | `scripts/console-check.mjs` no Chromium headless: exemplo de golpe até a etiqueta PARE, salvar, abrir salvo |
| Acessibilidade (A84) | axe-core no Chromium real, `npm run axe-check`, 3 viewports x inicial/resultado, falha em critical/serious, nenhuma regra desligada |
| Visual/regressão (A85/A94) | `npm run visual-check`, pixelmatch contra baselines versionadas `tests/visual/resultado-{desktop,tablet,mobile}.png` (1440x900, 768x1024, 390x844), tolerância 2% no CI justificada por antialiasing, overflow horizontal reprova |
| Performance (A86) | `npm run perf-budget`, gzip JS/CSS e HTML, tempo de carregamento e CLS medidos no Chromium; nascimento: JS+CSS gzip 11,4 KB (teto 15 KB), HTML gzip 3,8 KB (teto 6 KB), CLS 0,0146 (teto 0,1) |
| Gate visual completo (A96) | `npm run gate-visual` = console + axe + visual + performance, juntos e reprovando; job próprio no CI |
| Frescor de dados (A86) | `tests/frescor.test.js` + `npm run check:frescor` em workflow diário (`frescor-dados.yml`): falha quando a validade das regras (19/03/2027) passa; fonte/data/validade declarados |
| innerHTML seguro (A87) | `scripts/sem-innerhtml.mjs` + teste estático: zero `innerHTML`/`outerHTML`/`insertAdjacentHTML` |
| UI sem monolito (A88) | Teste estático: `main.js`/`ui.js`/`styles.css`/`index.html` até 800 linhas (ideal até 500) |
| Carga/estresse/soak/spike | N/A, site estático no GitHub Pages, sem servidor próprio nem processo longo; entradas absurdas têm teto e viram erro legível (testes) |
| SAST | Semgrep (ERROR bloqueia) + CodeQL security-extended no CI, SARIF no code scanning |
| DAST | OWASP ZAP baseline semanal contra o site ao vivo, falha com alerta HIGH (`zap.yml` + `scripts/zap-check.mjs`) |
| IAST | N/A, sem servidor para instrumentar |
| SCA | `npm audit`, Trivy, Dependency Review, Socket, SBOM CycloneDX, trava A36 de versões comprometidas |
| Secret scan | Gitleaks histórico completo com trava A51, TruffleHog verified/unknown, secret scanning + push protection |
| Fuzz (A46) | `npm run fuzz`, 4000 iterações, seed fixo, invariantes do veredito e dos parsers |
| Property-based | Invariantes geradas no fuzz (confere nunca com grave/atenção; Pix pessoa física, beneficiário outro, link por mensagem e contagem sempre PARE; correios.com.br sempre oficial; já pagou sempre com passos) |
| Snapshot | Baselines visuais versionadas + textos exatos de veredito/relatório nos testes |
| Compatibilidade | JavaScript puro, APIs web estáveis, Chromium headless no CI |
| Responsivo/dispositivo | 3 viewports no gate visual, toque de 44px ou mais, safe-area via `viewport-fit=cover`, zoom sem perda (layout fluido) |
| Offline/PWA | Service worker só com shell público; manifest instalável |
| Migração/dados | Chave de storage versionada (`encomenda-sem-taxa:casos:v1`); importação valida esquema e descarta campo estranho |
| Backup/restore | Export/import JSON testado round-trip |
| Caos/resiliência | Sem rede segue offline; storage indisponível degrada com mensagem, sem crash (testado) |
| Observabilidade | Uptime horário com issue; canário A49 plantado com trava (THREAT-MODEL 2.11); sem PII em log |
| Aceitação/UAT | Critérios do MVP: veredito na etiqueta sinal por sinal, roteiro oficial, bloco se-já-pagou (MED/BO), fonte+data por regra, nunca pede senha/CPF/cartão |
| Regressão | CI completo a cada push/PR; achado corrigido vira teste (A69) |
| Smoke | Uptime 200 + bundle + CSP; console-check a cada push |
| i18n | pt-BR completo (moeda, linguagem simples); sem outro idioma no escopo |
| Conformidade LGPD | Minimização: nenhum dado pessoal enviado; salvo só no aparelho, apagável/exportável pela pessoa |
| Pentest dedicado | Evidência real conferida em 2026-12-22: sem backend, login, pagamento ou API, a superfície é a página estática local. DAST OWASP ZAP baseline semanal contra o site ao vivo (`.github/workflows/zap.yml`, cron domingo 07:30 UTC, falha em alerta HIGH via `scripts/zap-check.mjs`), corrida agendada 50632285374 concluída com sucesso em 2026-12-20. Teste adversário interno em `docs/TESTE-ADVERSARIO.md` com casos executando na suíte do CI (`tests/ui-estados.test.js`, `tests/store-validators.test.js`, `tests/static.test.js`, `tests/regras.test.js`: domínio que imita o oficial, XSS como texto, importação maliciosa recusada ou saneada, parâmetro forjado ignorado, domínio conferido nunca acessado). Pentest externo contratado não é superfície deste projeto gratuito sem servidor e nenhum pentest externo é declarado. Reavaliar a cada mudança de superfície: backend, login, pagamento ou API reabrem a camada |
| Firmware/HIL | N/A, sem firmware nem hardware |
| Testes antecipatórios (A109) | Metamórfico/diferencial no fuzz (invariantes), golden de relatório/veredito, combinatorial de sinais nos testes de regras; race/DST/proveniência/IA-eval/rollback = N/A por superfície inexistente (sem concorrência, sem datas de negócio, sem IA, sem release) |
