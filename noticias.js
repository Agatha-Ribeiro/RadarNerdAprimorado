


const API = "https://api.rss2json.com/v1/api.json?rss_url=";

// Quantas notícias mostrar de cada portal
const QTDFONTE = 10;

const CHAVE = "radarNerdNoticia";


const FEEDS = {
    inicio: [
        { nome: "G1", site: "https://g1.globo.com", url: "https://g1.globo.com/rss/g1/" },
        { nome: "BBC News", site: "https://www.bbc.com/news", url: "https://feeds.bbci.co.uk/news/rss.xml" },
        { nome: "DW", site: "https://www.dw.com/pt-br", url: "https://rss.dw.com/rdf/rss-br-all" }
    ],
    musica: [
        { nome: "G1", site: "https://g1.globo.com/pop-arte/musica/", url: "https://g1.globo.com/rss/g1/pop-arte/musica/" },
        { nome: "BBC News", site: "https://www.bbc.com/news/entertainment_and_arts", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
        { nome: "DW", site: "https://www.dw.com/pt-br/cultura", url: "https://rss.dw.com/rdf/rss-br-cul" }
    ],
    mundo: [
        { nome: "G1", site: "https://g1.globo.com/mundo/", url: "https://g1.globo.com/rss/g1/mundo/" },
        { nome: "BBC News", site: "https://www.bbc.com/news/world", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
        { nome: "DW", site: "https://www.dw.com/pt-br/mundo", url: "https://rss.dw.com/rdf/rss-br-mundo" }
    ],
    cinema: [
        { nome: "G1", site: "https://g1.globo.com/pop-arte/cinema/", url: "https://g1.globo.com/rss/g1/pop-arte/cinema/" },
        { nome: "BBC News", site: "https://www.bbc.com/news/entertainment_and_arts", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
        { nome: "DW", site: "https://www.dw.com/pt-br/cultura", url: "https://rss.dw.com/rdf/rss-br-cul" }
    ],
    esportes: [
        { nome: "G1", site: "https://ge.globo.com", url: "https://ge.globo.com/rss/ge/" },
        { nome: "BBC Sport", site: "https://www.bbc.com/sport", url: "https://feeds.bbci.co.uk/sport/rss.xml" },
        { nome: "DW", site: "https://www.dw.com/pt-br/esportes", url: "https://rss.dw.com/rdf/rss-br-esp" }
    ]
};

// Nome da aba para o botão "Voltar"
const ABAS = {
    inicio: { nome: "Início", arquivo: "INDEX.HTML" },
    musica: { nome: "Música", arquivo: "MUSICA.HTML" },
    mundo: { nome: "Notícias do Mundo", arquivo: "NOTICIASMUNDO.HTML" },
    cinema: { nome: "Cinema e TV", arquivo: "CINEMAeTV.HTML" },
    esportes: { nome: "Esportes", arquivo: "ESPORTES.HTML" }
};


function limparTexto(html, limite) {
    const doc = new DOMParser().parseFromString(html || "", "text/html");
    const texto = (doc.body.textContent || "").replace(/\s+/g, " ").trim();
    if (texto.length > limite) {
        return texto.substring(0, limite).trim() + "...";
    }
    return texto;
}

// Thumbnail
function acharImagem(item) {
    if (item.thumbnail) return item.thumbnail;
    if (item.enclosure && item.enclosure.link) return item.enclosure.link;
    const achou = /<img[^>]+src=["']([^"']+)["']/i.exec(item.description || item.content || "");
    if (achou) return achou[1];
    return "";
}

// Formatação de data
function formatarData(texto) {
    if (!texto) return "";
    const data = new Date(texto.replace(" ", "T") + "Z");
    if (isNaN(data)) return "";
    return data.toLocaleDateString("pt-BR") + " às " +
        data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

// 
function guardarNoticia(noticia) {
    try {
        localStorage.setItem(CHAVE, JSON.stringify(noticia));
    } catch (erro) {
        // se o navegador bloquear o armazenamento, a página de notícia avisa
    }
}

// Criação dos cards
function criarCard(item, nomeFonte, paginaOrigem) {
    const noticia = {
        titulo: limparTexto(item.title, 200),
        resumo: limparTexto(item.description || item.content, 400),
        imagem: acharImagem(item),
        data: formatarData(item.pubDate),
        link: item.link,
        fonte: nomeFonte,
        origem: paginaOrigem
    };

    const a = document.createElement("a");
    a.className = "card";
    a.href = "./NOTICIA.HTML";
    a.addEventListener("click", function () { guardarNoticia(noticia); });
    a.addEventListener("auxclick", function () { guardarNoticia(noticia); });

    if (noticia.imagem) {
        const img = document.createElement("img");
        img.src = noticia.imagem;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = function () {
            const bloco = document.createElement("div");
            bloco.className = "sem-imagem";
            bloco.textContent = nomeFonte;
            img.replaceWith(bloco);
        };
        a.appendChild(img);
    } else {
        const bloco = document.createElement("div");
        bloco.className = "sem-imagem";
        bloco.textContent = nomeFonte;
        a.appendChild(bloco);
    }

    const corpo = document.createElement("div");
    corpo.className = "card-corpo";

    const h3 = document.createElement("h3");
    h3.textContent = noticia.titulo;
    corpo.appendChild(h3);

    const p = document.createElement("p");
    p.textContent = limparTexto(item.description || item.content, 140);
    corpo.appendChild(p);

    const span = document.createElement("span");
    span.className = "data";
    span.textContent = noticia.data;
    corpo.appendChild(span);

    a.appendChild(corpo);
    return a;
}

// Divisão dos portais e suas responsividades separadas
async function carregarFonte(fonte, container, pagina) {
    const secao = document.createElement("section");
    secao.className = "fonte";

    const cab = document.createElement("div");
    cab.className = "fonte-cabecalho";
    const nome = document.createElement("h2");
    nome.textContent = fonte.nome;
    const ver = document.createElement("a");
    ver.href = fonte.site;
    ver.target = "_blank";
    ver.rel = "noopener noreferrer";
    ver.textContent = "Ver no site original";
    cab.appendChild(nome);
    cab.appendChild(ver);
    secao.appendChild(cab);

    const grade = document.createElement("div");
    grade.className = "grid-noticias";
    const aviso = document.createElement("p");
    aviso.className = "mensagem";
    aviso.textContent = "Carregando notícias...";
    grade.appendChild(aviso);
    secao.appendChild(grade);
    container.appendChild(secao);

    try {
        const resposta = await fetch(API + encodeURIComponent(fonte.url));
        const dados = await resposta.json();
        if (dados.status !== "ok" || !dados.items || dados.items.length === 0) {
            throw new Error("feed vazio");
        }
        grade.innerHTML = "";
        dados.items.slice(0, QTD_POR_FONTE).forEach(function (item) {
            grade.appendChild(criarCard(item, fonte.nome, pagina));
        });
    } catch (erro) {
        grade.innerHTML = "";
        const msg = document.createElement("p");
        msg.className = "erro";
        msg.textContent = "Não foi possível carregar as notícias de " + fonte.nome + ". ";
        const link = document.createElement("a");
        link.href = fonte.site;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Abrir o portal";
        msg.appendChild(link);
        grade.appendChild(msg);
    }
}
//Comandos para a exibição de notícias na página original
function mostrarNoticia(caixa) {
    let noticia = null;
    try {
        noticia = JSON.parse(localStorage.getItem(CHAVE));
    } catch (erro) {
        noticia = null;
    }

    if (!noticia) {
        const msg = document.createElement("p");
        msg.className = "mensagem";
        msg.textContent = "Nenhuma notícia selecionada. Volte a uma das abas e clique em um card.";
        caixa.appendChild(msg);
        return;
    }

    const aba = ABAS[noticia.origem] || ABAS.inicio;
    document.title = noticia.titulo + " | Radar Nerd";

    const artigo = document.createElement("article");
    artigo.className = "artigo";

    const selo = document.createElement("span");
    selo.className = "selo";
    selo.textContent = noticia.fonte;
    artigo.appendChild(selo);

    const h1 = document.createElement("h1");
    h1.textContent = noticia.titulo;
    artigo.appendChild(h1);

    if (noticia.data) {
        const data = document.createElement("p");
        data.className = "data";
        data.textContent = "Publicado em " + noticia.data;
        artigo.appendChild(data);
    }

    if (noticia.imagem) {
        const img = document.createElement("img");
        img.src = noticia.imagem;
        img.alt = "";
        img.className = "artigo-imagem";
        img.onerror = function () { img.remove(); };
        artigo.appendChild(img);
    }

    const resumo = document.createElement("p");
    resumo.className = "artigo-resumo";
    resumo.textContent = noticia.resumo || "Esta notícia não trouxe resumo no feed.";
    artigo.appendChild(resumo);

    const nota = document.createElement("p");
    nota.className = "nota";
    nota.textContent = "Prévia fornecida pelo feed de " + noticia.fonte +
        ". O texto completo e as imagens pertencem ao portal.";
    artigo.appendChild(nota);

    const botoes = document.createElement("div");
    botoes.className = "botoes";

    const completa = document.createElement("a");
    completa.className = "botao";
    completa.href = noticia.link;
    completa.target = "_blank";
    completa.rel = "noopener noreferrer";
    completa.textContent = "Ler matéria completa no " + noticia.fonte;
    botoes.appendChild(completa);

    const voltar = document.createElement("a");
    voltar.className = "botao botao-claro";
    voltar.href = "./" + aba.arquivo;
    voltar.textContent = "Voltar para " + aba.nome;
    botoes.appendChild(voltar);

    artigo.appendChild(botoes);
    caixa.appendChild(artigo);
}

document.addEventListener("DOMContentLoaded", function () {
    const main = document.querySelector("main[data-pagina]");
    if (!main) return; // Sobre e Contato não têm notícias

    const pagina = main.getAttribute("data-pagina");
    const caixa = document.getElementById("noticias");
    if (!caixa) return;

    if (pagina === "noticia") {
        mostrarNoticia(caixa);
        return;
    }

    const lista = FEEDS[pagina] || [];
    lista.forEach(function (fonte) {
        carregarFonte(fonte, caixa, pagina);
    });
});
