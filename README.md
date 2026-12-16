# Jesse

**Lê um bocadinho todos os dias. O resto vem sozinho.**

Leitor de PDF e EPUB com animações ao nível do Apple Books e um sistema de prémios feito para criar o hábito de ler.
Não pede conta nem internet: os livros e o que lês ficam no telefone.

<p align="center">
  <img src="docs/prints/inicio.png" width="200" alt="Início">
  <img src="docs/prints/leitor-epub.png" width="200" alt="Leitor">
  <img src="docs/prints/meta-cumprida.png" width="200" alt="Meta cumprida">
  <img src="docs/prints/livro-acabado.png" width="200" alt="Livro acabado">
</p>

## O que tem

| Parte       | O que faz                                                                                     |
| ----------- | --------------------------------------------------------------------------------------------- |
| Biblioteca  | PDFs e EPUBs de qualquer sítio (Ficheiros, iCloud, Drive). Capas reais, filtros, pesquisa.    |
| Leitor EPUB | Páginas que seguem o dedo, tamanho de letra, 8 cores de página, 4 letras, linhas e margens.   |
| Leitor PDF  | Desenhado pelo sistema (PDFKit / Pdfium): página a página ou em rolo, zoom com dois dedos.    |
| Abrir livro | A capa sai da estante, enche o ecrã e abre na lombada. Ao fechar, volta ao sítio.             |
| Metas       | Minutos por dia e livros por ano. O anel enche enquanto lês e a meta celebra-se a meio da página. |
| Sequência   | Dias seguidos com a meta cumprida. Marcadores seguram a sequência quando falhas um dia.        |
| Folhas      | Os pontos: minutos, páginas, meta, missões e livros acabados. Fazem o nível e abrem temas.     |
| Lembrete    | Uma notificação por dia à hora escolhida, com a sequência e o livro. Cala-se se já leste. Abre o livro. |
| Missões     | Três por dia, diferentes todos os dias.                                                        |
| Medalhas    | 17, do primeiro livro aos 100 dias seguidos.                                                   |
| Resumo      | No fim de cada sessão: tempo, folhas, sequência, nível novo, medalhas novas, «só mais 5 minutos». |

O guia ecrã a ecrã está em [docs/FUNCIONALIDADES.md](docs/FUNCIONALIDADES.md).

## Começar

```bash
pnpm install          # na raiz do repositório
pnpm start            # ou, na raiz: pnpm mobile
```

O leitor usa módulos nativos (`react-native-pdf`, `react-native-webview`): corre num dev client (`pnpm ios` /
`pnpm android`), não no Expo Go. Depois de mexer no `tailwind.config.js` ou no `global.css`, arranca o Metro com
`pnpm start -c`.

| Script           | O que faz                                                  |
| ---------------- | ---------------------------------------------------------- |
| `pnpm start`     | Arranca o Metro                                            |
| `pnpm ios`       | Compila e corre no iOS                                     |
| `pnpm android`   | Compila e corre no Android                                 |
| `pnpm check`     | Tipos e ESLint de uma vez                                  |
| `pnpm format`    | Prettier                                                   |
| `pnpm emojis`    | Volta a desenhar os emojis da app                          |
| `pnpm sample`    | Volta a gerar o livro de boas-vindas (`assets/books`)      |
| `pnpm icons`     | Volta a desenhar o ícone, a imagem de abertura e o favicon |
| `pnpm build:apk` | APK de pré-visualização com EAS                            |

As pastas `ios/` e `android/` são geradas com `npx expo prebuild`. Depois de mudar o ícone ou o `app.json`, volta a
gerá-las.

## Mexer nas regras

| Ficheiro                 | O que tem                                         |
| ------------------------ | ------------------------------------------------- |
| `src/engine/rewards.ts`  | Quantas folhas vale cada coisa, tempo de inactividade |
| `src/engine/levels.ts`   | Os níveis                                         |
| `src/engine/missions.ts` | As missões do dia                                 |
| `src/engine/streak.ts`   | A sequência e os marcadores                       |
| `src/engine/reminders.ts`| As horas e as palavras dos lembretes              |
| `src/data/badges.ts`     | As medalhas                                       |
| `src/theme/reader.ts`    | Cores de página (e quanto custam), letras, tamanhos |
