# easySheet

Prática de partitura para violino. A primeira versão mostra uma partitura em JSON, anda um cursor no BPM escolhido e classifica uma frequência como certa, quase ou errada.

O microfone entra na próxima spec. Por enquanto a frequência é digitada, para a regra de afinação poder ser testada sem o instrumento.

## Como rodar

```bash
npm install
npm test
npm run dev
```

O site abre em `http://localhost:5173`.

## Como o projeto muda

1. A spec em `specs/` descreve o comportamento.
2. O teste correspondente nasce falhando.
3. O código fica pronto quando a suíte passa.
4. O GitHub Actions roda `npm test` e `npm run build` em todo push e pull request para `main`.
5. Um push em `main` que passa publica o site no GitHub Pages.
