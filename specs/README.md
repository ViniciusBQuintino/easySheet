# Specs

A spec descreve o comportamento aceito. O código segue a spec.

Para mudar o easySheet:

1. Atualize a spec e dê um identificador novo, ou ajuste o critério existente.
2. Escreva o teste com esse identificador. Rode `npm test` e veja ele falhar.
3. Implemente o mínimo para o teste passar.
4. Refatore com a suíte verde.

| Spec | Assunto |
| --- | --- |
| [001-partitura](001-partitura.md) | JSON da partitura e edição |
| [002-cursor-e-julgamento](002-cursor-e-julgamento.md) | Cursor no tempo e classificação da afinação |
| [003-pauta](003-pauta.md) | Posição das notas e do cursor na pauta |

Ouvir o microfone fica para a próxima spec. Nesta versão a afinação é julgada quando uma frequência é informada.
