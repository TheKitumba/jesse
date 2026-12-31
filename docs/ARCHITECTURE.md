# Jesse — Arquitectura

Leitor de PDF e EPUB com prémios. A app funciona sem servidor: os livros são copiados para dentro dela e tudo o que a
pessoa faz fica no telefone.

## 1. Stack

A mesma base do `umbundu`:

Expo SDK 58 / React Native 0.88 / React 19, `expo-router` com rotas tipadas, NativeWind v4, Zustand v5 (AsyncStorage),
Reanimated 4, Gesture Handler 3, Hugeicons, Geist, EAS Build, React Compiler.

Para ler: `react-native-pdf` (PDFKit no iOS, Pdfium no Android) com `react-native-blob-util`, `react-native-webview`
para os EPUBs, `fflate` para os abrir, `expo-document-picker`, `expo-file-system`, `expo-keep-awake`, `expo-notifications` para o lembrete diário.

Ficaram de fora as peças de rede do umbundu (Axios, TanStack Query, NetInfo, Zod, `.env`): não há servidor.

## 2. Pastas

```
mobile/
├── app.json, eas.json, babel/metro/tailwind/postcss, global.css
├── assets/books/bem-vindo.epub      # o livro da primeira abertura (scripts/sample-book.mjs)
├── docs/
├── modules/pdf-marks/               # Seleção e marcações nos PDFs (Swift e Kotlin)
└── src/
    ├── app/                         # Rotas
    ├── components/
    │   ├── book/                    # Capas (imagem, PDF, desenhada), mosaico, importar
    │   ├── reader/                  # EPUB, PDF, script da página, Aa, índice, scrubber, abrir o livro, aviso da meta
    │   ├── stats/                   # Barras da semana, mapa dos últimos meses
    │   └── ui/, icon/               # Os mesmos do umbundu
    ├── books/                       # Ficheiros: importar, abrir EPUBs, ler OPF/nav/NCX, livro de boas-vindas
    ├── engine/                      # Regras puras: sequência, níveis, folhas, missões, posição, estatísticas
    ├── data/                        # Medalhas, frases do início
    ├── stores/                      # Zustand + AsyncStorage: biblioteca, leitura, marcações, ajustes, aparência; momento (sem guardar)
    ├── hooks/                       # Sessão de leitura, importar, abrir livro, factos das medalhas
    ├── lib/                         # Haptics, logger
    └── theme/                       # colors.js (repetida em global.css), movimento, cores e letras das páginas
```

## 3. Camadas

O ESLint (`eslint.config.js`) impede que isto se desfaça:

```
Ecrã (src/app) → Componentes → Hooks / Stores → books (ficheiros) → engine (regras puras)
```

- Ecrãs e componentes não importam `fflate`, `expo-file-system`, `@/books/files` nem `@/books/epub/*`.
- `src/books` não importa UI, rotas, stores nem hooks.
- `src/engine` não importa React nem nada da app: só regras que se testam sozinhas.

## 4. Rotas

| Rota               | Para quê                                                              |
| ------------------ | --------------------------------------------------------------------- |
| `onboarding`       | Meta diária e livros do ano; põe o livro de boas-vindas na estante     |
| `(tabs)/index`     | Início: anel do dia, continuar a ler, missões, semana, desafio do ano  |
| `(tabs)/biblioteca`| Grelha de capas, filtros, pesquisa, importar                          |
| `(tabs)/conquistas`| Nível, como se ganham folhas, temas para abrir, medalhas               |
| `(tabs)/eu`        | Números, mapa dos últimos meses, metas                                 |
| `ler/[id]`         | O leitor (EPUB ou PDF). Sem animação nativa: desenha a sua abertura   |
| `livro/[id]`       | O livro: progresso, tempo, marcar como lido, tirar da estante          |
| `sessao`           | Resumo da sessão                                                       |
| `metas`, `ajustes` | Metas; aparência, PDFs, começar do zero                                |

## 5. Como se lê um EPUB

1. **Importar** (`books/import.ts`): o ficheiro é aberto uma vez com `fflate` e cada entrada é escrita em
   `Documents/books/<id>/`. Do OPF tiram-se o título, o autor, a capa, a ordem dos capítulos e o tamanho de cada um; o
   índice vem do `nav.xhtml` (EPUB 3) ou do `toc.ncx` (EPUB 2). Caminhos que saem da pasta do livro são ignorados.
2. **Abrir** (`components/reader/epub-view.tsx`): cada capítulo abre directamente do disco numa WebView, sem passar
   pelo JS. Só se guardam caminhos relativos: no iOS a pasta da app muda de nome a cada actualização.
