# 003 — Pauta

Status: aceita

A pauta de sol tem cinco linhas. De baixo para cima elas são Mi4, Sol4, Si4, Ré5 e Fá5. A posição vertical depende só da letra e da oitava; `#` e `b` não mudam a linha. A posição horizontal depende só do início em tempos.

O cursor é a coordenada do tempo atual. A primeira nota, no tempo 0, fica na mesma coordenada horizontal do cursor no tempo 0.

## Regras

- PA-01. `G4` cai em cima de uma linha da pauta, a segunda de baixo para cima.
- PA-02. `A4` fica um passo acima de `G4`. `F#5` fica na mesma altura de `F5`.
- PA-03. Uma nota que começa um tempo depois fica exatamente uma largura de tempo à direita.
- PA-04. A coordenada do cursor no tempo 0 é a coordenada da primeira nota. No tempo 2 ela anda duas larguras.
- PA-05. Pausa ocupa tempo na horizontal e não tem passo na pauta.
- PA-06. Em 4/4, com 8 tempos de música, há barras nos tempos 0, 4 e 8.
- PA-07. `C4` pede uma linha suplementar no passo dois abaixo da linha do Mi4.
