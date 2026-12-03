# 006 — Biblioteca

Status: aceita

A biblioteca junta as partituras que vêm com o aplicativo e as que a pessoa criou. As criadas e o uso de todas ficam num armazenamento local do navegador. A listagem busca pelo título, sem distinguir maiúsculas, e ordena pela última utilização: a mais recente primeiro. Quem nunca foi aberta fica depois, em ordem alfabética do título.

Excluir só vale para partitura criada. Duplicar gera uma partitura criada, com o mesmo conteúdo e o título acrescido de ` (cópia)`.

O andamento é opcional. Escolher um termo grava o nome e o BPM sugerido. Tirar o termo conserva o BPM. O compasso da edição é 2/4, 3/4 ou 4/4. Uma partitura nova nasce em 4/4.

| Termo | BPM |
| --- | --- |
| Grave | 35 |
| Largo | 50 |
| Adagio | 65 |
| Andante | 92 |
| Moderato | 114 |
| Allegretto | 110 |
| Allegro | 144 |
| Vivace | 166 |
| Presto | 184 |
| Prestissimo | 208 |

## Regras

- LB-01. A lista contém as partituras prontas e as criadas.
- LB-02. A busca `sol` encontra `Escala de Sol` e ignora título sem esse trecho.
- LB-03. A partitura usada por último aparece primeiro. As que nunca foram abertas vêm depois, em ordem alfabética.
- LB-04. Excluir uma partitura criada remove a partitura e o registro de uso. A biblioteca original permanece igual.
- LB-05. Excluir uma partitura pronta é recusado com `Só partituras criadas podem ser excluídas.`
- LB-06. Abrir soma uma utilização e guarda o instante informado.
- LB-07. Duplicar cria uma partitura da pessoa, com as mesmas notas e o título `Escala de Sol (cópia)`.
- LB-08. Atualizar troca o conteúdo da partitura criada.
- LB-09. Gravar e ler devolve a mesma biblioteca. Armazenamento vazio ou ilegível devolve biblioteca vazia.
- LB-10. Escolher Andante grava o termo e o BPM 92. Limpar o termo conserva o BPM.
- LB-11. 3/4 e 2/4 são aceitos. 5/4 é recusado com `Compasso inválido.`
- LB-12. Partitura nova se chama `Nova partitura`, está em 4/4 e a 72 BPM.
- LB-13. Uma partitura com andamento Andante é aceita. O termo `Rápido` é recusado com `Andamento inválido.`
