# Privacidade - Encomenda Sem Taxa

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** As conferências salvas vivem só no
  `localStorage` do navegador da pessoa, com caminho de apagar e
  exportar na própria interface. O domínio digitado nunca é acessado
  nem enviado a servidor nenhum.
- **Minimização:** só os sinais da cobrança que a pessoa conta; nada
  de CPF, senha, cartão ou dado sensível em log, URL ou armazenamento.
  Esta página nunca pede senha, CPF ou cartão.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Programa de governança em privacidade (LGPD, art. 50, 2026-12-27)

Regras de boas práticas deste produto: a conferência nasce e morre no
navegador de quem a fez; o histórico salvo em localStorage guarda só
os sinais relatados, nunca CPF, senha, cartão ou o código de rastreio
inteiro; exportar e apagar são ações da própria interface, sem conta
e sem servidor para pedir exclusão.

Salvaguardas vindas da avaliação de riscos do fluxo: o risco central é
a pessoa colar dado sensível achando que está no site oficial, então a
página nunca pede credencial, nunca acessa o domínio digitado e
mascara o relato ao exportar. O segundo risco é o aparelho
compartilhado, tratado com apagar em um toque e sem sincronização.

Plano de incidente: como não há base central, incidente aqui é
vazamento pelo próprio aparelho ou página adulterada; a resposta é
aviso no repositório, nova publicação íntegra pelo Pages e orientação
de apagar o histórico local. Efetividade demonstrável: zero chamadas
de rede no fluxo de conferência, provado pela suíte e pelo service
worker, e revisão deste programa a cada rotação de especialistas.
