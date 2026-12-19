# ADR 0001 - Registro de decisões de arquitetura

Status: aceito (2026-12-19, nascimento).

## Contexto
Verificação guiada e 100% local do golpe da encomenda retida: domínio
correios.com.br, canal, contagem regressiva, cobrança por Pix,
beneficiário e código de rastreio viram veredito na etiqueta, roteiro
oficial e o que fazer se já pagou. PWA offline, tudo local, ferramenta
educativa. Evolui com auditorias recorrentes de especialistas
(ESP-01 a 21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).
O domínio conferido nunca é acessado: zero fetch no app, travado em teste.

## Consequência
Histórico auditável; revisão de arquitetura compara código e ADR.
