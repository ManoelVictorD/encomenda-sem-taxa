# Design - Encomenda Sem Taxa

## Identidade atribuída (lote 19/12/2026)

**Etiqueta de postagem colada em papelão kraft.** A pessoa reconhece a linguagem antes de ler: fundo kraft de caixa de papelão com textura sutil, cabeçalho como etiqueta de envio (cartão creme com borda tracejada de picote, faixa "FRÁGIL: NÃO PAGUE NO IMPULSO" levemente torta, código de barras decorativo), seções numeradas como etiquetas ("Etiqueta 01/02/03"), campos com linha tracejada de preenchimento e o veredito como **etiqueta de retenção** colada torta na caixa: borda tracejada, caixa alta, código de barras no rodapé, vermelha quando é golpe, âmbar quando é conferir, verde selo quando confere. Cada sinal ganha seu próprio selo ("Sinal de golpe" / "Confira" / "Confere").

Nenhuma cor da paleta Armadaine (`#0A1628`, `#00D4B8`, `#FFB020`): trava em `tests/static.test.js`. Nenhum logo ou marca dos Correios imitado: a etiqueta é genérica de postagem, o código de barras é decorativo e não codifica dado, e o aviso educativo declara que não há vínculo com os Correios. Nenhum layout de outro projeto: aqui não há grade de cards nem painel; é uma caixa de papelão com etiquetas.

## Tokens (versionados em `src/styles.css`, `:root`)

| Token | Valor | Uso |
| --- | --- | --- |
| `--papel` / `--papel-cartao` | `#f3e9d2` / `#fffdf6` | fundo kraft e superfície da etiqueta |
| `--tinta` / `--tinta-suave` | `#4a2f1b` / `#6b4a2f` | texto principal e secundário |
| `--laranja` / `--laranja-escuro` / `--laranja-fundo` | `#c2511f` / `#96400f` / `#fbe9dc` | fita de aviso, títulos de campo, botão principal |
| `--pare` / `--pare-fundo` | `#a61c12` / `#fbe9e2` | etiqueta PARE e erros |
| `--atencao` / `--atencao-fundo` | `#7a4d00` / `#fdf0d0` | etiqueta CONFIRA |
| `--confere` / `--confere-fundo` | `#2e6b34` / `#e6f0e2` | etiqueta SINAIS CONFEREM, selo verde |
| `--borda` / `--linha-form` | `#d8c39a` / `#b98d5f` | bordas e linha tracejada do formulário |
| `--fonte-titulo` / `--fonte-corpo` | Liberation Sans embutida (woff2, OFL) | títulos em caixa alta e leitura |
| `--esp-1..4`, `--raio`, `--sombra` | escala de respiro | espaçamento consistente |

Cor nunca é o único sinal: cada etiqueta traz o veredito em frase completa e cada sinal traz selo textual. Contraste conferido pelo axe nos 3 viewports (regra de contraste ligada, zero critical/serious).

## Componentes

- **Cabeçalho etiqueta**: cartão creme com picote tracejado, kicker de conferência, faixa FRÁGIL rotacionada, título em caixa alta, código de barras decorativo e navegação (toque de 44px ou mais).
- **Formulário etiqueta**: seções numeradas, rótulos em caixa alta laranja escuro, linha tracejada de preenchimento, opções em `fieldset` com alvo de 44px e ajuda curta sob o campo.
- **Botão etiqueta**: laranja escuro com borda tracejada branca e contorno, caixa alta: o ato de conferir a etiqueta.
- **Etiqueta do veredito**: borda tracejada na cor do veredito, rotação de -0,5 grau, kicker de conferência local, detalhe em tinta marrom e código de barras decorativo.
- **Sinais**: itens com barra lateral na cor do nível, selo rotacionado, título, explicação e fonte+data em texto suave.
- **Bloco "já pagou"**: moldura vermelha com passos numerados (MED, boletim, senhas).
- **Roteiro e alertas**: lista numerada oficial e lista de alertas antes de pagar.

## Estados e responsivo

Carregando (skeleton da etiqueta com aria-busy no boot e na importação, sem salto de layout), vazio (antes da conferência), erro (preenchimento, com recuperação), sucesso (veredito), salvo/abrir/apagar, toast de confirmação, hover/focus/active com foco visível (`:focus-visible`), desabilitado estilizado, `prefers-reduced-motion` respeitado (sem rotação nem animação) e impressão limpa (resultado e fontes). Breakpoint em 640px empilha o cabeçalho e o botão ocupa a largura. Gate: screenshots 1440x900, 768x1024 e 390x844 (inicial + resultado) olhados no nascimento e travados por regressão visual (`tests/visual/`), zero sobreposição/corte/overflow.
