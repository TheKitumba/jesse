# Jesse — Funcionalidades

Tudo o que a app faz, ecrã a ecrã. Os prints são do simulador iOS (iPhone 17); os do Android (emulador Pixel 4,
Android 17) estão [no fim](#android).

## Primeira abertura

Quatro passos: o que é o Jesse, quantos minutos por dia (5, 15, 30 ou 60), quantos livros este ano (6, 12, 24 ou
52) e a que horas lembrar. Ao terminar, o livro **Bem-vindo ao Jesse** fica na estante: um guia curto e um conto, para a primeira sessão
começar logo.

<p>
  <img src="prints/onboarding.png" width="220" alt="Boas-vindas">
  <img src="prints/onboarding-meta-ano.png" width="220" alt="Livros do ano">
</p>

## Lembrete diário

No último passo da primeira abertura escolhes a hora (12:30, 19:00, 21:00 ou 22:30); a permissão só é pedida aí. Nos
Ajustes ligas, desligas, mudas a hora e experimentas. O texto muda com o dia: no próprio dia diz quantos dias seguidos
tens a guardar e quanto falta; nos seguintes fala do hábito e das missões. Não chega nos dias em que a meta já está
cumprida. Se já leste um pouco, diz só o que falta («⏳ Faltam só 9 min»). Tocar abre o livro que estás a ler, na
página onde ficaste.

São marcados sete dias de cada vez e refeitos sempre que algo muda (a meta cumprida, a sequência, o livro, a hora) e
quando a app vai para segundo plano. No Android chegam pelo canal «Lembrete diário»; o sistema pode atrasá-los alguns
minutos para poupar bateria.

<p>
  <img src="prints/lembrete-onboarding.png" width="200" alt="Escolher a hora">
  <img src="prints/lembrete-permissao-ios.png" width="200" alt="Permissão no iOS">
  <img src="prints/android-lembrete-permissao.png" width="200" alt="Permissão no Android">
</p>
<p>
  <img src="prints/lembrete-ajustes.png" width="200" alt="Lembrete nos Ajustes">
  <img src="prints/android-lembrete.png" width="200" alt="O lembrete a chegar">
  <img src="prints/android-lembrete-abre.png" width="200" alt="Tocar abre o livro">
</p>

## Início

- Sequência (dias seguidos) e folhas para gastar, em cima.
- Uma frase que muda com a hora e com o que falta («Faltam 4 min para guardares os teus 12 dias»).
- O anel dos minutos de hoje. Tocar nele muda a meta.
- O livro que estás a ler, com a percentagem, e o botão para continuar.
- Outros livros a meio, missões do dia, a semana (barras de minutos e uma chama nos dias com meta cumprida) e o
  desafio do ano.

<p>
  <img src="prints/inicio.png" width="220" alt="Início">
  <img src="prints/inicio-missoes.png" width="220" alt="Missões e semana">
  <img src="prints/inicio-escuro.png" width="220" alt="Início em modo escuro">
</p>

## Biblioteca e importar

O botão preto ao meio da barra abre o seletor do sistema: Ficheiros, iCloud, Google Drive, vários de uma vez. Os
EPUBs abrem-se uma vez à chegada, para depois abrirem num instante. O título e o autor vêm do livro (no PDF, dos
metadados ou do nome do ficheiro).

Na grelha: tocar numa capa lê, manter o dedo abre a página do livro. Filtros (a ler, por ler, lidos, EPUB, PDF) e
pesquisa sem acentos.

<p>
  <img src="prints/importar.png" width="220" alt="Livros juntados">
  <img src="prints/biblioteca.png" width="220" alt="Biblioteca">
  <img src="prints/livro.png" width="220" alt="Página do livro">
</p>

## Ler

**Abrir.** A capa sai da estante, cresce até encher o ecrã e abre-se na lombada, como a capa de um livro. Ao fechar,
o livro fecha-se e volta ao sítio de onde saiu.

**Virar.** A página segue o dedo e assenta sozinha; também se vira com um toque nas margens. No fundo, discretos,
ficam a página e o total do livro («8 de 17») e a percentagem. O total de um EPUB depende da letra e do ecrã: conta-se
ao abrir e volta a contar-se quando mudas o aspeto; até lá, aparecem as páginas que faltam no capítulo. Depois de aberto,
a página do livro também diz quantas tem.

**Marcar.** Mantém o dedo numa palavra, arrasta até onde quiseres e escolhe uma de quatro cores. Tocar numa marcação muda
a cor ou apaga-a. O botão do marcador, nos controlos, junta todas as do livro; tocar numa leva à página. Funciona
igual nos PDFs, com um botão para copiar, desde que tenham texto: num PDF digitalizado (só imagens) não há o que marcar.

**Controlos.** Um toque no meio mostra-os: fechar, os minutos de hoje contra a meta, o índice e o botão **Aa**. Em
baixo, o nome do capítulo e o livro inteiro numa linha: arrasta o ponto para saltar, com o capítulo à vista enquanto
arrastas.

**Aa.** Tamanho da letra (14 a 36), cor da página (Papel, Sépia, Noite e cinco para abrir com folhas), letra (a do
livro, Serifa, Clássica, Sem serifa), espaço entre linhas, margens e justificação. Tudo muda por trás da folha, sem
perder o sítio.

<p>
  <img src="prints/abrir-livro.png" width="200" alt="A capa a abrir">
  <img src="prints/leitor-epub.png" width="200" alt="Leitor EPUB">
  <img src="prints/leitor-controlos.png" width="200" alt="Controlos">
  <img src="prints/leitor-aspeto.png" width="200" alt="Aa">
</p>

**PDF.** Desenhado pelo sistema: nítido a qualquer zoom (dois dedos), página a página ou em rolo, índice do próprio
PDF quando o tem. A capa na estante é a primeira página.

<p>
  <img src="prints/leitor-sepia.png" width="200" alt="Sépia, letra maior">
  <img src="prints/leitor-pdf.png" width="200" alt="Leitor PDF">
</p>

## A meta, a meio da página

No segundo em que a meta do dia se cumpre, cai do topo um aviso com a sequência e as folhas ganhas, com vibração e
confettis, sem interromper a leitura.

<p>
  <img src="prints/meta-cumprida.png" width="220" alt="Meta cumprida">
  <img src="prints/fechar-livro.png" width="220" alt="O livro a fechar">
</p>

## Resumo da sessão

Ao fechar o livro: tempo, páginas, folhas e sequência. Se subiste de nível ou ganhaste medalhas, aparecem aqui. Se
o livro não acabou, o botão principal é **Só mais 5 minutos**.

<p>
  <img src="prints/sessao.png" width="220" alt="Sessão">
  <img src="prints/livro-acabado.png" width="220" alt="Livro acabado">
</p>

## Conquistas

Nível (9, de «Folha em branco» a «Guardião das histórias»), a tabela de como se ganham folhas, as cores de página
para abrir e as 17 medalhas. Uma cor por abrir diz quanto falta em minutos de leitura.

<p>
  <img src="prints/conquistas.png" width="220" alt="Conquistas">
  <img src="prints/tema-bloqueado.png" width="220" alt="Tema por abrir">
  <img src="prints/temas.png" width="220" alt="Temas">
</p>

## Eu

Tempo total, páginas, livros acabados, sequência actual e melhor, sessão mais longa, o mapa dos últimos quatro
meses (um quadrado por dia, mais escuro quanto mais se leu) e as metas.

<img src="prints/eu.png" width="220" alt="Eu">

## Android

O mesmo, no emulador Pixel 4 (Android 17), com a barra de navegação de três botões. O EPUB corre no WebView do
Chromium e o PDF no Pdfium; as letras de serifa usam a Noto Serif do sistema.

<p>
  <img src="prints/android-inicio.png" width="200" alt="Início">
  <img src="prints/android-inicio-escuro.png" width="200" alt="Início escuro">
  <img src="prints/android-importado.png" width="200" alt="Livros juntados">
  <img src="prints/android-biblioteca.png" width="200" alt="Biblioteca">
</p>
<p>
  <img src="prints/android-leitor-aspeto.png" width="200" alt="Aa">
  <img src="prints/android-leitor-noite.png" width="200" alt="Noite">
  <img src="prints/android-leitor-pdf.png" width="200" alt="PDF">
  <img src="prints/android-pdf-controlos.png" width="200" alt="PDF com controlos">
</p>
<p>
  <img src="prints/android-fechar.png" width="200" alt="O livro a fechar">
  <img src="prints/android-sessao.png" width="200" alt="Sessão">
  <img src="prints/android-conquistas.png" width="200" alt="Conquistas">
  <img src="prints/android-eu.png" width="200" alt="Eu">
</p>
