# SLO e recuperação - Encomenda Sem Taxa

- **Objetivo:** demonstração disponível e íntegra; orçamento de erro
  mensal de 1% das verificações de uptime.
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Decisão de limitação adaptativa no cliente (2026-12-27, A183)

Não há cliente chamando serviço com cota: a verificação roda offline
depois do primeiro carregamento, com zero requisições de API por
conferência e zero chamadas ao domínio analisado. Limitar
adaptativamente um cliente que não existe seria teatro. O gatilho de
revisão é objetivo: se um dia a página consultar uma lista externa de
domínios de golpe, o cliente nasce com contagem de tentados e aceitos
em janela de 60 segundos, K igual a 2 e recusa local sem rede, no
padrão do Google SRE Book, e esta decisão é substituída na mesma
passada.