3. **Paginar** (`components/reader/reader-script.ts`): um script corre antes de o capítulo ser lido. Põe o viewport,
   as cores, a letra e as margens, e dispõe o texto em colunas da largura do ecrã: uma coluna é uma página. Virar é um
   `transform` que segue o dedo e assenta com a curva da app. Mudar o aspecto aplica-se no sítio, sem recarregar, e
   mantém a posição.
4. **Posição**: capítulo + fracção do capítulo. O progresso do livro pesa cada capítulo pelo seu tamanho.
5. **Contar as páginas**: por baixo da página à vista, uma segunda WebView abre os capítulos um a um, com o mesmo script,
   só para saber quantas páginas têm. Ficam em `Book.layout`, com uma chave feita de tudo o que muda a paginação
   (`layoutKey`); se a chave muda, conta-se de novo.
6. **Marcações** (`engine/marks.ts`, `stores/marks-store.ts`): guardam-se como posições de caracteres no texto do
   capítulo, por isso não dependem da letra nem das margens. O script pinta-as com `span.jesse-mark`. Marcar por cima de
   outra junta as duas.

Os PDFs são desenhados pelo sistema (`react-native-pdf`). A capa de um PDF é a primeira página.

A seleção e as marcações nos PDFs são de um módulo nativo nosso, `modules/pdf-marks`, que se põe à volta do
`react-native-pdf` sem o alterar. No iOS as marcações são anotações do PDFKit, só em memória. No Android o texto é lido
com o Pdfium por uma segunda via do ficheiro e tudo é pintado por cima da página; as versões em `android/build.gradle`
têm de ser as que o `react-native-pdf` traz, e `PageGeometry` vive no pacote do visualizador para saber onde estão as
páginas. `chapter` de uma marcação é, num PDF, o número da página. Mudar o módulo obriga a compilar a app de novo.

No Android, cuidado com três coisas que o iOS deixa passar:

- `dataDetectorTypes` só vai para o iOS: o Android espera uma lista e aborta a app (Fabric) com uma string.
- O inset de cima vai a 0 quando a barra de estado se esconde; o leitor usa o maior entre o actual e o inicial, para
  as páginas não se refazerem a cada toque.
- A família de letra vai sempre como CSS (`PAGE_FONTS[].css`), nunca o id: no WebView do Android um nome desconhecido
  cai para sem serifa.

## 6. Regras do jogo

- **Folhas** (`engine/rewards.ts`): 2 por minuto, 1 por página, 25 pela meta do dia, 15 por missão, 150 por livro.
  Fazem o nível (nunca desce) e abrem cores de página.
- **Tempo a sério** (`hooks/use-reading-session.ts`): só conta com o livro aberto, a app à frente e um toque nos
  últimos 3 minutos. Uma página só conta se ficou à vista 2,5 s e se é mais à frente que a mais longe já vista.
- **Livro acabado**: chegar à última página a ler, não por um salto do scrubber ou do índice, e com pelo menos um
  minuto no livro.
- **Sequência** (`engine/streak.ts`): dias seguidos com a meta cumprida. Cada falta gasta um marcador (começa com 2,
  ganha-se 1 a cada 5 dias, até 3).
- **Lembrete diário** (`engine/reminders.ts`, `lib/reminders.ts`, `hooks/use-reminders.ts`): não é uma notificação
  repetida, são as dos próximos 7 dias, cada uma com o seu texto. Voltam a ser agendadas sempre que a meta, a sequência,
  o livro ou a hora mudam, e quando a app volta à frente ou vai para segundo plano. A de hoje sai no momento em que a
  meta se cumpre e, se já se leu um pouco, diz só os minutos que faltam. Têm identificadores fixos (`lembrete-0` a
  `lembrete-6`): agendar duas vezes ao mesmo tempo substitui, não duplica, e a de «Experimentar agora» não é apagada.
  Tocar numa abre o livro que ela nomeia. No Android vão pelo canal «Lembrete diário»; antes do primeiro pedido o
  Android diz `denied` com `canAskAgain`, por isso a permissão conta como «por perguntar» enquanto se puder perguntar.
- **Sem rankings nem castigos**: compete-se contigo, como no umbundu.

## 7. Animações

Tudo em Reanimated, no UI thread, com as curvas de `theme/motion.ts` (sem molas que passem do sítio).

- **Abrir o livro** (`components/reader/book-opening.tsx`): mede-se a capa tocada; no leitor, a capa cresce até à
  altura do ecrã (só `scale` e `translate`, sem mudar o tamanho) e roda na lombada com perspectiva. Ao fechar, ao
  contrário, até ao mesmo sítio.
- **Virar a página**: dentro da WebView, com o dedo; 420 ms com a curva de entrada ao largar.
- **Meta cumprida**: o aviso desce do topo a meio da leitura, com vibração e confettis.
