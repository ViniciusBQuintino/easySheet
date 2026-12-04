# 004 — Metrônomo e som na nota

Status: aceita

São duas opções independentes da reprodução.

O metrônomo bate uma vez por tempo. Em 72 BPM são 72 toques por minuto, tenha ou não nota naquele tempo. O toque cai nos tempos inteiros: 0, 1, 2. O intervalo vai de `fromBeat` até `toBeat`, aberto no começo e fechado no fim. O tempo inteiro que cai exatamente em `toBeat` conta. O que cai exatamente em `fromBeat` já passou.

O som na nota toca um clique quando o traço chega no início de uma nota com altura. Pausa não dispara esse clique. Uma nota que já estava soando não dispara outro clique. Vale o mesmo intervalo aberto no começo e fechado no fim.

## Regras

- ME-01. Com o metrônomo desligado, avançar no tempo não produz toque.
- ME-02. Com o metrônomo ligado, cada tempo inteiro depois de `fromBeat` e até `toBeat` produz um toque, em ordem.
- ME-03. O tempo inteiro que já estava em `fromBeat` não toca de novo.
- ME-04. O tempo inteiro exatamente em `toBeat` produz toque.
- ME-05. Pausa e nota não mudam os toques do metrônomo.
- SN-01. Com o som na nota desligado, atravessar notas não produz clique.
- SN-02. Com o som na nota ligado, cada nota com altura cujo início está depois de `fromBeat` e até `toBeat` produz um clique, na ordem da partitura.
- SN-03. Pausa nesse intervalo não produz clique.
- SN-04. Nota que começou em `fromBeat` ou antes não produz clique.
- SN-05. O início exatamente em `toBeat` produz clique.
