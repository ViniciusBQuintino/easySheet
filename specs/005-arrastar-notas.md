# 005 — Arrastar notas

Status: aceita

Uma figura nova entra na partitura no ponto em que é solta. A posição horizontal escolhe o lugar na sequência: ela entra antes da nota cujo centro está depois do ponto solto. A posição vertical escolhe a altura na pauta, em graus diatônicos, sem acidente.

Uma nota que já está na pauta pode ser arrastada. Se a altura muda, a nota passa a ser a altura natural daquele grau. Se a altura não muda, o acidente permanece. Pausa só muda de lugar.

As operações devolvem outra partitura.

## Regras

- AR-01. Soltar antes do centro da primeira nota insere no início, com a altura do grau vertical.
- AR-02. Soltar antes do centro de uma nota do meio insere naquele índice.
- AR-03. Soltar depois do centro da última nota acrescenta no fim.
- AR-04. Arrastar uma nota para outro grau e outro lugar muda a altura natural e a posição.
- AR-05. Arrastar sem mudar o grau conserva o acidente. `F#5` continua `F#5`.
- AR-06. Arrastar uma pausa só muda a posição.
- AR-07. A partitura original permanece igual.
- AR-09. Soltar uma pausa insere `{ "rest": true }` na posição horizontal, sem altura.
