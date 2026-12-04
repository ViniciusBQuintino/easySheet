# 002 — Cursor e julgamento

Status: aceita

O cursor anda em tempos, independente da pauta desenhada. A nota esperada é a que contém o tempo atual. O intervalo é aberto no fim: o instante exato em que uma nota termina já pertence à próxima.

A diferença de afinação é em cents. Até 20 cents, inclusive, a nota está correta. Acima de 20 e até 50, inclusive, está quase. Acima de 50 está errada. O sinal do desvio não importa.

## Regras

- CU-01. No instante 0 o cursor está no tempo 0.
- CU-02. Com BPM 72, 5 segundos de reprodução colocam o cursor no tempo 6.
- CU-03. Tempo negativo permanece no tempo 0.
- CU-04. O evento que contém o tempo é a nota esperada.
- CU-05. O instante exato do fim de um evento pertence ao evento seguinte.
- CU-06. Depois do fim da partitura não há nota esperada.
- CU-07. `G4` soa a aproximadamente 391,995 Hz.
- CU-08. Desvio de 0 e de 20 cents é `correct`. Desvio de pouco mais de 20 cents é `close`.
- CU-09. Desvio de 50 cents é `close`. Desvio de pouco mais de 50 cents é `wrong`.
- CU-10. Desvio para baixo usa o mesmo limite do desvio para cima.
- CU-11. Pausa não tem altura esperada, então não recebe julgamento de afinação.
- CU-12. Frequência ouvida menor ou igual a zero é `wrong`.
- CU-13. Um clique na pauta leva o cursor ao tempo daquele ponto, sem passar do fim nem voltar antes do zero.
