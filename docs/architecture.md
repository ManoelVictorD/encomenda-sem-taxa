# Arquitetura - Encomenda Sem Taxa

PWA estático 100% local. Sem backend, sem login, sem rede com dado do usuário. O domínio conferido nunca é acessado: é só texto analisado no aparelho (trava em `tests/static.test.js`: nenhum `fetch`/XHR no app).

```
index.html          casca + formulário de conferência + fontes (pt-BR)
src/main.js         fiação: formulário, salvos, export/import, SW
src/ui.js           DOM do resultado/salvos (createElement + textContent)
src/styles.css      tokens + identidade etiqueta kraft
src/lib/regras.js   núcleo puro: domínio, sinais, veredito, roteiro, já-pagou
src/lib/dados.js    regras com fonte/data/validade, opções fechadas
src/lib/validators.js  saneamento de entrada/URL
src/lib/store.js    conferências salvas só no localStorage
src/lib/relatorio.js   resumo em texto puro
public/sw.js        service worker: só shell público + assets com hash
scripts/            gate visual, console, axe, visual, performance, fuzz
tests/              Vitest (unidade, estados, frescor, trava estática)
```

Decisões: veredito é regra determinística auditável (grave vira PARE, atenção vira CONFIRA, senão CONFERE), nunca modelo; nenhum parâmetro de URL muda regra, valor ou veredito (só `exemplo=1` para a demonstração determinística dos gates); nenhum `innerHTML`; dado salvo nunca entra no Cache Storage; frescor de regras com workflow agendado diário que falha quando a validade vence, mesmo sem push.
