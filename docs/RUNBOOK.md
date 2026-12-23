# Runbook de operação: Encomenda Sem Taxa

Procedimento derivado do README, dos workflows em `.github/workflows/`
e de `docs/SLO.md` e `docs/ROLLBACK.md` deste repositório. Nada aqui
foi inventado: sem endpoint, contato ou etapa que o repositório não
tenha.

## Escopo

Verificação guiada e 100% local de cobrança de taxa de encomenda retida, para separar cobrança real de golpe. Site estático publicado no GitHub Pages; conferências salvas ficam só no aparelho do usuário.

## Subida local

```bash
npm ci
npm run dev
npm test
npm run build
```

O gate visual (`npm run gate-visual`) exige o build servido e confere console zero, axe, regressão visual e performance.

## Publicação

Push na branch principal dispara `ci.yml`, `canary-trava.yml`, `scorecard.yml` e `secret-scan.yml`. O workflow `pages.yml` publica o site em https://manoelvictord.github.io/encomenda-sem-taxa/ e `release.yml` cuida das releases. O workflow `frescor-dados.yml` é agendado e vigia a atualidade das regras.

## Saúde e verificação

O `docs/SLO.md` pede demonstração disponível e íntegra, com orçamento de erro mensal de 1% das verificações de uptime. Confira `uptime.yml`, o site abrindo com console limpo e o veredito sendo gerado localmente, sem requisição externa com dado do usuário.

## Incidente

- Regra desatualizada sobre o canal oficial: trate como incidente de conteúdo, atualize a regra com fonte e data e registre no `CHANGELOG.md`; o `frescor-dados.yml` existe para pegar isso.
- Veredito errado: reproduza com os sinais informados e corrija a regra, nunca o texto do veredito isolado.
- Roteiro geral em `docs/INCIDENT-RESPONSE.md`.
- Registre o observado, o commit em produção e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md`.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela com redeploy do commit da tag no Pages, sem tocar dado do usuário, que vive só no aparelho.
- Verifique depois: demonstração abrindo, console limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Exercite este roteiro a cada release maior, como pede
  `docs/ROLLBACK.md`.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona do repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo fora de `SUPPORT.md` e `docs/SLO.md`.
