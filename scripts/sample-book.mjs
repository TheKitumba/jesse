// Builds assets/books/bem-vindo.epub, the book on the shelf at first launch. Run `pnpm sample` after editing it.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { Resvg } from "@resvg/resvg-js";
import { strToU8, zipSync } from "fflate";

const out = join(import.meta.dirname, "../assets/books/bem-vindo.epub");

const chapters = [
    {
        title: "Bem-vindo",
        body: `
<h1>Bem-vindo ao Jesse</h1>
<p class="lead">Este é um livro pequeno, feito para o teu primeiro minuto aqui. Lê-o como lerias outro qualquer: é também a forma mais rápida de aprender a usar a app.</p>
<p>O Jesse tem uma só ideia: ler um bocadinho todos os dias muda mais do que ler muito de vez em quando. Por isso a app conta o tempo que passas a ler, guarda os dias seguidos em que cumpres a tua meta e dá-te folhas, níveis e medalhas pelo caminho.</p>
<p>Não há contas, nem anúncios, nem internet. Os teus livros e o que lês ficam só neste telefone.</p>
<h2>Os teus livros</h2>
<p>Toca no botão preto, no meio da barra de baixo, para juntar livros. Podes escolher PDFs e EPUBs do telefone, do iCloud, do Google Drive ou de onde os tiveres. Os EPUBs abrem-se uma vez quando chegam, para depois abrirem num instante.</p>
<p>Na biblioteca, toca numa capa para ler. Mantém o dedo numa capa para ver o livro: o tempo que lhe dedicaste, o índice, ou para o tirar da estante.</p>
<p>Vira a página para continuar.</p>`,
    },
    {
        title: "Como se lê aqui",
        body: `
<h1>Como se lê aqui</h1>
<p>Para virar a página, arrasta-a com o dedo, como num livro de papel. Ela segue o teu dedo e assenta sozinha. Se preferires, toca na margem direita para avançar e na esquerda para voltar.</p>
<p>Toca no meio da página para mostrar os controlos. Em cima tens o botão para fechar o livro, os minutos que já leste hoje, o índice e o botão <b>Aa</b>.</p>
<h2>O botão Aa</h2>
<p>No botão Aa mudas o tamanho da letra, a cor da página, o tipo de letra, o espaço entre linhas e as margens. Tudo muda no momento, sem perderes o sítio onde estavas.</p>
<p>Há três cores de página para começar: Papel, Sépia e Noite. As outras abrem-se com as folhas que vais ganhando a ler.</p>
<h2>A linha de baixo</h2>
<p>Com os controlos à vista, a linha de baixo é o livro inteiro. Arrasta o ponto para saltar para qualquer parte: enquanto arrastas, vês o capítulo onde vais cair.</p>
<p>Quando os controlos estão escondidos, no fundo da página vês quantas páginas faltam no capítulo e quanto do livro já leste. Às vezes é isso que faz ler só mais uma.</p>
<h2>Nos PDFs</h2>
<p>Um PDF tem as páginas fixas: a letra não muda de tamanho como num EPUB. Para ler melhor, afasta dois dedos para aproximar. No botão Aa escolhes ver as páginas uma a uma ou em rolo.</p>`,
    },
    {
        title: "Metas, sequências e folhas",
        body: `
<h1>Metas, sequências e folhas</h1>
<p>Escolheste uma meta de minutos por dia. Enquanto lês, o anel dos minutos vai enchendo. No momento em que a cumpres, a app avisa-te ali mesmo, a meio da página.</p>
<h2>A sequência</h2>
<p>Cada dia em que cumpres a meta soma um à tua sequência. Falhar um dia não a apaga logo: tens marcadores guardados, e cada um segura a sequência durante um dia em falta. Ganhas um marcador novo a cada cinco dias seguidos.</p>
<h2>As folhas</h2>
<p>As folhas são os pontos do Jesse. Ganhas folhas por cada minuto a ler, por cada página, quando cumpres a meta, quando acabas uma missão e, sobretudo, quando acabas um livro. As folhas sobem o teu nível e abrem temas novos para as páginas.</p>
<h2>As missões</h2>
<p>Todos os dias há três missões novas no início. Quando uma fica feita, toca nela para receberes as folhas. Amanhã há outras.</p>
<h2>As medalhas</h2>
<p>Há medalhas para o primeiro livro, para as sequências longas, para as mil páginas, para quem lê de madrugada e para quem lê depois das onze da noite. Descobre as outras em Conquistas.</p>
<p>A seguir há um conto curto. Lê-o até ao fim e acabas o teu primeiro livro no Jesse.</p>`,
    },
    {
        title: "O homem que lia nos autocarros",
        body: `
<h1>O homem que lia nos autocarros</h1>
<p class="lead">Um conto curto.</p>
<p>Todas as manhãs, às seis e quarenta, o senhor Abel subia para o autocarro da linha doze com um livro debaixo do braço. Sentava-se sempre no mesmo lugar, o terceiro do lado da janela, e abria o livro antes de o motorista fechar as portas.</p>
<p>Os outros passageiros olhavam para os telefones. Alguns dormiam com a cabeça encostada ao vidro. Uma senhora de lenço amarelo fazia as contas da semana num caderno pequeno. O senhor Abel lia.</p>
<p>Não lia muito. A viagem durava vinte e dois minutos, e ele lia quinze ou dezasseis páginas, conforme o trânsito. Mas lia todos os dias, e nas segundas-feiras levava um livro novo.</p>
<p>Foi a menina da mochila azul que reparou primeiro. Entrava duas paragens depois dele e sentava-se em frente, porque era o único lugar livre àquela hora. Durante semanas fingiu que não via. Depois começou a ler os títulos nas capas: uma história de piratas, um livro de poemas, um romance gordo com um farol desenhado, um livro de cozinha que o fez sorrir o caminho todo.</p>
<p>— Lê isso tudo? — perguntou ela, numa quinta-feira de chuva.</p>
<p>O senhor Abel levantou os olhos, marcou a página com o dedo e pensou um bocado antes de responder.</p>
<p>— Leio um bocadinho de cada vez. Um bocadinho por dia dá muito, no fim.</p>
<p>— Quanto é muito?</p>
<p>Ele fez as contas em voz alta, devagar, como quem conta moedas. Quinze páginas por dia, cinco dias por semana, quarenta e tal semanas por ano. Três mil páginas. Uns dez ou doze livros.</p>
<p>— Por ano?</p>
<p>— Por ano. E já faço isto há trinta anos.</p>
<p>A menina ficou calada até à paragem da escola. Antes de sair, virou-se:</p>
<p>— Então já leu trezentos livros nos autocarros.</p>
<p>— Mais ou menos — disse ele. — Nunca contei. Prefiro contar as páginas de hoje.</p>
<p>Na segunda-feira seguinte, a menina entrou com um livro na mão. Era fino, tinha a capa dobrada num canto e uma etiqueta da biblioteca da escola. Sentou-se em frente ao senhor Abel e abriu-o sem dizer nada.</p>
<p>Ele não disse nada também. Só sorriu para dentro do livro dele, que nessa semana era sobre um rio que atravessava três países.</p>
<p>Ao fim de um mês, a senhora do lenço amarelo trocou o caderno das contas por um livro de capa vermelha. Ao fim de dois, o rapaz que dormia encostado ao vidro começou a ler no telefone, mas um livro, de verdade, com o dedo a virar as páginas.</p>
<p>O motorista da linha doze reparou em tudo pelo espelho. Nunca disse nada a ninguém. Mas, numa sexta-feira, quando um passageiro novo entrou a falar alto ao telefone, ele aumentou um pouco o rádio, só o suficiente para não se ouvir a conversa, e baixou-o assim que o homem desligou.</p>
<p>O senhor Abel reformou-se num inverno. Deixou de apanhar o autocarro das seis e quarenta, e o terceiro lugar do lado da janela ficou vazio durante uns dias.</p>
<p>Depois a menina, que já não era tão menina, passou a sentar-se lá.</p>
<p>Abria o livro antes de o motorista fechar as portas. Lia quinze ou dezasseis páginas, conforme o trânsito. E às segundas-feiras levava um livro novo.</p>
<p class="end">Fim.</p>
<p class="note">Acabaste o teu primeiro livro no Jesse. Vê o resumo: há uma medalha à tua espera.</p>`,
    },
];

