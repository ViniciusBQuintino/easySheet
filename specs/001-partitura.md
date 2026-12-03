# 001 — Partitura

Status: aceita

A partitura é um objeto com título, compasso, BPM e uma lista de eventos. Cada evento é uma nota ou uma pausa. A duração é em tempos; um tempo é a semínima. O BPM pertence à partitura.

## Forma

```json
{
  "title": "Escala de Sol",
  "timeSignature": { "beats": 4, "beatValue": 4 },
  "bpm": 72,
  "notes": [
    { "pitch": "G4", "beats": 1 },
    { "rest": true, "beats": 1 }
  ]
}
```

`pitch` usa a nota científica: letra de A a G, acidente `#` ou `b` opcional, oitava de 0 a 8. Exemplos válidos: `G4`, `F#5`, `Bb3`.

## Regras

- PT-01. Uma partitura válida expõe título, compasso, BPM e a lista de eventos na mesma ordem.
- PT-02. Nota com altura válida e duração positiva é aceita.
- PT-03. Pausa é `{ "rest": true, "beats": <positivo> }` e não tem altura.
- PT-04. Altura fora do padrão é recusada com a mensagem `Altura inválida.`
- PT-05. Duração menor ou igual a zero é recusada com `Duração precisa ser maior que zero.`
- PT-06. BPM menor ou igual a zero é recusado com `BPM precisa ser maior que zero.`
- PT-07. O início de cada evento, em tempos, é a soma das durações anteriores. O primeiro começa em 0.
- PT-08. Inserir um evento em um índice empurra os seguintes. O evento anterior permanece no mesmo início.
- PT-09. Remover um evento fecha o espaço. O evento seguinte passa a começar onde o removido começava.
- PT-10. Trocar a altura preserva a duração e o início.
- PT-11. Trocar a duração recalcula o início dos eventos seguintes.
- PT-12. Trocar o BPM preserva durações e inícios.
- PT-13. Subir um semitom transforma `G4` em `G#4`. Descer um semitom de `G#4` volta a `G4`. Descer um semitom de `C4` produz `B3`.
- PT-14. Trocar a altura de uma pausa é recusado com `Pausa não tem altura.`
- PT-15. As operações devolvem outra partitura. A original permanece igual.
- PT-16. A escala de sol em `src/scores/escala-de-sol.json` é uma partitura válida de oito semínimas: `G4 A4 B4 C5 D5 E5 F#5 G5`, em 4/4, a 72 BPM.
