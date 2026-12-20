# Mobile/PWA - Encomenda Sem Taxa (ESP-07)

Breakpoint móvel testado (390x844 no gate visual), safe-area via
`viewport-fit=cover`, manifest com ícones maskable distintos (caixa de
papelão com etiqueta e selo verde), service worker com cache
versionado `encomenda-sem-taxa-v1` só com shell público, alvo de toque
de 44px ou mais e texto legível sem zoom forçado.

## ESP-07: shortcuts, screenshots e share_target (baseline A125, 2026-12-20)

- App shortcuts no manifest: Conferir a taxa, Conferências salvas, Fontes oficiais. Cada url aponta para rota ou âncora real da página, com ícone servido `icons/icon-192.png`.
- Screenshots no manifest: 1280x800 (wide) e 390x844 (narrow), em `screenshots/` no caminho servido, capturas reais da tela principal com `sizes`, `type` e `form_factor` conferidos no arquivo.
- share_target: N/A justificado. O app não recebe conteúdo compartilhado de outros aplicativos e não tem handler que leia parâmetros de compartilhamento (title, text ou url). Criar a entrada sem handler real seria decorativo e prometeria uma entrada que não existe. Se um dia houver entrada real por compartilhamento, o handler e o share_target entram juntos, com teste.