const css = `
body { font-family: serif; }
h1 { font-size: 1.6em; margin: 0.4em 0 0.8em; }
h2 { font-size: 1.2em; margin: 1.4em 0 0.4em; }
p { margin: 0 0 0.8em; text-indent: 0; }
p.lead { font-size: 1.1em; font-style: italic; }
p.end { text-align: center !important; margin-top: 2em; font-weight: bold; }
p.note { text-align: center !important; margin-top: 2em; font-style: italic; }
.cover { text-align: center; }
`;

const xhtml = (title, body) => `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="pt" lang="pt">
<head><meta charset="utf-8"/><title>${title}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>${body}</body>
</html>`;

const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1800" viewBox="0 0 1200 1800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F08549"/><stop offset="1" stop-color="#B4480F"/></linearGradient></defs>
<rect width="1200" height="1800" fill="url(#g)"/>
<circle cx="980" cy="260" r="420" fill="#FFFFFF" opacity="0.08"/>
<circle cx="160" cy="1560" r="360" fill="#000000" opacity="0.08"/>
<text x="110" y="560" font-family="Georgia, serif" font-weight="700" font-size="170" fill="#FFFFFF">Bem-vindo</text>
<text x="110" y="740" font-family="Georgia, serif" font-weight="700" font-size="170" fill="#FFFFFF">ao Jesse</text>
<rect x="110" y="830" width="180" height="8" fill="#FFFFFF" opacity="0.85"/>
<text x="110" y="940" font-family="Georgia, serif" font-size="64" fill="#FFFFFF" opacity="0.9">Um guia e um conto curto</text>
<text x="110" y="1660" font-family="Georgia, serif" font-size="56" fill="#FFFFFF" opacity="0.8">Jesse</text>
</svg>`;

const files = {
    mimetype: [strToU8("application/epub+zip"), { level: 0 }],
    "META-INF/container.xml": strToU8(`<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`),
    "OEBPS/style.css": strToU8(css),
    // Phones draw PNG covers, not SVG ones.
    "OEBPS/cover.png": [new Resvg(coverSvg, { fitTo: { mode: "width", value: 900 } }).render().asPng(), { level: 0 }],
};

chapters.forEach((chapter, i) => {
    files[`OEBPS/cap${i + 1}.xhtml`] = strToU8(xhtml(chapter.title, chapter.body));
});

files["OEBPS/nav.xhtml"] = strToU8(
    xhtml(
        "Índice",
        `<nav epub:type="toc"><h1>Índice</h1><ol>${chapters
            .map((chapter, i) => `<li><a href="cap${i + 1}.xhtml">${chapter.title}</a></li>`)
            .join("")}</ol></nav>`
    )
);

files["OEBPS/content.opf"] = strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="pt">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id">urn:jesse:bem-vindo</dc:identifier>
<dc:title>Bem-vindo ao Jesse</dc:title>
<dc:creator>Jesse</dc:creator>
<dc:language>pt</dc:language>
<meta property="dcterms:modified">2026-12-16T00:00:00Z</meta>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="style.css" media-type="text/css"/>
<item id="cover" href="cover.png" media-type="image/png" properties="cover-image"/>
${chapters.map((_, i) => `<item id="cap${i + 1}" href="cap${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join("\n")}
</manifest>
<spine>
${chapters.map((_, i) => `<itemref idref="cap${i + 1}"/>`).join("\n")}
</spine>
</package>`);

writeFileSync(out, zipSync(files, { level: 9 }));
console.log(`bem-vindo.epub: ${chapters.length} capítulos`);
