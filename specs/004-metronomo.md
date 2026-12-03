# 004 — Metrônomo

Status: aceita

O metrônomo é uma opção da reprodução. Desligado, o cursor anda em silêncio. Ligado, soa um clique quando o cursor chega no início de uma nota. Pausa não dispara clique. Uma nota que já estava soando não dispara outro clique.

O intervalo vai de `fromBeat` até `toBeat`, aberto no começo e fechado no fim. O início que cai exatamente em `toBeat` conta. O início que cai exatamente em `fromBeat` já passou.

## Regras

- ME-01. Com o metrônomo desligado, atravessar notas não produz clique.
- ME-02. Com o metrônomo ligado, cada nota com altura cujo início está depois de `fromBeat` e até `toBeat` produz um clique, na ordem da partitura.
- ME-03. Pausa nesse intervalo não produz clique.
- ME-04. Nota que começou em `fromBeat` ou antes não produz clique.
- ME-05. O início exatamente em `toBeat` produz clique.
