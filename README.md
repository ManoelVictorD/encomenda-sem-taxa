# Encomenda Sem Taxa

![Tela inicial em desktop, baseline visual versionada](tests/visual/resultado-desktop.png)

**Essa taxa da encomenda retida é real ou é golpe?** Em dez/2026 a ESET alertou para o golpe da encomenda retida: mensagem ou anúncio leva a um site falso que imita os Correios, com contagem regressiva na tela e cobrança de taxa por Pix para beneficiário pessoa física. O Encomenda Sem Taxa é a verificação guiada dessa cobrança: você conta o que viu e recebe o veredito na etiqueta, sinal por sinal, sem pagar nada e sem clicar de novo no link.

Site: https://manoelvictord.github.io/encomenda-sem-taxa/

## O que ele faz

- **Conferência guiada 100% local e offline:** domínio do site (tem que terminar em correios.com.br), canal por onde a cobrança chegou (link por mensagem, anúncio, ligação ou você mesmo no canal oficial), urgência (contagem regressiva, ameaça de devolução), forma de cobrança (canal oficial × Pix para pessoa/empresa × boleto/cartão no site do link), beneficiário, código de rastreio (o seu, desconhecido ou encomenda que nem existe), valor e promessas típicas do golpe (logo copiado, pedido de senha/CPF/cartão, liberação na hora, dados por conversa).
- **Veredito na etiqueta:** "PARE - sinais de golpe", "CONFIRA ANTES DE PAGAR" ou "SINAIS CONFEREM COM O CANAL OFICIAL", com cada sinal explicado e a fonte + data da regra.
- **Roteiro oficial passo a passo:** não clicar no link, digitar correios.com.br à mão, consultar o rastreio com o seu código, tributo de importação só dentro do canal oficial (Minhas Importações) e conferência do beneficiário no banco.
- **Se já pagou:** MED no banco, boletim de ocorrência, guarda de comprovantes, troca de senhas se informou dados e como consultar a encomenda só pelo canal oficial.
- **Conferências salvas só no aparelho**, com export/import JSON, resumo copiável e impressão/PDF.
- **Nunca pede senha, CPF ou cartão, nunca coleta dados, nunca acessa o endereço conferido:** o domínio digitado é só texto analisado localmente. Não é site oficial e não tem vínculo com os Correios.

Diferente de um rastreador, aqui nada é consultado na rede: a conferência é dos sinais da cobrança, para você decidir antes de pagar.

## Regras e fontes (conferidas em 19/12/2026)

- **Golpe da encomenda retida:** ESET, alerta de dez/2026 (site falso imitando os Correios, contagem regressiva, Pix para pessoa física).
- **Canal e domínio oficiais:** Correios, alertas de fraude: rastreio e pagamento legítimo só nos canais oficiais, com endereço terminado em correios.com.br digitado à mão.
- **Tributo de importação:** Correios / Minhas Importações: quando existe, aparece dentro do canal oficial após a consulta com o seu código; encomenda nacional não gera taxa de liberação por link.
- **Dados pessoais:** os Correios não pedem senha, CPF, cartão ou código de confirmação para liberar encomenda.
- **Já pagou Pix em golpe:** Banco Central, MED pelo próprio banco, o quanto antes; boletim de ocorrência na Polícia Civil.

Cada regra vive em `src/lib/dados.js` com fonte, data e validade (frescor até 19/03/2027): vencida a validade, o teste de frescor e o workflow diário falham até as fontes serem reconferidas.

## Rodar localmente

Requer Node ≥ 24.24.0.

```bash
npm ci
npm run dev        # desenvolvimento (Vite)
npm test           # testes (Vitest)
npm run build      # build de produção em dist/
npm run gate-visual # console zero + axe + regressão visual + performance (precisa do build servido)
```

## Segurança

CSP restritiva via meta, zero `innerHTML` (DOM só com `createElement` + `textContent`), nenhum `fetch` no app (o domínio conferido nunca é acessado), service worker que só cacheia o shell público, CI com Gitleaks, TruffleHog, CodeQL, Semgrep, Trivy, ZAP, Scorecard e actions fixadas por SHA. Vulnerabilidades: ver [SECURITY.md](SECURITY.md). Modelo de ameaças em [THREAT-MODEL.md](THREAT-MODEL.md); matriz de testes em [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

### Canário (baseline A49)

- **Canary token (A49) plantado em 19/12/2026:** https://5nqf57v97550fnkom8ex7aa3k.canarytokens.com/ -
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT - ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
